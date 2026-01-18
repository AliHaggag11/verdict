// ============================================================================
// API RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

// ============================================================================
// AUTH TYPES
// ============================================================================

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}

export interface AuthUser {
    id: string;
    email: string;
    name: string;
    role: 'FOUNDER' | 'ADMIN' | 'EXPERT';
}

export interface AuthResponse {
    user: AuthUser;
    tokens: AuthTokens;
}

// ============================================================================
// PROJECT TYPES
// ============================================================================

export type ProjectStatus =
    | 'DRAFT'
    | 'ANALYZING'
    | 'VALIDATED'
    | 'NEEDS_WORK'
    | 'STOPPED'
    | 'COMPLETE';

export type Recommendation = 'PROCEED' | 'VALIDATE' | 'STOP';

export interface ProjectSummary {
    id: string;
    name: string;
    status: ProjectStatus;
    recommendation: Recommendation | null;
    confidenceScore: number | null;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | null;
    updatedAt: string;
}

// ============================================================================
// ANALYSIS TYPES
// ============================================================================

export interface Risk {
    risk: string;
    severity: 'low' | 'medium' | 'high';
    mitigation: string;
}

export interface Assumption {
    assumption: string;
    tested: boolean;
}

export interface Weakness {
    issue: string;
    explanation: string;
    severity: 'low' | 'medium' | 'high';
}

export interface IdeaAnalysisResult {
    structuredProblem: string;
    targetUser: string;
    proposedSolution: string;
    assumptions: Assumption[];
    risks: Risk[];
    confidenceScore: number;
    weaknesses: Weakness[];
    aiReasoning: string;
}

// ============================================================================
// COMPETITOR TYPES
// ============================================================================

export interface Feature {
    feature: string;
    category: 'table-stakes' | 'differentiator' | 'marketing-only';
}

export interface CompetitorData {
    id: string;
    name: string;
    website: string | null;
    description: string;
    pricing: string | null;
    features: Feature[];
    strengths: string[];
    weaknesses: string[];
    marketPosition: string | null;
    threatLevel: 'low' | 'medium' | 'high' | null;
}

// ============================================================================
// DIFFERENTIATION TYPES
// ============================================================================

export type DifferentiationType =
    | 'TECHNICAL'
    | 'OPERATIONAL'
    | 'EMOTIONAL'
    | 'NETWORK'
    | 'NONE';

export interface DifferentiationResult {
    differentiationType: DifferentiationType;
    explanation: string;
    isWeak: boolean;
    warningMessage: string | null;
    sustainabilityScore: number;
    competitiveAdvantages: string[];
    aiReasoning: string;
}

// ============================================================================
// PRD TYPES
// ============================================================================

export interface PRDGoal {
    goal: string;
    confidence: number;
    riskNotes: string;
}

export interface PRDFeature {
    feature: string;
    priority: 'must-have' | 'should-have' | 'nice-to-have';
    effort: 'low' | 'medium' | 'high';
    confidence: number;
}

export interface ValidationStep {
    step: string;
    method: string;
    successCriteria: string;
}

export interface PRDResult {
    goals: PRDGoal[];
    nonGoals: { item: string; reason: string }[];
    mvpScope: PRDFeature[];
    assumptions: { assumption: string; validated: boolean; validationMethod: string }[];
    validationSteps: ValidationStep[];
    whatNotToBuild: { feature: string; reason: string }[];
    overallConfidence: number;
    aiReasoning: string;
}

// ============================================================================
// INTERVIEW TYPES
// ============================================================================

export interface LeadingWarning {
    question: string;
    warning: string;
    suggestion: string;
}

export interface InterviewScript {
    targetPersona: string;
    script: string;
    questionsCount: number;
    leadingWarnings: LeadingWarning[];
    objectives: string[];
}

export interface TranscriptAnalysis {
    signals: string[];
    noise: string[];
    keyInsights: string[];
    redFlags: string[];
    aiAnalysis: string;
}

// ============================================================================
// COST TYPES
// ============================================================================

export interface HiddenComplexity {
    item: string;
    impact: 'low' | 'medium' | 'high';
    explanation: string;
}

export interface ScopeWarning {
    warning: string;
    recommendation: string;
}

export interface CostEstimateResult {
    engineeringTimeMin: number;
    engineeringTimeMax: number;
    requiredSeniority: 'junior' | 'mid' | 'senior' | 'principal' | 'mixed';
    teamSize: number;
    hiddenComplexity: HiddenComplexity[];
    maintenanceBurden: string;
    scopeWarnings: ScopeWarning[];
    costRangeMin: number;
    costRangeMax: number;
    techStack: string[];
    aiReasoning: string;
}

// ============================================================================
// EXPERT REVIEW TYPES
// ============================================================================

export type ReviewStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'REJECTED';

export interface ExpertReviewData {
    id: string;
    projectId: string;
    expertId: string;
    expertName: string;
    status: ReviewStatus;
    priority: string;
    requestNote: string | null;
    feedback: string | null;
    rating: number | null;
    recommendation: string | null;
    strengths: string[] | null;
    concerns: string[] | null;
    createdAt: string;
    updatedAt: string;
}
