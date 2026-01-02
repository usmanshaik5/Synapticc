"use client";

import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

interface NeuralBrainProps {
  mode: "calm" | "focus" | "stress" | "learning";
  nodeCount?: number;
}

const modeColors = {
  calm: { primary: "#00d4ff", secondary: "#0066ff", glow: 0.6 },
  focus: { primary: "#ffffff", secondary: "#00ffff", glow: 0.9 },
  stress: { primary: "#ff4444", secondary: "#ff8800", glow: 1.2 },
  learning: { primary: "#ffd700", secondary: "#ff6b00", glow: 0.8 },
};

const modeParams = {
  calm: { speed: 0.3, noise: 0.1, pulseFreq: 0.5 },
  focus: { speed: 0.5, noise: 0.05, pulseFreq: 1.0 },
  stress: { speed: 1.5, noise: 0.4, pulseFreq: 3.0 },
  learning: { speed: 0.7, noise: 0.2, pulseFreq: 1.5 },
};

function NeuralNodes({ mode, nodeCount = 3000 }: NeuralBrainProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const colors = modeColors[mode];
  const params = modeParams[mode];

  const { positions, scales, basePositions } = useMemo(() => {
    const pos = new Float32Array(nodeCount * 3);
    const scl = new Float32Array(nodeCount);
    const basePosArray: THREE.Vector3[] = [];

    for (let i = 0; i < nodeCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 2 + Math.random() * 0.5;

      const brainScale = 1 + 0.3 * Math.sin(phi * 3) * Math.cos(theta * 2);
      const finalR = r * brainScale;

      const x = finalR * Math.sin(phi) * Math.cos(theta);
      const y = finalR * Math.sin(phi) * Math.sin(theta) * 0.8;
      const z = finalR * Math.cos(phi);

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      scl[i] = 0.02 + Math.random() * 0.03;
      basePosArray.push(new THREE.Vector3(x, y, z));
    }

    return { positions: pos, scales: scl, basePositions: basePosArray };
  }, [nodeCount]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorArray = useMemo(() => {
    const arr = new Float32Array(nodeCount * 3);
    const primary = new THREE.Color(colors.primary);
    const secondary = new THREE.Color(colors.secondary);

    for (let i = 0; i < nodeCount; i++) {
      const t = Math.random();
      const col = primary.clone().lerp(secondary, t);
      arr[i * 3] = col.r;
      arr[i * 3 + 1] = col.g;
      arr[i * 3 + 2] = col.b;
    }
    return arr;
  }, [nodeCount, colors]);

  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.geometry.setAttribute(
        "color",
        new THREE.InstancedBufferAttribute(colorArray, 3)
      );
    }
  }, [colorArray]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;

    for (let i = 0; i < nodeCount; i++) {
      const base = basePositions[i];
      const noise =
        Math.sin(time * params.speed + i * 0.1) * params.noise +
        Math.cos(time * params.speed * 0.7 + i * 0.05) * params.noise * 0.5;

      dummy.position.set(
        base.x + noise * base.x * 0.1,
        base.y + noise * base.y * 0.1,
        base.z + noise * base.z * 0.1
      );

      const pulse =
        1 + Math.sin(time * params.pulseFreq + i * 0.2) * 0.3 * colors.glow;
      dummy.scale.setScalar(scales[i] * pulse);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, nodeCount]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial
        vertexColors
        transparent
        opacity={0.9}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

function Synapses({ mode, count = 500 }: { mode: string; count?: number }) {
  const linesRef = useRef<THREE.LineSegments>(null);
  const colors = modeColors[mode as keyof typeof modeColors];
  const params = modeParams[mode as keyof typeof modeParams];

  const { geometry, basePositions } = useMemo(() => {
    const posArray = new Float32Array(count * 6);
    const colArray = new Float32Array(count * 6);
    const basePosArr: { start: THREE.Vector3; end: THREE.Vector3 }[] = [];
    const primary = new THREE.Color(colors.primary);
    const secondary = new THREE.Color(colors.secondary);

    for (let i = 0; i < count; i++) {
      const theta1 = Math.random() * Math.PI * 2;
      const phi1 = Math.acos(2 * Math.random() - 1);
      const r1 = 2 + Math.random() * 0.4;

      const start = new THREE.Vector3(
        r1 * Math.sin(phi1) * Math.cos(theta1),
        r1 * Math.sin(phi1) * Math.sin(theta1) * 0.8,
        r1 * Math.cos(phi1)
      );

      const angle = Math.random() * 0.5;
      const theta2 = theta1 + (Math.random() - 0.5) * angle;
      const phi2 = phi1 + (Math.random() - 0.5) * angle;
      const r2 = r1 + (Math.random() - 0.5) * 0.3;

      const end = new THREE.Vector3(
        r2 * Math.sin(phi2) * Math.cos(theta2),
        r2 * Math.sin(phi2) * Math.sin(theta2) * 0.8,
        r2 * Math.cos(phi2)
      );

      posArray[i * 6] = start.x;
      posArray[i * 6 + 1] = start.y;
      posArray[i * 6 + 2] = start.z;
      posArray[i * 6 + 3] = end.x;
      posArray[i * 6 + 4] = end.y;
      posArray[i * 6 + 5] = end.z;

      basePosArr.push({ start: start.clone(), end: end.clone() });

      const col = primary.clone().lerp(secondary, Math.random());
      colArray[i * 6] = col.r;
      colArray[i * 6 + 1] = col.g;
      colArray[i * 6 + 2] = col.b;
      colArray[i * 6 + 3] = col.r * 0.5;
      colArray[i * 6 + 4] = col.g * 0.5;
      colArray[i * 6 + 5] = col.b * 0.5;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colArray, 3));

    return { geometry: geo, basePositions: basePosArr };
  }, [count, colors]);

  useFrame((state) => {
    if (!linesRef.current) return;
    const time = state.clock.elapsedTime;
    const positions = linesRef.current.geometry.attributes
      .position as THREE.BufferAttribute;

    for (let i = 0; i < count; i++) {
      const { start, end } = basePositions[i];
      const pulse =
        Math.sin(time * params.pulseFreq * 2 + i * 0.3) * 0.02 * colors.glow;

      positions.array[i * 6] = start.x * (1 + pulse);
      positions.array[i * 6 + 1] = start.y * (1 + pulse);
      positions.array[i * 6 + 2] = start.z * (1 + pulse);
      positions.array[i * 6 + 3] = end.x * (1 + pulse);
      positions.array[i * 6 + 4] = end.y * (1 + pulse);
      positions.array[i * 6 + 5] = end.z * (1 + pulse);
    }
    positions.needsUpdate = true;
  });

  return (
    <lineSegments ref={linesRef} geometry={geometry}>
      <lineBasicMaterial
        vertexColors
        transparent
        opacity={0.4}
        toneMapped={false}
      />
    </lineSegments>
  );
}

function ThoughtPulses({ mode }: { mode: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const colors = modeColors[mode as keyof typeof modeColors];
  const params = modeParams[mode as keyof typeof modeParams];
  const pulseCount = 50;

  const pulses = useMemo(() => {
    return Array.from({ length: pulseCount }, () => ({
      theta: Math.random() * Math.PI * 2,
      phi: Math.acos(2 * Math.random() - 1),
      speed: 0.5 + Math.random() * 1.5,
      offset: Math.random() * Math.PI * 2,
      radius: 2 + Math.random() * 0.3,
    }));
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.elapsedTime;

    groupRef.current.children.forEach((child, i) => {
      const pulse = pulses[i];
      const t =
        ((time * pulse.speed * params.speed + pulse.offset) % (Math.PI * 2)) /
        (Math.PI * 2);
      const r = pulse.radius * (0.8 + t * 0.4);

      child.position.set(
        r * Math.sin(pulse.phi) * Math.cos(pulse.theta + t * 2),
        r * Math.sin(pulse.phi) * Math.sin(pulse.theta + t * 2) * 0.8,
        r * Math.cos(pulse.phi)
      );

      const scale = 0.05 * (1 - t * 0.5) * colors.glow;
      child.scale.setScalar(scale);
    });
  });

  return (
    <group ref={groupRef}>
      {pulses.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshBasicMaterial
            color={colors.primary}
            transparent
            opacity={0.8}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export function NeuralBrain({ mode, nodeCount = 3000 }: NeuralBrainProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });

  return (
    <Float speed={1} rotationIntensity={0.1} floatIntensity={0.3}>
      <group ref={groupRef}>
        <NeuralNodes mode={mode} nodeCount={nodeCount} />
        <Synapses mode={mode} count={600} />
        <ThoughtPulses mode={mode} />
      </group>
    </Float>
  );
}
