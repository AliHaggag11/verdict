import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest, requireFounderOrAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { generatePRD } from '../services/ai/prdGeneration.js';

const router = Router();

// Generate PRD
router.post('/:id/prd', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
            include: { ideaAnalysis: true },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        if (!project.ideaAnalysis) {
            throw new AppError(400, 'Run idea analysis first before generating PRD');
        }

        const analysis = project.ideaAnalysis;

        // Generate PRD with AI
        const prdResult = await generatePRD(
            project.name,
            analysis.structuredProblem,
            analysis.targetUser,
            analysis.proposedSolution,
            project.constraints,
            project.revenueIntent,
            analysis.confidenceScore,
            analysis.risks as unknown[],
            analysis.weaknesses as unknown[]
        );

        // Get existing PRD version
        const existingPrd = await prisma.pRD.findUnique({
            where: { projectId: project.id },
        });

        // Save or update PRD
        const savedPrd = await prisma.pRD.upsert({
            where: { projectId: project.id },
            create: {
                projectId: project.id,
                goals: prdResult.goals as any,
                nonGoals: prdResult.nonGoals,
                mvpScope: prdResult.mvpScope as any,
                assumptions: prdResult.assumptions,
                validationSteps: prdResult.validationSteps as any,
                whatNotToBuild: prdResult.whatNotToBuild,
                aiReasoning: prdResult.aiReasoning,
                overallConfidence: prdResult.overallConfidence,
                version: 1,
            },
            update: {
                goals: prdResult.goals as any,
                nonGoals: prdResult.nonGoals,
                mvpScope: prdResult.mvpScope as any,
                assumptions: prdResult.assumptions,
                validationSteps: prdResult.validationSteps as any,
                whatNotToBuild: prdResult.whatNotToBuild,
                aiReasoning: prdResult.aiReasoning,
                overallConfidence: prdResult.overallConfidence,
                version: (existingPrd?.version || 0) + 1,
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
                metadata: { type: 'prd', version: savedPrd.version, confidence: prdResult.overallConfidence },
            },
        });

        // Create project version
        await prisma.projectVersion.create({
            data: {
                projectId: project.id,
                changedBy: req.user!.id,
                changeType: 'PRD_UPDATE',
                description: `PRD v${savedPrd.version} generated`,
                snapshot: fullProject as any,
            },
        });

        res.json({ success: true, data: savedPrd });
    } catch (error) {
        next(error);
    }
});

// Get PRD
router.get('/:id/prd', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
            include: { prd: true },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        if (!project.prd) {
            throw new AppError(404, 'No PRD found. Generate one first.');
        }

        res.json({ success: true, data: project.prd });
    } catch (error) {
        next(error);
    }
});

export default router;
