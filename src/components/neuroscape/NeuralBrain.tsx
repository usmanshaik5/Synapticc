"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface NeuralBrainProps {
  mode: "calm" | "focus" | "stress" | "learning";
  showSynapses?: boolean;
  showPulses?: boolean;
}

const modeConfigs = {
  calm: { 
    primary: new THREE.Color("#00d4ff"),
    secondary: new THREE.Color("#0099aa"),
    accent: new THREE.Color("#66ffff"),
    violet: new THREE.Color("#8866ff"),
    speed: 0.15,
    pulseSpeed: 0.4,
  },
  focus: { 
    primary: new THREE.Color("#ffffff"),
    secondary: new THREE.Color("#aaddff"),
    accent: new THREE.Color("#ffffff"),
    violet: new THREE.Color("#ccccff"),
    speed: 0.25,
    pulseSpeed: 0.6,
  },
  stress: { 
    primary: new THREE.Color("#ff4466"),
    secondary: new THREE.Color("#ff6644"),
    accent: new THREE.Color("#ff8888"),
    violet: new THREE.Color("#ff66aa"),
    speed: 0.6,
    pulseSpeed: 1.2,
  },
  learning: { 
    primary: new THREE.Color("#ffd700"),
    secondary: new THREE.Color("#ffaa00"),
    accent: new THREE.Color("#ffee66"),
    violet: new THREE.Color("#ffcc88"),
    speed: 0.3,
    pulseSpeed: 0.8,
  },
};

function hash(n: number): number {
  let x = Math.sin(n) * 43758.5453;
  return x - Math.floor(x);
}

function noise3D(x: number, y: number, z: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const k = Math.floor(z);
  const u = x - i;
  const v = y - j;
  const w = z - k;
  
  const su = u * u * (3 - 2 * u);
  const sv = v * v * (3 - 2 * v);
  const sw = w * w * (3 - 2 * w);
  
  const a = hash(i + j * 57 + k * 113);
  const b = hash(i + 1 + j * 57 + k * 113);
  const c = hash(i + (j + 1) * 57 + k * 113);
  const d = hash(i + 1 + (j + 1) * 57 + k * 113);
  const e = hash(i + j * 57 + (k + 1) * 113);
  const f = hash(i + 1 + j * 57 + (k + 1) * 113);
  const g = hash(i + (j + 1) * 57 + (k + 1) * 113);
  const h = hash(i + 1 + (j + 1) * 57 + (k + 1) * 113);
  
  const x1 = a + su * (b - a);
  const x2 = c + su * (d - c);
  const y1 = x1 + sv * (x2 - x1);
  
  const x3 = e + su * (f - e);
  const x4 = g + su * (h - g);
  const y2 = x3 + sv * (x4 - x3);
  
  return y1 + sw * (y2 - y1);
}

function fbm(x: number, y: number, z: number, octaves: number = 4): number {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  
  for (let i = 0; i < octaves; i++) {
    value += amplitude * noise3D(x * frequency, y * frequency, z * frequency);
    amplitude *= 0.5;
    frequency *= 2;
  }
  
  return value;
}

function getOrganicBrainPosition(
  theta: number,
  phi: number,
  baseRadius: number,
  seed: number,
  time: number
): THREE.Vector3 {
  const x = Math.sin(phi) * Math.cos(theta);
  const y = Math.cos(phi);
  const z = Math.sin(phi) * Math.sin(theta);
  
  const noiseScale = 2.5;
  const noiseX = x * noiseScale + seed * 10;
  const noiseY = y * noiseScale + seed * 10;
  const noiseZ = z * noiseScale + seed * 10;
  
  const primaryNoise = fbm(noiseX, noiseY, noiseZ, 5) * 0.35;
  const secondaryNoise = fbm(noiseX * 2.1, noiseY * 2.1, noiseZ * 2.1, 3) * 0.15;
  const microNoise = fbm(noiseX * 5, noiseY * 5, noiseZ * 5, 2) * 0.05;
  
  const hemisphereGap = Math.abs(x) < 0.1 ? -0.08 * (1 - Math.abs(x) * 10) : 0;
  const frontalBulge = Math.max(0, -z * 0.5) * Math.sin(phi) * 0.12;
  const temporalBulge = Math.abs(x) * Math.sin(phi) * Math.sin(phi) * 0.08;
  const occipitalBulge = Math.max(0, z * 0.3) * Math.sin(phi) * 0.06;
  
  const asymmetryX = noise3D(seed * 100, 0, 0) * 0.05;
  const asymmetryY = noise3D(0, seed * 100, 0) * 0.03;
  const asymmetryZ = noise3D(0, 0, seed * 100) * 0.04;
  
  const breathe = Math.sin(time * 0.5) * 0.02;
  
  const totalDeformation = primaryNoise + secondaryNoise + microNoise + 
    hemisphereGap + frontalBulge + temporalBulge + occipitalBulge + breathe;
  
  const r = baseRadius * (1 + totalDeformation);
  
  return new THREE.Vector3(
    r * x * (1 + asymmetryX),
    r * y * 0.85 * (1 + asymmetryY),
    r * z * (1 + asymmetryZ)
  );
}

function Neurons({ mode, nodeCount = 4000 }: { mode: string; nodeCount?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const config = modeConfigs[mode as keyof typeof modeConfigs];
  
  const { basePositions, sizes, phases, colorVariants, jitters } = useMemo(() => {
    const positions: THREE.Vector3[] = [];
    const sizesArr = new Float32Array(nodeCount);
    const phasesArr = new Float32Array(nodeCount);
    const variants = new Float32Array(nodeCount);
    const jittersArr = new Float32Array(nodeCount * 3);
    
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    
    for (let i = 0; i < nodeCount; i++) {
      const t = i / (nodeCount - 1);
      const theta = goldenAngle * i;
      const phi = Math.acos(1 - 2 * t);
      
      const thetaJitter = theta + (hash(i * 7) - 0.5) * 0.15;
      const phiJitter = phi + (hash(i * 13) - 0.5) * 0.08;
      
      const layerVariation = 1.6 + hash(i * 31) * 0.5;
      const pos = getOrganicBrainPosition(thetaJitter, phiJitter, layerVariation, hash(i), 0);
      
      positions.push(pos);
      
      sizesArr[i] = 0.012 + hash(i * 23) * 0.022;
      phasesArr[i] = hash(i * 17) * Math.PI * 2;
      variants[i] = hash(i * 41);
      
      jittersArr[i * 3] = (hash(i * 53) - 0.5) * 0.003;
      jittersArr[i * 3 + 1] = (hash(i * 59) - 0.5) * 0.003;
      jittersArr[i * 3 + 2] = (hash(i * 61) - 0.5) * 0.003;
    }
    
    return { basePositions: positions, sizes: sizesArr, phases: phasesArr, colorVariants: variants, jitters: jittersArr };
  }, [nodeCount]);

  const colorArray = useMemo(() => {
    const arr = new Float32Array(nodeCount * 3);
    for (let i = 0; i < nodeCount; i++) {
      const variant = colorVariants[i];
      let col: THREE.Color;
      
      if (variant < 0.5) {
        col = config.primary.clone().lerp(config.secondary, variant * 2);
      } else if (variant < 0.85) {
        col = config.secondary.clone().lerp(config.accent, (variant - 0.5) * 2.86);
      } else {
        col = config.accent.clone().lerp(config.violet, (variant - 0.85) * 6.67);
      }
      
      const brightness = 0.8 + hash(i * 97) * 0.4;
      col.multiplyScalar(brightness);
      
      arr[i * 3] = col.r;
      arr[i * 3 + 1] = col.g;
      arr[i * 3 + 2] = col.b;
    }
    return arr;
  }, [nodeCount, config, colorVariants]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;

    for (let i = 0; i < nodeCount; i++) {
      const base = basePositions[i];
      const phase = phases[i];
      
      const jitterX = Math.sin(time * 3 + phase) * jitters[i * 3];
      const jitterY = Math.cos(time * 2.7 + phase * 1.3) * jitters[i * 3 + 1];
      const jitterZ = Math.sin(time * 3.2 + phase * 0.7) * jitters[i * 3 + 2];
      
      const breathe = 1 + Math.sin(time * 0.5) * 0.02;
      
      dummy.position.set(
        base.x * breathe + jitterX,
        base.y * breathe + jitterY,
        base.z * breathe + jitterZ
      );

      const pulse = Math.sin(time * config.pulseSpeed + phase) * 0.3 + 0.85;
      const flicker = 1 + (hash(i + Math.floor(time * 10)) - 0.5) * 0.1;
      dummy.scale.setScalar(sizes[i] * pulse * flicker);
      
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, nodeCount]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial
        color={config.primary}
        transparent
        opacity={0.95}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      >
        <primitive
          attach="userData"
          object={{ vertexColors: true }}
        />
      </meshBasicMaterial>
    </instancedMesh>
  );
}

function Synapses({ mode, count = 600 }: { mode: string; count?: number }) {
  const linesRef = useRef<THREE.LineSegments>(null);
  const config = modeConfigs[mode as keyof typeof modeConfigs];

  const { geometry, connectionData } = useMemo(() => {
    const nodes: THREE.Vector3[] = [];
    const nodeCount = 800;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    
    for (let i = 0; i < nodeCount; i++) {
      const t = i / (nodeCount - 1);
      const theta = goldenAngle * i + (hash(i * 7) - 0.5) * 0.1;
      const phi = Math.acos(1 - 2 * t) + (hash(i * 13) - 0.5) * 0.05;
      const r = 1.6 + hash(i * 31) * 0.5;
      const pos = getOrganicBrainPosition(theta, phi, r, hash(i), 0);
      nodes.push(pos);
    }
    
    const connections: { startIdx: number; endIdx: number; start: THREE.Vector3; end: THREE.Vector3; phase: number; length: number }[] = [];
    const maxDist = 0.7;
    
    for (let i = 0; i < nodeCount && connections.length < count; i++) {
      const node = nodes[i];
      
      for (let j = i + 1; j < nodeCount && connections.length < count; j++) {
        const other = nodes[j];
        const dist = node.distanceTo(other);
        
        if (dist < maxDist && dist > 0.15) {
          const connectionChance = 1 - (dist / maxDist);
          if (hash(i * 1000 + j) < connectionChance * 0.4) {
            connections.push({
              startIdx: i,
              endIdx: j,
              start: node.clone(),
              end: other.clone(),
              phase: hash(i + j * 1000) * Math.PI * 2,
              length: dist,
            });
          }
        }
      }
    }
    
    const posArray = new Float32Array(connections.length * 6);
    const colArray = new Float32Array(connections.length * 6);
    
    connections.forEach((conn, i) => {
      posArray[i * 6] = conn.start.x;
      posArray[i * 6 + 1] = conn.start.y;
      posArray[i * 6 + 2] = conn.start.z;
      posArray[i * 6 + 3] = conn.end.x;
      posArray[i * 6 + 4] = conn.end.y;
      posArray[i * 6 + 5] = conn.end.z;
      
      const col = config.primary.clone().lerp(config.secondary, hash(i * 73));
      colArray[i * 6] = col.r * 0.5;
      colArray[i * 6 + 1] = col.g * 0.5;
      colArray[i * 6 + 2] = col.b * 0.5;
      colArray[i * 6 + 3] = col.r * 0.2;
      colArray[i * 6 + 4] = col.g * 0.2;
      colArray[i * 6 + 5] = col.b * 0.2;
    });
    
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colArray, 3));
    
    return { geometry: geo, connectionData: connections };
  }, [count, config]);

  useFrame((state) => {
    if (!linesRef.current) return;
    const time = state.clock.elapsedTime;
    const positions = linesRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const colors = linesRef.current.geometry.attributes.color as THREE.BufferAttribute;
    
    const breathe = 1 + Math.sin(time * 0.5) * 0.02;

    connectionData.forEach((conn, i) => {
      positions.array[i * 6] = conn.start.x * breathe;
      positions.array[i * 6 + 1] = conn.start.y * breathe;
      positions.array[i * 6 + 2] = conn.start.z * breathe;
      positions.array[i * 6 + 3] = conn.end.x * breathe;
      positions.array[i * 6 + 4] = conn.end.y * breathe;
      positions.array[i * 6 + 5] = conn.end.z * breathe;
      
      const pulsePos = (time * config.pulseSpeed * 0.5 + conn.phase) % 1;
      const pulseIntensity = Math.exp(-Math.pow(pulsePos - 0.5, 2) * 20);
      
      const baseIntensity = 0.3 + Math.sin(time * 0.8 + conn.phase) * 0.15;
      const intensity = baseIntensity + pulseIntensity * 0.7;
      
      const col = config.primary.clone().lerp(config.accent, pulseIntensity * 0.5);
      colors.array[i * 6] = col.r * intensity;
      colors.array[i * 6 + 1] = col.g * intensity;
      colors.array[i * 6 + 2] = col.b * intensity;
      colors.array[i * 6 + 3] = col.r * intensity * 0.4;
      colors.array[i * 6 + 4] = col.g * intensity * 0.4;
      colors.array[i * 6 + 5] = col.b * intensity * 0.4;
    });
    
    positions.needsUpdate = true;
    colors.needsUpdate = true;
  });

  return (
    <lineSegments ref={linesRef} geometry={geometry}>
      <lineBasicMaterial
        vertexColors
        transparent
        opacity={0.7}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </lineSegments>
  );
}

function TravelingPulses({ mode }: { mode: string }) {
  const pointsRef = useRef<THREE.Points>(null);
  const config = modeConfigs[mode as keyof typeof modeConfigs];
  const pulseCount = 150;

  const { paths, phases, speeds } = useMemo(() => {
    const pathsArr: { start: THREE.Vector3; end: THREE.Vector3 }[] = [];
    const phasesArr = new Float32Array(pulseCount);
    const speedsArr = new Float32Array(pulseCount);
    
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    
    for (let i = 0; i < pulseCount; i++) {
      const t1 = hash(i * 7);
      const theta1 = goldenAngle * (i * 5) + hash(i) * 0.2;
      const phi1 = Math.acos(1 - 2 * t1);
      const start = getOrganicBrainPosition(theta1, phi1, 1.7 + hash(i * 11) * 0.4, hash(i), 0);
      
      const t2 = hash(i * 13 + 100);
      const theta2 = goldenAngle * (i * 5 + 3) + hash(i + 50) * 0.2;
      const phi2 = Math.acos(1 - 2 * t2);
      const end = getOrganicBrainPosition(theta2, phi2, 1.7 + hash(i * 17) * 0.4, hash(i + 100), 0);
      
      pathsArr.push({ start, end });
      phasesArr[i] = hash(i * 23) * Math.PI * 2;
      speedsArr[i] = 0.3 + hash(i * 29) * 0.5;
    }
    
    return { paths: pathsArr, phases: phasesArr, speeds: speedsArr };
  }, [pulseCount]);

  const positions = useMemo(() => new Float32Array(pulseCount * 3), [pulseCount]);
  const colors = useMemo(() => {
    const arr = new Float32Array(pulseCount * 3);
    for (let i = 0; i < pulseCount; i++) {
      const col = config.accent.clone();
      arr[i * 3] = col.r;
      arr[i * 3 + 1] = col.g;
      arr[i * 3 + 2] = col.b;
    }
    return arr;
  }, [pulseCount, config]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.elapsedTime;
    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    
    const breathe = 1 + Math.sin(time * 0.5) * 0.02;

    for (let i = 0; i < pulseCount; i++) {
      const path = paths[i];
      const t = ((time * speeds[i] * config.pulseSpeed + phases[i]) % 1);
      
      const smoothT = t * t * (3 - 2 * t);
      
      posAttr.array[i * 3] = THREE.MathUtils.lerp(path.start.x, path.end.x, smoothT) * breathe;
      posAttr.array[i * 3 + 1] = THREE.MathUtils.lerp(path.start.y, path.end.y, smoothT) * breathe;
      posAttr.array[i * 3 + 2] = THREE.MathUtils.lerp(path.start.z, path.end.z, smoothT) * breathe;
    }
    
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={pulseCount} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={pulseCount} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        vertexColors
        transparent
        opacity={0.9}
        sizeAttenuation
        toneMapped={false}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function InnerGlow({ mode }: { mode: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const config = modeConfigs[mode as keyof typeof modeConfigs];

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;
    const pulse = 1 + Math.sin(time * 0.3) * 0.05;
    meshRef.current.scale.setScalar(pulse);
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1.2, 32, 32]} />
      <meshBasicMaterial
        color={config.primary}
        transparent
        opacity={0.04}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.BackSide}
      />
    </mesh>
  );
}

export function NeuralBrain({ mode, showSynapses = true, showPulses = true }: NeuralBrainProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.1;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.08) * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      <InnerGlow mode={mode} />
      <Neurons mode={mode} nodeCount={4500} />
      {showSynapses && <Synapses mode={mode} count={700} />}
      {showPulses && <TravelingPulses mode={mode} />}
    </group>
  );
}
