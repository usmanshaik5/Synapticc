export type CognitiveMode = "calm" | "focus" | "stress" | "learning" | "creativity";

export interface CognitiveState {
  scale: number;
  spread: number;
  clumpiness: number;
  pulse: number;
  orbit: number;
}

export const modeTargets: Record<CognitiveMode, CognitiveState> = {
  calm: {
    scale: 1.0,
    spread: 0.0,
    clumpiness: 0.0,
    pulse: 0.3,
    orbit: 0.0,
  },
  focus: {
    scale: 0.7,
    spread: -0.2,
    clumpiness: 0.0,
    pulse: 0.1,
    orbit: 0.0,
  },
  stress: {
    scale: 1.3,
    spread: 0.5,
    clumpiness: 0.6,
    pulse: 0.8,
    orbit: 0.5,
  },
  learning: {
    scale: 1.15,
    spread: 0.3,
    clumpiness: 0.1,
    pulse: 0.5,
    orbit: 0.2,
  },
  creativity: {
    scale: 1.2,
    spread: 0.4,
    clumpiness: 0.3,
    pulse: 0.6,
    orbit: 0.8,
  },
};

export function lerpState(current: CognitiveState, target: CognitiveState, t: number): CognitiveState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return {
    scale: lerp(current.scale, target.scale),
    spread: lerp(current.spread, target.spread),
    clumpiness: lerp(current.clumpiness, target.clumpiness),
    pulse: lerp(current.pulse, target.pulse),
    orbit: lerp(current.orbit, target.orbit),
  };
}
