"use client";

import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CognitiveState, CognitiveMode, modeTargets, lerpState } from "@/lib/cognitive-state";

interface NeuralBrainProps {
  mode: CognitiveMode;
  onStateUpdate?: (state: CognitiveState) => void;
}

const PARTICLE_COUNT = 4000;

function generateBrainPositions(): THREE.Vector3[] {
  const positions: THREE.Vector3[] = [];
  const halfCount = PARTICLE_COUNT / 2;

  for (let h = 0; h < 2; h++) {
    const side = h === 0 ? 1 : -1;

    for (let i = 0; i < halfCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const w = Math.random();

      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const r = Math.cbrt(w);

      let x = r * Math.sin(phi) * Math.cos(theta);
      let y = r * Math.cos(phi);
      let z = r * Math.sin(phi) * Math.sin(theta);

      x = Math.abs(x) * 0.5 + 0.08;
      x *= side;

      y *= 0.55;
      z *= 0.7;

      const frontalBulge = Math.max(0, 0.3 - z) * 0.4 * (1 - Math.abs(y) * 0.8);
      z -= frontalBulge;

      const yFromCenter = Math.abs(y);
      const topBulge = Math.max(0, 0.4 - yFromCenter) * 0.15;
      y += y > 0 ? topBulge : 0;

      const temporalDrop = Math.max(0, -y - 0.2) * Math.max(0, -z) * 0.3;
      y -= temporalDrop;

      const dist = Math.sqrt(x * x + y * y + z * z);
      if (dist > 0) {
        const surface = 0.85 + Math.random() * 0.15;
        const targetDist = surface * 0.9;
        if (dist > targetDist * 0.3) {
          const blend = 0.7 + Math.random() * 0.3;
          const newDist = dist * (1 - blend) + targetDist * blend;
          const scale = newDist / dist;
          x *= scale;
          y *= scale;
          z *= scale;
        }
      }

      const gyriNoise = Math.sin(x * 15) * Math.sin(y * 12) * Math.sin(z * 10) * 0.03;
      x += gyriNoise;
      y += gyriNoise * 0.5;
      z += gyriNoise;

      positions.push(new THREE.Vector3(x, y, z));
    }
  }

  const fissureCount = 200;
  for (let i = 0; i < fissureCount; i++) {
    const t = Math.random();
    const y = (t - 0.5) * 0.8;
    const z = (Math.random() - 0.5) * 1.2;
    const x = (Math.random() - 0.5) * 0.06;
    
    if (positions.length < PARTICLE_COUNT + fissureCount) {
      positions.push(new THREE.Vector3(x, y, z));
    }
  }

  return positions.slice(0, PARTICLE_COUNT);
}

export function NeuralBrain({ mode, onStateUpdate }: NeuralBrainProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  
  const currentState = useRef<CognitiveState>({ ...modeTargets.calm });
  const targetState = useRef<CognitiveState>({ ...modeTargets[mode] });
  
  const currentPositions = useRef<THREE.Vector3[]>([]);

  const basePositions = useMemo(() => generateBrainPositions(), []);

  const clusterOffsets = useMemo(() => {
    const offsets: THREE.Vector3[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const clusterAngle = Math.floor(Math.random() * 8) * (Math.PI / 4);
      const clusterDist = 0.15 + Math.random() * 0.25;
      offsets.push(new THREE.Vector3(
        Math.cos(clusterAngle) * clusterDist,
        (Math.random() - 0.5) * 0.15,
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
    if (currentPositions.current.length === 0) {
      currentPositions.current = basePositions.map(p => p.clone());
    }
  }, [basePositions]);

  useEffect(() => {
    targetState.current = { ...modeTargets[mode] };
  }, [mode]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    
    currentState.current = lerpState(currentState.current, targetState.current, delta * 0.8);
    const s = currentState.current;

    if (onStateUpdate) {
      onStateUpdate({ ...s });
    }

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.03;
    }

    if (!meshRef.current) return;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const base = basePositions[i];
      const phase = phases[i];
      const clusterOff = clusterOffsets[i];

      const breathe = Math.sin(time * 0.4 + phase * 0.3) * 0.015;

      const clumpX = clusterOff.x * s.clumpiness;
      const clumpY = clusterOff.y * s.clumpiness;
      const clumpZ = clusterOff.z * s.clumpiness;

      const spreadX = base.x * s.spread;
      const spreadY = base.y * s.spread * 0.5;
      const spreadZ = base.z * s.spread;

      const scale = s.scale + breathe;

      const targetX = base.x * scale + clumpX + spreadX;
      const targetY = base.y * scale + clumpY + spreadY;
      const targetZ = base.z * scale + clumpZ + spreadZ;

      if (!currentPositions.current[i]) {
        currentPositions.current[i] = new THREE.Vector3(targetX, targetY, targetZ);
      }

      const pos = currentPositions.current[i];
      pos.x += (targetX - pos.x) * delta * 1.5;
      pos.y += (targetY - pos.y) * delta * 1.5;
      pos.z += (targetZ - pos.z) * delta * 1.5;

      dummy.position.copy(pos);

      const pulse = Math.sin(time * 0.5 + phase) * 0.15 + 0.85;
      const size = 0.013 * pulse;
      dummy.scale.setScalar(size);

      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={groupRef} rotation={[0.1, 0, 0]}>
      <instancedMesh ref={meshRef} args={[undefined, undefined, PARTICLE_COUNT]}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial
          color="#00ccff"
          transparent
          opacity={0.85}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}
