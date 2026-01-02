export type CognitiveMode = "calm" | "focus" | "stress" | "learning" | "creativity";

export interface CognitiveState {
  neuronCount: number;
  connectionDensity: number;
  signalSpeed: number;
  signalDirectionBias: number;
  networkStability: number;
  chaosFactor: number;
  learningProgress: number;
  spatialDistribution: number;
  pulseIntensity: number;
  branchingFactor: number;
  decayRate: number;
  growthRate: number;
}

export const modeTargets: Record<CognitiveMode, CognitiveState> = {
  calm: {
    neuronCount: 2000,
    connectionDensity: 0.4,
    signalSpeed: 0.2,
    signalDirectionBias: 0.8,
    networkStability: 0.95,
    chaosFactor: 0.05,
    learningProgress: 0,
    spatialDistribution: 0.85,
    pulseIntensity: 0.4,
    branchingFactor: 0.3,
    decayRate: 0.02,
    growthRate: 0.005,
  },
  focus: {
    neuronCount: 3500,
    connectionDensity: 0.8,
    signalSpeed: 0.7,
    signalDirectionBias: 0.95,
    networkStability: 0.9,
    chaosFactor: 0.1,
    learningProgress: 0,
    spatialDistribution: 0.6,
    pulseIntensity: 0.8,
    branchingFactor: 0.5,
    decayRate: 0.01,
    growthRate: 0.01,
  },
  stress: {
    neuronCount: 4500,
    connectionDensity: 0.3,
    signalSpeed: 1.5,
    signalDirectionBias: 0.2,
    networkStability: 0.3,
    chaosFactor: 0.9,
    learningProgress: 0,
    spatialDistribution: 1.4,
    pulseIntensity: 1.2,
    branchingFactor: 0.2,
    decayRate: 0.05,
    growthRate: 0.03,
  },
  learning: {
    neuronCount: 4000,
    connectionDensity: 0.7,
    signalSpeed: 0.5,
    signalDirectionBias: 0.6,
    networkStability: 0.7,
    chaosFactor: 0.25,
    learningProgress: 1,
    spatialDistribution: 1.1,
    pulseIntensity: 0.7,
    branchingFactor: 0.9,
    decayRate: 0.005,
    growthRate: 0.04,
  },
  creativity: {
    neuronCount: 3800,
    connectionDensity: 0.6,
    signalSpeed: 0.8,
    signalDirectionBias: 0.3,
    networkStability: 0.5,
    chaosFactor: 0.5,
    learningProgress: 0.5,
    spatialDistribution: 1.2,
    pulseIntensity: 0.9,
    branchingFactor: 1.0,
    decayRate: 0.02,
    growthRate: 0.03,
  },
};

export function lerpState(current: CognitiveState, target: CognitiveState, t: number): CognitiveState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return {
    neuronCount: Math.round(lerp(current.neuronCount, target.neuronCount)),
    connectionDensity: lerp(current.connectionDensity, target.connectionDensity),
    signalSpeed: lerp(current.signalSpeed, target.signalSpeed),
    signalDirectionBias: lerp(current.signalDirectionBias, target.signalDirectionBias),
    networkStability: lerp(current.networkStability, target.networkStability),
    chaosFactor: lerp(current.chaosFactor, target.chaosFactor),
    learningProgress: lerp(current.learningProgress, target.learningProgress),
    spatialDistribution: lerp(current.spatialDistribution, target.spatialDistribution),
    pulseIntensity: lerp(current.pulseIntensity, target.pulseIntensity),
    branchingFactor: lerp(current.branchingFactor, target.branchingFactor),
    decayRate: lerp(current.decayRate, target.decayRate),
    growthRate: lerp(current.growthRate, target.growthRate),
  };
}
