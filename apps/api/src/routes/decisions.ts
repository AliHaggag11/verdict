import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

// Get decision history for project
router.get('/:id/decisions', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
        const offset = parseInt(req.query.offset as string) || 0;

        const [decisions, total] = await Promise.all([
            prisma.decisionLog.findMany({
                where: { projectId: project.id },
                orderBy: { createdAt: 'desc' },
                take: limit,
                skip: offset,
            }),
            prisma.decisionLog.count({ where: { projectId: project.id } }),
        ]);

        res.json({
            success: true,
            data: decisions,
            pagination: {
                total,
                limit,
                offset,
                hasMore: offset + decisions.length < total,
            },
        });
    } catch (error) {
        next(error);
    }
});

// Get decision timeline summary
router.get('/:id/decisions/summary', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        const decisions = await prisma.decisionLog.findMany({
            where: { projectId: project.id },
            orderBy: { createdAt: 'asc' },
            select: {
                action: true,
                confidence: true,
                createdAt: true,
            },
        });

        // Group by action type
        const actionCounts = decisions.reduce((acc: Record<string, number>, d: { action: string }) => {
            acc[d.action] = (acc[d.action] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        // Track confidence over time
        const confidenceTimeline = decisions
            .filter((d: { confidence: number | null }) => d.confidence !== null)
            .map((d: { createdAt: Date; action: string; confidence: number | null }) => ({
                date: d.createdAt,
                action: d.action,
                confidence: d.confidence,
            }));

        res.json({
            success: true,
            data: {
                totalDecisions: decisions.length,
                actionCounts,
                confidenceTimeline,
                firstDecision: decisions[0]?.createdAt || null,
                lastDecision: decisions[decisions.length - 1]?.createdAt || null,
            },
        });
    } catch (error) {
        next(error);
    }
});

export default router;
