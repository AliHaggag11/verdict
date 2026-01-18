import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

// Create workspace
router.post('/', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const { name } = req.body;

        if (!name || name.trim().length === 0) {
            throw new AppError(400, 'Workspace name is required');
        }

        const workspace = await prisma.workspace.create({
            data: {
                name: name.trim(),
                ownerId: req.user!.id,
                members: {
                    create: {
                        userId: req.user!.id,
                        role: 'OWNER',
                    },
                },
            },
            include: {
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });

        res.status(201).json({
            success: true,
            data: workspace,
        });
    } catch (error) {
        next(error);
    }
});

// List user's workspaces
router.get('/', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const workspaces = await prisma.workspace.findMany({
            where: {
                members: {
                    some: {
                        userId: req.user!.id,
                    },
                },
            },
            include: {
                owner: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
                _count: {
                    select: {
                        projects: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        res.json({
            success: true,
            data: workspaces,
        });
    } catch (error) {
        next(error);
    }
});

// Get workspace details
router.get('/:id', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        const workspace = await prisma.workspace.findFirst({
            where: req.user!.role === 'ADMIN' ? { id } : {
                id,
                members: {
                    some: {
                        userId: req.user!.id,
                    },
                },
            },
            include: {
                owner: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
                invitations: {
                    include: {
                        inviter: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
                projects: {
                    include: {
                        ideaAnalysis: {
                            select: {
                                confidenceScore: true,
                            },
                        },
                    },
                    orderBy: {
                        updatedAt: 'desc',
                    },
                },
            },
        });

        if (!workspace) {
            throw new AppError(404, 'Workspace not found');
        }

        res.json({
            success: true,
            data: workspace,
        });
    } catch (error) {
        next(error);
    }
});

// Update workspace
router.patch('/:id', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const { name } = req.body;

        // Check if user is owner or admin
        const member = await prisma.workspaceMember.findFirst({
            where: {
                workspaceId: id,
                userId: req.user!.id,
                role: { in: ['OWNER', 'ADMIN'] },
            },
        });

        if (!member) {
            throw new AppError(403, 'Only workspace owners and admins can update workspace');
        }

        const workspace = await prisma.workspace.update({
            where: { id },
            data: { name: name.trim() },
            include: {
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });

        res.json({
            success: true,
            data: workspace,
        });
    } catch (error) {
        next(error);
    }
});

// Delete workspace
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        // Only owner can delete
        const workspace = await prisma.workspace.findFirst({
            where: {
                id,
                ownerId: req.user!.id,
            },
        });

        if (!workspace) {
            throw new AppError(404, 'Workspace not found or you are not the owner');
        }

        await prisma.workspace.delete({
            where: { id },
        });

        res.json({
            success: true,
            message: 'Workspace deleted successfully',
        });
    } catch (error) {
        next(error);
    }
});

// Invite member to workspace
router.post('/:id/members', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const { email, role = 'MEMBER' } = req.body;

        // Check if user is owner or admin
        const member = await prisma.workspaceMember.findFirst({
            where: {
                workspaceId: id,
                userId: req.user!.id,
                role: { in: ['OWNER', 'ADMIN'] },
            },
        });

        if (!member) {
            throw new AppError(403, 'Only workspace owners and admins can invite members');
        }

        // Find user by email
        const userToInvite = await prisma.user.findUnique({
            where: { email },
        });

        if (!userToInvite) {
            // Check if there is already a pending invitation
            const existingInvitation = await prisma.workspaceInvitation.findUnique({
                where: {
                    workspaceId_email: {
                        workspaceId: id,
                        email,
                    },
                },
            });

            if (existingInvitation) {
                throw new AppError(400, 'An invitation has already been sent to this email');
            }

            // Create pending invitation
            const invitation = await prisma.workspaceInvitation.create({
                data: {
                    workspaceId: id,
                    email,
                    role,
                    invitedBy: req.user!.id,
                    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
                },
            });

            // Get workspace and inviter details for email
            const workspace = await prisma.workspace.findUnique({
                where: { id },
                select: { name: true },
            });

            const inviter = await prisma.user.findUnique({
                where: { id: req.user!.id },
                select: { name: true, email: true },
            });

            // Send invite email
            if (workspace && inviter) {
                const { sendWorkspaceInviteEmail } = await import('../services/email.js');
                sendWorkspaceInviteEmail(
                    email,
                    inviter.name,
                    inviter.email,
                    workspace.name,
                    role as any
                ).catch(err => console.error('Failed to send invite email:', err));
            }

            return res.status(201).json({
                success: true,
                message: 'Invitation sent successfully',
                data: {
                    id: invitation.id,
                    email: invitation.email,
                    role: invitation.role,
                    status: 'PENDING',
                },
            });
        }

        // Check if already a member
        const existingMember = await prisma.workspaceMember.findUnique({
            where: {
                workspaceId_userId: {
                    workspaceId: id,
                    userId: userToInvite.id,
                },
            },
        });

        if (existingMember) {
            throw new AppError(400, 'User is already a member of this workspace');
        }

        // Add member
        const newMember = await prisma.workspaceMember.create({
            data: {
                workspaceId: id,
                userId: userToInvite.id,
                role: role as any,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        // Get workspace and inviter details for email
        const workspace = await prisma.workspace.findUnique({
            where: { id },
            select: { name: true },
        });

        const inviter = await prisma.user.findUnique({
            where: { id: req.user!.id },
            select: { name: true, email: true },
        });

        // Send invite email
        if (workspace && inviter) {
            const { sendWorkspaceInviteEmail } = await import('../services/email.js');
            sendWorkspaceInviteEmail(
                userToInvite.email,
                inviter.name,
                inviter.email,
                workspace.name,
                role as any
            ).catch(err => console.error('Failed to send invite email:', err));
        }

        res.status(201).json({
            success: true,
            data: newMember,
        });
    } catch (error) {
        next(error);
    }
});

// Remove member from workspace
router.delete('/:id/members/:userId', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const userId = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;

        // Check if requester is owner or admin
        const requesterMember = await prisma.workspaceMember.findFirst({
            where: {
                workspaceId: id,
                userId: req.user!.id,
                role: { in: ['OWNER', 'ADMIN'] },
            },
        });

        if (!requesterMember) {
            throw new AppError(403, 'Only workspace owners and admins can remove members');
        }

        // Cannot remove owner
        const workspace = await prisma.workspace.findUnique({
            where: { id },
        });

        if (workspace?.ownerId === userId) {
            throw new AppError(400, 'Cannot remove workspace owner');
        }

        await prisma.workspaceMember.delete({
            where: {
                workspaceId_userId: {
                    workspaceId: id,
                    userId,
                },
            },
        });

        res.json({
            success: true,
            message: 'Member removed successfully',
        });
    } catch (error) {
        next(error);
    }
});

// Update member role
router.patch('/:id/members/:userId', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const userId = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
        const { role } = req.body;

        // Only owner can change roles
        const workspace = await prisma.workspace.findFirst({
            where: {
                id,
                ownerId: req.user!.id,
            },
        });

        if (!workspace) {
            throw new AppError(403, 'Only workspace owner can change member roles');
        }

        // Cannot change owner's role
        if (workspace.ownerId === userId) {
            throw new AppError(400, 'Cannot change owner role');
        }

        const updatedMember = await prisma.workspaceMember.update({
            where: {
                workspaceId_userId: {
                    workspaceId: id,
                    userId,
                },
            },
            data: { role },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        res.json({
            success: true,
            data: updatedMember,
        });
    } catch (error) {
        next(error);
    }
});

export default router;
