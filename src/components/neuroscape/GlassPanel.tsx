"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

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
  return (
    <motion.div
      initial={{ opacity: 0, x: position === "left" ? -20 : 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`
          fixed top-1/2 -translate-y-1/2 z-20
          ${position === "left" ? "left-6" : "right-6"}
          w-72 p-6 rounded-2xl
          bg-black/30 backdrop-blur-xl
          border border-white/10
          shadow-2xl shadow-cyan-500/10
          ${className}
        `}
      style={{
        background:
          "linear-gradient(135deg, rgba(0,0,0,0.4) 0%, rgba(20,20,40,0.3) 100%)",
      }}
    >
      {children}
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

  return (
    <motion.div
      className="mb-4"
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 400 }}
    >
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs uppercase tracking-widest text-white/60 font-light">
          {label}
        </span>
        <span className="text-sm font-mono" style={{ color }}>
          {value}
          {unit}
        </span>
      </div>
      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${color}40, ${color})` }}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1.5, delay: 2.5, ease: "easeOut" }}
        />
      </div>
    </motion.div>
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
      className={`
        w-full py-3 px-4 rounded-xl mb-2
        text-xs uppercase tracking-widest font-medium
        transition-all duration-300
        border
        ${
          isActive
            ? "border-white/30 bg-white/10"
            : "border-white/5 bg-white/5 hover:bg-white/10"
        }
      `}
      style={{
        color: isActive ? color : "rgba(255,255,255,0.5)",
        boxShadow: isActive ? `0 0 20px ${color}30` : "none",
      }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {mode}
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
    <div className="flex justify-between items-center mb-3">
      <span className="text-xs uppercase tracking-widest text-white/60 font-light">
        {label}
      </span>
      <motion.button
        onClick={onChange}
        className={`
          w-10 h-5 rounded-full relative
          transition-colors duration-300
          ${enabled ? "bg-cyan-500/50" : "bg-white/10"}
        `}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          className="w-4 h-4 rounded-full bg-white absolute top-0.5"
          animate={{ left: enabled ? "calc(100% - 18px)" : "2px" }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </motion.button>
    </div>
  );
}
