"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  Vignette,
} from "@react-three/postprocessing";
import { NeuralBrain } from "./NeuralBrain";
import { CognitiveMode, CognitiveState } from "@/lib/cognitive-state";
import * as THREE from "three";

interface SceneProps {
  mode: CognitiveMode;
  onStateUpdate?: (state: CognitiveState) => void;
}

function AmbientParticles({ count = 200 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  
  const positions = useRef<Float32Array>(new Float32Array(count * 3));
  const velocities = useRef<Float32Array>(new Float32Array(count * 3));
  const initialized = useRef(false);
  
  if (!initialized.current) {
    for (let i = 0; i < count; i++) {
      positions.current[i * 3] = (Math.random() - 0.5) * 10;
      positions.current[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions.current[i * 3 + 2] = (Math.random() - 0.5) * 10;
      velocities.current[i * 3] = (Math.random() - 0.5) * 0.0005;
      velocities.current[i * 3 + 1] = (Math.random() - 0.5) * 0.0005;
      velocities.current[i * 3 + 2] = (Math.random() - 0.5) * 0.0005;
    }
    initialized.current = true;
  }

  useFrame(() => {
    if (!pointsRef.current) return;
    
    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    
    for (let i = 0; i < count; i++) {
      positions.current[i * 3] += velocities.current[i * 3];
      positions.current[i * 3 + 1] += velocities.current[i * 3 + 1];
      positions.current[i * 3 + 2] += velocities.current[i * 3 + 2];
      
      for (let j = 0; j < 3; j++) {
        if (Math.abs(positions.current[i * 3 + j]) > 5) {
          velocities.current[i * 3 + j] *= -1;
        }
      }
      
      posAttr.array[i * 3] = positions.current[i * 3];
      posAttr.array[i * 3 + 1] = positions.current[i * 3 + 1];
      posAttr.array[i * 3 + 2] = positions.current[i * 3 + 2];
    }
    
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions.current, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.012}
        color="#002244"
        transparent
        opacity={0.25}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

export function Scene({ mode, onStateUpdate }: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.5], fov: 50, near: 0.1, far: 50 }}
      dpr={[1.5, 2]}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        stencil: false,
      }}
      style={{ background: "#000204" }}
    >
      <color attach="background" args={["#000204"]} />
      <fog attach="fog" args={["#000204", 5, 12]} />

      <ambientLight intensity={0.02} />
      <pointLight position={[2, 2, 2]} intensity={0.08} color="#0066aa" />
      <pointLight position={[-2, -2, -2]} intensity={0.05} color="#003366" />

      <NeuralBrain mode={mode} onStateUpdate={onStateUpdate} />
      <AmbientParticles count={150} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={false}
        minPolarAngle={Math.PI / 2.5}
        maxPolarAngle={Math.PI / 1.6}
        dampingFactor={0.02}
        enableDamping
        rotateSpeed={0.15}
      />

      <EffectComposer multisampling={4}>
        <Bloom
          intensity={1.2}
          luminanceThreshold={0.15}
          luminanceSmoothing={0.7}
          mipmapBlur
          radius={0.8}
        />
        <Vignette
          offset={0.2}
          darkness={0.5}
          eskil={false}
        />
      </EffectComposer>
    </Canvas>
  );
}
