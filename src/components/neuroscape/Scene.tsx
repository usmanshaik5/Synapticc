"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  Vignette,
} from "@react-three/postprocessing";
import { NeuralBrain } from "./NeuralBrain";
import { CognitiveMode, CognitiveState } from "@/lib/cognitive-state";

interface SceneProps {
  mode: CognitiveMode;
  onStateUpdate?: (state: CognitiveState) => void;
}

export function Scene({ mode, onStateUpdate }: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4], fov: 50, near: 0.1, far: 100 }}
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
      <fog attach="fog" args={["#000306", 3, 8]} />

      <ambientLight intensity={0.02} />
      <pointLight position={[2, 2, 2]} intensity={0.08} color="#0066aa" />
      <pointLight position={[-2, -2, -2]} intensity={0.06} color="#003366" />

      <NeuralBrain mode={mode} onStateUpdate={onStateUpdate} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={false}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={(Math.PI * 2) / 3}
        dampingFactor={0.02}
        enableDamping
        rotateSpeed={0.2}
      />

      <EffectComposer multisampling={4}>
        <Bloom
          intensity={1.2}
          luminanceThreshold={0.15}
          luminanceSmoothing={0.5}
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
