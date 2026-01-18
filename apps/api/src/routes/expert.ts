import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { requestReviewSchema, submitReviewSchema } from '@verdict/shared';
import { authenticate, AuthRequest, requireFounderOrAdmin, requireExpert } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

// Request expert review (Founder)
router.post('/:id/expert-review', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        const input = requestReviewSchema.parse(req.body);

        // Find an available expert
        const expert = await prisma.user.findFirst({
            where: { role: 'EXPERT' },
        });

        if (!expert) {
            throw new AppError(400, 'No experts available at this time');
        }

        const review = await prisma.expertReview.create({
            data: {
                projectId: project.id,
                expertId: expert.id,
                priority: input.priority,
                requestNote: input.requestNote || null,
                status: 'PENDING',
            },
            include: {
                expert: { select: { name: true } },
            },
        });

        // Log activity
        await prisma.activity.create({
            data: {
                projectId: project.id,
                userId: req.user!.id,
                type: 'EXPERT_REVIEW_REQUESTED',
                metadata: { priority: input.priority, expertId: expert.id },
            },
        });

        res.status(201).json({ success: true, data: review });
    } catch (error) {
        next(error);
    }
});

// Get expert reviews for project (Founder view)
router.get('/:id/expert-review', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        const reviews = await prisma.expertReview.findMany({
            where: { projectId: project.id },
            include: {
                expert: { select: { name: true } },
            },
            orderBy: { createdAt: 'desc' },
        });

        res.json({ success: true, data: reviews });
    } catch (error) {
        next(error);
    }
});

// Get pending reviews (Expert dashboard)
router.get('/expert/pending', authenticate, requireExpert, async (req: AuthRequest, res: Response, next) => {
    try {
        const reviews = await prisma.expertReview.findMany({
            where: {
                expertId: req.user!.id,
                status: { in: ['PENDING', 'IN_PROGRESS'] },
            },
            include: {
                project: {
                    include: {
                        user: { select: { name: true } },
                        ideaAnalysis: true,
                        differentiation: true,
                    },
                },
            },
            orderBy: [
                { priority: 'desc' },
                { createdAt: 'asc' },
            ],
        });

        res.json({ success: true, data: reviews });
    } catch (error) {
        next(error);
    }
});

// Start review (Expert)
router.post('/expert/reviews/:reviewId/start', authenticate, requireExpert, async (req: AuthRequest, res: Response, next) => {
    try {
        const reviewId = Array.isArray(req.params.reviewId) ? req.params.reviewId[0] : req.params.reviewId;
        const review = await prisma.expertReview.findFirst({
            where: {
                id: reviewId,
                expertId: req.user!.id,
                status: 'PENDING',
            },
        });

        if (!review) {
            throw new AppError(404, 'Review not found or already started');
        }

        const updatedReview = await prisma.expertReview.update({
            where: { id: review.id },
            data: { status: 'IN_PROGRESS' },
        });

        res.json({ success: true, data: updatedReview });
    } catch (error) {
        next(error);
    }
});

// Submit review (Expert)
router.post('/expert/reviews/:reviewId/submit', authenticate, requireExpert, async (req: AuthRequest, res: Response, next) => {
    try {
        const reviewId = Array.isArray(req.params.reviewId) ? req.params.reviewId[0] : req.params.reviewId;
        const review = await prisma.expertReview.findFirst({
            where: {
                id: reviewId,
                expertId: req.user!.id,
                status: 'IN_PROGRESS',
            },
        });

        if (!review) {
            throw new AppError(404, 'Review not found or not in progress');
        }

        const input = submitReviewSchema.parse(req.body);

        const updatedReview = await prisma.expertReview.update({
            where: { id: review.id },
            data: {
                status: 'COMPLETED',
                feedback: input.feedback,
                rating: input.rating,
                recommendation: input.recommendation,
                strengths: input.strengths || [],
                concerns: input.concerns || [],
            },
        });

        // Log activity
        await prisma.activity.create({
            data: {
                projectId: review.projectId,
                userId: req.user!.id,
                type: 'ANALYSIS_COMPLETED',
                metadata: { type: 'expert_review', rating: input.rating, recommendation: input.recommendation },
            },
        });

        res.json({ success: true, data: updatedReview });
    } catch (error) {
        next(error);
    }
});

export default router;
