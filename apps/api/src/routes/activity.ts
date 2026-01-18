import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

// Get project activity
router.get('/:id/activity', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const { limit = 50 } = req.query;

        // Verify project access
        const project = await prisma.project.findFirst({
            where: req.user!.role === 'ADMIN' ? { id } : {
                id,
                OR: [
                    { userId: req.user!.id },
                    { workspace: { members: { some: { userId: req.user!.id } } } },
                ],
            },
        });

        if (!project) {
            throw new AppError(404, 'Project not found or access denied');
        }

        const activities = await prisma.activity.findMany({
            where: { projectId: id },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: Number(limit),
        });

        res.json({
            success: true,
            data: activities,
        });
    } catch (error) {
        next(error);
    }
});

// Get workspace activity
router.get('/workspaces/:id/activity', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const { limit = 50 } = req.query;

        // Verify workspace access
        const workspace = await prisma.workspace.findFirst({
            where: req.user!.role === 'ADMIN' ? { id } : {
                id,
                OR: [
                    { ownerId: req.user!.id },
                    { members: { some: { userId: req.user!.id } } },
                ],
            },
        });

        if (!workspace) {
            throw new AppError(404, 'Workspace not found or access denied');
        }

        const activities = await prisma.activity.findMany({
            where: { workspaceId: id },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                project: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: Number(limit),
        });

        res.json({
            success: true,
            data: activities,
        });
    } catch (error) {
        next(error);
    }
});

export default router;
