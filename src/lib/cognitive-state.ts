export type CognitiveMode = 
  | "calm" 
  | "focus" 
  | "stress" 
  | "learning" 
  | "creativity"
  | "meditation"
  | "anxiety"
  | "euphoria"
  | "drowsy"
  | "alert"
  | "confused"
  | "flow"
  | "dreaming"
  | "angry"
  | "peaceful";

export interface CognitiveState {
  scale: number;
  spread: number;
  clumpiness: number;
  pulse: number;
  orbit: number;
  wave: number;
  chaos: number;
  glow: number;
}

export const modeTargets: Record<CognitiveMode, CognitiveState> = {
  calm: {
    scale: 1.0,
    spread: 0.0,
    clumpiness: 0.0,
    pulse: 0.2,
    orbit: 0.0,
    wave: 0.1,
    chaos: 0.0,
    glow: 0.5,
  },
  focus: {
    scale: 0.6,
    spread: -0.3,
    clumpiness: 0.0,
    pulse: 0.05,
    orbit: 0.0,
    wave: 0.0,
    chaos: 0.0,
    glow: 1.0,
  },
  stress: {
    scale: 1.4,
    spread: 0.6,
    clumpiness: 0.7,
    pulse: 1.0,
    orbit: 0.8,
    wave: 0.5,
    chaos: 0.9,
    glow: 0.8,
  },
  learning: {
    scale: 1.2,
    spread: 0.4,
    clumpiness: 0.15,
    pulse: 0.6,
    orbit: 0.3,
    wave: 0.4,
    chaos: 0.2,
    glow: 0.7,
  },
  creativity: {
    scale: 1.3,
    spread: 0.5,
    clumpiness: 0.4,
    pulse: 0.7,
    orbit: 1.0,
    wave: 0.8,
    chaos: 0.5,
    glow: 0.9,
  },
  meditation: {
    scale: 0.8,
    spread: -0.1,
    clumpiness: 0.0,
    pulse: 0.1,
    orbit: 0.0,
    wave: 0.3,
    chaos: 0.0,
    glow: 0.3,
  },
  anxiety: {
    scale: 1.5,
    spread: 0.7,
    clumpiness: 0.8,
    pulse: 1.2,
    orbit: 0.9,
    wave: 0.7,
    chaos: 1.0,
    glow: 0.6,
  },
  euphoria: {
    scale: 1.4,
    spread: 0.6,
    clumpiness: 0.2,
    pulse: 0.9,
    orbit: 1.2,
    wave: 1.0,
    chaos: 0.3,
    glow: 1.2,
  },
  drowsy: {
    scale: 0.9,
    spread: 0.1,
    clumpiness: 0.3,
    pulse: 0.15,
    orbit: 0.05,
    wave: 0.2,
    chaos: 0.1,
    glow: 0.2,
  },
  alert: {
    scale: 1.1,
    spread: 0.2,
    clumpiness: 0.0,
    pulse: 0.8,
    orbit: 0.4,
    wave: 0.3,
    chaos: 0.1,
    glow: 1.0,
  },
  confused: {
    scale: 1.2,
    spread: 0.5,
    clumpiness: 0.9,
    pulse: 0.7,
    orbit: 0.6,
    wave: 0.6,
    chaos: 0.8,
    glow: 0.4,
  },
  flow: {
    scale: 1.15,
    spread: 0.25,
    clumpiness: 0.1,
    pulse: 0.5,
    orbit: 0.7,
    wave: 0.9,
    chaos: 0.0,
    glow: 1.1,
  },
  dreaming: {
    scale: 1.3,
    spread: 0.4,
    clumpiness: 0.5,
    pulse: 0.4,
    orbit: 0.8,
    wave: 1.2,
    chaos: 0.4,
    glow: 0.6,
  },
  angry: {
    scale: 1.6,
    spread: 0.8,
    clumpiness: 0.6,
    pulse: 1.4,
    orbit: 1.0,
    wave: 0.4,
    chaos: 1.2,
    glow: 1.0,
  },
  peaceful: {
    scale: 0.95,
    spread: 0.05,
    clumpiness: 0.0,
    pulse: 0.15,
    orbit: 0.1,
    wave: 0.5,
    chaos: 0.0,
    glow: 0.4,
  },
};

export const modeColors: Record<CognitiveMode, string> = {
  calm: "#00aaff",
  focus: "#ffffff",
  stress: "#ff4444",
  learning: "#44ff88",
  creativity: "#aa88ff",
  meditation: "#88ddff",
  anxiety: "#ff6633",
  euphoria: "#ffdd00",
  drowsy: "#6677aa",
  alert: "#00ffaa",
  confused: "#ff88cc",
  flow: "#00ffff",
  dreaming: "#cc88ff",
  angry: "#ff2200",
  peaceful: "#aaddff",
};

export const modeDescriptions: Record<CognitiveMode, { label: string; description: string }> = {
  calm: { label: "Calm", description: "Balanced, centered, stable" },
  focus: { label: "Focus", description: "Concentrated, tight, intense" },
  stress: { label: "Stress", description: "Scattered, chaotic, disrupted" },
  learning: { label: "Learning", description: "Expanding, curious, growing" },
  creativity: { label: "Creativity", description: "Flowing, exploratory, wild" },
  meditation: { label: "Meditation", description: "Deep stillness, minimal" },
  anxiety: { label: "Anxiety", description: "Fragmented, erratic, tense" },
  euphoria: { label: "Euphoria", description: "Expansive, radiant, soaring" },
  drowsy: { label: "Drowsy", description: "Slow, heavy, fading" },
  alert: { label: "Alert", description: "Sharp, responsive, awake" },
  confused: { label: "Confused", description: "Scattered, disorganized" },
  flow: { label: "Flow", description: "Harmonious, rhythmic, smooth" },
  dreaming: { label: "Dreaming", description: "Surreal, floating, abstract" },
  angry: { label: "Angry", description: "Explosive, intense, fiery" },
  peaceful: { label: "Peaceful", description: "Serene, gentle, soft" },
};

export function lerpState(current: CognitiveState, target: CognitiveState, t: number): CognitiveState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return {
    scale: lerp(current.scale, target.scale),
    spread: lerp(current.spread, target.spread),
    clumpiness: lerp(current.clumpiness, target.clumpiness),
    pulse: lerp(current.pulse, target.pulse),
    orbit: lerp(current.orbit, target.orbit),
    wave: lerp(current.wave, target.wave),
    chaos: lerp(current.chaos, target.chaos),
    glow: lerp(current.glow, target.glow),
  };
}
