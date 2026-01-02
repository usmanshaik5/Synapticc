"use client";

import { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  EffectComposer,
  Bloom,
  DepthOfField,
  Vignette,
} from "@react-three/postprocessing";
import { NeuralBrain } from "./NeuralBrain";
import * as THREE from "three";

interface SceneProps {
  mode: "calm" | "focus" | "stress" | "learning";
  showSynapses?: boolean;
  showPulses?: boolean;
}

function SlowOrbitCamera() {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 0, 0));
  const angle = useRef(0);
  
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    
    angle.current = t * 0.05;
    const radius = 5.5 + Math.sin(t * 0.1) * 0.3;
    const height = Math.sin(t * 0.08) * 0.4;
    
    const targetX = Math.sin(angle.current) * radius;
    const targetZ = Math.cos(angle.current) * radius;
    const targetY = height;
    
    camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.01);
    camera.lookAt(target.current);
  });

  return null;
}

function AmbientDust({ mode }: { mode: string }) {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 400;

  const modeColors: Record<string, THREE.Color> = {
    calm: new THREE.Color("#00d4ff"),
    focus: new THREE.Color("#ffffff"),
    stress: new THREE.Color("#ff6666"),
    learning: new THREE.Color("#ffd700"),
  };

  const { positions, velocities } = useRef({
    positions: new Float32Array(count * 3).map(() => (Math.random() - 0.5) * 15),
    velocities: new Float32Array(count * 3).map(() => (Math.random() - 0.5) * 0.001),
  }).current;

  useFrame(() => {
    if (!pointsRef.current) return;
    
    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < 3; j++) {
        const idx = i * 3 + j;
        positions[idx] += velocities[idx];
        
        if (Math.abs(positions[idx]) > 7.5) {
          velocities[idx] *= -1;
        }
        
        posAttr.array[idx] = positions[idx];
      }
    }
    
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.02}
        color={modeColors[mode]}
        transparent
        opacity={0.3}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

export function Scene({ mode, showSynapses = true, showPulses = true }: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.5], fov: 45, near: 0.1, far: 50 }}
      dpr={[1.5, 2]}
      gl={{ 
        antialias: true, 
        alpha: false,
        powerPreference: "high-performance",
        stencil: false,
        depth: true,
      }}
      style={{ background: "#000206" }}
    >
      <color attach="background" args={["#000206"]} />
      <fog attach="fog" args={["#000206", 4, 12]} />
      
      <ambientLight intensity={0.05} />
      <pointLight position={[3, 3, 3]} intensity={0.15} color="#00d4ff" />
      <pointLight position={[-3, -2, -3]} intensity={0.1} color="#0044aa" />

      <NeuralBrain mode={mode} showSynapses={showSynapses} showPulses={showPulses} />
      <AmbientDust mode={mode} />

      <SlowOrbitCamera />

      <EffectComposer multisampling={8}>
        <DepthOfField
          focusDistance={0.01}
          focalLength={0.15}
          bokehScale={3}
          height={480}
        />
        <Bloom
          intensity={1.8}
          luminanceThreshold={0.15}
          luminanceSmoothing={0.5}
          mipmapBlur
          radius={0.85}
        />
        <Vignette
          eskil={false}
          offset={0.1}
          darkness={0.8}
        />
      </EffectComposer>
    </Canvas>
  );
}
