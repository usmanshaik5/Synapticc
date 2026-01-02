"use client";

import { useState, useCallback, Suspense } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  CinematicIntro,
  GlassPanel,
  ModeButton,
} from "@/components/neuroscape";
import { CognitiveMode, CognitiveState, modeTargets } from "@/lib/cognitive-state";

const Scene = dynamic(
  () => import("@/components/neuroscape/Scene").then((mod) => mod.Scene),
  { ssr: false }
);

const modeDescriptions: Record<CognitiveMode, { label: string; description: string }> = {
  calm: { label: "Calm", description: "Reduced activity, rhythmic patterns" },
  focus: { label: "Focus", description: "Clustered neurons, aligned signals" },
  stress: { label: "Stress", description: "Scattered network, chaotic signals" },
  learning: { label: "Learning", description: "Growing connections, expanding network" },
  creativity: { label: "Creativity", description: "Branching paths, multi-directional flow" },
};

function StructuralMetric({ label, value, max, unit = "" }: { label: string; value: number; max: number; unit?: string }) {
  const percentage = Math.min(100, (value / max) * 100);
  
  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs uppercase tracking-widest text-white/50">{label}</span>
        <span className="text-sm font-mono text-cyan-400">
          {typeof value === "number" ? (value % 1 === 0 ? value.toLocaleString() : value.toFixed(2)) : value}{unit}
        </span>
      </div>
      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

function StateIndicator({ label, value, warning = false }: { label: string; value: number; warning?: boolean }) {
  const color = warning ? "text-orange-400" : "text-cyan-400";
  const bgColor = warning ? "bg-orange-400" : "bg-cyan-400";
  
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
      <span className="text-xs uppercase tracking-wider text-white/40">{label}</span>
      <div className="flex items-center gap-2">
        <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden">
          <div className={`h-full ${bgColor} transition-all duration-300`} style={{ width: `${value * 100}%` }} />
        </div>
        <span className={`text-xs font-mono ${color}`}>{(value * 100).toFixed(0)}%</span>
      </div>
    </div>
  );
}

export default function Home() {
  const [showIntro, setShowIntro] = useState(true);
  const [mode, setMode] = useState<CognitiveMode>("calm");
  const [cognitiveState, setCognitiveState] = useState<CognitiveState>(modeTargets.calm);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  const handleStateUpdate = useCallback((state: CognitiveState) => {
    setCognitiveState(state);
  }, []);

  const modeInfo = modeDescriptions[mode];

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black">
      <AnimatePresence>
        {showIntro && <CinematicIntro onComplete={handleIntroComplete} />}
      </AnimatePresence>

      {!showIntro && (
        <>
          <div className="absolute inset-0 z-0">
            <Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-16 h-16 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
                </div>
              }
            >
              <Scene mode={mode} onStateUpdate={handleStateUpdate} />
            </Suspense>
          </div>

          <GlassPanel position="left">
            <h3
              className="text-lg font-semibold mb-6 tracking-widest uppercase"
              style={{ fontFamily: "'Orbitron', sans-serif", color: "#00aaff" }}
            >
              Structural Metrics
            </h3>

            <StructuralMetric 
              label="Active Neurons" 
              value={cognitiveState.neuronCount} 
              max={5000}
            />
            <StructuralMetric 
              label="Connection Density" 
              value={cognitiveState.connectionDensity * 100} 
              max={100}
              unit="%"
            />
            <StructuralMetric 
              label="Signal Speed" 
              value={cognitiveState.signalSpeed} 
              max={2}
              unit="x"
            />
            <StructuralMetric 
              label="Spatial Distribution" 
              value={cognitiveState.spatialDistribution} 
              max={1.5}
              unit="x"
            />

            <div className="mt-6 pt-4 border-t border-white/10">
              <h4 className="text-xs uppercase tracking-widest text-white/40 mb-3">Network State</h4>
              <StateIndicator label="Stability" value={cognitiveState.networkStability} />
              <StateIndicator label="Chaos" value={cognitiveState.chaosFactor} warning={cognitiveState.chaosFactor > 0.5} />
              <StateIndicator label="Branching" value={cognitiveState.branchingFactor} />
              <StateIndicator label="Growth Rate" value={cognitiveState.growthRate} />
            </div>

            <div className="mt-4 flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-xs text-white/40 uppercase tracking-wider">
                Live Structural Data
              </span>
            </div>
          </GlassPanel>

          <GlassPanel position="right">
            <h3
              className="text-lg font-semibold mb-6 tracking-widest uppercase"
              style={{ fontFamily: "'Orbitron', sans-serif", color: "#00aaff" }}
            >
              Cognitive Mode
            </h3>

            <div className="mb-6 p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-sm font-medium text-cyan-400 mb-1">{modeInfo.label}</div>
              <div className="text-xs text-white/50">{modeInfo.description}</div>
            </div>

            <div className="space-y-2">
              <ModeButton
                mode="calm"
                currentMode={mode}
                onClick={() => setMode("calm")}
                color="#00aaff"
              />
              <ModeButton
                mode="focus"
                currentMode={mode}
                onClick={() => setMode("focus")}
                color="#ffffff"
              />
              <ModeButton
                mode="stress"
                currentMode={mode}
                onClick={() => setMode("stress")}
                color="#ff6644"
              />
              <ModeButton
                mode="learning"
                currentMode={mode}
                onClick={() => setMode("learning")}
                color="#44ff88"
              />
              <ModeButton
                mode="creativity"
                currentMode={mode}
                onClick={() => setMode("creativity")}
                color="#aa88ff"
              />
            </div>

            <div className="mt-6 pt-4 border-t border-white/10">
              <h4 className="text-xs uppercase tracking-widest text-white/40 mb-3">Mode Effects</h4>
              <div className="text-xs text-white/30 space-y-1">
                <div className="flex justify-between">
                  <span>Target Neurons:</span>
                  <span className="text-cyan-400 font-mono">{modeTargets[mode].neuronCount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Target Density:</span>
                  <span className="text-cyan-400 font-mono">{(modeTargets[mode].connectionDensity * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Signal Bias:</span>
                  <span className="text-cyan-400 font-mono">{(modeTargets[mode].signalDirectionBias * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
          </GlassPanel>

          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20 text-center">
            <p
              className="text-sm text-white/30 tracking-[0.3em] uppercase"
              style={{ fontFamily: "'Orbitron', sans-serif" }}
            >
              Neuroscape
            </p>
            <p className="text-xs text-white/15 mt-1 tracking-wider">
              Living Neural Architecture v2.0
            </p>
          </div>

          <div className="fixed top-0 left-0 right-0 h-20 bg-gradient-to-b from-black/40 to-transparent pointer-events-none z-10" />
          <div className="fixed bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/40 to-transparent pointer-events-none z-10" />
        </>
      )}
    </div>
  );
}
