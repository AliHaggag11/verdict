import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest, requireFounderOrAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { estimateCost } from '../services/ai/costEstimation.js';

const router = Router();

// Generate cost estimate
router.post('/:id/cost', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
            include: { ideaAnalysis: true, prd: true },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        if (!project.ideaAnalysis) {
            throw new AppError(400, 'Run idea analysis first');
        }

        // Use PRD mvpScope if available, otherwise use basic scope
        const mvpScope = project.prd?.mvpScope || [];

        // Generate cost estimate with AI
        const costResult = await estimateCost(
            project.name,
            project.ideaAnalysis.structuredProblem,
            project.ideaAnalysis.proposedSolution,
            mvpScope as unknown[],
            project.constraints
        );

        // Save or update cost estimate
        const savedCost = await prisma.costEstimate.upsert({
            where: { projectId: project.id },
            create: {
                projectId: project.id,
                engineeringTimeMin: costResult.engineeringTimeMin,
                engineeringTimeMax: costResult.engineeringTimeMax,
                requiredSeniority: costResult.requiredSeniority,
                teamSize: costResult.teamSize,
                hiddenComplexity: costResult.hiddenComplexity as any,
                maintenanceBurden: costResult.maintenanceBurden,
                scopeWarnings: costResult.scopeWarnings as any,
                costRangeMin: costResult.costRangeMin,
                costRangeMax: costResult.costRangeMax,
                techStack: costResult.techStack as any,
                aiReasoning: costResult.aiReasoning,
            },
            update: {
                engineeringTimeMin: costResult.engineeringTimeMin,
                engineeringTimeMax: costResult.engineeringTimeMax,
                requiredSeniority: costResult.requiredSeniority,
                teamSize: costResult.teamSize,
                hiddenComplexity: costResult.hiddenComplexity as any,
                maintenanceBurden: costResult.maintenanceBurden,
                scopeWarnings: costResult.scopeWarnings as any,
                costRangeMin: costResult.costRangeMin,
                costRangeMax: costResult.costRangeMax,
                techStack: costResult.techStack as any,
                aiReasoning: costResult.aiReasoning,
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
                    type: 'cost',
                    costRange: `$${costResult.costRangeMin.toLocaleString()}-$${costResult.costRangeMax.toLocaleString()}`,
                    timeEstimate: `${costResult.engineeringTimeMin}-${costResult.engineeringTimeMax} weeks`,
                },
            },
        });

        // Create project version
        await prisma.projectVersion.create({
            data: {
                projectId: project.id,
                changedBy: req.user!.id,
                changeType: 'ANALYSIS_UPDATE',
                description: `Cost estimate generated: $${costResult.costRangeMin.toLocaleString()}-$${costResult.costRangeMax.toLocaleString()}`,
                snapshot: fullProject as any,
            },
        });

        res.json({ success: true, data: savedCost });
    } catch (error) {
        next(error);
    }
});

// Get cost estimate
router.get('/:id/cost', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
            include: { costEstimate: true },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        if (!project.costEstimate) {
            throw new AppError(404, 'No cost estimate found. Generate one first.');
        }

        res.json({ success: true, data: project.costEstimate });
    } catch (error) {
        next(error);
    }
});

export default router;
