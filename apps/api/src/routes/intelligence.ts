import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import {
    syncCompetitorIntelligence,
    generateFeatureMatrix
} from '../services/ai/intelligence.js';

const router = Router();

/**
 * GET /api/v1/projects/:id/intelligence
 * Retrieve market intelligence data for a project (competitor stats + feature matrix)
 */
router.get('/:id/intelligence', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const project = await prisma.project.findFirst({
            where: {
                id,
                OR: [
                    { userId: req.user!.id },
                    { workspace: { members: { some: { userId: req.user!.id } } } },
                ],
            },
            include: {
                competitors: {
                    include: {
                        intelligence: true,
                    },
                },
                featureMatrix: true,
            },
        });

        if (!project) {
            throw new AppError(404, 'Project not found or access denied');
        }

        res.json({
            success: true,
            data: {
                competitors: project.competitors,
                featureMatrix: project.featureMatrix,
            },
        });
    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/v1/projects/:id/intelligence/sync
 * Manually trigger external data synchronization for all competitors
 */
router.post('/:id/intelligence/sync', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const project = await prisma.project.findFirst({
            where: {
                id,
                userId: req.user!.id,
            },
            include: {
                competitors: true,
            },
        });

        if (!project) {
            throw new AppError(404, 'Project not found or you are not the owner');
        }

        if (project.competitors.length === 0) {
            return res.json({
                success: true,
                message: 'No competitors found to synchronize',
                data: [],
            });
        }

        // Sync all competitors sequentially for now to be nice to APIs
        const results = [];
        for (const comp of project.competitors) {
            try {
                const intelligence = await syncCompetitorIntelligence(comp.id);
                results.push(intelligence);
            } catch (err) {
                console.error(`Failed to sync intelligence for ${comp.name}:`, err);
            }
        }

        res.json({
            success: true,
            data: results,
            message: `Synchronized intelligence for ${results.length} competitors`,
        });
    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/v1/projects/:id/feature-matrix
 * Generate or update the AI-driven feature comparison matrix
 */
router.post('/:id/feature-matrix', authenticate, async (req: AuthRequest, res: Response, next) => {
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

        const matrix = await generateFeatureMatrix(id);

        res.json({
            success: true,
            data: matrix,
        });
    } catch (error) {
        next(error);
    }
});

export default router;
