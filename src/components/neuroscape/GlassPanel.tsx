"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ReactNode, useRef, useState, useEffect } from "react";

interface GlassPanelProps {
  children: ReactNode;
  position: "left" | "right";
  className?: string;
}

export function GlassPanel({
  children,
  position,
  className = "",
}: GlassPanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [2, -2]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-2, 2]), { stiffness: 300, damping: 30 });
  
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setIsHovered(false);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      initial={{ 
        opacity: 0, 
        x: position === "left" ? -60 : 60,
        scale: 0.9,
        filter: "blur(10px)"
      }}
      animate={{ 
        opacity: 1, 
        x: 0,
        scale: 1,
        filter: "blur(0px)"
      }}
      transition={{ 
        duration: 1.2, 
        delay: position === "left" ? 0.2 : 0.4,
        ease: [0.16, 1, 0.3, 1]
      }}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1200,
      }}
      className={`
        fixed z-20
        ${position === "left" 
          ? "left-3 sm:left-4 md:left-6 top-3 sm:top-4 md:top-1/2 md:-translate-y-1/2" 
          : "right-3 sm:right-4 md:right-6 bottom-3 sm:bottom-4 md:top-1/2 md:-translate-y-1/2 md:bottom-auto"
        }
        w-[calc(50%-1rem)] sm:w-52 md:w-60 lg:w-72
        p-3 sm:p-4 md:p-5 lg:p-6 
        rounded-xl md:rounded-2xl
        backdrop-blur-xl md:backdrop-blur-2xl
        border border-white/[0.08]
        max-h-[45vh] md:max-h-[85vh] overflow-y-auto
        ${className}
      `}
    >
      <div 
        className="absolute inset-0 rounded-xl md:rounded-2xl opacity-60"
        style={{
          background: `
            radial-gradient(
              ellipse 80% 50% at ${position === "left" ? "100%" : "0%"} 0%,
              rgba(0,212,255,0.08) 0%,
              transparent 50%
            ),
            linear-gradient(
              ${position === "left" ? "135deg" : "225deg"},
              rgba(255,255,255,0.03) 0%,
              rgba(0,0,0,0.4) 100%
            )
          `,
        }}
      />
      
      <motion.div 
        className="absolute inset-0 rounded-xl md:rounded-2xl pointer-events-none"
        animate={{
          boxShadow: isHovered 
            ? `0 0 60px rgba(0,212,255,0.15), inset 0 0 60px rgba(0,212,255,0.03)`
            : `0 0 40px rgba(0,0,0,0.3), inset 0 0 40px rgba(0,212,255,0.01)`
        }}
        transition={{ duration: 0.4 }}
      />
      
      <div 
        className="absolute inset-[1px] rounded-xl md:rounded-2xl pointer-events-none"
        style={{
          background: `linear-gradient(
            ${position === "left" ? "135deg" : "225deg"},
            rgba(255,255,255,0.1) 0%,
            transparent 40%,
            transparent 60%,
            rgba(255,255,255,0.05) 100%
          )`,
          mask: "linear-gradient(black, black) content-box, linear-gradient(black, black)",
          maskComposite: "exclude",
          WebkitMaskComposite: "xor",
          padding: "1px",
        }}
      />
      
      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
}

interface MetricDisplayProps {
  label: string;
  value: number;
  maxValue?: number;
  color?: string;
  unit?: string;
}

export function MetricDisplay({
  label,
  value,
  maxValue = 100,
  color = "#00d4ff",
  unit = "%",
}: MetricDisplayProps) {
  const percentage = (value / maxValue) * 100;
  const [displayValue, setDisplayValue] = useState(0);
  
  useEffect(() => {
    const duration = 1200;
    const startTime = Date.now();
    const startValue = displayValue;
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      
      setDisplayValue(Math.round(startValue + (value - startValue) * eased));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [value]);

  return (
    <div className="mb-3 md:mb-5 group">
      <div className="flex justify-between items-center mb-1.5 md:mb-2.5">
        <span className="text-[8px] md:text-[10px] uppercase tracking-[0.15em] md:tracking-[0.2em] text-white/40 font-medium transition-colors duration-300 group-hover:text-white/60">
          {label}
        </span>
        <motion.span 
          className="text-xs md:text-sm font-mono tabular-nums"
          style={{ color }}
          animate={{ textShadow: `0 0 20px ${color}40` }}
        >
          {displayValue}
          <span className="text-white/30 ml-0.5">{unit}</span>
        </motion.span>
      </div>
      <div className="h-[2px] md:h-[3px] bg-white/[0.04] rounded-full overflow-hidden relative">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ 
            background: `linear-gradient(90deg, ${color}20, ${color}90, ${color})`,
          }}
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: `${percentage}%`, opacity: 1 }}
          transition={{ 
            duration: 1.2, 
            delay: 0.3,
            ease: [0.16, 1, 0.3, 1]
          }}
        />
        <motion.div
          className="absolute inset-y-0 rounded-full"
          style={{ 
            background: `linear-gradient(90deg, transparent, ${color}60, transparent)`,
            width: "30%",
          }}
          animate={{ 
            left: ["-30%", "100%"],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatDelay: 3,
            ease: "easeInOut",
          }}
        />
      </div>
    </div>
  );
}

interface ModeButtonProps {
  mode: string;
  currentMode: string;
  onClick: () => void;
  color: string;
}

export function ModeButton({
  mode,
  currentMode,
  onClick,
  color,
}: ModeButtonProps) {
  const isActive = mode === currentMode;

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`
        w-full py-2 sm:py-2.5 md:py-3 lg:py-3.5 
        px-2 sm:px-3 md:px-4 
        rounded-lg md:rounded-xl mb-1 sm:mb-1.5 md:mb-2 lg:mb-2.5
        text-[8px] sm:text-[9px] md:text-[10px] uppercase tracking-[0.15em] md:tracking-[0.25em] font-medium
        relative overflow-hidden
        border transition-colors duration-500
        ${isActive
          ? "border-white/20 bg-white/[0.06]"
          : "border-white/[0.04] bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.04]"
        }
      `}
      style={{
        color: isActive ? color : "rgba(255,255,255,0.4)",
      }}
    >
      <motion.div
        className="absolute inset-0 rounded-lg md:rounded-xl"
        initial={false}
        animate={{
          background: isActive 
            ? `radial-gradient(ellipse 100% 100% at 50% 100%, ${color}15 0%, transparent 70%)`
            : "transparent",
          boxShadow: isActive ? `0 4px 30px ${color}20, inset 0 1px 0 rgba(255,255,255,0.1)` : "none",
        }}
        transition={{ duration: 0.5 }}
      />
      
      {isActive && (
        <motion.div
          className="absolute left-1.5 sm:left-2 md:left-3 top-1/2 -translate-y-1/2 w-1 h-1 md:w-1.5 md:h-1.5 rounded-full"
          style={{ backgroundColor: color }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: color }}
            animate={{ scale: [1, 2], opacity: [0.6, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        </motion.div>
      )}
      
      <span className="relative z-10">{mode}</span>
    </motion.button>
  );
}

interface ToggleProps {
  label: string;
  enabled: boolean;
  onChange: () => void;
}

export function Toggle({ label, enabled, onChange }: ToggleProps) {
  return (
    <div className="flex justify-between items-center mb-3 md:mb-4 group">
      <span className="text-[8px] md:text-[10px] uppercase tracking-[0.15em] md:tracking-[0.2em] text-white/40 font-medium transition-colors duration-300 group-hover:text-white/60">
        {label}
      </span>
      <motion.button
        onClick={onChange}
        className="w-9 md:w-11 h-5 md:h-6 rounded-full relative p-0.5"
        style={{
          background: enabled 
            ? "linear-gradient(90deg, rgba(0,180,220,0.4), rgba(0,212,255,0.5))"
            : "rgba(255,255,255,0.06)",
        }}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          className="absolute inset-0 rounded-full"
          animate={{
            boxShadow: enabled 
              ? "0 0 20px rgba(0,212,255,0.3), inset 0 0 10px rgba(0,212,255,0.2)"
              : "inset 0 1px 2px rgba(0,0,0,0.2)",
          }}
          transition={{ duration: 0.3 }}
        />
        <motion.div
          className="w-4 h-4 md:w-5 md:h-5 rounded-full relative"
          style={{
            background: enabled
              ? "linear-gradient(135deg, #fff 0%, #e0f7ff 100%)"
              : "linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.6) 100%)",
          }}
          animate={{ 
            x: enabled ? 16 : 0,
            boxShadow: enabled 
              ? "0 2px 8px rgba(0,0,0,0.3), 0 0 12px rgba(0,212,255,0.4)"
              : "0 1px 4px rgba(0,0,0,0.3)",
          }}
          transition={{ 
            type: "spring", 
            stiffness: 500, 
            damping: 30 
          }}
        />
      </motion.button>
    </div>
  );
}
