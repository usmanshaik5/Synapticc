export type CognitiveMode = "calm" | "focus" | "stress" | "learning" | "creativity";

export interface CognitiveState {
  scale: number;
  jitter: number;
  speed: number;
  spread: number;
  clumpiness: number;
}

export const modeTargets: Record<CognitiveMode, CognitiveState> = {
  calm: {
    scale: 1.0,
    jitter: 0.002,
    speed: 0.3,
    spread: 0.0,
    clumpiness: 0.0,
  },
  focus: {
    scale: 0.85,
    jitter: 0.001,
    speed: 0.2,
    spread: -0.1,
    clumpiness: 0.0,
  },
  stress: {
    scale: 1.15,
    jitter: 0.025,
    speed: 1.2,
    spread: 0.3,
    clumpiness: 0.7,
  },
  learning: {
    scale: 1.1,
    jitter: 0.005,
    speed: 0.4,
    spread: 0.15,
    clumpiness: 0.1,
  },
  creativity: {
    scale: 1.05,
    jitter: 0.01,
    speed: 0.6,
    spread: 0.2,
    clumpiness: 0.3,
  },
};

export function lerpState(current: CognitiveState, target: CognitiveState, t: number): CognitiveState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return {
    scale: lerp(current.scale, target.scale),
    jitter: lerp(current.jitter, target.jitter),
    speed: lerp(current.speed, target.speed),
    spread: lerp(current.spread, target.spread),
    clumpiness: lerp(current.clumpiness, target.clumpiness),
  };
}
