"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { NeuralBrain } from "./NeuralBrain";
import { CognitiveMode, CognitiveState } from "@/lib/cognitive-state";

interface SceneProps {
  mode: CognitiveMode;
  onStateUpdate?: (state: CognitiveState) => void;
}

export function Scene({ mode, onStateUpdate }: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 3.5], fov: 50 }}
      dpr={[1.5, 2]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      style={{ background: "#000408" }}
    >
      <color attach="background" args={["#000408"]} />
      <fog attach="fog" args={["#000408", 3, 7]} />

      <ambientLight intensity={0.02} />
      <pointLight position={[2, 2, 2]} intensity={0.1} color="#0066cc" />

      <NeuralBrain mode={mode} onStateUpdate={onStateUpdate} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={false}
        dampingFactor={0.02}
        enableDamping
        rotateSpeed={0.2}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={(Math.PI * 2) / 3}
      />

      <EffectComposer>
        <Bloom intensity={1.0} luminanceThreshold={0.2} luminanceSmoothing={0.5} mipmapBlur radius={0.7} />
        <Vignette offset={0.2} darkness={0.5} />
      </EffectComposer>
    </Canvas>
  );
}
