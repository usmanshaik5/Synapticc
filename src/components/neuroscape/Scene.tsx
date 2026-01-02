"use client";

import { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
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

function CameraController() {
  const { camera } = useThree();
  const targetPosition = useRef(new THREE.Vector3(0, 0, 5));
  const time = useRef(0);

  useFrame((_, delta) => {
    time.current += delta;
    const t = time.current;
    
    targetPosition.current.x = Math.sin(t * 0.06) * 0.3;
    targetPosition.current.y = Math.cos(t * 0.04) * 0.2;
    targetPosition.current.z = 5 + Math.sin(t * 0.03) * 0.2;

    camera.position.lerp(targetPosition.current, 0.01);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function AmbientParticles({ count = 300 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  
  const positions = useRef<Float32Array>(new Float32Array(count * 3));
  const velocities = useRef<Float32Array>(new Float32Array(count * 3));
  const initialized = useRef(false);
  
  if (!initialized.current) {
    for (let i = 0; i < count; i++) {
      positions.current[i * 3] = (Math.random() - 0.5) * 12;
      positions.current[i * 3 + 1] = (Math.random() - 0.5) * 12;
      positions.current[i * 3 + 2] = (Math.random() - 0.5) * 12;
      velocities.current[i * 3] = (Math.random() - 0.5) * 0.0008;
      velocities.current[i * 3 + 1] = (Math.random() - 0.5) * 0.0008;
      velocities.current[i * 3 + 2] = (Math.random() - 0.5) * 0.0008;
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
        if (Math.abs(positions.current[i * 3 + j]) > 6) {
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
        size={0.015}
        color="#003366"
        transparent
        opacity={0.3}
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
      camera={{ position: [0, 0, 5], fov: 45, near: 0.1, far: 100 }}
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
      <fog attach="fog" args={["#000204", 4, 10]} />

      <ambientLight intensity={0.03} />
      <pointLight position={[3, 3, 3]} intensity={0.1} color="#0066aa" />
      <pointLight position={[-3, -3, -3]} intensity={0.08} color="#003366" />

      <NeuralBrain mode={mode} onStateUpdate={onStateUpdate} />
      <AmbientParticles count={250} />

      <CameraController />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={false}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={(Math.PI * 2) / 3}
        dampingFactor={0.03}
        enableDamping
        rotateSpeed={0.25}
      />

      <EffectComposer multisampling={4}>
        <Bloom
          intensity={1.5}
          luminanceThreshold={0.1}
          luminanceSmoothing={0.6}
          mipmapBlur
          radius={0.9}
        />
        <Vignette
          offset={0.25}
          darkness={0.6}
          eskil={false}
        />
      </EffectComposer>
    </Canvas>
  );
}
