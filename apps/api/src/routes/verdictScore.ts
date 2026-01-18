import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { calculateVerdictScore } from '../services/verdictScore.js';

const router = Router();

// Calculate Verdict Score for a project
router.post('/:id/verdict-score', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        // Verify project ownership
        const { prisma } = await import('@verdict/database');
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        const result = await calculateVerdictScore(id);

        // Log activity
        await prisma.activity.create({
            data: {
                projectId: id,
                userId: req.user!.id,
                type: 'VERDICT_SCORE_UPDATED',
                metadata: { score: result.score },
            },
        });

        res.json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
});

// Get Verdict Score for a project
router.get('/:id/verdict-score', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const { prisma } = await import('@verdict/database');
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
            select: { verdictScore: true },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        if (project.verdictScore === null) {
            throw new AppError(404, 'Verdict Score not calculated yet. Run analysis first.');
        }

        res.json({
            success: true,
            data: { score: project.verdictScore },
        });
    } catch (error) {
        next(error);
    }
});

export default router;
