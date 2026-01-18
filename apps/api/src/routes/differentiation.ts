import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest, requireFounderOrAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { evaluateDifferentiation } from '../services/ai/differentiation.js';

const router = Router();

// Generate differentiation assessment
router.post('/:id/differentiation', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
            include: { competitors: true },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        // Run AI differentiation analysis
        const assessment = await evaluateDifferentiation(
            project.name,
            project.rawIdea,
            project.targetCustomer,
            project.industry,
            project.competitors.map((c: { name: string; description: string; features: unknown }) => ({
                name: c.name,
                description: c.description,
                features: c.features,
            }))
        );

        // Save or update assessment
        const savedAssessment = await prisma.differentiationAssessment.upsert({
            where: { projectId: project.id },
            create: {
                projectId: project.id,
                differentiationType: assessment.differentiationType,
                explanation: assessment.explanation,
                isWeak: assessment.isWeak,
                warningMessage: assessment.warningMessage,
                sustainabilityScore: assessment.sustainabilityScore,
                competitiveAdvantages: assessment.competitiveAdvantages,
                aiReasoning: assessment.aiReasoning,
            },
            update: {
                differentiationType: assessment.differentiationType,
                explanation: assessment.explanation,
                isWeak: assessment.isWeak,
                warningMessage: assessment.warningMessage,
                sustainabilityScore: assessment.sustainabilityScore,
                competitiveAdvantages: assessment.competitiveAdvantages,
                aiReasoning: assessment.aiReasoning,
            },
        });

        // Fetch full project with all relations for snapshot
        const fullProject = await prisma.project.findUnique({
            where: { id: project.id },
            include: {
                ideaAnalysis: true,
                differentiation: true,
                prd: true,
                costEstimate: true,
                competitors: true,
            },
        });

        // Create activity
        await prisma.activity.create({
            data: {
                projectId: project.id,
                userId: req.user!.id,
                type: 'ANALYSIS_COMPLETED',
                metadata: {
                    type: 'differentiation',
                    differentiationType: assessment.differentiationType,
                },
            },
        });

        // Create project version snapshot
        await prisma.projectVersion.create({
            data: {
                projectId: project.id,
                changedBy: req.user!.id,
                changeType: 'ANALYSIS_UPDATE',
                description: `Differentiation assessed: ${assessment.differentiationType}`,
                snapshot: fullProject as any,
            },
        });

        res.json({ success: true, data: savedAssessment });
    } catch (error) {
        next(error);
    }
});

// Get differentiation assessment
router.get('/:id/differentiation', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
            include: { differentiation: true },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        if (!project.differentiation) {
            throw new AppError(404, 'No differentiation assessment found. Generate one first.');
        }

        res.json({ success: true, data: project.differentiation });
    } catch (error) {
        next(error);
    }
});

export default router;
