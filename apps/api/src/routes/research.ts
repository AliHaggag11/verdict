import { Router, Response, Request } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { analyzeInterviewTranscript, summarizeSurveyInsights, generateAISurvey } from '../services/ai/research.js';

const router = Router();

// Public routes (no authentication)
router.get('/public/surveys/:id', async (req: Request, res: Response, next) => {
    try {
        const id = req.params.id as string;
        const survey = await (prisma as any).survey.findUnique({
            where: { id, isActive: true },
            select: {
                id: true,
                title: true,
                description: true,
                questions: true,
                project: { select: { name: true } }
            }
        });

        if (!survey) throw new AppError(404, 'Survey not found or inactive');

        res.json({
            success: true,
            data: survey,
        });
    } catch (error) {
        next(error);
    }
});

router.post('/public/surveys/:id/responses', async (req: Request, res: Response, next) => {
    try {
        const id = req.params.id as string;
        const { answers, metadata } = req.body;

        const response = await (prisma as any).surveyResponse.create({
            data: {
                surveyId: id,
                answers,
                metadata,
            },
        });

        res.json({
            success: true,
            data: { id: response.id },
        });
    } catch (error) {
        next(error);
    }
});

// Authenticated routes
router.post('/projects/:id/surveys/generate', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = req.params.id as string;
        const { goal } = req.body;
        if (!goal) throw new AppError(400, 'Research goal is required');
        const surveyData = await generateAISurvey(id, goal);
        res.json({ success: true, data: surveyData });
    } catch (error) {
        next(error);
    }
});

router.get('/projects/:id/research', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = req.params.id as string;
        const [themes, surveys] = await Promise.all([
            (prisma as any).theme.findMany({
                where: { projectId: id },
                orderBy: { mentions: 'desc' }
            }),
            (prisma as any).survey.findMany({
                where: { projectId: id },
                include: { _count: { select: { responses: true } } },
                orderBy: { createdAt: 'desc' }
            })
        ]);
        res.json({ success: true, data: { themes, surveys } });
    } catch (error) {
        next(error);
    }
});

router.post('/projects/:id/surveys', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = req.params.id as string;
        const { title, description, questions } = req.body;
        const survey = await (prisma as any).survey.create({
            data: { projectId: id, title, description, questions },
        });
        res.json({ success: true, data: survey });
    } catch (error) {
        next(error);
    }
});

router.post('/projects/:id/research/analyze-transcript', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = req.params.id as string;
        const { transcript, interviewId } = req.body;
        if (!transcript) throw new AppError(400, 'Transcript is required');
        const themes = await analyzeInterviewTranscript(id, interviewId || null, transcript);
        res.json({ success: true, data: themes });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /projects/:id/surveys/:surveyId/responses
 * Fetch raw responses for a survey
 */
router.get('/projects/:id/surveys/:surveyId/responses', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const surveyId = req.params.surveyId as string;
        const responses = await (prisma as any).surveyResponse.findMany({
            where: { surveyId },
            orderBy: { createdAt: 'desc' }
        });

        res.json({
            success: true,
            data: responses,
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /projects/:id/surveys/:surveyId/analytics
 * Fetch aggregated stats and AI summary for a survey
 */
router.get('/projects/:id/surveys/:surveyId/analytics', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const surveyId = req.params.surveyId as string;

        const survey = await (prisma as any).survey.findUnique({
            where: { id: surveyId },
            include: { responses: true }
        });

        if (!survey) throw new AppError(404, 'Survey not found');

        // Aggregation logic...
        const analyticsList: any[] = (survey.questions as any[]).map(q => {
            const stats: any = { question: q.question, type: q.type, id: q.id };

            if (q.type === 'multiple-choice') {
                const counts: any = {};
                q.options.forEach((opt: string) => counts[opt] = 0);
                survey.responses.forEach((resp: any) => {
                    const answer = resp.answers[q.id];
                    if (answer && counts.hasOwnProperty(answer)) {
                        counts[answer]++;
                    }
                });
                stats.data = Object.entries(counts).map(([name, value]) => ({ name, value }));
            } else if (q.type === 'rating') {
                const ratings = [1, 2, 3, 4, 5];
                const counts: any = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
                survey.responses.forEach((resp: any) => {
                    const answer = resp.answers[q.id];
                    if (answer && counts.hasOwnProperty(answer)) {
                        counts[answer]++;
                    }
                });
                stats.data = ratings.map(r => ({ name: `${r} Stars`, value: counts[r] }));
                stats.average = survey.responses.length > 0
                    ? (survey.responses.reduce((acc: number, resp: any) => acc + (Number(resp.answers[q.id]) || 0), 0) / survey.responses.length).toFixed(1)
                    : 0;
            }

            return stats;
        });

        let aiSummary = null;
        if (survey.responses.length >= 3) {
            aiSummary = await summarizeSurveyInsights(surveyId);
        }

        res.json({
            success: true,
            data: {
                totalResponses: survey.responses.length,
                questions: analyticsList,
                aiSummary
            }
        });
    } catch (error) {
        next(error);
    }
});

export default router;
