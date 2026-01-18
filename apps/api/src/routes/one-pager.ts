import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest, requireFounderOrAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { z } from 'zod';
import { generateOnePagerContent } from '../services/ai/one-pager.js';

const router = Router();

// Validation
const updateOnePagerSchema = z.object({
    headline: z.string().optional(),
    problem: z.string().optional(),
    solution: z.string().optional(),
    market: z.string().optional(),
    traction: z.string().optional(),
    team: z.string().optional(),
    ask: z.string().optional(),
});

// GET /projects/:id/one-pager
router.get('/projects/:id/one-pager', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const onePager = await prisma.onePager.findUnique({
            where: { projectId: id }
        });

        res.json({ success: true, data: onePager });
    } catch (error) {
        next(error);
    }
});

// POST /projects/:id/one-pager/generate
router.post('/projects/:id/one-pager/generate', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const project = await prisma.project.findFirst({
            where: { id },
            include: {
                ideaAnalysis: true,
                competitors: true,
                financialModel: true
            }
        });

        if (!project) throw new AppError(404, 'Project not found');

        const content = await generateOnePagerContent({
            name: project.name,
            description: project.rawIdea,
            ideaAnalysis: project.ideaAnalysis,
            competitors: project.competitors || [],
            financials: project.financialModel
        });

        // Upsert
        const onePager = await prisma.onePager.upsert({
            where: { projectId: id },
            update: {
                headline: content.headline,
                problem: content.problem,
                solution: content.solution,
                market: content.market,
                traction: content.traction,
                team: content.team,
                ask: content.ask
            },
            create: {
                projectId: id,
                headline: content.headline,
                problem: content.problem,
                solution: content.solution,
                market: content.market,
                traction: content.traction,
                team: content.team,
                ask: content.ask
            }
        });

        res.status(201).json({ success: true, data: onePager });
    } catch (error) {
        next(error);
    }
});

// PATCH /one-pagers/:id
router.patch('/one-pagers/:id', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const input = updateOnePagerSchema.parse(req.body);

        const exists = await prisma.onePager.findUnique({
            where: { id },
            include: { project: true }
        });

        if (!exists) throw new AppError(404, 'OnePager not found');
        if (exists.project.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
            throw new AppError(403, 'Unauthorized');
        }

        const updated = await prisma.onePager.update({
            where: { id },
            data: input
        });

        res.json({ success: true, data: updated });
    } catch (error) {
        next(error);
    }
});

export default router;
