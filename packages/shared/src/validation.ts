import { z } from 'zod';

// ============================================================================
// AUTH SCHEMAS
// ============================================================================

export const registerSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    name: z.string().min(2, 'Name must be at least 2 characters'),
});

export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

export const refreshSchema = z.object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;

export const createExpertSchema = z.object({
    email: z.string().email('Invalid email address'),
    name: z.string().min(2, 'Name must be at least 2 characters'),
});

export type CreateExpertInput = z.infer<typeof createExpertSchema>;

// ============================================================================
// PROJECT SCHEMAS
// ============================================================================

export const createProjectSchema = z.object({
    name: z.string().min(1, 'Project name is required').max(200),
    rawIdea: z.string().min(10, 'Please provide more detail about your idea'),
    targetCustomer: z.string().optional(),
    industry: z.string().optional(),
    constraints: z.string().optional(),
    revenueIntent: z.string().optional(),
    workspaceId: z.string().optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

// ============================================================================
// COMPETITOR SCHEMAS
// ============================================================================

export const addCompetitorSchema = z.object({
    name: z.string().min(1, 'Competitor name is required'),
    website: z.string().url().optional().or(z.literal('')),
    description: z.string().min(10, 'Please provide a description'),
    pricing: z.string().optional(),
});

export type AddCompetitorInput = z.infer<typeof addCompetitorSchema>;

// ============================================================================
// INTERVIEW SCHEMAS
// ============================================================================

export const createInterviewSchema = z.object({
    targetPersona: z.string().min(10, 'Please describe the target persona'),
});

export const uploadTranscriptSchema = z.object({
    content: z.string().min(50, 'Transcript seems too short'),
});

export type CreateInterviewInput = z.infer<typeof createInterviewSchema>;
export type UploadTranscriptInput = z.infer<typeof uploadTranscriptSchema>;

// ============================================================================
// EXPERT REVIEW SCHEMAS
// ============================================================================

export const requestReviewSchema = z.object({
    priority: z.enum(['low', 'normal', 'high', 'urgent']).default('normal'),
    requestNote: z.string().optional(),
});

export const submitReviewSchema = z.object({
    feedback: z.string().min(50, 'Please provide detailed feedback'),
    rating: z.number().min(1).max(5),
    recommendation: z.enum(['PROCEED', 'VALIDATE', 'STOP']),
    strengths: z.array(z.string()).optional(),
    concerns: z.array(z.string()).optional(),
});

export type RequestReviewInput = z.infer<typeof requestReviewSchema>;
export type SubmitReviewInput = z.infer<typeof submitReviewSchema>;
