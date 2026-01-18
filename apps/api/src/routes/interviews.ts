import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { createInterviewSchema, uploadTranscriptSchema } from '@verdict/shared';
import { authenticate, AuthRequest, requireFounderOrAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { generateInterviewScript, analyzeTranscript } from '../services/ai/interviewEngine.js';

const router = Router();

// Get all interviews for project
router.get('/:id/interviews', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        const interviews = await prisma.interview.findMany({
            where: { projectId: project.id },
            include: { transcripts: true },
            orderBy: { createdAt: 'desc' },
        });

        res.json({ success: true, data: interviews });
    } catch (error) {
        next(error);
    }
});

// Generate interview script
router.post('/:id/interviews', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
            include: { ideaAnalysis: true },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        if (!project.ideaAnalysis) {
            throw new AppError(400, 'Run idea analysis first');
        }

        const input = createInterviewSchema.parse(req.body);

        // Generate interview script with AI
        const scriptResult = await generateInterviewScript(
            project.name,
            project.ideaAnalysis.structuredProblem,
            input.targetPersona,
            project.ideaAnalysis.proposedSolution
        );

        const interview = await prisma.interview.create({
            data: {
                projectId: project.id,
                targetPersona: scriptResult.targetPersona,
                script: scriptResult.script,
                questionsCount: scriptResult.questionsCount,
                leadingWarnings: scriptResult.leadingWarnings as any,
                objectives: scriptResult.objectives as any,
            },
        });

        // Log decision
        await prisma.decisionLog.create({
            data: {
                projectId: project.id,
                action: 'INTERVIEW_CREATED',
                description: `Interview script generated for persona: ${input.targetPersona}`,
            },
        });

        res.status(201).json({ success: true, data: interview });
    } catch (error) {
        next(error);
    }
});

// Upload and analyze transcript
router.post('/:id/interviews/:interviewId/transcripts', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const interviewId = Array.isArray(req.params.interviewId) ? req.params.interviewId[0] : req.params.interviewId;

        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
            include: { ideaAnalysis: true },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        const interview = await prisma.interview.findFirst({
            where: { id: interviewId, projectId: project.id },
        });

        if (!interview) {
            throw new AppError(404, 'Interview not found');
        }

        const input = uploadTranscriptSchema.parse(req.body);
        const transcriptData = input; // Assuming input directly contains content

        if (!project.ideaAnalysis) {
            throw new AppError(400, 'Run idea analysis first');
        }

        // Analyze transcript with AI
        const analysis = await analyzeTranscript(
            transcriptData.content,
            interview.targetPersona,
            project.ideaAnalysis.structuredProblem
        );

        const savedInterview = await prisma.interview.update({
            where: { id: interviewId },
            include: { transcripts: true }, // Include transcripts to return them
            data: {
                transcripts: {
                    create: {
                        content: transcriptData.content,
                        signals: analysis.signals as any,
                        noise: analysis.noise as any,
                        keyInsights: analysis.keyInsights as any,
                        redFlags: analysis.redFlags as any,
                        aiAnalysis: analysis.aiAnalysis,
                    }
                }
            },
        });

        // Log decision
        await prisma.decisionLog.create({
            data: {
                projectId: project.id,
                action: 'TRANSCRIPT_ANALYZED',
                description: `Transcript analyzed. ${(analysis.signals as string[]).length} signals, ${(analysis.redFlags as string[]).length} red flags found.`,
            },
        });

        res.status(201).json({ success: true, data: savedInterview });
    } catch (error) {
        next(error);
    }
});

export default router;
