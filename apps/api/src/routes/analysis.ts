import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest, requireFounderOrAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { analyzeIdea } from '../services/ai/ideaInterrogation.js';

const router = Router();

// Analyze project idea
router.post('/:id/analyze', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        // Update status to analyzing
        await prisma.project.update({
            where: { id: project.id },
            data: { status: 'ANALYZING' },
        });

        // Run AI analysis
        const analysis = await analyzeIdea(
            project.name,
            project.rawIdea,
            project.targetCustomer,
            project.industry,
            project.constraints,
            project.revenueIntent
        );

        // Determine recommendation based on confidence
        let recommendation: 'PROCEED' | 'VALIDATE' | 'STOP';
        if (analysis.confidenceScore >= 70) {
            recommendation = 'PROCEED';
        } else if (analysis.confidenceScore >= 40) {
            recommendation = 'VALIDATE';
        } else {
            recommendation = 'STOP';
        }

        // Save or update analysis
        const savedAnalysis = await prisma.ideaAnalysis.upsert({
            where: { projectId: project.id },
            create: {
                projectId: project.id,
                structuredProblem: analysis.structuredProblem,
                targetUser: analysis.targetUser,
                proposedSolution: analysis.proposedSolution,
                assumptions: analysis.assumptions as any,
                risks: analysis.risks as any,
                confidenceScore: analysis.confidenceScore,
                weaknesses: analysis.weaknesses as any,
                aiReasoning: analysis.aiReasoning,
            },
            update: {
                structuredProblem: analysis.structuredProblem,
                targetUser: analysis.targetUser,
                proposedSolution: analysis.proposedSolution,
                assumptions: analysis.assumptions as any,
                risks: analysis.risks as any,
                confidenceScore: analysis.confidenceScore,
                weaknesses: analysis.weaknesses as any,
                aiReasoning: analysis.aiReasoning,
            },
        });

        // Update project status and recommendation, and include all relations for snapshot
        const updatedProject = await prisma.project.update({
            where: { id: project.id },
            data: {
                status: analysis.confidenceScore < 40 ? 'NEEDS_WORK' : 'VALIDATED',
                recommendation,
            },
            include: {
                ideaAnalysis: true,
                differentiation: true,
                prd: true,
                costEstimate: true,
                competitors: true,
            },
        });


        // Create activity
        await prisma.activity.create({
            data: {
                projectId: project.id,
                userId: req.user!.id,
                type: 'ANALYSIS_COMPLETED',
                metadata: {
                    type: 'idea',
                    confidenceScore: analysis.confidenceScore,
                    recommendation,
                },
            },
        });

        // Calculate Verdict Score
        const { calculateVerdictScore } = await import('../services/verdictScore.js');
        const verdictScore = await calculateVerdictScore(project.id);

        // Create project version snapshot
        await prisma.projectVersion.create({
            data: {
                projectId: project.id,
                changedBy: req.user!.id,
                changeType: 'ANALYSIS_UPDATE',
                description: `Initial AI Idea Analysis completed (${analysis.confidenceScore}% confidence)`,
                snapshot: updatedProject as any,
            },
        });

        // Send email notification
        const { sendAnalysisCompleteEmail } = await import('../services/email.js');
        const user = await prisma.user.findUnique({ where: { id: project.userId } });
        if (user) {
            await sendAnalysisCompleteEmail(
                user.email,
                user.name,
                project.name,
                verdictScore.score,
                recommendation,
                project.id
            );
        }

        res.json({
            success: true,
            data: {
                analysis: savedAnalysis,
                recommendation,
                project: updatedProject,
                verdictScore,
            },
        });
    } catch (error) {
        next(error);
    }
});

// Get analysis for project
router.get('/:id/analysis', authenticate, async (req: AuthRequest, res: Response, next) => {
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
            throw new AppError(404, 'No analysis found. Run analysis first.');
        }

        res.json({ success: true, data: project.ideaAnalysis });
    } catch (error) {
        next(error);
    }
});

export default router;
