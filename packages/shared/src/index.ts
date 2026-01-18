// Validation schemas
export * from './validation';

// Type definitions
export * from './types';

// Constants
export const API_VERSION = 'v1';

export const CONFIDENCE_THRESHOLDS = {
    LOW: 40,
    MEDIUM: 70,
    HIGH: 100,
} as const;

export const RISK_LEVELS = {
    LOW: 'LOW',
    MEDIUM: 'MEDIUM',
    HIGH: 'HIGH',
} as const;

export const RECOMMENDATIONS = {
    PROCEED: 'PROCEED',
    VALIDATE: 'VALIDATE',
    STOP: 'STOP',
} as const;

export function getConfidenceLevel(score: number): 'LOW' | 'MEDIUM' | 'HIGH' {
    if (score < CONFIDENCE_THRESHOLDS.LOW) return 'LOW';
    if (score < CONFIDENCE_THRESHOLDS.MEDIUM) return 'MEDIUM';
    return 'HIGH';
}

export function getRiskLevelFromScore(score: number): 'LOW' | 'MEDIUM' | 'HIGH' {
    // Inverse of confidence - low confidence = high risk
    if (score >= 70) return 'LOW';
    if (score >= 40) return 'MEDIUM';
    return 'HIGH';
}
