"use client";

import { useRef, useMemo, useEffect } from "react";

import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface NeuralBrainProps {
  mode: "calm" | "focus" | "stress" | "learning";
  nodeCount?: number;
}

const modeColors = {
  calm: { 
    primary: new THREE.Color("#00d4ff"), 
    secondary: new THREE.Color("#0088ff"),
    core: new THREE.Color("#00ffff"),
    glow: 1.0 
  },
  focus: { 
    primary: new THREE.Color("#ffffff"), 
    secondary: new THREE.Color("#aaddff"),
    core: new THREE.Color("#ffffff"),
    glow: 1.2 
  },
  stress: { 
    primary: new THREE.Color("#ff4466"), 
    secondary: new THREE.Color("#ff8844"),
    core: new THREE.Color("#ff6666"),
    glow: 1.5 
  },
  learning: { 
    primary: new THREE.Color("#ffd700"), 
    secondary: new THREE.Color("#ffaa00"),
    core: new THREE.Color("#ffee66"),
    glow: 1.1 
  },
};

const modeParams = {
  calm: { speed: 0.2, noise: 0.08, pulseFreq: 0.3 },
  focus: { speed: 0.4, noise: 0.04, pulseFreq: 0.6 },
  stress: { speed: 1.2, noise: 0.25, pulseFreq: 2.0 },
  learning: { speed: 0.6, noise: 0.12, pulseFreq: 0.9 },
};

function createBrainShape(theta: number, phi: number, baseRadius: number): THREE.Vector3 {
  const hemisphereOffset = Math.sin(phi * 2) * 0.15;
  const frontalBulge = Math.cos(theta) * Math.sin(phi) * 0.1;
  const temporalBulge = Math.abs(Math.sin(theta * 2)) * Math.sin(phi) * 0.08;
  
  const r = baseRadius * (1 + hemisphereOffset + frontalBulge + temporalBulge);
  
  return new THREE.Vector3(
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi) * 0.9,
    r * Math.sin(phi) * Math.sin(theta)
  );
}

function NeuralNodes({ mode, nodeCount = 4000 }: NeuralBrainProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const colors = modeColors[mode];
  const params = modeParams[mode];

  const { basePositions, scales, phases } = useMemo(() => {
    const positions: THREE.Vector3[] = [];
    const scalesArr = new Float32Array(nodeCount);
    const phasesArr = new Float32Array(nodeCount);
    
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    
    for (let i = 0; i < nodeCount; i++) {
      const t = i / nodeCount;
      const theta = 2 * Math.PI * i / goldenRatio;
      const phi = Math.acos(1 - 2 * t);
      
      const jitterTheta = theta + (Math.random() - 0.5) * 0.1;
      const jitterPhi = phi + (Math.random() - 0.5) * 0.05;
      
      const baseRadius = 1.8 + Math.random() * 0.4;
      const pos = createBrainShape(jitterTheta, jitterPhi, baseRadius);
      
      const layerNoise = Math.random() * 0.15 - 0.075;
      pos.multiplyScalar(1 + layerNoise);
      
      positions.push(pos);
      scalesArr[i] = 0.015 + Math.random() * 0.025;
      phasesArr[i] = Math.random() * Math.PI * 2;
    }

    return { basePositions: positions, scales: scalesArr, phases: phasesArr };
  }, [nodeCount]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const colorArray = useMemo(() => {
    const arr = new Float32Array(nodeCount * 3);

    for (let i = 0; i < nodeCount; i++) {
      const pos = basePositions[i];
      const distFromCenter = pos.length() / 2.2;
      const heightFactor = (pos.y + 2) / 4;
      
      const t = distFromCenter * 0.5 + heightFactor * 0.3 + Math.random() * 0.2;
      const col = colors.primary.clone().lerp(colors.secondary, Math.min(1, t));
      
      if (Math.random() < 0.05) {
        col.lerp(colors.core, 0.7);
      }
      
      arr[i * 3] = col.r;
      arr[i * 3 + 1] = col.g;
      arr[i * 3 + 2] = col.b;
    }
    return arr;
  }, [nodeCount, colors, basePositions]);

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
      const phase = phases[i];
      
      const wave1 = Math.sin(time * params.speed + phase) * params.noise;
      const wave2 = Math.cos(time * params.speed * 0.7 + phase * 1.3) * params.noise * 0.5;
      const wave3 = Math.sin(time * params.speed * 1.3 + phase * 0.7) * params.noise * 0.3;
      
      const noise = wave1 + wave2 + wave3;

      dummy.position.set(
        base.x * (1 + noise * 0.1),
        base.y * (1 + noise * 0.1),
        base.z * (1 + noise * 0.1)
      );

      const basePulse = Math.sin(time * params.pulseFreq + phase) * 0.5 + 0.5;
      const scalePulse = 1 + basePulse * 0.4 * colors.glow;
      dummy.scale.setScalar(scales[i] * scalePulse);
      
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, nodeCount]}>
      <sphereGeometry args={[1, 12, 12]} />
      <meshBasicMaterial
        vertexColors
        transparent
        opacity={0.95}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

function NeuralConnections({ mode, count = 400 }: { mode: string; count?: number }) {
  const linesRef = useRef<THREE.LineSegments>(null);
  const colors = modeColors[mode as keyof typeof modeColors];
  const params = modeParams[mode as keyof typeof modeParams];

  const { geometry, connectionData } = useMemo(() => {
    const posArray = new Float32Array(count * 6);
    const colArray = new Float32Array(count * 6);
    const connections: { start: THREE.Vector3; end: THREE.Vector3; phase: number }[] = [];

    for (let i = 0; i < count; i++) {
      const t1 = Math.random();
      const theta1 = Math.random() * Math.PI * 2;
      const phi1 = Math.acos(1 - 2 * t1);
      const start = createBrainShape(theta1, phi1, 1.8 + Math.random() * 0.3);
      
      const angleOffset = 0.2 + Math.random() * 0.4;
      const theta2 = theta1 + (Math.random() - 0.5) * angleOffset;
      const phi2 = phi1 + (Math.random() - 0.5) * angleOffset * 0.5;
      const end = createBrainShape(theta2, phi2, 1.8 + Math.random() * 0.3);

      posArray[i * 6] = start.x;
      posArray[i * 6 + 1] = start.y;
      posArray[i * 6 + 2] = start.z;
      posArray[i * 6 + 3] = end.x;
      posArray[i * 6 + 4] = end.y;
      posArray[i * 6 + 5] = end.z;

      connections.push({ start: start.clone(), end: end.clone(), phase: Math.random() * Math.PI * 2 });

      const col = colors.primary.clone().lerp(colors.secondary, Math.random() * 0.5);
      colArray[i * 6] = col.r;
      colArray[i * 6 + 1] = col.g;
      colArray[i * 6 + 2] = col.b;
      colArray[i * 6 + 3] = col.r * 0.3;
      colArray[i * 6 + 4] = col.g * 0.3;
      colArray[i * 6 + 5] = col.b * 0.3;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colArray, 3));

    return { geometry: geo, connectionData: connections };
  }, [count, colors]);

  useFrame((state) => {
    if (!linesRef.current) return;
    const time = state.clock.elapsedTime;
    const positions = linesRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const colorsAttr = linesRef.current.geometry.attributes.color as THREE.BufferAttribute;

    for (let i = 0; i < count; i++) {
      const { start, end, phase } = connectionData[i];
      const pulse = Math.sin(time * params.pulseFreq * 1.5 + phase) * 0.5 + 0.5;
      const breathe = 1 + Math.sin(time * params.speed + phase) * 0.02;

      positions.array[i * 6] = start.x * breathe;
      positions.array[i * 6 + 1] = start.y * breathe;
      positions.array[i * 6 + 2] = start.z * breathe;
      positions.array[i * 6 + 3] = end.x * breathe;
      positions.array[i * 6 + 4] = end.y * breathe;
      positions.array[i * 6 + 5] = end.z * breathe;

      const intensity = 0.3 + pulse * 0.7;
      const col = colors.primary.clone().lerp(colors.core, pulse * 0.3);
      colorsAttr.array[i * 6] = col.r * intensity;
      colorsAttr.array[i * 6 + 1] = col.g * intensity;
      colorsAttr.array[i * 6 + 2] = col.b * intensity;
      colorsAttr.array[i * 6 + 3] = col.r * intensity * 0.3;
      colorsAttr.array[i * 6 + 4] = col.g * intensity * 0.3;
      colorsAttr.array[i * 6 + 5] = col.b * intensity * 0.3;
    }
    positions.needsUpdate = true;
    colorsAttr.needsUpdate = true;
  });

  return (
    <lineSegments ref={linesRef} geometry={geometry}>
      <lineBasicMaterial
        vertexColors
        transparent
        opacity={0.6}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </lineSegments>
  );
}

function CoreGlow({ mode }: { mode: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const colors = modeColors[mode as keyof typeof modeColors];
  const params = modeParams[mode as keyof typeof modeParams];

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;
    const pulse = Math.sin(time * params.pulseFreq * 0.5) * 0.1 + 1;
    meshRef.current.scale.setScalar(pulse);
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.8, 32, 32]} />
      <meshBasicMaterial
        color={colors.core}
        transparent
        opacity={0.08}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

function FloatingOrbs({ mode }: { mode: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const colors = modeColors[mode as keyof typeof modeColors];
  const params = modeParams[mode as keyof typeof modeParams];
  
  const orbs = useMemo(() => {
    return Array.from({ length: 30 }, () => ({
      theta: Math.random() * Math.PI * 2,
      phi: Math.acos(2 * Math.random() - 1),
      radius: 2.5 + Math.random() * 1,
      speed: 0.3 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      size: 0.02 + Math.random() * 0.03,
    }));
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.elapsedTime;

    groupRef.current.children.forEach((child, i) => {
      const orb = orbs[i];
      const t = time * orb.speed * params.speed;
      
      const theta = orb.theta + t * 0.3;
      const phi = orb.phi + Math.sin(t + orb.phase) * 0.1;
      const r = orb.radius + Math.sin(t * 2 + orb.phase) * 0.2;

      child.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
      );

      const pulse = Math.sin(time * params.pulseFreq + orb.phase) * 0.5 + 0.5;
      child.scale.setScalar(orb.size * (1 + pulse * 0.5));
    });
  });

  return (
    <group ref={groupRef}>
      {orbs.map((orb, i) => (
        <mesh key={i}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial
            color={i % 3 === 0 ? colors.core : colors.primary}
            transparent
            opacity={0.9}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export function NeuralBrain({ mode, nodeCount = 4000 }: NeuralBrainProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.03;
    }
  });

  return (
    <group ref={groupRef}>
      <CoreGlow mode={mode} />
      <NeuralNodes mode={mode} nodeCount={nodeCount} />
      <NeuralConnections mode={mode} count={500} />
      <FloatingOrbs mode={mode} />
    </group>
  );
}

