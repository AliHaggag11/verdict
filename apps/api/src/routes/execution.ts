import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest, requireFounderOrAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { z } from 'zod';
import { generateExecutionPlan, generateProgressReport } from '../services/ai/execution.js';

const router = Router();

// Validation schemas
const createMilestoneSchema = z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    dueDate: z.string().optional().transform(str => str ? new Date(str) : undefined),
    status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']).optional()
});

const createTaskSchema = z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    milestoneId: z.string().optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE', 'BLOCKED']).optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    assigneeId: z.string().optional()
});

const updateTaskSchema = z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    milestoneId: z.string().nullable().optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE', 'BLOCKED']).optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    assigneeId: z.string().nullable().optional()
});

// GET /projects/:id/execution - Fetch milestones and tasks
router.get('/projects/:id/execution', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const project = await prisma.project.findFirst({
            where: { id },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        // Basic Access Check
        const user = req.user!;
        const isOwner = project.userId === user.id;
        const isAdmin = user.role === 'ADMIN';

        if (!isOwner && !isAdmin) {
            throw new AppError(403, 'Unauthorized access to project');
        }

        const milestones = await prisma.milestone.findMany({
            where: { projectId: id },
            include: { tasks: { include: { assignee: { select: { id: true, name: true, email: true } } } } },
            orderBy: { createdAt: 'asc' }
        });

        const orphanedTasks = await prisma.task.findMany({
            where: { projectId: id, milestoneId: null },
            include: { assignee: { select: { id: true, name: true, email: true } } },
            orderBy: { createdAt: 'asc' }
        });

        res.json({ success: true, data: { milestones, orphanedTasks } });
    } catch (error) {
        next(error);
    }
});

// POST /projects/:id/milestones
router.post('/projects/:id/milestones', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const input = createMilestoneSchema.parse(req.body);

        const project = await prisma.project.findFirst({
            where: { id },
        });

        if (!project) throw new AppError(404, 'Project not found');
        if (project.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
            throw new AppError(403, 'Unauthorized');
        }

        const milestone = await prisma.milestone.create({
            data: {
                projectId: id,
                ...input
            }
        });

        res.status(201).json({ success: true, data: milestone });
    } catch (error) {
        next(error);
    }
});

// POST /projects/:id/tasks
router.post('/projects/:id/tasks', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const input = createTaskSchema.parse(req.body);

        const project = await prisma.project.findFirst({
            where: { id },
        });

        if (!project) throw new AppError(404, 'Project not found');
        if (project.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
            throw new AppError(403, 'Unauthorized');
        }

        const task = await prisma.task.create({
            data: {
                projectId: id,
                ...input
            },
            include: { assignee: { select: { id: true, name: true } } }
        });

        res.status(201).json({ success: true, data: task });
    } catch (error) {
        next(error);
    }
});

// PATCH /tasks/:taskId
router.patch('/tasks/:taskId', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const taskId = req.params.taskId as string; // Note: This isn't under /projects/:id, careful with param
        const input = updateTaskSchema.parse(req.body);

        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: { project: true }
        });

        if (!task) throw new AppError(404, 'Task not found');

        // Check access
        if ((task as any).project.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
            throw new AppError(403, 'Unauthorized');
        }

        const updatedTask = await prisma.task.update({
            where: { id: taskId },
            data: input,
            include: { assignee: { select: { id: true, name: true } } }
        });

        res.json({ success: true, data: updatedTask });
    } catch (error) {
        next(error);
    }
});

// POST /projects/:id/execution/generate - AI Plan Generation
router.post('/projects/:id/execution/generate', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const project = await prisma.project.findFirst({
            where: { id },
            include: { prd: true }
        });

        if (!project) throw new AppError(404, 'Project not found');
        if (project.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
            throw new AppError(403, 'Unauthorized');
        }

        if (!project.prd) {
            throw new AppError(400, 'PRD not found. Please generate PRD first.');
        }

        const plan = await generateExecutionPlan({
            name: project.name,
            prd: {
                mvpScope: project.prd.mvpScope as any[],
                goals: project.prd.goals as any[]
            }
        });

        const savedMilestones = await prisma.$transaction(async (tx) => {
            const results = [];
            for (const m of plan.milestones) {
                const createdMilestone = await tx.milestone.create({
                    data: {
                        projectId: id,
                        title: m.title,
                        description: m.description,
                        status: 'PENDING'
                    }
                });

                if (m.tasks && m.tasks.length > 0) {
                    await tx.task.createMany({
                        data: m.tasks.map(t => ({
                            projectId: id,
                            milestoneId: createdMilestone.id,
                            title: t.title,
                            description: t.description,
                            priority: t.priority,
                            status: 'TODO'
                        }))
                    });
                }
                results.push(createdMilestone);
            }
            return results;
        });

        res.json({ success: true, data: savedMilestones });

    } catch (error) {
        next(error);
    }
});

// POST /projects/:id/execution/report - Generate Weekly Report
router.post('/projects/:id/execution/report', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const project = await prisma.project.findFirst({
            where: { id },
        });

        if (!project) throw new AppError(404, 'Project not found');
        if (project.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
            throw new AppError(403, 'Unauthorized');
        }

        // Get tasks completed in the last 7 days
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

        const completedTasks = await prisma.task.findMany({
            where: {
                projectId: id,
                status: 'DONE',
                updatedAt: { gte: oneWeekAgo }
            },
            select: { title: true, description: true }
        });

        const activeTasks = await prisma.task.findMany({
            where: {
                projectId: id,
                status: { not: 'DONE' }
            },
            select: { title: true, description: true, status: true }
        });

        const aiReport = await generateProgressReport({
            name: project.name,
            completedTasks,
            activeTasks
        });

        // Check for existing report this week (last 6 days)
        const sixDaysAgo = new Date();
        sixDaysAgo.setDate(sixDaysAgo.getDate() - 6);

        const existingReport = await prisma.progressReport.findFirst({
            where: {
                projectId: id,
                weekEnding: { gte: sixDaysAgo }
            }
        });

        let report;
        if (existingReport) {
            report = await prisma.progressReport.update({
                where: { id: existingReport.id },
                data: {
                    weekEnding: new Date(),
                    tasksCompleted: completedTasks.length,
                    tasksPlanned: activeTasks.length + completedTasks.length,
                    wins: aiReport.wins,
                    blockers: aiReport.blockers
                }
            });
        } else {
            report = await prisma.progressReport.create({
                data: {
                    projectId: id,
                    weekEnding: new Date(),
                    tasksCompleted: completedTasks.length,
                    tasksPlanned: activeTasks.length + completedTasks.length,
                    wins: aiReport.wins,
                    blockers: aiReport.blockers
                }
            });
        }

        res.json({ success: true, data: report });
    } catch (error) {
        next(error);
    }
});

// GET /projects/:id/execution/reports
router.get('/projects/:id/execution/reports', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const reports = await prisma.progressReport.findMany({
            where: { projectId: id },
            orderBy: { generatedAt: 'desc' }
        });

        res.json({ success: true, data: reports });
    } catch (error) {
        next(error);
    }
});

// GET /projects/:id/execution/health
router.get('/projects/:id/execution/health', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const tasks = await prisma.task.findMany({
            where: { projectId: id },
            select: { status: true, priority: true }
        });

        const total = tasks.length;
        const completed = tasks.filter(t => t.status === 'DONE').length;
        const blocked = tasks.filter(t => t.status === 'BLOCKED').length;

        let status = 'ON_TRACK';
        let message = 'Making good progress';

        if (total === 0) {
            status = 'NOT_STARTED';
            message = 'No tasks created yet';
        } else {
            const progress = (completed / total) * 100;

            if (blocked > 0) {
                status = 'AT_RISK';
                message = `${blocked} tasks are blocked`;
            } else if (progress < 10 && tasks.length > 5) { // Arbitrary simple logic
                status = 'OFF_TRACK';
                message = 'Progress is slower than expected';
            }
        }

        res.json({ success: true, data: { status, message, completed, total, blocked } });
    } catch (error) {
        next(error);
    }
});

export default router;
