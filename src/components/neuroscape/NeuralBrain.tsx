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

const MAX_NEURONS = 4000;
const MAX_CONNECTIONS = 600;
const NUM_CLUSTERS = 8;

interface Neuron {
  basePosition: THREE.Vector3;
  currentPosition: THREE.Vector3;
  targetPosition: THREE.Vector3;
  clusterIndex: number;
  size: number;
  phase: number;
  alive: boolean;
  jitterOffset: THREE.Vector3;
}

interface Synapse {
  startIdx: number;
  endIdx: number;
  alive: boolean;
  pulsePos: number;
}

interface Cluster {
  center: THREE.Vector3;
  baseCenter: THREE.Vector3;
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
  
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const synapsePositions = useMemo(() => new Float32Array(MAX_CONNECTIONS * 6), []);
  const synapseColors = useMemo(() => new Float32Array(MAX_CONNECTIONS * 6), []);
  const pulsePositions = useMemo(() => new Float32Array(MAX_CONNECTIONS * 3), []);
  const pulseColors = useMemo(() => new Float32Array(MAX_CONNECTIONS * 3), []);

  const { clusters, neurons, synapses } = useMemo(() => {
    const generateBrainShape = (index: number, total: number): THREE.Vector3 => {
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      const t = index / total;
      const theta = goldenAngle * index;
      const phi = Math.acos(1 - 2 * t);

      const x = Math.sin(phi) * Math.cos(theta);
      const y = Math.cos(phi) * 0.82;
      const z = Math.sin(phi) * Math.sin(theta);

      const nScale = 1.1;
      const n1 = fbm(noise3D, x * nScale, y * nScale, z * nScale, 3, 2.0, 0.5);
      const deformation = 1.0 + n1 * 0.2;
      const frontalBulge = Math.max(0, -z) * Math.sin(phi) * 0.12;
      const r = 1.5 * deformation * (1 + frontalBulge);

      return new THREE.Vector3(x * r, y * r, z * r);
    };

    const clustersArr: Cluster[] = [];
    for (let i = 0; i < NUM_CLUSTERS; i++) {
      const theta = (i / NUM_CLUSTERS) * Math.PI * 2;
      const phi = Math.acos(1 - 2 * ((i + 0.5) / NUM_CLUSTERS));
      const r = 0.8;
      const center = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * r,
        Math.cos(phi) * r * 0.8,
        Math.sin(phi) * Math.sin(theta) * r
      );
      clustersArr.push({ center: center.clone(), baseCenter: center.clone() });
    }

    const neuronsArr: Neuron[] = [];
    for (let i = 0; i < MAX_NEURONS; i++) {
      const basePos = generateBrainShape(i, MAX_NEURONS);
      const clusterIndex = i % NUM_CLUSTERS;
      
      neuronsArr.push({
        basePosition: basePos.clone(),
        currentPosition: basePos.clone(),
        targetPosition: basePos.clone(),
        clusterIndex,
        size: 0.012 + Math.random() * 0.016,
        phase: Math.random() * Math.PI * 2,
        alive: true,
        jitterOffset: new THREE.Vector3(),
      });
    }

    const synapsesArr: Synapse[] = [];
    for (let i = 0; i < MAX_CONNECTIONS; i++) {
      synapsesArr.push({
        startIdx: 0,
        endIdx: 0,
        alive: false,
        pulsePos: Math.random(),
      });
    }

    return { clusters: clustersArr, neurons: neuronsArr, synapses: synapsesArr };
  }, [noise3D]);

  useEffect(() => {
    targetState.current = { ...modeTargets[mode] };
  }, [mode]);

  useFrame((state, delta) => {
    frameCount.current++;
    const time = state.clock.elapsedTime;

    const lerpSpeed = 1.2 * delta;
    currentState.current = lerpState(currentState.current, targetState.current, lerpSpeed);
    const cog = currentState.current;

    if (frameCount.current % 8 === 0 && onStateUpdate) {
      onStateUpdate({ ...cog });
    }

    const fragmentation = cog.fragmentationLevel;
    const clusterPull = cog.clusterStrength;
    const dispersion = cog.dispersionRadius;
    const jitter = cog.jitterIntensity;
    const stability = cog.motionStability;
    const noiseAmp = cog.noiseAmplitude;

    for (let i = 0; i < NUM_CLUSTERS; i++) {
      const cluster = clusters[i];
      const fragmentOffset = new THREE.Vector3(
        Math.sin(time * 0.5 + i * 2) * fragmentation * 0.4,
        Math.cos(time * 0.4 + i * 1.5) * fragmentation * 0.3,
        Math.sin(time * 0.6 + i * 1.8) * fragmentation * 0.4
      );
      cluster.center.copy(cluster.baseCenter).add(fragmentOffset);
    }

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.008;
    }

    if (neuronsRef.current) {
      const targetCount = cog.neuronCount;
      
      for (let i = 0; i < MAX_NEURONS; i++) {
        const neuron = neurons[i];
        neuron.alive = i < targetCount;

        if (!neuron.alive) {
          dummy.position.set(0, 0, 0);
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          neuronsRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }

        const cluster = clusters[neuron.clusterIndex];
        
        const toCluster = cluster.center.clone().sub(neuron.basePosition);
        const pullStrength = clusterPull * 0.5;
        const clusteredPos = neuron.basePosition.clone().add(toCluster.multiplyScalar(pullStrength));
        
        const dispersedPos = clusteredPos.clone().multiplyScalar(dispersion);
        
        neuron.targetPosition.copy(dispersedPos);

        const jitterX = Math.sin(time * (3 + i * 0.01) + neuron.phase) * jitter * 0.15;
        const jitterY = Math.cos(time * (2.7 + i * 0.01) + neuron.phase * 1.1) * jitter * 0.15;
        const jitterZ = Math.sin(time * (2.3 + i * 0.01) + neuron.phase * 0.9) * jitter * 0.15;
        
        neuron.jitterOffset.set(jitterX, jitterY, jitterZ);

        const noiseX = fbm(noise3D, neuron.basePosition.x + time * 0.1, neuron.basePosition.y, neuron.basePosition.z, 2, 2, 0.5) * noiseAmp;
        const noiseY = fbm(noise3D, neuron.basePosition.x, neuron.basePosition.y + time * 0.1, neuron.basePosition.z, 2, 2, 0.5) * noiseAmp;
        const noiseZ = fbm(noise3D, neuron.basePosition.x, neuron.basePosition.y, neuron.basePosition.z + time * 0.1, 2, 2, 0.5) * noiseAmp;

        const lerpFactor = stability * 0.1 + (1 - stability) * 0.3;
        neuron.currentPosition.lerp(neuron.targetPosition, lerpFactor);
        neuron.currentPosition.add(neuron.jitterOffset);
        neuron.currentPosition.x += noiseX;
        neuron.currentPosition.y += noiseY;
        neuron.currentPosition.z += noiseZ;

        dummy.position.copy(neuron.currentPosition);
        
        const pulse = Math.sin(time * cog.signalSpeed * 2 + neuron.phase) * 0.5 + 0.5;
        const sizeVariation = 1 + pulse * 0.3 * (1 - stability * 0.5);
        dummy.scale.setScalar(neuron.size * sizeVariation);

        dummy.updateMatrix();
        neuronsRef.current.setMatrixAt(i, dummy.matrix);
      }
      neuronsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (synapsesRef.current && frameCount.current % 15 === 0) {
      const connectionProb = cog.connectionIntegrity;
      const maxDist = 0.35 + fragmentation * 0.2;
      let connIdx = 0;
      
      const aliveNeurons: number[] = [];
      for (let i = 0; i < neurons.length; i++) {
        if (neurons[i].alive) aliveNeurons.push(i);
      }

      const targetConnections = Math.floor(MAX_CONNECTIONS * cog.connectionDensity);
      
      for (let i = 0; i < aliveNeurons.length && connIdx < targetConnections; i += 3) {
        const idx = aliveNeurons[i];
        const neuron = neurons[idx];
        
        for (let j = i + 1; j < Math.min(i + 20, aliveNeurons.length) && connIdx < targetConnections; j++) {
          const otherIdx = aliveNeurons[j];
          const other = neurons[otherIdx];
          
          const dist = neuron.currentPosition.distanceTo(other.currentPosition);
          if (dist < maxDist && dist > 0.05 && Math.random() < connectionProb) {
            const synapse = synapses[connIdx];
            synapse.startIdx = idx;
            synapse.endIdx = otherIdx;
            synapse.alive = true;
            connIdx++;
          }
        }
      }

      for (let i = connIdx; i < MAX_CONNECTIONS; i++) {
        synapses[i].alive = false;
      }
    }

    if (synapsesRef.current) {
      const coherence = cog.signalCoherence;
      
      for (let i = 0; i < synapses.length; i++) {
        const synapse = synapses[i];
        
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

        const startN = neurons[synapse.startIdx];
        const endN = neurons[synapse.endIdx];

        if (!startN.alive || !endN.alive) {
          synapse.alive = false;
          continue;
        }

        synapsePositions[i * 6] = startN.currentPosition.x;
        synapsePositions[i * 6 + 1] = startN.currentPosition.y;
        synapsePositions[i * 6 + 2] = startN.currentPosition.z;
        synapsePositions[i * 6 + 3] = endN.currentPosition.x;
        synapsePositions[i * 6 + 4] = endN.currentPosition.y;
        synapsePositions[i * 6 + 5] = endN.currentPosition.z;

        const intensity = 0.3 + coherence * 0.5;
        synapseColors[i * 6] = 0;
        synapseColors[i * 6 + 1] = 0.6 * intensity;
        synapseColors[i * 6 + 2] = 0.9 * intensity;
        synapseColors[i * 6 + 3] = 0;
        synapseColors[i * 6 + 4] = 0.4 * intensity;
        synapseColors[i * 6 + 5] = 0.7 * intensity;

        const direction = coherence > 0.5 ? 1 : (Math.random() > 0.5 ? 1 : -1);
        synapse.pulsePos += delta * cog.signalSpeed * 0.4 * direction;
        if (synapse.pulsePos > 1) synapse.pulsePos = 0;
        if (synapse.pulsePos < 0) synapse.pulsePos = 1;

        const pulseT = synapse.pulsePos;
        pulsePositions[i * 3] = startN.currentPosition.x + (endN.currentPosition.x - startN.currentPosition.x) * pulseT;
        pulsePositions[i * 3 + 1] = startN.currentPosition.y + (endN.currentPosition.y - startN.currentPosition.y) * pulseT;
        pulsePositions[i * 3 + 2] = startN.currentPosition.z + (endN.currentPosition.z - startN.currentPosition.z) * pulseT;

        pulseColors[i * 3] = 0.2;
        pulseColors[i * 3 + 1] = 0.85;
        pulseColors[i * 3 + 2] = 1.0;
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
    for (let i = 0; i < MAX_CONNECTIONS * 6; i++) {
      synapsePositions[i] = 0;
      synapseColors[i] = 0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(synapsePositions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(synapseColors, 3));
    return geo;
  }, [synapsePositions, synapseColors]);

  const pulseGeometry = useMemo(() => {
    for (let i = 0; i < MAX_CONNECTIONS * 3; i++) {
      pulsePositions[i] = 0;
      pulseColors[i] = 0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pulsePositions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(pulseColors, 3));
    return geo;
  }, [pulsePositions, pulseColors]);

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[0.4, 24, 24]} />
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
