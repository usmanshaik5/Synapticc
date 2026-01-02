"use client";

import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CognitiveState, CognitiveMode, modeTargets, lerpState, modeColors } from "@/lib/cognitive-state";

interface NeuralBrainProps {
  mode: CognitiveMode;
  onStateUpdate?: (state: CognitiveState) => void;
}

const PARTICLE_COUNT = 5000;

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

  return positions.slice(0, PARTICLE_COUNT);
}

export function NeuralBrain({ mode, onStateUpdate }: NeuralBrainProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);
  
  const currentState = useRef<CognitiveState>({ ...modeTargets.calm });
  const targetState = useRef<CognitiveState>({ ...modeTargets[mode] });
  const currentColor = useRef(new THREE.Color(modeColors.calm));
  const targetColor = useRef(new THREE.Color(modeColors[mode]));
  
  const currentPositions = useRef<THREE.Vector3[]>([]);

  const basePositions = useMemo(() => generateBrainPositions(), []);

  const particleData = useMemo(() => {
    return Array.from({ length: PARTICLE_COUNT }, () => ({
      phase: Math.random() * Math.PI * 2,
      orbitRadius: 0.05 + Math.random() * 0.2,
      orbitSpeed: 0.3 + Math.random() * 2,
      orbitPhase: Math.random() * Math.PI * 2,
      waveOffset: Math.random() * Math.PI * 2,
      chaosOffset: new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2
      ),
      clusterDir: new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() - 0.5
      ).normalize().multiplyScalar(0.3 + Math.random() * 0.4),
    }));
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (currentPositions.current.length === 0) {
      currentPositions.current = basePositions.map(p => p.clone());
    }
  }, [basePositions]);

  useEffect(() => {
    targetState.current = { ...modeTargets[mode] };
    targetColor.current = new THREE.Color(modeColors[mode]);
  }, [mode]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    
    currentState.current = lerpState(currentState.current, targetState.current, delta * 2.5);
    const s = currentState.current;

    currentColor.current.lerp(targetColor.current, delta * 3);
    if (materialRef.current) {
      materialRef.current.color.copy(currentColor.current);
      materialRef.current.opacity = 0.6 + s.glow * 0.4;
    }

    if (onStateUpdate) {
      onStateUpdate({ ...s });
    }

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * (0.02 + s.chaos * 0.05);
    }

    if (!meshRef.current) return;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const base = basePositions[i];
      const data = particleData[i];

      const breathe = Math.sin(time * (0.3 + s.pulse * 0.5) + data.phase) * 0.03 * (0.5 + s.pulse);

      const waveX = Math.sin(time * 0.8 + data.waveOffset + base.y * 5) * 0.08 * s.wave;
      const waveY = Math.cos(time * 0.6 + data.waveOffset + base.x * 4) * 0.05 * s.wave;
      const waveZ = Math.sin(time * 0.7 + data.waveOffset + base.z * 6) * 0.06 * s.wave;

      const orbitAngle = time * data.orbitSpeed + data.orbitPhase;
      const orbitX = Math.cos(orbitAngle) * data.orbitRadius * s.orbit;
      const orbitY = Math.sin(orbitAngle * 0.7) * data.orbitRadius * s.orbit * 0.6;
      const orbitZ = Math.sin(orbitAngle) * data.orbitRadius * s.orbit;

      const chaosTime = time * (1 + s.chaos);
      const chaosX = Math.sin(chaosTime * 2.3 + data.chaosOffset.x * 10) * 0.15 * s.chaos;
      const chaosY = Math.cos(chaosTime * 1.7 + data.chaosOffset.y * 10) * 0.12 * s.chaos;
      const chaosZ = Math.sin(chaosTime * 1.9 + data.chaosOffset.z * 10) * 0.14 * s.chaos;

      const clumpX = data.clusterDir.x * s.clumpiness;
      const clumpY = data.clusterDir.y * s.clumpiness;
      const clumpZ = data.clusterDir.z * s.clumpiness;

      const spreadX = base.x * s.spread;
      const spreadY = base.y * s.spread * 0.6;
      const spreadZ = base.z * s.spread;

      const scale = s.scale + breathe;

      const targetX = base.x * scale + spreadX + clumpX + orbitX + waveX + chaosX;
      const targetY = base.y * scale + spreadY + clumpY + orbitY + waveY + chaosY;
      const targetZ = base.z * scale + spreadZ + clumpZ + orbitZ + waveZ + chaosZ;

      if (!currentPositions.current[i]) {
        currentPositions.current[i] = new THREE.Vector3(targetX, targetY, targetZ);
      }

      const pos = currentPositions.current[i];
      const lerpSpeed = 4;
      pos.x += (targetX - pos.x) * delta * lerpSpeed;
      pos.y += (targetY - pos.y) * delta * lerpSpeed;
      pos.z += (targetZ - pos.z) * delta * lerpSpeed;

      dummy.position.copy(pos);

      const pulseAmt = Math.sin(time * (0.8 + s.pulse * 2) + data.phase) * 0.3 * s.pulse + 1;
      const size = 0.012 * pulseAmt * (0.8 + s.glow * 0.4);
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
          ref={materialRef}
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
