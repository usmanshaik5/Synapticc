"use client";

import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createNoise3D } from "@/lib/simplex-noise";
import { CognitiveState, CognitiveMode, modeTargets, lerpState } from "@/lib/cognitive-state";

interface NeuralBrainProps {
  mode: CognitiveMode;
  onStateUpdate?: (state: CognitiveState) => void;
}

const PARTICLE_COUNT = 3000;

function generateBrainPosition(i: number, total: number): THREE.Vector3 {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const t = i / total;
  const theta = goldenAngle * i;
  const phi = Math.acos(1 - 2 * t);

  let x = Math.sin(phi) * Math.cos(theta);
  let y = Math.cos(phi);
  let z = Math.sin(phi) * Math.sin(theta);

  const ySquash = 0.75;
  y *= ySquash;

  const hemisphereGap = Math.exp(-Math.pow(x * 8, 2)) * 0.15;
  const frontalBulge = Math.max(0, -z) * Math.sin(phi) * 0.2;
  const temporalBulge = Math.abs(x) * Math.sin(phi * 1.5) * 0.12;
  const occipitalBulge = Math.max(0, z * 0.8) * Math.sin(phi) * 0.1;

  const r = 1.0 + frontalBulge + temporalBulge + occipitalBulge;

  x *= r * (1 + Math.abs(x) * 0.1);
  z *= r;

  if (Math.abs(x) < 0.15) {
    y -= hemisphereGap * (1 - Math.abs(y));
  }

  x += (Math.random() - 0.5) * 0.08;
  y += (Math.random() - 0.5) * 0.08;
  z += (Math.random() - 0.5) * 0.08;

  return new THREE.Vector3(x, y, z);
}

export function NeuralBrain({ mode, onStateUpdate }: NeuralBrainProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  
  const noise3D = useMemo(() => createNoise3D(42), []);
  
  const currentState = useRef<CognitiveState>({ ...modeTargets.calm });
  const targetState = useRef<CognitiveState>({ ...modeTargets[mode] });

  const basePositions = useMemo(() => {
    const positions: THREE.Vector3[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions.push(generateBrainPosition(i, PARTICLE_COUNT));
    }
    return positions;
  }, []);

  const clusterOffsets = useMemo(() => {
    const offsets: THREE.Vector3[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const clusterAngle = Math.floor(Math.random() * 8) * (Math.PI / 4);
      const clusterDist = 0.2 + Math.random() * 0.3;
      offsets.push(new THREE.Vector3(
        Math.cos(clusterAngle) * clusterDist,
        (Math.random() - 0.5) * 0.2,
        Math.sin(clusterAngle) * clusterDist
      ));
    }
    return offsets;
  }, []);

  const phases = useMemo(() => {
    return Array.from({ length: PARTICLE_COUNT }, () => Math.random() * Math.PI * 2);
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    targetState.current = { ...modeTargets[mode] };
  }, [mode]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    
    currentState.current = lerpState(currentState.current, targetState.current, delta * 2);
    const s = currentState.current;

    if (onStateUpdate) {
      onStateUpdate({ ...s });
    }

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.05;
    }

    if (!meshRef.current) return;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const base = basePositions[i];
      const phase = phases[i];
      const clusterOff = clusterOffsets[i];

      const breathe = Math.sin(time * s.speed + phase * 0.5) * 0.02;
      
      const jitterX = Math.sin(time * 8 * s.speed + phase) * s.jitter;
      const jitterY = Math.cos(time * 7 * s.speed + phase * 1.2) * s.jitter;
      const jitterZ = Math.sin(time * 6 * s.speed + phase * 0.8) * s.jitter;

      const clumpX = clusterOff.x * s.clumpiness;
      const clumpY = clusterOff.y * s.clumpiness;
      const clumpZ = clusterOff.z * s.clumpiness;

      const spreadX = base.x * s.spread;
      const spreadY = base.y * s.spread * 0.5;
      const spreadZ = base.z * s.spread;

      const scale = s.scale + breathe;

      dummy.position.set(
        base.x * scale + jitterX + clumpX + spreadX,
        base.y * scale + jitterY + clumpY + spreadY,
        base.z * scale + jitterZ + clumpZ + spreadZ
      );

      const pulse = Math.sin(time * s.speed * 2 + phase) * 0.3 + 0.7;
      const size = 0.012 + pulse * 0.006;
      dummy.scale.setScalar(size);

      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={meshRef} args={[undefined, undefined, PARTICLE_COUNT]}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial
          color="#00ccff"
          transparent
          opacity={0.8}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}
