"use client";

import { useRef, useMemo, useEffect, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createNoise3D, fbm } from "@/lib/simplex-noise";
import { CognitiveState, CognitiveMode, modeTargets, lerpState } from "@/lib/cognitive-state";

interface NeuralBrainProps {
  mode: CognitiveMode;
  onStateUpdate?: (state: CognitiveState) => void;
}

const MAX_NEURONS = 5000;
const MAX_CONNECTIONS = 800;

interface Neuron {
  position: THREE.Vector3;
  basePosition: THREE.Vector3;
  size: number;
  phase: number;
  alive: boolean;
  age: number;
  activity: number;
  decaying: boolean;
  growing: boolean;
  growthProgress: number;
}

interface Synapse {
  startIdx: number;
  endIdx: number;
  strength: number;
  age: number;
  alive: boolean;
  pulsePosition: number;
  pulseDirection: number;
  growing: boolean;
  decaying: boolean;
  growthProgress: number;
}

function generateBrainPosition(noise3D: (x: number, y: number, z: number) => number, index: number, total: number, scatter: number): THREE.Vector3 {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const t = index / total;
  const theta = goldenAngle * index;
  const phi = Math.acos(1 - 2 * t);

  let x = Math.sin(phi) * Math.cos(theta);
  let y = Math.cos(phi) * 0.85;
  let z = Math.sin(phi) * Math.sin(theta);

  const nScale = 1.2;
  const n1 = fbm(noise3D, x * nScale, y * nScale, z * nScale, 4, 2.0, 0.5);
  const n2 = fbm(noise3D, x * nScale + 100, y * nScale, z * nScale, 3, 2.5, 0.4);
  
  const deformation = 1.0 + n1 * 0.25 + n2 * 0.15;
  const frontalBulge = Math.max(0, -z) * Math.sin(phi) * 0.15;
  const temporalBulge = Math.abs(x) * Math.sin(phi * 2) * 0.08;
  const biologicalShape = 1.0 + frontalBulge + temporalBulge;
  
  const baseRadius = 1.6 * scatter;
  const r = baseRadius * deformation * biologicalShape;

  return new THREE.Vector3(
    x * r + (Math.random() - 0.5) * 0.1,
    y * r + (Math.random() - 0.5) * 0.1,
    z * r + (Math.random() - 0.5) * 0.15
  );
}

export function NeuralBrain({ mode, onStateUpdate }: NeuralBrainProps) {
  const groupRef = useRef<THREE.Group>(null);
  const neuronsRef = useRef<THREE.InstancedMesh>(null);
  const synapsesRef = useRef<THREE.LineSegments>(null);
  const pulsesRef = useRef<THREE.Points>(null);
  
  const noise3D = useMemo(() => createNoise3D(42), []);
  
  const currentState = useRef<CognitiveState>({ ...modeTargets[mode] });
  const targetState = useRef<CognitiveState>({ ...modeTargets[mode] });
  const frameCount = useRef(0);
  
  const neurons = useRef<Neuron[]>([]);
  const synapses = useRef<Synapse[]>([]);
  const activeNeuronCount = useRef(0);
  const activeConnectionCount = useRef(0);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const initializeNeurons = useCallback(() => {
    neurons.current = [];
    const initialCount = currentState.current.neuronCount;
    
    for (let i = 0; i < MAX_NEURONS; i++) {
      const pos = generateBrainPosition(noise3D, i, MAX_NEURONS, currentState.current.spatialDistribution);
      neurons.current.push({
        position: pos.clone(),
        basePosition: pos.clone(),
        size: 0.015 + Math.random() * 0.02,
        phase: Math.random() * Math.PI * 2,
        alive: i < initialCount,
        age: Math.random() * 100,
        activity: Math.random(),
        decaying: false,
        growing: false,
        growthProgress: 1,
      });
    }
    activeNeuronCount.current = initialCount;
  }, [noise3D]);

  const initializeSynapses = useCallback(() => {
    synapses.current = [];
    
    for (let i = 0; i < MAX_CONNECTIONS; i++) {
      synapses.current.push({
        startIdx: 0,
        endIdx: 0,
        strength: 0,
        age: 0,
        alive: false,
        pulsePosition: Math.random(),
        pulseDirection: Math.random() > 0.5 ? 1 : -1,
        growing: false,
        decaying: false,
        growthProgress: 0,
      });
    }
  }, []);

  const findNearbyNeurons = useCallback((neuronIdx: number, maxDist: number): number[] => {
    const nearby: number[] = [];
    const neuron = neurons.current[neuronIdx];
    if (!neuron.alive) return nearby;
    
    for (let i = 0; i < neurons.current.length; i++) {
      if (i === neuronIdx || !neurons.current[i].alive) continue;
      const dist = neuron.position.distanceTo(neurons.current[i].position);
      if (dist < maxDist && dist > 0.1) {
        nearby.push(i);
      }
      if (nearby.length >= 5) break;
    }
    return nearby;
  }, []);

  const rebuildConnections = useCallback(() => {
    const state = currentState.current;
    const targetConnections = Math.floor(MAX_CONNECTIONS * state.connectionDensity);
    const maxDist = 0.4 + state.branchingFactor * 0.4;
    
    let connectionIdx = 0;
    const usedPairs = new Set<string>();
    
    const aliveNeurons = neurons.current
      .map((n, i) => ({ neuron: n, idx: i }))
      .filter(({ neuron }) => neuron.alive);
    
    for (const { idx } of aliveNeurons) {
      if (connectionIdx >= targetConnections) break;
      
      const nearby = findNearbyNeurons(idx, maxDist);
      for (const neighborIdx of nearby) {
        if (connectionIdx >= targetConnections) break;
        
        const pairKey = `${Math.min(idx, neighborIdx)}-${Math.max(idx, neighborIdx)}`;
        if (usedPairs.has(pairKey)) continue;
        usedPairs.add(pairKey);
        
        const synapse = synapses.current[connectionIdx];
        if (!synapse.alive) {
          synapse.startIdx = idx;
          synapse.endIdx = neighborIdx;
          synapse.strength = 0.3 + Math.random() * 0.7;
          synapse.alive = true;
          synapse.growing = true;
          synapse.growthProgress = 0;
          synapse.age = 0;
        }
        connectionIdx++;
      }
    }
    
    for (let i = connectionIdx; i < MAX_CONNECTIONS; i++) {
      if (synapses.current[i].alive && !synapses.current[i].decaying) {
        synapses.current[i].decaying = true;
      }
    }
    
    activeConnectionCount.current = connectionIdx;
  }, [findNearbyNeurons]);

  useEffect(() => {
    initializeNeurons();
    initializeSynapses();
    rebuildConnections();
  }, [initializeNeurons, initializeSynapses, rebuildConnections]);

  useEffect(() => {
    targetState.current = { ...modeTargets[mode] };
  }, [mode]);

  const synapsePositions = useMemo(() => new Float32Array(MAX_CONNECTIONS * 6), []);
  const synapseColors = useMemo(() => new Float32Array(MAX_CONNECTIONS * 6), []);
  const pulsePositions = useMemo(() => new Float32Array(MAX_CONNECTIONS * 3), []);
  const pulseColors = useMemo(() => new Float32Array(MAX_CONNECTIONS * 3), []);

  useFrame((state, delta) => {
    frameCount.current++;
    const time = state.clock.elapsedTime;
    
    const lerpSpeed = 0.8 * delta;
    currentState.current = lerpState(currentState.current, targetState.current, lerpSpeed);
    const cogState = currentState.current;

    if (frameCount.current % 10 === 0 && onStateUpdate) {
      onStateUpdate({ ...cogState });
    }

    const targetNeuronCount = cogState.neuronCount;
    const currentAlive = neurons.current.filter(n => n.alive && !n.decaying).length;
    
    if (currentAlive < targetNeuronCount) {
      const toSpawn = Math.min(Math.ceil(cogState.growthRate * 50), targetNeuronCount - currentAlive);
      let spawned = 0;
      for (let i = 0; i < neurons.current.length && spawned < toSpawn; i++) {
        const neuron = neurons.current[i];
        if (!neuron.alive && !neuron.growing) {
          neuron.alive = true;
          neuron.growing = true;
          neuron.growthProgress = 0;
          neuron.age = 0;
          neuron.basePosition = generateBrainPosition(noise3D, i + frameCount.current, MAX_NEURONS, cogState.spatialDistribution);
          neuron.position.copy(neuron.basePosition);
          spawned++;
        }
      }
    } else if (currentAlive > targetNeuronCount) {
      const toDecay = Math.min(Math.ceil(cogState.decayRate * 30), currentAlive - targetNeuronCount);
      let decayed = 0;
      for (let i = neurons.current.length - 1; i >= 0 && decayed < toDecay; i--) {
        const neuron = neurons.current[i];
        if (neuron.alive && !neuron.decaying && !neuron.growing) {
          neuron.decaying = true;
          decayed++;
        }
      }
    }

    if (frameCount.current % 30 === 0) {
      rebuildConnections();
    }

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.015 * cogState.networkStability;
    }

    if (neuronsRef.current) {
      let visibleCount = 0;
      const chaos = cogState.chaosFactor;
      const scatter = cogState.spatialDistribution;
      
      for (let i = 0; i < neurons.current.length; i++) {
        const neuron = neurons.current[i];
        
        if (neuron.growing) {
          neuron.growthProgress += delta * 2;
          if (neuron.growthProgress >= 1) {
            neuron.growing = false;
            neuron.growthProgress = 1;
          }
        }
        
        if (neuron.decaying) {
          neuron.growthProgress -= delta * 3;
          if (neuron.growthProgress <= 0) {
            neuron.alive = false;
            neuron.decaying = false;
            neuron.growthProgress = 0;
          }
        }
        
        if (!neuron.alive) {
          dummy.position.set(0, 0, 0);
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          neuronsRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }
        
        neuron.age += delta;
        
        const jitterX = Math.sin(time * 3 + neuron.phase) * 0.008 * chaos;
        const jitterY = Math.cos(time * 2.7 + neuron.phase * 1.1) * 0.008 * chaos;
        const jitterZ = Math.sin(time * 2.3 + neuron.phase * 0.9) * 0.008 * chaos;
        
        const noiseOffset = fbm(
          noise3D,
          neuron.basePosition.x + time * 0.03,
          neuron.basePosition.y + time * 0.02,
          neuron.basePosition.z + time * 0.025,
          2, 2.0, 0.5
        ) * chaos * 0.05;
        
        const breathing = Math.sin(time * 0.3 * (2 - cogState.networkStability)) * 0.015 + 1;
        
        neuron.position.set(
          neuron.basePosition.x * scatter * breathing + jitterX + noiseOffset,
          neuron.basePosition.y * scatter * breathing + jitterY + noiseOffset * 0.5,
          neuron.basePosition.z * scatter * breathing + jitterZ + noiseOffset
        );
        
        dummy.position.copy(neuron.position);
        
        const pulse = Math.sin(time * cogState.signalSpeed * 3 + neuron.phase) * 0.5 + 0.5;
        const activityScale = 1 + pulse * 0.5 * cogState.pulseIntensity;
        const growthScale = neuron.growthProgress;
        dummy.scale.setScalar(neuron.size * activityScale * growthScale);
        
        dummy.updateMatrix();
        neuronsRef.current.setMatrixAt(i, dummy.matrix);
        visibleCount++;
      }
      
      neuronsRef.current.instanceMatrix.needsUpdate = true;
      activeNeuronCount.current = visibleCount;
    }

    if (synapsesRef.current) {
      let visibleConnections = 0;
      
      for (let i = 0; i < synapses.current.length; i++) {
        const synapse = synapses.current[i];
        
        if (synapse.growing) {
          synapse.growthProgress += delta * 1.5;
          if (synapse.growthProgress >= 1) {
            synapse.growing = false;
            synapse.growthProgress = 1;
          }
        }
        
        if (synapse.decaying) {
          synapse.growthProgress -= delta * 2;
          if (synapse.growthProgress <= 0) {
            synapse.alive = false;
            synapse.decaying = false;
            synapse.growthProgress = 0;
          }
        }
        
        if (!synapse.alive) {
          for (let j = 0; j < 6; j++) {
            synapsePositions[i * 6 + j] = 0;
            synapseColors[i * 6 + j] = 0;
          }
          pulsePositions[i * 3] = 0;
          pulsePositions[i * 3 + 1] = 0;
          pulsePositions[i * 3 + 2] = 0;
          pulseColors[i * 3] = 0;
          pulseColors[i * 3 + 1] = 0;
          pulseColors[i * 3 + 2] = 0;
          continue;
        }
        
        const startNeuron = neurons.current[synapse.startIdx];
        const endNeuron = neurons.current[synapse.endIdx];
        
        if (!startNeuron?.alive || !endNeuron?.alive) {
          synapse.decaying = true;
          continue;
        }
        
        synapse.age += delta;
        
        const direction = cogState.signalDirectionBias > Math.random() ? 1 : (Math.random() > 0.5 ? 1 : -1);
        synapse.pulsePosition += delta * cogState.signalSpeed * direction * 0.5;
        if (synapse.pulsePosition > 1) synapse.pulsePosition = 0;
        if (synapse.pulsePosition < 0) synapse.pulsePosition = 1;
        
        const growth = synapse.growthProgress;
        const midPoint = startNeuron.position.clone().lerp(endNeuron.position, growth);
        
        synapsePositions[i * 6] = startNeuron.position.x;
        synapsePositions[i * 6 + 1] = startNeuron.position.y;
        synapsePositions[i * 6 + 2] = startNeuron.position.z;
        synapsePositions[i * 6 + 3] = midPoint.x;
        synapsePositions[i * 6 + 4] = midPoint.y;
        synapsePositions[i * 6 + 5] = midPoint.z;
        
        const intensity = 0.3 + synapse.strength * 0.7 * growth;
        const pulse = Math.sin(time * cogState.signalSpeed * 2 + synapse.age) * 0.3 + 0.7;
        
        synapseColors[i * 6] = 0 * intensity * pulse;
        synapseColors[i * 6 + 1] = 0.7 * intensity * pulse;
        synapseColors[i * 6 + 2] = 1.0 * intensity * pulse;
        synapseColors[i * 6 + 3] = 0 * intensity * pulse * 0.3;
        synapseColors[i * 6 + 4] = 0.5 * intensity * pulse * 0.3;
        synapseColors[i * 6 + 5] = 0.8 * intensity * pulse * 0.3;
        
        const pulseT = synapse.pulsePosition * growth;
        const pulsePos = startNeuron.position.clone().lerp(endNeuron.position, pulseT);
        pulsePositions[i * 3] = pulsePos.x;
        pulsePositions[i * 3 + 1] = pulsePos.y;
        pulsePositions[i * 3 + 2] = pulsePos.z;
        
        const pulseBrightness = cogState.pulseIntensity * growth;
        pulseColors[i * 3] = 0.2 * pulseBrightness;
        pulseColors[i * 3 + 1] = 0.9 * pulseBrightness;
        pulseColors[i * 3 + 2] = 1.0 * pulseBrightness;
        
        visibleConnections++;
      }
      
      (synapsesRef.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (synapsesRef.current.geometry.attributes.color as THREE.BufferAttribute).needsUpdate = true;
      activeConnectionCount.current = visibleConnections;
    }
    
    if (pulsesRef.current) {
      (pulsesRef.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (pulsesRef.current.geometry.attributes.color as THREE.BufferAttribute).needsUpdate = true;
    }
  });

  const synapseGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(synapsePositions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(synapseColors, 3));
    return geo;
  }, [synapsePositions, synapseColors]);

  const pulseGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pulsePositions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(pulseColors, 3));
    return geo;
  }, [pulsePositions, pulseColors]);

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshBasicMaterial
          color="#002244"
          transparent
          opacity={0.04}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      
      <instancedMesh ref={neuronsRef} args={[undefined, undefined, MAX_NEURONS]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial
          color="#00aaff"
          transparent
          opacity={0.9}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
      
      <lineSegments ref={synapsesRef} geometry={synapseGeometry}>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.6}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>
      
      <points ref={pulsesRef} geometry={pulseGeometry}>
        <pointsMaterial
          vertexColors
          size={0.05}
          transparent
          opacity={0.95}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
