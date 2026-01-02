"use client";

import { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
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

function CameraController() {
  const { camera } = useThree();
  const targetPosition = useRef(new THREE.Vector3(0, 0, 5));
  const time = useRef(0);

  useFrame((state, delta) => {
    time.current += delta;
    const t = time.current;
    
    targetPosition.current.x = Math.sin(t * 0.08) * 0.4;
    targetPosition.current.y = Math.cos(t * 0.06) * 0.25;
    targetPosition.current.z = 5 + Math.sin(t * 0.04) * 0.3;

    camera.position.lerp(targetPosition.current, 0.015);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function AmbientDust({ count = 500 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  
  const positions = useRef<Float32Array>();
  const velocities = useRef<Float32Array>();
  
  if (!positions.current) {
    positions.current = new Float32Array(count * 3);
    velocities.current = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions.current[i * 3] = (Math.random() - 0.5) * 15;
      positions.current[i * 3 + 1] = (Math.random() - 0.5) * 15;
      positions.current[i * 3 + 2] = (Math.random() - 0.5) * 15;
      velocities.current[i * 3] = (Math.random() - 0.5) * 0.001;
      velocities.current[i * 3 + 1] = (Math.random() - 0.5) * 0.001;
      velocities.current[i * 3 + 2] = (Math.random() - 0.5) * 0.001;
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
        if (Math.abs(positions.current[i * 3 + j]) > 7.5) {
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
        size={0.02}
        color="#003355"
        transparent
        opacity={0.4}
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
      camera={{ position: [0, 0, 5], fov: 45, near: 0.1, far: 100 }}
      dpr={[1.5, 2]}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        stencil: false,
      }}
      style={{ background: "#000306" }}
    >
      <color attach="background" args={["#000306"]} />
      <fog attach="fog" args={["#000306", 4, 12]} />

      <ambientLight intensity={0.05} />
      <pointLight position={[3, 3, 3]} intensity={0.15} color="#0088cc" />
      <pointLight position={[-3, -3, -3]} intensity={0.1} color="#004488" />

      <NeuralBrain mode={mode} showSynapses={showSynapses} showPulses={showPulses} />
      <AmbientDust count={400} />

      <CameraController />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={false}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={(Math.PI * 2) / 3}
        dampingFactor={0.05}
        enableDamping
        rotateSpeed={0.3}
      />

      <EffectComposer multisampling={4}>
        <DepthOfField
          focusDistance={0}
          focalLength={0.05}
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
          offset={0.3}
          darkness={0.7}
          eskil={false}
        />
      </EffectComposer>
    </Canvas>
  );
}
