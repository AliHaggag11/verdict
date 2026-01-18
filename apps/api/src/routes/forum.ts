import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { z } from 'zod';

const router = Router();

// GET /community/forums - List posts
router.get('/community/forums', async (req: AuthRequest, res: Response, next) => {
    try {
        const category = req.query.category as string;
        const page = parseInt(req.query.page as string) || 1;
        const limit = 20;

        const where = category ? { category } : {};

        const [posts, total] = await Promise.all([
            prisma.forumPost.findMany({
                where,
                include: {
                    user: {
                        select: { id: true, name: true }
                    },
                    _count: {
                        select: { replies: true }
                    }
                },
                orderBy: { createdAt: 'desc' },
                take: limit,
                skip: (page - 1) * limit
            }),
            prisma.forumPost.count({ where })
        ]);

        res.json({
            success: true,
            data: posts,
            pagination: { page, limit, total }
        });
    } catch (error) {
        next(error);
    }
});

// POST /community/posts - Create thread
router.post('/community/posts', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const schema = z.object({
            title: z.string().min(5),
            content: z.string().min(10),
            category: z.enum(['SAAS', 'HARDWARE', 'MARKETPLACE', 'ROAST_MY_IDEA', 'GENERAL'])
        });

        const { title, content, category } = schema.parse(req.body);

        const post = await prisma.forumPost.create({
            data: {
                userId: req.user!.id,
                title,
                content,
                category
            }
        });

        res.status(201).json({ success: true, data: post });
    } catch (error) {
        next(error);
    }
});

// GET /community/posts/:id - Get thread details
router.get('/community/posts/:id', async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const post = await prisma.forumPost.findUnique({
            where: { id },
            include: {
                user: { select: { id: true, name: true } },
                replies: {
                    include: {
                        user: { select: { id: true, name: true } }
                    },
                    orderBy: { createdAt: 'asc' }
                }
            }
        });

        if (!post) {
            res.status(404).json({ success: false, error: 'Post not found' });
            return;
        }

        res.json({ success: true, data: post });
    } catch (error) {
        next(error);
    }
});

// POST /community/posts/:id/replies - Reply to thread
router.post('/community/posts/:id/replies', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const { content } = z.object({ content: z.string().min(1) }).parse(req.body);

        const reply = await prisma.forumReply.create({
            data: {
                postId: id,
                userId: req.user!.id,
                content
            },
            include: {
                user: { select: { id: true, name: true } }
            }
        });

        res.status(201).json({ success: true, data: reply });
    } catch (error) {
        next(error);
    }
});

export default router;
