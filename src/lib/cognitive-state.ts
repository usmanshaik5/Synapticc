export type CognitiveMode = "calm" | "focus" | "stress" | "learning" | "creativity";

export interface CognitiveState {
  clusterStrength: number;
  dispersionRadius: number;
  connectionIntegrity: number;
  motionStability: number;
  signalCoherence: number;
  noiseAmplitude: number;
  neuronCount: number;
  connectionDensity: number;
  signalSpeed: number;
  branchingFactor: number;
  fragmentationLevel: number;
  jitterIntensity: number;
}

export const modeTargets: Record<CognitiveMode, CognitiveState> = {
  calm: {
    clusterStrength: 0.85,
    dispersionRadius: 0.7,
    connectionIntegrity: 0.95,
    motionStability: 0.95,
    signalCoherence: 0.9,
    noiseAmplitude: 0.05,
    neuronCount: 3000,
    connectionDensity: 0.7,
    signalSpeed: 0.25,
    branchingFactor: 0.3,
    fragmentationLevel: 0.05,
    jitterIntensity: 0.02,
  },
  focus: {
    clusterStrength: 0.95,
    dispersionRadius: 0.5,
    connectionIntegrity: 0.9,
    motionStability: 0.85,
    signalCoherence: 0.95,
    noiseAmplitude: 0.08,
    neuronCount: 3500,
    connectionDensity: 0.85,
    signalSpeed: 0.6,
    branchingFactor: 0.4,
    fragmentationLevel: 0.1,
    jitterIntensity: 0.03,
  },
  stress: {
    clusterStrength: 0.2,
    dispersionRadius: 1.6,
    connectionIntegrity: 0.25,
    motionStability: 0.15,
    signalCoherence: 0.15,
    noiseAmplitude: 0.5,
    neuronCount: 4000,
    connectionDensity: 0.3,
    signalSpeed: 1.8,
    branchingFactor: 0.15,
    fragmentationLevel: 0.85,
    jitterIntensity: 0.25,
  },
  learning: {
    clusterStrength: 0.6,
    dispersionRadius: 1.1,
    connectionIntegrity: 0.75,
    motionStability: 0.7,
    signalCoherence: 0.65,
    noiseAmplitude: 0.15,
    neuronCount: 3800,
    connectionDensity: 0.75,
    signalSpeed: 0.5,
    branchingFactor: 0.85,
    fragmentationLevel: 0.2,
    jitterIntensity: 0.08,
  },
  creativity: {
    clusterStrength: 0.4,
    dispersionRadius: 1.25,
    connectionIntegrity: 0.6,
    motionStability: 0.5,
    signalCoherence: 0.35,
    noiseAmplitude: 0.3,
    neuronCount: 3600,
    connectionDensity: 0.6,
    signalSpeed: 0.7,
    branchingFactor: 0.95,
    fragmentationLevel: 0.4,
    jitterIntensity: 0.12,
  },
};

export function lerpState(current: CognitiveState, target: CognitiveState, t: number): CognitiveState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return {
    clusterStrength: lerp(current.clusterStrength, target.clusterStrength),
    dispersionRadius: lerp(current.dispersionRadius, target.dispersionRadius),
    connectionIntegrity: lerp(current.connectionIntegrity, target.connectionIntegrity),
    motionStability: lerp(current.motionStability, target.motionStability),
    signalCoherence: lerp(current.signalCoherence, target.signalCoherence),
    noiseAmplitude: lerp(current.noiseAmplitude, target.noiseAmplitude),
    neuronCount: Math.round(lerp(current.neuronCount, target.neuronCount)),
    connectionDensity: lerp(current.connectionDensity, target.connectionDensity),
    signalSpeed: lerp(current.signalSpeed, target.signalSpeed),
    branchingFactor: lerp(current.branchingFactor, target.branchingFactor),
    fragmentationLevel: lerp(current.fragmentationLevel, target.fragmentationLevel),
    jitterIntensity: lerp(current.jitterIntensity, target.jitterIntensity),
  };
}
