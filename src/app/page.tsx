"use client";

import { useState, useCallback, useEffect, Suspense } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  CinematicIntro,
  GlassPanel,
  MetricDisplay,
  ModeButton,
  Toggle,
} from "@/components/neuroscape";

const Scene = dynamic(
  () => import("@/components/neuroscape/Scene").then((mod) => mod.Scene),
  { ssr: false }
);

type Mode = "calm" | "focus" | "stress" | "learning";

const modeColors: Record<Mode, string> = {
  calm: "#00d4ff",
  focus: "#ffffff",
  stress: "#ff4444",
  learning: "#ffd700",
};

const modeMetrics: Record<
  Mode,
  { thought: number; focus: number; stress: number; emotion: string }
> = {
  calm: { thought: 45, focus: 60, stress: 15, emotion: "Serene" },
  focus: { thought: 85, focus: 95, stress: 30, emotion: "Concentrated" },
  stress: { thought: 92, focus: 40, stress: 88, emotion: "Overwhelmed" },
  learning: { thought: 78, focus: 75, stress: 25, emotion: "Curious" },
};

export default function Home() {
  const [showIntro, setShowIntro] = useState(true);
  const [mode, setMode] = useState<Mode>("calm");
  const [showSynapses, setShowSynapses] = useState(true);
  const [showPulses, setShowPulses] = useState(true);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  const metrics = modeMetrics[mode];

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
              <Scene mode={mode} />
            </Suspense>
          </div>

          <GlassPanel position="left">
            <motion.h3
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.2 }}
              className="text-lg font-semibold mb-6 tracking-widest uppercase"
              style={{
                fontFamily: "'Orbitron', sans-serif",
                color: modeColors[mode],
              }}
            >
              Neural Activity
            </motion.h3>

            <MetricDisplay
              label="Thought Activity"
              value={metrics.thought}
              color={modeColors[mode]}
            />
            <MetricDisplay
              label="Focus Level"
              value={metrics.focus}
              color={modeColors[mode]}
            />
            <MetricDisplay
              label="Stress Index"
              value={metrics.stress}
              color={mode === "stress" ? "#ff4444" : modeColors[mode]}
            />

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 3 }}
              className="mt-6 pt-4 border-t border-white/10"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs uppercase tracking-widest text-white/60">
                  Emotional State
                </span>
                <span
                  className="text-sm font-medium"
                  style={{ color: modeColors[mode] }}
                >
                  {metrics.emotion}
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 3.2 }}
              className="mt-6 flex items-center gap-3"
            >
              <div
                className="w-3 h-3 rounded-full animate-pulse"
                style={{ backgroundColor: modeColors[mode] }}
              />
              <span className="text-xs text-white/50 uppercase tracking-wider">
                Live Neural Feed
              </span>
            </motion.div>
          </GlassPanel>

          <GlassPanel position="right">
            <motion.h3
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.2 }}
              className="text-lg font-semibold mb-6 tracking-widest uppercase"
              style={{ fontFamily: "'Orbitron', sans-serif", color: "#00d4ff" }}
            >
              Control Panel
            </motion.h3>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.4 }}
              className="mb-6"
            >
              <span className="text-xs uppercase tracking-widest text-white/60 block mb-3">
                Visualization Mode
              </span>
              <ModeButton
                mode="calm"
                currentMode={mode}
                onClick={() => setMode("calm")}
                color="#00d4ff"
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
                color="#ff4444"
              />
              <ModeButton
                mode="learning"
                currentMode={mode}
                onClick={() => setMode("learning")}
                color="#ffd700"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.6 }}
              className="pt-4 border-t border-white/10"
            >
              <span className="text-xs uppercase tracking-widest text-white/60 block mb-4">
                Visual Toggles
              </span>
              <Toggle
                label="Synapses"
                enabled={showSynapses}
                onChange={() => setShowSynapses(!showSynapses)}
              />
              <Toggle
                label="Thought Pulses"
                enabled={showPulses}
                onChange={() => setShowPulses(!showPulses)}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.8 }}
              className="mt-6 pt-4 border-t border-white/10"
            >
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs uppercase tracking-widest text-white/60">
                  Neural Density
                </span>
                <span className="text-sm font-mono text-cyan-400">3,000</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs uppercase tracking-widest text-white/60">
                  Cognitive Speed
                </span>
                <span className="text-sm font-mono text-cyan-400">60 FPS</span>
              </div>
            </motion.div>
          </GlassPanel>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 3, duration: 1 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20 text-center"
          >
            <p
              className="text-sm text-white/40 tracking-[0.3em] uppercase"
              style={{ fontFamily: "'Orbitron', sans-serif" }}
            >
              Neuroscape
            </p>
            <p className="text-xs text-white/20 mt-1 tracking-wider">
              Holographic Mind Interface v1.0
            </p>
          </motion.div>

          <div className="fixed top-0 left-0 right-0 h-24 bg-gradient-to-b from-black/50 to-transparent pointer-events-none z-10" />
          <div className="fixed bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/50 to-transparent pointer-events-none z-10" />
        </>
      )}
    </div>
  );
}
