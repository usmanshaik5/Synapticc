export type CognitiveMode = "calm" | "focus" | "stress" | "learning" | "creativity";

export interface CognitiveState {
  scale: number;
  spread: number;
  clumpiness: number;
}

export const modeTargets: Record<CognitiveMode, CognitiveState> = {
  calm: {
    scale: 1.0,
    spread: 0.0,
    clumpiness: 0.0,
  },
  focus: {
    scale: 0.88,
    spread: -0.08,
    clumpiness: 0.0,
  },
  stress: {
    scale: 1.12,
    spread: 0.25,
    clumpiness: 0.5,
  },
  learning: {
    scale: 1.08,
    spread: 0.12,
    clumpiness: 0.05,
  },
  creativity: {
    scale: 1.04,
    spread: 0.15,
    clumpiness: 0.2,
  },
};

export function lerpState(current: CognitiveState, target: CognitiveState, t: number): CognitiveState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return {
    scale: lerp(current.scale, target.scale),
    spread: lerp(current.spread, target.spread),
    clumpiness: lerp(current.clumpiness, target.clumpiness),
  };
}
