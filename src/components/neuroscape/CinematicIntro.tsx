"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";

interface CinematicIntroProps {
  onComplete: () => void;
}

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const [phase, setPhase] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline();

    tl.to({}, { duration: 0.5 })
      .call(() => setPhase(1))
      .to({}, { duration: 2 })
      .call(() => setPhase(2))
      .to({}, { duration: 2 })
      .call(() => setPhase(3))
      .to({}, { duration: 1.5 })
      .call(() => onComplete());

    return () => {
      tl.kill();
    };
  }, [onComplete]);

  useEffect(() => {
    if (particlesRef.current && phase >= 1) {
      const particles = particlesRef.current.children;
      gsap.fromTo(
        particles,
        {
          scale: 0,
          opacity: 0,
          x: () => (Math.random() - 0.5) * 200,
          y: () => (Math.random() - 0.5) * 200,
        },
        {
          scale: 1,
          opacity: 1,
          x: 0,
          y: 0,
          duration: 2,
          stagger: 0.02,
          ease: "power3.out",
        }
      );
    }
  }, [phase]);

  return (
    <AnimatePresence>
      <motion.div
        ref={containerRef}
        className="fixed inset-0 z-50 bg-black flex items-center justify-center overflow-hidden"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1 }}
      >
        <div className="absolute inset-0 bg-gradient-radial from-cyan-900/20 via-transparent to-transparent" />

        <div
          ref={particlesRef}
          className="absolute inset-0 flex items-center justify-center"
        >
          {phase >= 1 &&
            Array.from({ length: 100 }).map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 rounded-full bg-cyan-400"
                style={{
                  left: `${50 + (Math.cos(i * 0.3) * (30 + (i % 20)))}%`,
                  top: `${50 + (Math.sin(i * 0.3) * (30 + (i % 20)) * 0.6)}%`,
                  opacity: 0.3 + Math.random() * 0.7,
                  boxShadow: "0 0 10px #00d4ff",
                }}
              />
            ))}
        </div>

        <div className="relative z-10 text-center px-8">
          <AnimatePresence mode="wait">
            {phase === 0 && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center"
              >
                <div className="w-16 h-16 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
              </motion.div>
            )}

            {phase === 1 && (
              <motion.h1
                key="title"
                initial={{ opacity: 0, y: 20, letterSpacing: "0.5em" }}
                animate={{ opacity: 1, y: 0, letterSpacing: "0.3em" }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 1 }}
                className="text-5xl md:text-7xl font-extralight text-white tracking-widest"
                style={{
                  fontFamily: "'Orbitron', sans-serif",
                  textShadow: "0 0 40px rgba(0,212,255,0.5)",
                }}
              >
                NEUROSCAPE
              </motion.h1>
            )}

            {phase === 2 && (
              <motion.div
                key="subtitle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
                className="space-y-4"
              >
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-lg md:text-xl text-cyan-300/70 font-light tracking-[0.2em] uppercase"
                >
                  Holographic Mind Interface
                </motion.p>
              </motion.div>
            )}

            {phase === 3 && (
              <motion.p
                key="tagline"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                className="text-xl md:text-2xl text-white/80 font-light italic"
                style={{ textShadow: "0 0 20px rgba(0,212,255,0.3)" }}
              >
                &ldquo;This is not data. This is thought.&rdquo;
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent" />
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black to-transparent" />
      </motion.div>
    </AnimatePresence>
  );
}
