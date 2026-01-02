"use client";

import { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { NeuralBrain } from "./NeuralBrain";
import * as THREE from "three";

interface SceneProps {
  mode: "calm" | "focus" | "stress" | "learning";
}

function CameraRig() {
  const { camera } = useThree();
  const targetPosition = useRef(new THREE.Vector3(0, 0, 6));
  
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    targetPosition.current.x = Math.sin(t * 0.1) * 0.5;
    targetPosition.current.y = Math.cos(t * 0.15) * 0.3;
    
    camera.position.lerp(targetPosition.current, 0.02);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function AmbientParticles({ mode }: { mode: string }) {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 800;

  const modeColors: Record<string, THREE.Color> = {
    calm: new THREE.Color("#00d4ff"),
    focus: new THREE.Color("#ffffff"),
    stress: new THREE.Color("#ff6666"),
    learning: new THREE.Color("#ffd700"),
  };

  const positions = useRef<Float32Array>();
  const velocities = useRef<Float32Array>();
  
  if (!positions.current) {
    positions.current = new Float32Array(count * 3);
    velocities.current = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions.current[i * 3] = (Math.random() - 0.5) * 20;
      positions.current[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions.current[i * 3 + 2] = (Math.random() - 0.5) * 20;
      velocities.current[i * 3] = (Math.random() - 0.5) * 0.002;
      velocities.current[i * 3 + 1] = (Math.random() - 0.5) * 0.002;
      velocities.current[i * 3 + 2] = (Math.random() - 0.5) * 0.002;
    }
  }

  useFrame(() => {
    if (!pointsRef.current || !positions.current || !velocities.current) return;
    
    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    
    for (let i = 0; i < count; i++) {
      positions.current[i * 3] += velocities.current[i * 3];
      positions.current[i * 3 + 1] += velocities.current[i * 3 + 1];
      positions.current[i * 3 + 2] += velocities.current[i * 3 + 2];
      
      for (let j = 0; j < 3; j++) {
        if (Math.abs(positions.current[i * 3 + j]) > 10) {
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
          count={count}
          array={positions.current}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color={modeColors[mode]}
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

export function Scene({ mode }: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 50, near: 0.1, far: 100 }}
      dpr={[1.5, 2]}
      gl={{ 
        antialias: true, 
        alpha: false,
        powerPreference: "high-performance",
        stencil: false,
      }}
      style={{ background: "#000408" }}
    >
      <color attach="background" args={["#000408"]} />
      
      <ambientLight intensity={0.1} />
      <pointLight position={[5, 5, 5]} intensity={0.3} color="#00d4ff" />
      <pointLight position={[-5, -5, -5]} intensity={0.2} color="#0044aa" />

      <NeuralBrain mode={mode} nodeCount={4000} />
      <AmbientParticles mode={mode} />

      <CameraRig />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.2}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={(Math.PI * 2) / 3}
        dampingFactor={0.05}
        enableDamping
      />

      <EffectComposer multisampling={4}>
        <Bloom
          intensity={2}
          luminanceThreshold={0.2}
          luminanceSmoothing={0.4}
          mipmapBlur
          radius={0.8}
        />
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={new THREE.Vector2(0.0003, 0.0003)}
          radialModulation={false}
          modulationOffset={0}
        />
      </EffectComposer>
    </Canvas>
  );
}
