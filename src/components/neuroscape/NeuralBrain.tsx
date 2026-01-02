"use client";

import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createNoise3D, fbm } from "@/lib/simplex-noise";
import { CognitiveState, CognitiveMode, modeTargets, lerpState } from "@/lib/cognitive-state";

interface NeuralBrainProps {
  mode: CognitiveMode;
  onStateUpdate?: (state: CognitiveState) => void;
}

const MAX_NEURONS = 4500;
const MAX_CONNECTIONS = 1000;
const NUM_CLUSTERS = 12;

interface Neuron {
  position: THREE.Vector3;
  basePosition: THREE.Vector3;
  targetPosition: THREE.Vector3;
  velocity: THREE.Vector3;
  size: number;
  phase: number;
  alive: boolean;
  clusterId: number;
  fragmentOffset: THREE.Vector3;
}

interface Synapse {
  startIdx: number;
  endIdx: number;
  strength: number;
  alive: boolean;
  pulsePosition: number;
  broken: boolean;
}

interface Cluster {
  center: THREE.Vector3;
  baseCenter: THREE.Vector3;
  fragmentDirection: THREE.Vector3;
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
  const clusters = useRef<Cluster[]>([]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const initializeClusters = useMemo(() => {
    const clusterList: Cluster[] = [];
    for (let i = 0; i < NUM_CLUSTERS; i++) {
      const theta = (i / NUM_CLUSTERS) * Math.PI * 2;
      const phi = Math.acos(1 - 2 * ((i % 4) / 4 + 0.125));
      const r = 0.8 + Math.random() * 0.4;
      
      const center = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * r,
        Math.cos(phi) * r * 0.85,
        Math.sin(phi) * Math.sin(theta) * r
      );
      
      const fragmentDir = center.clone().normalize();
      fragmentDir.x += (Math.random() - 0.5) * 0.5;
      fragmentDir.y += (Math.random() - 0.5) * 0.5;
      fragmentDir.z += (Math.random() - 0.5) * 0.5;
      fragmentDir.normalize();
      
      clusterList.push({
        center: center.clone(),
        baseCenter: center.clone(),
        fragmentDirection: fragmentDir,
      });
    }
    return clusterList;
  }, []);

  useEffect(() => {
    clusters.current = initializeClusters.map(c => ({
      center: c.center.clone(),
      baseCenter: c.baseCenter.clone(),
      fragmentDirection: c.fragmentDirection.clone(),
    }));

    neurons.current = [];
    const initialCount = currentState.current.neuronCount;
    
    for (let i = 0; i < MAX_NEURONS; i++) {
      const clusterId = i % NUM_CLUSTERS;
      const cluster = clusters.current[clusterId];
      
      const localOffset = new THREE.Vector3(
        (Math.random() - 0.5) * 0.6,
        (Math.random() - 0.5) * 0.6,
        (Math.random() - 0.5) * 0.6
      );
      
      const nScale = 1.5;
      const n1 = fbm(noise3D, localOffset.x * nScale, localOffset.y * nScale, localOffset.z * nScale, 3, 2.0, 0.5);
      localOffset.multiplyScalar(1 + n1 * 0.3);
      
      const basePos = cluster.baseCenter.clone().add(localOffset);
      
      const fragmentOffset = cluster.fragmentDirection.clone()
        .multiplyScalar(0.3 + Math.random() * 0.5)
        .add(new THREE.Vector3(
          (Math.random() - 0.5) * 0.3,
          (Math.random() - 0.5) * 0.3,
          (Math.random() - 0.5) * 0.3
        ));
      
      neurons.current.push({
        position: basePos.clone(),
        basePosition: basePos.clone(),
        targetPosition: basePos.clone(),
        velocity: new THREE.Vector3(),
        size: 0.012 + Math.random() * 0.018,
        phase: Math.random() * Math.PI * 2,
        alive: i < initialCount,
        clusterId,
        fragmentOffset,
      });
    }

    synapses.current = [];
    for (let i = 0; i < MAX_CONNECTIONS; i++) {
      synapses.current.push({
        startIdx: 0,
        endIdx: 0,
        strength: 0,
        alive: false,
        pulsePosition: Math.random(),
        broken: false,
      });
    }
  }, [initializeClusters, noise3D]);

  useEffect(() => {
    targetState.current = { ...modeTargets[mode] };
  }, [mode]);

  const synapsePositions = useMemo(() => {
    const arr = new Float32Array(MAX_CONNECTIONS * 6);
    arr.fill(0);
    return arr;
  }, []);
  const synapseColors = useMemo(() => {
    const arr = new Float32Array(MAX_CONNECTIONS * 6);
    arr.fill(0);
    return arr;
  }, []);
  const pulsePositions = useMemo(() => {
    const arr = new Float32Array(MAX_CONNECTIONS * 3);
    arr.fill(0);
    return arr;
  }, []);
  const pulseColors = useMemo(() => {
    const arr = new Float32Array(MAX_CONNECTIONS * 3);
    arr.fill(0);
    return arr;
  }, []);

  useFrame((state, delta) => {
    frameCount.current++;
    const time = state.clock.elapsedTime;
    
    const lerpSpeed = 1.2 * delta;
    currentState.current = lerpState(currentState.current, targetState.current, lerpSpeed);
    const cog = currentState.current;

    if (frameCount.current % 10 === 0 && onStateUpdate) {
      onStateUpdate({ ...cog });
    }

    const fragmentation = cog.fragmentationLevel;
    const clusterPull = cog.clusterStrength;
    const dispersion = cog.dispersionRadius;
    const jitter = cog.jitterIntensity;
    const stability = cog.motionStability;

    for (let i = 0; i < clusters.current.length; i++) {
      const cluster = clusters.current[i];
      const fragmentedCenter = cluster.baseCenter.clone()
        .add(cluster.fragmentDirection.clone().multiplyScalar(fragmentation * 0.8));
      
      cluster.center.lerp(fragmentedCenter, delta * 2);
    }

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.008 * stability;
    }

    if (neuronsRef.current) {
      const targetCount = cog.neuronCount;
      let aliveCount = 0;
      
      for (let i = 0; i < neurons.current.length; i++) {
        const neuron = neurons.current[i];
        
        if (i < targetCount && !neuron.alive) {
          neuron.alive = true;
        } else if (i >= targetCount && neuron.alive) {
          neuron.alive = false;
        }
        
        if (!neuron.alive) {
          dummy.position.set(0, 0, 0);
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          neuronsRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }
        
        aliveCount++;
        const cluster = clusters.current[neuron.clusterId];
        
        const clusteredPos = cluster.center.clone().add(
          neuron.basePosition.clone().sub(cluster.baseCenter).multiplyScalar(1 - clusterPull * 0.5)
        );
        
        const fragmentedPos = clusteredPos.clone().add(
          neuron.fragmentOffset.clone().multiplyScalar(fragmentation * dispersion)
        );
        
        neuron.targetPosition.copy(fragmentedPos);
        
        const toTarget = neuron.targetPosition.clone().sub(neuron.position);
        const springForce = toTarget.multiplyScalar(3 * stability);
        
        neuron.velocity.add(springForce.multiplyScalar(delta));
        neuron.velocity.multiplyScalar(0.92);
        
        const jitterForce = new THREE.Vector3(
          Math.sin(time * 15 + neuron.phase) * jitter,
          Math.cos(time * 13 + neuron.phase * 1.3) * jitter,
          Math.sin(time * 11 + neuron.phase * 0.7) * jitter
        );
        
        const noiseJitter = fbm(
          noise3D,
          neuron.position.x + time * 0.5,
          neuron.position.y + time * 0.3,
          neuron.position.z + time * 0.4,
          2, 2.0, 0.5
        ) * cog.noiseAmplitude * 0.15;
        
        jitterForce.multiplyScalar(1 - stability);
        jitterForce.x += noiseJitter;
        jitterForce.y += noiseJitter * 0.7;
        jitterForce.z += noiseJitter * 0.8;
        
        neuron.position.add(neuron.velocity.clone().multiplyScalar(delta));
        neuron.position.add(jitterForce.multiplyScalar(delta * 60));
        
        dummy.position.copy(neuron.position);
        
        const pulse = Math.sin(time * cog.signalSpeed * 4 + neuron.phase) * 0.5 + 0.5;
        const sizeScale = 1 + pulse * 0.3 * (1 - stability * 0.5);
        dummy.scale.setScalar(neuron.size * sizeScale);
        
        dummy.updateMatrix();
        neuronsRef.current.setMatrixAt(i, dummy.matrix);
      }
      
      neuronsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (synapsesRef.current && frameCount.current % 5 === 0) {
      const connectionIntegrity = cog.connectionIntegrity;
      const targetConnections = Math.floor(MAX_CONNECTIONS * cog.connectionDensity);
      
      let connIdx = 0;
      const aliveNeurons = neurons.current
        .map((n, idx) => ({ n, idx }))
        .filter(({ n }) => n.alive);
      
      for (let i = 0; i < aliveNeurons.length && connIdx < targetConnections; i++) {
        const { n: neuron, idx: nIdx } = aliveNeurons[i];
        
        for (let j = i + 1; j < aliveNeurons.length && connIdx < targetConnections; j++) {
          const { n: other, idx: oIdx } = aliveNeurons[j];
          const dist = neuron.position.distanceTo(other.position);
          
          const maxDist = 0.3 + cog.branchingFactor * 0.4;
          if (dist < maxDist && dist > 0.05) {
            const synapse = synapses.current[connIdx];
            synapse.startIdx = nIdx;
            synapse.endIdx = oIdx;
            synapse.alive = true;
            
            const breakChance = (1 - connectionIntegrity) * fragmentation;
            synapse.broken = Math.random() < breakChance;
            
            synapse.strength = connectionIntegrity * (1 - dist / maxDist);
            connIdx++;
            
            if (connIdx >= targetConnections) break;
          }
        }
      }
      
      for (let i = connIdx; i < MAX_CONNECTIONS; i++) {
        synapses.current[i].alive = false;
      }
    }

    if (synapsesRef.current) {
      const coherence = cog.signalCoherence;
      
      for (let i = 0; i < synapses.current.length; i++) {
        const synapse = synapses.current[i];
        
        if (!synapse.alive || synapse.broken) {
          for (let j = 0; j < 6; j++) {
            synapsePositions[i * 6 + j] = 0;
            synapseColors[i * 6 + j] = 0;
          }
          for (let j = 0; j < 3; j++) {
            pulsePositions[i * 3 + j] = 0;
            pulseColors[i * 3 + j] = 0;
          }
          continue;
        }
        
        const startNeuron = neurons.current[synapse.startIdx];
        const endNeuron = neurons.current[synapse.endIdx];
        
        if (!startNeuron?.alive || !endNeuron?.alive) {
          synapse.alive = false;
          continue;
        }
        
        synapsePositions[i * 6] = startNeuron.position.x;
        synapsePositions[i * 6 + 1] = startNeuron.position.y;
        synapsePositions[i * 6 + 2] = startNeuron.position.z;
        synapsePositions[i * 6 + 3] = endNeuron.position.x;
        synapsePositions[i * 6 + 4] = endNeuron.position.y;
        synapsePositions[i * 6 + 5] = endNeuron.position.z;
        
        const intensity = synapse.strength * 0.8;
        const pulse = Math.sin(time * cog.signalSpeed * 2 + i * 0.1) * 0.3 + 0.7;
        
        synapseColors[i * 6] = 0.1 * intensity * pulse;
        synapseColors[i * 6 + 1] = 0.6 * intensity * pulse;
        synapseColors[i * 6 + 2] = 0.9 * intensity * pulse;
        synapseColors[i * 6 + 3] = 0.05 * intensity * pulse;
        synapseColors[i * 6 + 4] = 0.3 * intensity * pulse;
        synapseColors[i * 6 + 5] = 0.6 * intensity * pulse;
        
        const direction = coherence > 0.5 ? 1 : (Math.sin(time + i) > 0 ? 1 : -1);
        synapse.pulsePosition += delta * cog.signalSpeed * direction * 0.8;
        if (synapse.pulsePosition > 1) synapse.pulsePosition = 0;
        if (synapse.pulsePosition < 0) synapse.pulsePosition = 1;
        
        const pulseT = synapse.pulsePosition;
        const pulsePos = startNeuron.position.clone().lerp(endNeuron.position, pulseT);
        pulsePositions[i * 3] = pulsePos.x;
        pulsePositions[i * 3 + 1] = pulsePos.y;
        pulsePositions[i * 3 + 2] = pulsePos.z;
        
        const pulseBrightness = synapse.strength;
        pulseColors[i * 3] = 0.3 * pulseBrightness;
        pulseColors[i * 3 + 1] = 0.85 * pulseBrightness;
        pulseColors[i * 3 + 2] = 1.0 * pulseBrightness;
      }
      
      (synapsesRef.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (synapsesRef.current.geometry.attributes.color as THREE.BufferAttribute).needsUpdate = true;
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
        <sphereGeometry args={[0.4, 32, 32]} />
        <meshBasicMaterial
          color="#001122"
          transparent
          opacity={0.03}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      
      <instancedMesh ref={neuronsRef} args={[undefined, undefined, MAX_NEURONS]}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial
          color="#00bbff"
          transparent
          opacity={0.85}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
      
      <lineSegments ref={synapsesRef} geometry={synapseGeometry}>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.5}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>
      
      <points ref={pulsesRef} geometry={pulseGeometry}>
        <pointsMaterial
          vertexColors
          size={0.04}
          transparent
          opacity={0.9}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
