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
  calm: { label: "Calm", description: "Compact, smooth, stable breathing" },
  focus: { label: "Focus", description: "Tight, centered, minimal motion" },
  stress: { label: "Stress", description: "Scattered, clumpy, jittery" },
  learning: { label: "Learning", description: "Expanding, growing outward" },
  creativity: { label: "Creativity", description: "Branching, exploratory" },
};

function StateBar({ label, value, max = 1 }: { label: string; value: number; max?: number }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const isHigh = pct > 60;
  
  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs uppercase tracking-widest text-white/50">{label}</span>
        <span className="text-xs font-mono text-cyan-400">{(value * 100).toFixed(0)}%</span>
      </div>
      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className={`h-full ${isHigh ? "bg-gradient-to-r from-orange-500 to-orange-400" : "bg-gradient-to-r from-cyan-600 to-cyan-400"}`}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.3 }}
        />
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
              className="text-base font-semibold mb-4 tracking-widest uppercase"
              style={{ fontFamily: "'Orbitron', sans-serif", color: "#00aaff" }}
            >
              Brain State
            </h3>

            <StateBar label="Scale" value={cognitiveState.scale - 0.5} max={0.7} />
            <StateBar label="Jitter" value={cognitiveState.jitter} max={0.03} />
            <StateBar label="Speed" value={cognitiveState.speed} max={1.5} />
            <StateBar label="Spread" value={Math.abs(cognitiveState.spread)} max={0.4} />
            <StateBar label="Clumpiness" value={cognitiveState.clumpiness} max={1} />

            <div className="mt-4 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-xs text-white/30 uppercase tracking-wider">Live</span>
            </div>
          </GlassPanel>

          <GlassPanel position="right">
            <h3
              className="text-base font-semibold mb-4 tracking-widest uppercase"
              style={{ fontFamily: "'Orbitron', sans-serif", color: "#00aaff" }}
            >
              Mood
            </h3>

            <div className="mb-4 p-2.5 rounded-lg bg-white/5 border border-white/10">
              <div className="text-sm font-medium text-cyan-400 mb-0.5">{modeInfo.label}</div>
              <div className="text-xs text-white/40">{modeInfo.description}</div>
            </div>

            <div className="space-y-1.5">
              <ModeButton mode="calm" currentMode={mode} onClick={() => setMode("calm")} color="#00aaff" />
              <ModeButton mode="focus" currentMode={mode} onClick={() => setMode("focus")} color="#ffffff" />
              <ModeButton mode="stress" currentMode={mode} onClick={() => setMode("stress")} color="#ff6644" />
              <ModeButton mode="learning" currentMode={mode} onClick={() => setMode("learning")} color="#44ff88" />
              <ModeButton mode="creativity" currentMode={mode} onClick={() => setMode("creativity")} color="#aa88ff" />
            </div>
          </GlassPanel>

          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20 text-center">
            <p className="text-xs text-white/25 tracking-[0.25em] uppercase" style={{ fontFamily: "'Orbitron', sans-serif" }}>
              Neuroscape
            </p>
          </div>

          <div className="fixed top-0 left-0 right-0 h-16 bg-gradient-to-b from-black/30 to-transparent pointer-events-none z-10" />
          <div className="fixed bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/30 to-transparent pointer-events-none z-10" />
        </>
      )}
    </div>
  );
}
