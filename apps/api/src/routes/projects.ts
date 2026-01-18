import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { createProjectSchema, updateProjectSchema, getRiskLevelFromScore } from '@verdict/shared';
import { authenticate, AuthRequest, requireFounderOrAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

// Get all projects for current user
router.get('/', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const userId = Array.isArray(req.user!.id) ? req.user!.id[0] : req.user!.id;
        const projects = await prisma.project.findMany({
            where: req.user!.role === 'ADMIN' ? {} : { userId },
            include: {
                ideaAnalysis: { select: { confidenceScore: true } },
            },
            orderBy: { updatedAt: 'desc' },
        });

        const projectSummaries = projects.map((p) => ({
            id: p.id,
            name: p.name,
            status: p.status,
            recommendation: p.recommendation,
            confidenceScore: p.ideaAnalysis?.confidenceScore || null,
            riskLevel: p.ideaAnalysis ? getRiskLevelFromScore(p.ideaAnalysis.confidenceScore) : null,
            verdictScore: p.verdictScore,
            updatedAt: p.updatedAt.toISOString(),
        }));

        res.json({ success: true, data: projectSummaries });
    } catch (error) {
        next(error);
    }
});

// Get single project with all related data
router.get('/:id', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const userId = Array.isArray(req.user!.id) ? req.user!.id[0] : req.user!.id;

        const project = await prisma.project.findFirst({
            where: req.user!.role === 'ADMIN' ? { id } : {
                id,
                OR: [
                    { userId },
                    { expertReviews: { some: { expertId: userId } } },
                    { expertBookings: { some: { expertId: userId } } },
                ],
            },
            include: {
                ideaAnalysis: true,
                competitors: true,
                differentiation: true,
                prd: true,
                interviews: { include: { transcripts: true } },
                costEstimate: true,
                decisionLogs: { orderBy: { createdAt: 'desc' }, take: 10 },
                expertReviews: {
                    include: { expert: { select: { name: true } } },
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        res.json({ success: true, data: project });
    } catch (error) {
        next(error);
    }
});

// Create project
router.post('/', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const userId = Array.isArray(req.user!.id) ? req.user!.id[0] : req.user!.id;
        const data = createProjectSchema.parse(req.body);

        const project = await prisma.project.create({
            data: {
                ...data,
                userId,
                status: 'DRAFT',
            },
        });

        // Log activity
        await prisma.activity.create({
            data: {
                projectId: project.id,
                userId,
                type: 'PROJECT_CREATED',
                metadata: { projectName: project.name },
            },
        });

        res.status(201).json({ success: true, data: project });
    } catch (error) {
        next(error);
    }
});

// Update project
router.patch('/:id', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const userId = Array.isArray(req.user!.id) ? req.user!.id[0] : req.user!.id;
        const data = updateProjectSchema.parse(req.body);

        const existing = await prisma.project.findFirst({
            where: { id, userId },
        });

        if (!existing) {
            throw new AppError(404, 'Project not found');
        }

        const project = await prisma.project.update({
            where: { id },
            data,
        });

        res.json({ success: true, data: project });
    } catch (error) {
        next(error);
    }
});

// Delete project
router.delete('/:id', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const userId = Array.isArray(req.user!.id) ? req.user!.id[0] : req.user!.id;
        const existing = await prisma.project.findFirst({
            where: { id, userId },
        });

        if (!existing) {
            throw new AppError(404, 'Project not found');
        }

        await prisma.project.delete({ where: { id } });

        res.json({ success: true, message: 'Project deleted' });
    } catch (error) {
        next(error);
    }
});

export default router;
