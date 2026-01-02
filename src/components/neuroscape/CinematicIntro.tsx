"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";

interface CinematicIntroProps {
  onComplete: () => void;
}

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const [phase, setPhase] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const particles = useMemo(() => 
    Array.from({ length: 150 }).map((_, i) => ({
      id: i,
      angle: (i / 150) * Math.PI * 2,
      radius: 100 + Math.random() * 150,
      speed: 0.2 + Math.random() * 0.5,
      size: 1 + Math.random() * 2,
      opacity: 0.2 + Math.random() * 0.6,
    })), []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    
    let animationId: number;
    let time = 0;
    
    const animate = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      
      if (phase >= 1) {
        particles.forEach((p) => {
          const angle = p.angle + time * p.speed * 0.01;
          const wobble = Math.sin(time * 0.02 + p.id) * 20;
          const x = cx + Math.cos(angle) * (p.radius + wobble);
          const y = cy + Math.sin(angle) * (p.radius + wobble) * 0.6;
          
          const gradient = ctx.createRadialGradient(x, y, 0, x, y, p.size * 3);
          gradient.addColorStop(0, `rgba(0, 212, 255, ${p.opacity})`);
          gradient.addColorStop(0.5, `rgba(0, 212, 255, ${p.opacity * 0.3})`);
          gradient.addColorStop(1, "transparent");
          
          ctx.beginPath();
          ctx.arc(x, y, p.size * 3, 0, Math.PI * 2);
          ctx.fillStyle = gradient;
          ctx.fill();
        });
        
        for (let i = 0; i < 5; i++) {
          const angle = time * 0.005 + i * (Math.PI * 2 / 5);
          const radius = 80 + Math.sin(time * 0.01) * 20;
          
          ctx.beginPath();
          ctx.arc(cx, cy, radius + i * 30, angle, angle + 0.3);
          ctx.strokeStyle = `rgba(0, 212, 255, ${0.1 - i * 0.015})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      
      time++;
      animationId = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationId);
    };
  }, [phase, particles]);

  useEffect(() => {
    const tl = gsap.timeline();

    tl.to({}, { duration: 0.8 })
      .call(() => setPhase(1))
      .to({}, { duration: 2.5 })
      .call(() => setPhase(2))
      .to({}, { duration: 2.5 })
      .call(() => setPhase(3))
      .to({}, { duration: 2 })
      .call(() => onComplete());

    return () => {
      tl.kill();
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      <motion.div
        ref={containerRef}
        className="fixed inset-0 z-50 bg-[#030308] flex items-center justify-center overflow-hidden"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.1 }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <canvas ref={canvasRef} className="absolute inset-0" />
        
        <div 
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse 50% 30% at 50% 50%, rgba(0,100,150,0.15) 0%, transparent 70%),
              radial-gradient(ellipse 80% 50% at 50% 50%, rgba(0,50,100,0.1) 0%, transparent 70%)
            `,
          }}
        />

        <div className="relative z-10 text-center px-8">
          <AnimatePresence mode="wait">
            {phase === 0 && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col items-center"
              >
                <div className="relative w-20 h-20">
                  <motion.div
                    className="absolute inset-0 rounded-full"
                    style={{ border: "1px solid rgba(0,212,255,0.2)" }}
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  />
                  <motion.div
                    className="absolute inset-2 rounded-full"
                    style={{ border: "1px solid rgba(0,212,255,0.3)" }}
                    animate={{ rotate: -360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  />
                  <motion.div
                    className="absolute inset-4 rounded-full"
                    style={{ border: "2px solid transparent", borderTopColor: "#00d4ff" }}
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  />
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <div className="w-2 h-2 rounded-full bg-cyan-400" style={{ boxShadow: "0 0 20px #00d4ff" }} />
                  </motion.div>
                </div>
              </motion.div>
            )}

            {phase === 1 && (
              <motion.div
                key="title"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -30, filter: "blur(10px)" }}
                transition={{ duration: 0.8 }}
              >
                <motion.h1
                  className="text-5xl md:text-8xl font-extralight text-white relative"
                  style={{ fontFamily: "'Orbitron', sans-serif" }}
                >
                  {"NEUROSCAPE".split("").map((char, i) => (
                    <motion.span
                      key={i}
                      className="inline-block"
                      initial={{ opacity: 0, y: 40, rotateX: -90 }}
                      animate={{ opacity: 1, y: 0, rotateX: 0 }}
                      transition={{
                        duration: 0.8,
                        delay: i * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      style={{
                        textShadow: "0 0 60px rgba(0,212,255,0.5), 0 0 120px rgba(0,212,255,0.2)",
                      }}
                    >
                      {char}
                    </motion.span>
                  ))}
                </motion.h1>
                <motion.div
                  className="h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent mt-8 mx-auto"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: "100%", opacity: 1 }}
                  transition={{ duration: 1.2, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
                />
              </motion.div>
            )}

            {phase === 2 && (
              <motion.div
                key="subtitle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.8 }}
                className="space-y-6"
              >
                <motion.p
                  className="text-lg md:text-2xl text-cyan-300/60 font-light tracking-[0.4em] uppercase"
                  initial={{ opacity: 0, letterSpacing: "0.8em" }}
                  animate={{ opacity: 1, letterSpacing: "0.4em" }}
                  transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  Holographic Mind Interface
                </motion.p>
                <motion.div
                  className="flex justify-center gap-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-cyan-400"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.6 + i * 0.15, type: "spring", stiffness: 500 }}
                      style={{ boxShadow: "0 0 10px #00d4ff" }}
                    />
                  ))}
                </motion.div>
              </motion.div>
            )}

            {phase === 3 && (
              <motion.div
                key="tagline"
                initial={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              >
                <p
                  className="text-xl md:text-3xl text-white/70 font-extralight italic tracking-wide"
                  style={{ textShadow: "0 0 40px rgba(0,212,255,0.3)" }}
                >
                  &ldquo;This is not data. This is thought.&rdquo;
                </p>
                <motion.div
                  className="mt-8 flex justify-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <motion.div
                    className="px-6 py-2 rounded-full border border-cyan-500/20 text-cyan-400/60 text-xs tracking-[0.3em] uppercase"
                    animate={{ 
                      borderColor: ["rgba(0,212,255,0.2)", "rgba(0,212,255,0.4)", "rgba(0,212,255,0.2)"],
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    Initializing
                  </motion.div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.div 
          className="absolute bottom-0 left-0 right-0 h-40"
          style={{
            background: "linear-gradient(to top, #030308 0%, transparent 100%)",
          }}
        />
        <motion.div 
          className="absolute top-0 left-0 right-0 h-40"
          style={{
            background: "linear-gradient(to bottom, #030308 0%, transparent 100%)",
          }}
        />
        
        <div className="absolute inset-0 pointer-events-none" style={{
          background: `
            linear-gradient(90deg, transparent 49.9%, rgba(0,212,255,0.03) 50%, transparent 50.1%),
            linear-gradient(0deg, transparent 49.9%, rgba(0,212,255,0.03) 50%, transparent 50.1%)
          `,
          backgroundSize: "100px 100px",
        }} />
      </motion.div>
    </AnimatePresence>
  );
}
