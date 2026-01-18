import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest, requireFounderOrAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { z } from 'zod';

const router = Router();

// GET /showcase - List public projects
router.get('/showcase', async (req: AuthRequest, res: Response, next) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const skip = (page - 1) * limit;
        const sort = (req.query.sort as string) || 'trending'; // trending, new, top

        let orderBy: any = { publishedAt: 'desc' };
        if (sort === 'top') orderBy = { upvotes: 'desc' };
        if (sort === 'trending') orderBy = [{ upvotes: 'desc' }, { publishedAt: 'desc' }];

        const [projects, total] = await Promise.all([
            prisma.publicProject.findMany({
                where: { isPublic: true },
                include: {
                    project: {
                        select: {
                            id: true,
                            name: true,
                            rawIdea: true,
                            tags: true,
                            verdictScore: true,
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                    // profile fields will be selected if they exist
                                }
                            }
                        }
                    }
                },
                orderBy,
                take: limit,
                skip
            }),
            prisma.publicProject.count({ where: { isPublic: true } })
        ]);

        res.json({
            success: true,
            data: projects,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        next(error);
    }
});

// POST /projects/:id/publish - Toggle public status
router.post('/projects/:id/publish', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const { isPublic } = z.object({ isPublic: z.boolean() }).parse(req.body);

        const project = await prisma.project.findUnique({ where: { id } });
        if (!project) throw new AppError(404, 'Project not found');

        const publicProject = await prisma.publicProject.upsert({
            where: { projectId: id },
            update: { isPublic },
            create: {
                projectId: id,
                isPublic,
                publishedAt: new Date()
            }
        });

        res.json({ success: true, data: publicProject });
    } catch (error) {
        next(error);
    }
});

// POST /showcase/:id/upvote
router.post('/showcase/:id/upvote', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const { id } = req.params;
        // In a real app we'd track upvotes per user to prevent duplicates
        // For now we just increment
        const publicProject = await prisma.publicProject.update({
            where: { id },
            data: {
                upvotes: { increment: 1 }
            }
        });

        res.json({ success: true, data: publicProject });
    } catch (error) {
        next(error);
    }
});

// GET /community/founders/:id - Get public profile
router.get('/community/founders/:id', async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const user = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                createdAt: true,
                bio: true,
                twitterUrl: true,
                linkedinUrl: true,
                websiteUrl: true,
            }
        });

        if (!user) {
            res.status(404).json({ success: false, error: 'User not found' });
            return;
        }

        const projects = await prisma.publicProject.findMany({
            where: {
                isPublic: true,
                project: { userId: id } // Filter by project user ID
            },
            include: {
                project: {
                    select: {
                        id: true,
                        name: true,
                        rawIdea: true,
                        tags: true,
                        verdictScore: true,
                        user: { select: { id: true, name: true } }
                    }
                }
            }
        });

        res.json({ success: true, data: { user, projects } });
    } catch (error) {
        next(error);
    }
});

export default router;
