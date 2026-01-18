import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { notifyMentionedUsers } from '../services/notifications.js';

const router = Router();

// Add comment to project
router.post('/:id/comments', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const { content, section, parentId } = req.body;

        if (!content || content.trim().length === 0) {
            throw new AppError(400, 'Comment content is required');
        }

        // Verify project access
        const project = await prisma.project.findFirst({
            where: req.user!.role === 'ADMIN' ? { id } : {
                id,
                OR: [
                    { userId: req.user!.id },
                    { workspace: { members: { some: { userId: req.user!.id } } } },
                ],
            },
        });

        if (!project) {
            throw new AppError(404, 'Project not found or access denied');
        }

        // Extract @mentions from content
        const mentionRegex = /@(\w+)/g;
        const mentions: string[] = [];
        let match;
        while ((match = mentionRegex.exec(content)) !== null) {
            // Find user by name (simplified - in production, use user IDs)
            const user = await prisma.user.findFirst({
                where: { name: { contains: match[1], mode: 'insensitive' } },
            });
            if (user && !mentions.includes(user.id)) {
                mentions.push(user.id);
            }
        }

        const comment = await prisma.comment.create({
            data: {
                projectId: id,
                userId: req.user!.id,
                content: content.trim(),
                section: section || 'GENERAL',
                mentions,
                parentId: parentId || null,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                replies: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
            },
        });

        // Create activity
        await prisma.activity.create({
            data: {
                projectId: id,
                workspaceId: project.workspaceId,
                userId: req.user!.id,
                type: 'COMMENT_ADDED',
                metadata: {
                    commentId: comment.id,
                    section: comment.section,
                },
            },
        });

        // Send notifications to mentioned users
        if (mentions.length > 0) {
            notifyMentionedUsers({
                projectId: id,
                commentId: comment.id,
                commentContent: content.trim(),
                mentionedUserIds: mentions,
                authorId: req.user!.id,
                section: comment.section,
            }).catch((error) => {
                console.error('Failed to send mention notifications:', error);
                // Don't fail the request if notifications fail
            });
        }

        res.status(201).json({
            success: true,
            data: comment,
        });
    } catch (error) {
        next(error);
    }
});

// Get comments for project
router.get('/:id/comments', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const { section } = req.query;

        // Verify project access
        const project = await prisma.project.findFirst({
            where: req.user!.role === 'ADMIN' ? { id } : {
                id,
                workspace: {
                    members: {
                        some: { userId: req.user!.id },
                    },
                },
            },
        });

        if (!project) {
            throw new AppError(404, 'Project not found or access denied');
        }

        const comments = await prisma.comment.findMany({
            where: {
                projectId: id,
                section: section ? (section as any) : undefined,
                parentId: null, // Only top-level comments
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                replies: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'asc',
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        res.json({
            success: true,
            data: comments,
        });
    } catch (error) {
        next(error);
    }
});

// Update comment
router.patch('/comments/:commentId', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const commentId = Array.isArray(req.params.commentId) ? req.params.commentId[0] : req.params.commentId;
        const { content } = req.body;

        const comment = await prisma.comment.findUnique({
            where: { id: commentId },
        });

        if (!comment) {
            throw new AppError(404, 'Comment not found');
        }

        if (comment.userId !== req.user!.id) {
            throw new AppError(403, 'You can only edit your own comments');
        }

        const updatedComment = await prisma.comment.update({
            where: { id: commentId },
            data: { content: content.trim() },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        res.json({
            success: true,
            data: updatedComment,
        });
    } catch (error) {
        next(error);
    }
});

// Delete comment
router.delete('/comments/:commentId', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const commentId = Array.isArray(req.params.commentId) ? req.params.commentId[0] : req.params.commentId;

        const comment = await prisma.comment.findUnique({
            where: { id: commentId },
        });

        if (!comment) {
            throw new AppError(404, 'Comment not found');
        }

        if (comment.userId !== req.user!.id) {
            throw new AppError(403, 'You can only delete your own comments');
        }

        await prisma.comment.delete({
            where: { id: commentId },
        });

        res.json({
            success: true,
            message: 'Comment deleted successfully',
        });
    } catch (error) {
        next(error);
    }
});

export default router;
