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
function StateBar({
  label,
  value,
  max = 1,
  color,
}: {
  label: string;
  value: number;
  max?: number;
  color: string;
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className="mb-3">
      {/* Label + Value */}
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm md:text-base text-white font-medium">
          {label}
        </span>
        <span className="text-sm md:text-base text-white">
          {Math.round(pct)}%
        </span>
      </div>

      {/* Bar */}
      <div className="h-2.5 md:h-3 bg-white/15 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          style={{
            backgroundColor: color,
            boxShadow: `0 0 12px ${color}80`,
          }}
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
    <div className="relative w-full h-screen h-[100dvh] overflow-hidden bg-black">
      <AnimatePresence>
        {showIntro && <CinematicIntro onComplete={handleIntroComplete} />}
      </AnimatePresence>

      {!showIntro && (
        <>
          <div className="absolute inset-0 z-0">
            <Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-12 h-12 md:w-16 md:h-16 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
                </div>
              }
            >
              <Scene mode={mode} onStateUpdate={handleStateUpdate} />
            </Suspense>
          </div>

<GlassPanel position="left">
  {/* Heading */}
  <h3 className="text-lg md:text-xl font-semibold mb-3 text-white">
    Brain State
  </h3>

  {/* Desktop State Bars */}
  <div className="hidden sm:block">
    <StateBar
      label="Scale"
      value={cognitiveState.scale - 0.5}
      max={1.2}
      color={modeColors[mode]}
    />
    <StateBar
      label="Spread"
      value={Math.abs(cognitiveState.spread)}
      max={0.8}
      color={modeColors[mode]}
    />
    <StateBar
      label="Activity"
      value={cognitiveState.pulse}
      max={1.5}
      color={modeColors[mode]}
    />
    <StateBar
      label="Motion"
      value={cognitiveState.orbit}
      max={1.2}
      color={modeColors[mode]}
    />
    <StateBar
      label="Wave"
      value={cognitiveState.wave}
      max={1.2}
      color={modeColors[mode]}
    />
    <StateBar
      label="Chaos"
      value={cognitiveState.chaos}
      max={1.2}
      color={modeColors[mode]}
    />
    <StateBar
      label="Glow"
      value={cognitiveState.glow}
      max={1.2}
      color={modeColors[mode]}
    />
  </div>

  {/* Mobile State Bars */}
  <div className="sm:hidden">
    <StateBar
      label="Activity"
      value={cognitiveState.pulse}
      max={1.5}
      color={modeColors[mode]}
    />
    <StateBar
      label="Chaos"
      value={cognitiveState.chaos}
      max={1.2}
      color={modeColors[mode]}
    />
    <StateBar
      label="Glow"
      value={cognitiveState.glow}
      max={1.2}
      color={modeColors[mode]}
    />
  </div>

  {/* Live Indicator */}
  <div className="mt-3 flex items-center gap-2">
    <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
    <span className="text-sm md:text-base text-white font-medium">
      Live
    </span>
  </div>
</GlassPanel>



         <GlassPanel position="right">
  {/* Heading */}
  <h3 className="text-lg md:text-xl font-semibold mb-3 text-white">
   Current Mood
  </h3>

  {/* Selected Mood Info */}
  <div className="mb-4 p-4 rounded-xl bg-white/10 border border-white/20">
    <div className="md:text-XL  text-white mb-1">
      {modeInfo.label}
    </div>
    <div className="text-xl  text-white">
      {modeInfo.description}
    </div>
  </div>

  {/* Mood Buttons */}
  <div className="grid grid-cols-2 gap-2 max-h-[40vh] md:max-h-[420px] overflow-y-auto pr-1 custom-scrollbar">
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


        <div className="fixed bottom-2 sm:bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-20 text-center">
  <p className="text-[32px] text-white tracking-[0.5em] uppercase">
    Synaptiq
  </p>
</div>


          <div className="fixed top-0 left-0 right-0 h-12 md:h-16 bg-gradient-to-b from-black/30 to-transparent pointer-events-none z-10" />
          <div className="fixed bottom-0 left-0 right-0 h-12 md:h-16 bg-gradient-to-t from-black/30 to-transparent pointer-events-none z-10" />

          <style jsx global>{`
            .custom-scrollbar::-webkit-scrollbar {
              width: 3px;
            }
            @media (min-width: 768px) {
              .custom-scrollbar::-webkit-scrollbar {
                width: 4px;
              }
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
