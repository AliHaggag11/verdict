import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { addCompetitorSchema } from '@verdict/shared';
import { authenticate, AuthRequest, requireFounderOrAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { analyzeCompetitor, findAndAnalyzeCompetitors } from '../services/ai/competitorAnalysis.js';

const router = Router();

// Get competitors for project
router.get('/:id/competitors', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        const competitors = await prisma.competitor.findMany({
            where: { projectId: project.id },
            orderBy: { createdAt: 'desc' },
        });

        res.json({ success: true, data: competitors });
    } catch (error) {
        next(error);
    }
});

// Generate competitors using AI
router.post('/:id/competitors/generate', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        const generatedCompetitors = await findAndAnalyzeCompetitors({
            projectName: project.name,
            rawIdea: project.rawIdea,
            targetCustomer: project.targetCustomer,
            industry: project.industry
        });

        // Fetch existing competitors to prevent duplicates
        const existingCompetitors = await prisma.competitor.findMany({
            where: { projectId: project.id },
            select: { name: true }
        });
        const existingNames = new Set(existingCompetitors.map(c => c.name.toLowerCase()));

        const newCompetitors = generatedCompetitors.filter(c => !existingNames.has(c.name?.toLowerCase() || ''));

        const savedCompetitors = await Promise.all(
            newCompetitors.map(async (comp) => {
                return prisma.competitor.create({
                    data: {
                        projectId: project.id,
                        name: comp.name || 'Unknown',
                        website: comp.website || null,
                        description: comp.description || '',
                        pricing: comp.pricing || null,
                        features: comp.features as any || [],
                        strengths: comp.strengths as any || [],
                        weaknesses: comp.weaknesses as any || [],
                        marketPosition: comp.marketPosition || null,
                        threatLevel: comp.threatLevel || 'medium',
                    }
                });
            })
        );

        // Log activity
        await prisma.activity.create({
            data: {
                projectId: project.id,
                userId: req.user!.id,
                type: 'ANALYSIS_COMPLETED',
                metadata: { type: 'competitor_discovery', count: savedCompetitors.length },
            },
        });

        res.status(201).json({ success: true, data: savedCompetitors });
    } catch (error) {
        next(error);
    }
});

// Add competitor with AI analysis
router.post('/:id/competitors', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        const input = addCompetitorSchema.parse(req.body);

        // Run AI analysis on competitor
        const aiAnalysis = await analyzeCompetitor(
            {
                name: input.name,
                website: input.website || undefined,
                description: input.description,
                pricing: input.pricing || undefined,
            },
            {
                projectName: project.name,
                rawIdea: project.rawIdea,
                targetCustomer: project.targetCustomer,
            }
        );

        const competitor = await prisma.competitor.create({
            data: {
                projectId: project.id,
                name: input.name,
                website: input.website || null,
                description: aiAnalysis.description || input.description,
                pricing: aiAnalysis.pricing || input.pricing || null,
                features: aiAnalysis.features as any, // Assuming features is JSON and needs 'as any' for Prisma
                strengths: aiAnalysis.strengths as any, // Assuming strengths is JSON and needs 'as any' for Prisma
                weaknesses: aiAnalysis.weaknesses as any, // Assuming weaknesses is JSON and needs 'as any' for Prisma
                marketPosition: aiAnalysis.marketPosition || null,
                threatLevel: aiAnalysis.threatLevel || 'medium',
            },
        });

        // Log activity
        await prisma.activity.create({
            data: {
                projectId: project.id,
                userId: req.user!.id,
                type: 'ANALYSIS_COMPLETED',
                metadata: { type: 'competitor', name: input.name, threatLevel: competitor.threatLevel },
            },
        });

        res.status(201).json({ success: true, data: competitor });
    } catch (error) {
        next(error);
    }
});

// Delete competitor
router.delete('/:id/competitors/:competitorId', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const competitorId = Array.isArray(req.params.competitorId) ? req.params.competitorId[0] : req.params.competitorId;

        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        const competitor = await prisma.competitor.findFirst({
            where: { id: competitorId, projectId: project.id },
        });

        if (!competitor) {
            throw new AppError(404, 'Competitor not found');
        }

        await prisma.competitor.delete({ where: { id: competitor.id } });

        // Log activity
        await prisma.activity.create({
            data: {
                projectId: project.id,
                userId: req.user!.id,
                type: 'ANALYSIS_COMPLETED',
                metadata: { type: 'competitor_removed', name: competitor.name },
            },
        });

        res.json({ success: true, message: 'Competitor deleted' });
    } catch (error) {
        next(error);
    }
});

export default router;
