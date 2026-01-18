import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { syncFinancialModel } from '../services/ai/financial.js';

const router = Router();

/**
 * GET /api/v1/projects/:id/financial
 * Retrieve financial model and projections for a project
 */
router.get('/:id/financial', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const model = await prisma.financialModel.findFirst({
            where: {
                projectId: id,
                project: {
                    OR: [
                        { userId: req.user!.id },
                        { workspace: { members: { some: { userId: req.user!.id } } } },
                    ],
                },
            },
        });

        res.json({
            success: true,
            data: model,
        });
    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/v1/projects/:id/financial/sync
 * Generate or refresh AI-driven financial assumptions
 */
router.post('/:id/financial/sync', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const project = await prisma.project.findFirst({
            where: {
                id,
                userId: req.user!.id,
            },
        });

        if (!project) {
            throw new AppError(404, 'Project not found or you are not the owner');
        }

        const model = await syncFinancialModel(id);

        res.json({
            success: true,
            data: model,
        });
    } catch (error) {
        next(error);
    }
});

/**
 * PATCH /api/v1/projects/:id/financial
 * Update financial assumptions manually and recalculate
 */
router.patch('/:id/financial', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const project = await prisma.project.findFirst({
            where: {
                id,
                userId: req.user!.id,
            },
        });

        if (!project) {
            throw new AppError(404, 'Project not found or you are not the owner');
        }

        const model = await syncFinancialModel(id, req.body);

        res.json({
            success: true,
            data: model,
        });
    } catch (error) {
        next(error);
    }
});

export default router;
