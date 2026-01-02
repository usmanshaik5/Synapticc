"use client";

import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createNoise3D, fbm } from "@/lib/simplex-noise";

interface NeuralBrainProps {
  mode: "calm" | "focus" | "stress" | "learning";
  showSynapses?: boolean;
  showPulses?: boolean;
}

interface CognitiveState {
  focusLevel: number;
  stressLevel: number;
  calmLevel: number;
  learningRate: number;
  chaosFactor: number;
  neuronDensity: number;
  connectionDensity: number;
  signalSpeed: number;
  noiseIntensity: number;
  breathingRate: number;
  scatterFactor: number;
}

const cognitiveStates: Record<string, CognitiveState> = {
  calm: {
    focusLevel: 0.3,
    stressLevel: 0.1,
    calmLevel: 1.0,
    learningRate: 0.2,
    chaosFactor: 0.05,
    neuronDensity: 0.85,
    connectionDensity: 0.6,
    signalSpeed: 0.3,
    noiseIntensity: 0.15,
    breathingRate: 0.2,
    scatterFactor: 0.9,
  },
  focus: {
    focusLevel: 1.0,
    stressLevel: 0.3,
    calmLevel: 0.5,
    learningRate: 0.6,
    chaosFactor: 0.1,
    neuronDensity: 1.0,
    connectionDensity: 0.9,
    signalSpeed: 0.8,
    noiseIntensity: 0.08,
    breathingRate: 0.4,
    scatterFactor: 0.7,
  },
  stress: {
    focusLevel: 0.4,
    stressLevel: 1.0,
    calmLevel: 0.1,
    learningRate: 0.3,
    chaosFactor: 0.8,
    neuronDensity: 1.2,
    connectionDensity: 0.4,
    signalSpeed: 1.5,
    noiseIntensity: 0.35,
    breathingRate: 1.2,
    scatterFactor: 1.3,
  },
  learning: {
    focusLevel: 0.7,
    stressLevel: 0.2,
    calmLevel: 0.6,
    learningRate: 1.0,
    chaosFactor: 0.3,
    neuronDensity: 1.1,
    connectionDensity: 0.8,
    signalSpeed: 0.6,
    noiseIntensity: 0.2,
    breathingRate: 0.5,
    scatterFactor: 1.1,
  },
};

const modeColors = {
  calm: {
    primary: new THREE.Color("#00c8ff"),
    secondary: new THREE.Color("#0066aa"),
    accent: new THREE.Color("#00ffcc"),
    core: new THREE.Color("#006688"),
  },
  focus: {
    primary: new THREE.Color("#ffffff"),
    secondary: new THREE.Color("#88ccff"),
    accent: new THREE.Color("#aaeeff"),
    core: new THREE.Color("#446688"),
  },
  stress: {
    primary: new THREE.Color("#ff4466"),
    secondary: new THREE.Color("#ff8844"),
    accent: new THREE.Color("#ffaa66"),
    core: new THREE.Color("#882233"),
  },
  learning: {
    primary: new THREE.Color("#ffdd00"),
    secondary: new THREE.Color("#ffaa00"),
    accent: new THREE.Color("#ffee66"),
    core: new THREE.Color("#886600"),
  },
};

function OrganicNeurons({
  mode,
  cogState,
  nodeCount = 4000,
}: {
  mode: string;
  cogState: CognitiveState;
  nodeCount?: number;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const colors = modeColors[mode as keyof typeof modeColors];
  const noise3D = useMemo(() => createNoise3D(42), []);

  const { basePositions, sizes, phases, depths } = useMemo(() => {
    const positions: THREE.Vector3[] = [];
    const sizesArr = new Float32Array(nodeCount);
    const phasesArr = new Float32Array(nodeCount);
    const depthsArr = new Float32Array(nodeCount);

    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < nodeCount; i++) {
      const t = i / nodeCount;
      const theta = goldenAngle * i;
      const phi = Math.acos(1 - 2 * t);

      let x = Math.sin(phi) * Math.cos(theta);
      let y = Math.cos(phi) * 0.85;
      let z = Math.sin(phi) * Math.sin(theta);

      const baseRadius = 1.6;
      
      const nScale = 1.2;
      const n1 = fbm(noise3D, x * nScale, y * nScale, z * nScale, 4, 2.0, 0.5);
      const n2 = fbm(noise3D, x * nScale + 100, y * nScale, z * nScale, 3, 2.5, 0.4);
      const n3 = fbm(noise3D, x * nScale, y * nScale + 100, z * nScale, 2, 3.0, 0.3);
      
      const deformation = 1.0 + n1 * 0.25 + n2 * 0.15 + n3 * 0.1;
      
      const frontalBulge = Math.max(0, -z) * Math.sin(phi) * 0.15;
      const temporalBulge = Math.abs(x) * Math.sin(phi * 2) * 0.08;
      const hemisphereGap = Math.exp(-Math.pow(x * 8, 2)) * Math.sin(phi) * 0.05;
      
      const biologicalShape = 1.0 + frontalBulge + temporalBulge - hemisphereGap;
      
      const asymmetry = 1.0 + 
        Math.sin(theta * 3 + phi * 2) * 0.03 +
        Math.cos(theta * 5 - phi * 3) * 0.02;

      const r = baseRadius * deformation * biologicalShape * asymmetry;
      
      const depthVariation = (Math.random() - 0.5) * 0.3;
      
      positions.push(
        new THREE.Vector3(
          x * r + (Math.random() - 0.5) * 0.05,
          y * r + (Math.random() - 0.5) * 0.05,
          z * r + depthVariation
        )
      );

      sizesArr[i] = 0.012 + Math.random() * 0.018 + Math.abs(n1) * 0.01;
      phasesArr[i] = Math.random() * Math.PI * 2;
      depthsArr[i] = depthVariation;
    }

    return { basePositions: positions, sizes: sizesArr, phases: phasesArr, depths: depthsArr };
  }, [nodeCount, noise3D]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const currentPositions = useRef<THREE.Vector3[]>([]);
  const targetCogState = useRef(cogState);

  useEffect(() => {
    targetCogState.current = cogState;
  }, [cogState]);

  const colorArray = useMemo(() => {
    const arr = new Float32Array(nodeCount * 3);
    for (let i = 0; i < nodeCount; i++) {
      const pos = basePositions[i];
      const depth = Math.abs(pos.z) / 2;
      const height = (pos.y + 2) / 4;
      
      const t = depth * 0.4 + height * 0.3 + Math.random() * 0.3;
      
      let col: THREE.Color;
      if (t < 0.33) {
        col = colors.primary.clone().lerp(colors.secondary, t * 3);
      } else if (t < 0.66) {
        col = colors.secondary.clone().lerp(colors.accent, (t - 0.33) * 3);
      } else {
        col = colors.accent.clone().lerp(colors.core, (t - 0.66) * 3);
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
    const cog = targetCogState.current;

    const breathing = Math.sin(time * cog.breathingRate) * 0.02 + 1.0;
    const chaos = cog.chaosFactor;

    for (let i = 0; i < nodeCount; i++) {
      const base = basePositions[i];
      const phase = phases[i];

      const jitterX = Math.sin(time * 2 + phase) * 0.003 * chaos;
      const jitterY = Math.cos(time * 2.3 + phase * 1.1) * 0.003 * chaos;
      const jitterZ = Math.sin(time * 1.7 + phase * 0.9) * 0.003 * chaos;

      const noiseOffset = fbm(
        noise3D,
        base.x + time * 0.05,
        base.y + time * 0.03,
        base.z + time * 0.04,
        2,
        2.0,
        0.5
      ) * cog.noiseIntensity * 0.1;

      const scatter = cog.scatterFactor;
      
      dummy.position.set(
        base.x * breathing * scatter + jitterX + noiseOffset,
        base.y * breathing * scatter + jitterY + noiseOffset * 0.5,
        base.z * breathing * scatter + jitterZ + noiseOffset
      );

      const pulse = Math.sin(time * cog.signalSpeed * 2 + phase) * 0.5 + 0.5;
      const sizeScale = 1.0 + pulse * 0.4 * (1 - cog.calmLevel * 0.5);
      dummy.scale.setScalar(sizes[i] * sizeScale);

      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);

      if (!currentPositions.current[i]) {
        currentPositions.current[i] = dummy.position.clone();
      } else {
        currentPositions.current[i].copy(dummy.position);
      }
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, nodeCount]}>
      <sphereGeometry args={[1, 8, 8]} />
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

function Synapses({
  mode,
  cogState,
  showPulses,
  connectionCount = 600,
}: {
  mode: string;
  cogState: CognitiveState;
  showPulses: boolean;
  connectionCount?: number;
}) {
  const linesRef = useRef<THREE.LineSegments>(null);
  const pulsesRef = useRef<THREE.Points>(null);
  const colors = modeColors[mode as keyof typeof modeColors];
  const noise3D = useMemo(() => createNoise3D(42), []);

  const { geometry, pulseGeometry, connectionData } = useMemo(() => {
    const positions: number[] = [];
    const lineColors: number[] = [];
    const pulsePositions: number[] = [];
    const pulseColors: number[] = [];
    const connections: { start: THREE.Vector3; end: THREE.Vector3; phase: number; length: number }[] = [];

    const nodes: THREE.Vector3[] = [];
    const nodeCount = 800;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < nodeCount; i++) {
      const t = i / nodeCount;
      const theta = goldenAngle * i;
      const phi = Math.acos(1 - 2 * t);

      let x = Math.sin(phi) * Math.cos(theta);
      let y = Math.cos(phi) * 0.85;
      let z = Math.sin(phi) * Math.sin(theta);

      const nScale = 1.2;
      const n1 = fbm(noise3D, x * nScale, y * nScale, z * nScale, 4, 2.0, 0.5);
      const deformation = 1.0 + n1 * 0.25;
      const r = 1.6 * deformation;

      nodes.push(new THREE.Vector3(x * r, y * r, z * r));
    }

    let connCount = 0;
    const maxDist = 0.6;
    
    for (let i = 0; i < nodes.length && connCount < connectionCount; i++) {
      const neighbors: { node: THREE.Vector3; dist: number }[] = [];
      
      for (let j = i + 1; j < nodes.length; j++) {
        const dist = nodes[i].distanceTo(nodes[j]);
        if (dist < maxDist && dist > 0.1) {
          neighbors.push({ node: nodes[j], dist });
        }
      }

      neighbors.sort((a, b) => a.dist - b.dist);
      const connectTo = neighbors.slice(0, 3);

      for (const neighbor of connectTo) {
        if (connCount >= connectionCount) break;
        
        const start = nodes[i];
        const end = neighbor.node;

        positions.push(start.x, start.y, start.z);
        positions.push(end.x, end.y, end.z);

        const col = colors.primary.clone().lerp(colors.secondary, Math.random() * 0.5);
        lineColors.push(col.r, col.g, col.b);
        lineColors.push(col.r * 0.3, col.g * 0.3, col.b * 0.3);

        connections.push({
          start: start.clone(),
          end: end.clone(),
          phase: Math.random() * Math.PI * 2,
          length: neighbor.dist,
        });

        pulsePositions.push(start.x, start.y, start.z);
        pulseColors.push(col.r, col.g, col.b);

        connCount++;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(lineColors, 3));

    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute("position", new THREE.Float32BufferAttribute(pulsePositions, 3));
    pulseGeo.setAttribute("color", new THREE.Float32BufferAttribute(pulseColors, 3));

    return { geometry: geo, pulseGeometry: pulseGeo, connectionData: connections };
  }, [connectionCount, colors, noise3D]);

  const targetCogState = useRef(cogState);
  useEffect(() => {
    targetCogState.current = cogState;
  }, [cogState]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const cog = targetCogState.current;

    if (linesRef.current) {
      const positions = linesRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const colorsAttr = linesRef.current.geometry.attributes.color as THREE.BufferAttribute;
      const breathing = Math.sin(time * cog.breathingRate) * 0.02 + 1.0;

      for (let i = 0; i < connectionData.length; i++) {
        const { start, end, phase } = connectionData[i];
        
        const pulse = Math.sin(time * cog.signalSpeed * 1.5 + phase) * 0.5 + 0.5;
        const intensity = 0.2 + pulse * 0.8 * cog.connectionDensity;

        positions.array[i * 6] = start.x * breathing;
        positions.array[i * 6 + 1] = start.y * breathing;
        positions.array[i * 6 + 2] = start.z * breathing;
        positions.array[i * 6 + 3] = end.x * breathing;
        positions.array[i * 6 + 4] = end.y * breathing;
        positions.array[i * 6 + 5] = end.z * breathing;

        const col = colors.primary.clone().lerp(colors.accent, pulse * 0.5);
        colorsAttr.array[i * 6] = col.r * intensity;
        colorsAttr.array[i * 6 + 1] = col.g * intensity;
        colorsAttr.array[i * 6 + 2] = col.b * intensity;
        colorsAttr.array[i * 6 + 3] = col.r * intensity * 0.2;
        colorsAttr.array[i * 6 + 4] = col.g * intensity * 0.2;
        colorsAttr.array[i * 6 + 5] = col.b * intensity * 0.2;
      }
      positions.needsUpdate = true;
      colorsAttr.needsUpdate = true;
    }

    if (pulsesRef.current && showPulses) {
      const positions = pulsesRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const breathing = Math.sin(time * cog.breathingRate) * 0.02 + 1.0;

      for (let i = 0; i < connectionData.length; i++) {
        const { start, end, phase, length } = connectionData[i];
        
        const t = ((time * cog.signalSpeed + phase) % (Math.PI * 2)) / (Math.PI * 2);
        const dir = end.clone().sub(start);
        const pos = start.clone().add(dir.multiplyScalar(t));

        positions.array[i * 3] = pos.x * breathing;
        positions.array[i * 3 + 1] = pos.y * breathing;
        positions.array[i * 3 + 2] = pos.z * breathing;
      }
      positions.needsUpdate = true;
    }
  });

  return (
    <group>
      <lineSegments ref={linesRef} geometry={geometry}>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.5}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>
      
      {showPulses && (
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
      )}
    </group>
  );
}

function CoreGlow({ mode, cogState }: { mode: string; cogState: CognitiveState }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const colors = modeColors[mode as keyof typeof modeColors];

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;
    const pulse = Math.sin(time * cogState.breathingRate * 0.5) * 0.08 + 1.0;
    meshRef.current.scale.setScalar(pulse);
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.6, 32, 32]} />
      <meshBasicMaterial
        color={colors.core}
        transparent
        opacity={0.06}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

export function NeuralBrain({ mode, showSynapses = true, showPulses = true }: NeuralBrainProps) {
  const groupRef = useRef<THREE.Group>(null);
  const cogState = cognitiveStates[mode];

  const animatedCogState = useRef({ ...cogState });
  
  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.02;
    }

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const t = Math.min(delta * 2, 1);
    
    animatedCogState.current.focusLevel = lerp(animatedCogState.current.focusLevel, cogState.focusLevel, t);
    animatedCogState.current.stressLevel = lerp(animatedCogState.current.stressLevel, cogState.stressLevel, t);
    animatedCogState.current.calmLevel = lerp(animatedCogState.current.calmLevel, cogState.calmLevel, t);
    animatedCogState.current.chaosFactor = lerp(animatedCogState.current.chaosFactor, cogState.chaosFactor, t);
    animatedCogState.current.noiseIntensity = lerp(animatedCogState.current.noiseIntensity, cogState.noiseIntensity, t);
    animatedCogState.current.breathingRate = lerp(animatedCogState.current.breathingRate, cogState.breathingRate, t);
    animatedCogState.current.scatterFactor = lerp(animatedCogState.current.scatterFactor, cogState.scatterFactor, t);
    animatedCogState.current.signalSpeed = lerp(animatedCogState.current.signalSpeed, cogState.signalSpeed, t);
    animatedCogState.current.connectionDensity = lerp(animatedCogState.current.connectionDensity, cogState.connectionDensity, t);
  });

  return (
    <group ref={groupRef}>
      <CoreGlow mode={mode} cogState={animatedCogState.current} />
      <OrganicNeurons mode={mode} cogState={animatedCogState.current} nodeCount={4000} />
      {showSynapses && (
        <Synapses 
          mode={mode} 
          cogState={animatedCogState.current} 
          showPulses={showPulses}
          connectionCount={600} 
        />
      )}
    </group>
  );
}
