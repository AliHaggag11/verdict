import { Router, Response, Request } from 'express';
import { prisma } from '@verdict/database';
import { nanoid } from 'nanoid';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

// Generate share link for a project
router.post('/:id/share', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        // Verify project ownership
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        // Generate or return existing share token
        let shareToken = project.shareToken;
        if (!shareToken) {
            shareToken = nanoid(16);
            await prisma.project.update({
                where: { id },
                data: { shareToken },
            });
        }

        const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/share/${shareToken}`;

        // Log activity
        await prisma.activity.create({
            data: {
                projectId: project.id,
                userId: req.user!.id,
                type: 'PROJECT_SHARED',
                metadata: { shareToken: shareToken },
            },
        });

        res.json({
            success: true,
            data: {
                shareToken,
                shareUrl,
            },
        });
    } catch (error) {
        next(error);
    }
});

// Revoke share link
router.delete('/:id/share', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        await prisma.project.update({
            where: { id },
            data: { shareToken: null },
        });

        res.json({ success: true, message: 'Share link revoked' });
    } catch (error) {
        next(error);
    }
});

// Public route - Get project by share token (NO AUTH REQUIRED)
router.get('/share/:token', async (req: Request, res: Response, next) => {
    try {
        const token = Array.isArray(req.params.token) ? req.params.token[0] : req.params.token;

        const project = await prisma.project.findUnique({
            where: { shareToken: token },
            include: {
                ideaAnalysis: true,
                differentiation: true,
                prd: true,
                costEstimate: true,
                competitors: true,
                user: {
                    select: {
                        name: true,
                        email: false, // Don't expose email
                    },
                },
            },
        });

        if (!project) {
            throw new AppError(404, 'Project not found or link has been revoked');
        }

        // Return read-only view
        res.json({
            success: true,
            data: {
                name: project.name,
                rawIdea: project.rawIdea,
                targetCustomer: project.targetCustomer,
                industry: project.industry,
                status: project.status,
                recommendation: project.recommendation,
                verdictScore: project.verdictScore,
                createdBy: project.user.name,
                createdAt: project.createdAt,
                ideaAnalysis: project.ideaAnalysis,
                differentiation: project.differentiation,
                prd: project.prd,
                costEstimate: project.costEstimate,
                competitors: project.competitors,
            },
        });
    } catch (error) {
        next(error);
    }
});

// Update project tags
router.patch('/:id/tags', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const { tags } = req.body;

        if (!Array.isArray(tags)) {
            throw new AppError(400, 'Tags must be an array');
        }

        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        const updatedProject = await prisma.project.update({
            where: { id },
            data: { tags },
        });

        res.json({
            success: true,
            data: { tags: updatedProject.tags },
        });
    } catch (error) {
        next(error);
    }
});

export default router;
