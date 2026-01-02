"use client";

import { useState, useCallback, Suspense } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  CinematicIntro,
  GlassPanel,
  ModeButton,
} from "@/components/neuroscape";
import { CognitiveMode, CognitiveState, modeTargets, modeDescriptions, modeColors } from "@/lib/cognitive-state";

const Scene = dynamic(
  () => import("@/components/neuroscape/Scene").then((mod) => mod.Scene),
  { ssr: false }
);

const allModes: CognitiveMode[] = [
  "calm", "focus", "stress", "learning", "creativity",
  "meditation", "anxiety", "euphoria", "drowsy", "alert",
  "confused", "flow", "dreaming", "angry", "peaceful"
];

function StateBar({ label, value, max = 1 }: { label: string; value: number; max?: number }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const isHigh = pct > 60;
  
  return (
    <div className="mb-2">
      <div className="flex justify-between items-center mb-0.5">
        <span className="text-[10px] uppercase tracking-widest text-white/50">{label}</span>
        <span className="text-[10px] font-mono text-cyan-400">{(value * 100).toFixed(0)}%</span>
      </div>
      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className={`h-full ${isHigh ? "bg-gradient-to-r from-orange-500 to-orange-400" : "bg-gradient-to-r from-cyan-600 to-cyan-400"}`}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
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
              className="text-sm font-semibold mb-3 tracking-widest uppercase"
              style={{ fontFamily: "'Orbitron', sans-serif", color: "#00aaff" }}
            >
              Brain State
            </h3>

            <StateBar label="Scale" value={cognitiveState.scale - 0.5} max={1.2} />
            <StateBar label="Spread" value={Math.abs(cognitiveState.spread)} max={0.8} />
            <StateBar label="Activity" value={cognitiveState.pulse} max={1.5} />
            <StateBar label="Motion" value={cognitiveState.orbit} max={1.2} />
            <StateBar label="Wave" value={cognitiveState.wave} max={1.2} />
            <StateBar label="Chaos" value={cognitiveState.chaos} max={1.2} />
            <StateBar label="Glow" value={cognitiveState.glow} max={1.2} />

            <div className="mt-3 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-[10px] text-white/30 uppercase tracking-wider">Live</span>
            </div>
          </GlassPanel>

          <GlassPanel position="right">
            <h3
              className="text-sm font-semibold mb-2 tracking-widest uppercase"
              style={{ fontFamily: "'Orbitron', sans-serif", color: "#00aaff" }}
            >
              Mood
            </h3>

            <div className="mb-3 p-2 rounded-lg bg-white/5 border border-white/10">
              <div className="text-xs font-medium mb-0.5" style={{ color: modeColors[mode] }}>{modeInfo.label}</div>
              <div className="text-[10px] text-white/40">{modeInfo.description}</div>
            </div>

            <div className="grid grid-cols-2 gap-1 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
              {allModes.map((m) => (
                <ModeButton
                  key={m}
                  mode={m}
                  currentMode={mode}
                  onClick={() => setMode(m)}
                  color={modeColors[m]}
                />
              ))}
            </div>
          </GlassPanel>

          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20 text-center">
            <p className="text-xs text-white/25 tracking-[0.25em] uppercase" style={{ fontFamily: "'Orbitron', sans-serif" }}>
              Neuroscape
            </p>
          </div>

          <div className="fixed top-0 left-0 right-0 h-16 bg-gradient-to-b from-black/30 to-transparent pointer-events-none z-10" />
          <div className="fixed bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/30 to-transparent pointer-events-none z-10" />

          <style jsx global>{`
            .custom-scrollbar::-webkit-scrollbar {
              width: 4px;
            }
            .custom-scrollbar::-webkit-scrollbar-track {
              background: rgba(255,255,255,0.05);
              border-radius: 4px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb {
              background: rgba(0,170,255,0.3);
              border-radius: 4px;
            }
          `}</style>
        </>
      )}
    </div>
  );
}
