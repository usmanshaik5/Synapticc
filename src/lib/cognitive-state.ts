export type CognitiveMode = "calm" | "focus" | "stress" | "learning" | "creativity";

export interface CognitiveState {
  neuronCount: number;
  clusterStrength: number;
  dispersionRadius: number;
  connectionIntegrity: number;
  connectionDensity: number;
  motionStability: number;
  signalCoherence: number;
  noiseAmplitude: number;
  jitterIntensity: number;
  fragmentationLevel: number;
  signalSpeed: number;
  growthRate: number;
}

export const modeTargets: Record<CognitiveMode, CognitiveState> = {
  calm: {
    neuronCount: 3000,
    clusterStrength: 0.85,
    dispersionRadius: 0.9,
    connectionIntegrity: 0.95,
    connectionDensity: 0.7,
    motionStability: 0.95,
    signalCoherence: 0.9,
    noiseAmplitude: 0.02,
    jitterIntensity: 0.01,
    fragmentationLevel: 0.05,
    signalSpeed: 0.3,
    growthRate: 0,
  },
  focus: {
    neuronCount: 3200,
    clusterStrength: 0.95,
    dispersionRadius: 0.7,
    connectionIntegrity: 0.9,
    connectionDensity: 0.85,
    motionStability: 0.9,
    signalCoherence: 0.95,
    noiseAmplitude: 0.01,
    jitterIntensity: 0.005,
    fragmentationLevel: 0.1,
    signalSpeed: 0.6,
    growthRate: 0,
  },
  stress: {
    neuronCount: 3500,
    clusterStrength: 0.3,
    dispersionRadius: 1.6,
    connectionIntegrity: 0.3,
    connectionDensity: 0.35,
    motionStability: 0.2,
    signalCoherence: 0.15,
    noiseAmplitude: 0.15,
    jitterIntensity: 0.25,
    fragmentationLevel: 0.85,
    signalSpeed: 1.8,
    growthRate: 0,
  },
  learning: {
    neuronCount: 3800,
    clusterStrength: 0.7,
    dispersionRadius: 1.15,
    connectionIntegrity: 0.75,
    connectionDensity: 0.75,
    motionStability: 0.7,
    signalCoherence: 0.65,
    noiseAmplitude: 0.04,
    jitterIntensity: 0.03,
    fragmentationLevel: 0.2,
    signalSpeed: 0.5,
    growthRate: 0.02,
  },
  creativity: {
    neuronCount: 3400,
    clusterStrength: 0.5,
    dispersionRadius: 1.3,
    connectionIntegrity: 0.6,
    connectionDensity: 0.6,
    motionStability: 0.5,
    signalCoherence: 0.4,
    noiseAmplitude: 0.08,
    jitterIntensity: 0.06,
    fragmentationLevel: 0.4,
    signalSpeed: 0.7,
    growthRate: 0.01,
  },
};

export function lerpState(current: CognitiveState, target: CognitiveState, t: number): CognitiveState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return {
    neuronCount: Math.round(lerp(current.neuronCount, target.neuronCount)),
    clusterStrength: lerp(current.clusterStrength, target.clusterStrength),
    dispersionRadius: lerp(current.dispersionRadius, target.dispersionRadius),
    connectionIntegrity: lerp(current.connectionIntegrity, target.connectionIntegrity),
    connectionDensity: lerp(current.connectionDensity, target.connectionDensity),
    motionStability: lerp(current.motionStability, target.motionStability),
    signalCoherence: lerp(current.signalCoherence, target.signalCoherence),
    noiseAmplitude: lerp(current.noiseAmplitude, target.noiseAmplitude),
    jitterIntensity: lerp(current.jitterIntensity, target.jitterIntensity),
    fragmentationLevel: lerp(current.fragmentationLevel, target.fragmentationLevel),
    signalSpeed: lerp(current.signalSpeed, target.signalSpeed),
    growthRate: lerp(current.growthRate, target.growthRate),
  };
}
