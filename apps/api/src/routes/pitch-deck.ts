import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest, requireFounderOrAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { z } from 'zod';
import { generatePitchDeckContent } from '../services/ai/pitch-deck.js';

const router = Router();

// Validation Schemas
const updateDeckSchema = z.object({
    template: z.string().optional(),
    slides: z.array(z.object({
        title: z.string(),
        type: z.string(),
        content: z.object({
            bulletPoints: z.array(z.string()).optional(),
            text: z.string().optional()
        }),
        notes: z.string().optional()
    })).optional()
});

// POST /projects/:id/pitch-deck/generate
router.post('/projects/:id/pitch-deck/generate', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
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
        if (project.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
            throw new AppError(403, 'Unauthorized');
        }

        const { structure = 'VC' } = req.body;

        // Generate content using AI
        const aiContent = await generatePitchDeckContent({
            name: project.name,
            description: project.rawIdea,
            ideaAnalysis: project.ideaAnalysis,
            competitors: project.competitors || [],
            financials: project.financialModel
        }, structure as 'VC' | 'ANGEL' | 'ACCELERATOR');

        // Save to DB
        const deck = await prisma.pitchDeck.create({
            data: {
                projectId: id,
                template: aiContent.theme || 'STANDARD',
                structure: structure,
                slides: aiContent.slides
            }
        });

        res.status(201).json({ success: true, data: deck });
    } catch (error) {
        next(error);
    }
});

// GET /projects/:id/pitch-decks
router.get('/projects/:id/pitch-decks', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const decks = await prisma.pitchDeck.findMany({
            where: { projectId: id },
            orderBy: { createdAt: 'desc' }
        });

        res.json({ success: true, data: decks });
    } catch (error) {
        next(error);
    }
});

// GET /pitch-decks/:deckId
router.get('/pitch-decks/:deckId', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const deckId = req.params.deckId;

        const deck = await prisma.pitchDeck.findUnique({
            where: { id: deckId },
            include: { project: true }
        });

        if (!deck) throw new AppError(404, 'Pitch deck not found');

        // Check access
        if (deck.project.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
            throw new AppError(403, 'Unauthorized');
        }

        res.json({ success: true, data: deck });
    } catch (error) {
        next(error);
    }
});

// PATCH /pitch-decks/:deckId
router.patch('/pitch-decks/:deckId', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const deckId = req.params.deckId;
        const input = updateDeckSchema.parse(req.body);

        const deck = await prisma.pitchDeck.findUnique({
            where: { id: deckId },
            include: { project: true }
        });

        if (!deck) throw new AppError(404, 'Pitch deck not found');

        if (deck.project.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
            throw new AppError(403, 'Unauthorized');
        }

        const updatedDeck = await prisma.pitchDeck.update({
            where: { id: deckId },
            data: input
        });

        res.json({ success: true, data: updatedDeck });
    } catch (error) {
        next(error);
    }
});

export default router;
