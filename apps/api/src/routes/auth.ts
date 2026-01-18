import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '@verdict/database';
import { registerSchema, loginSchema, refreshSchema } from '@verdict/shared';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { sendVerificationEmail, sendExpertInvitationEmail } from '../services/email.js';
import { nanoid } from 'nanoid';

const router = Router();

const generateTokens = (userId: string, email: string, role: string) => {
    const accessToken = jwt.sign(
        { userId, email, role },
        process.env.JWT_SECRET!,
        { expiresIn: 900 } // 15 minutes in seconds
    );

    const refreshToken = jwt.sign(
        { userId, email, role, type: 'refresh' },
        process.env.JWT_REFRESH_SECRET!,
        { expiresIn: 604800 } // 7 days in seconds
    );

    return { accessToken, refreshToken };
};

// Register
router.post('/register', async (req, res: Response, next) => {
    try {
        const data = registerSchema.parse(req.body);

        const existingUser = await prisma.user.findUnique({
            where: { email: data.email },
        });

        if (existingUser) {
            throw new AppError(400, 'Email already registered');
        }

        const passwordHash = await bcrypt.hash(data.password, 10);
        const token = nanoid(32);

        await prisma.pendingUser.upsert({
            where: { email: data.email },
            create: {
                email: data.email,
                name: data.name,
                passwordHash,
                token,
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
            },
            update: {
                name: data.name,
                passwordHash,
                token,
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
            },
        });

        const emailSent = await sendVerificationEmail(data.email, data.name, token);
        if (!emailSent) {
            console.error(`[ERROR] Failed to send verification email to ${data.email}. Check RESEND_API_KEY and domain verification.`);
        }

        res.status(201).json({
            success: true,
            message: emailSent
                ? 'Verification email sent. Please check your inbox.'
                : 'Account registered, but verification email failed to send. Please contact support or check server logs.',
        });
    } catch (error) {
        next(error);
    }
});

// Verify Email
router.post('/verify', async (req, res: Response, next) => {
    try {
        const { token } = req.body;

        if (!token) {
            throw new AppError(400, 'Verification token is required');
        }

        const pendingUser = await prisma.pendingUser.findUnique({
            where: { token },
        });

        if (!pendingUser || pendingUser.expiresAt < new Date()) {
            throw new AppError(400, 'Invalid or expired verification token');
        }

        // Hash password if provided (it might be missing for admin-created experts)
        let passwordHash = pendingUser.passwordHash;
        if (req.body.password) {
            passwordHash = await bcrypt.hash(req.body.password, 10);
        }

        if (!passwordHash) {
            throw new AppError(400, 'Password is required to complete verification');
        }

        // Create the user
        const user = await prisma.user.create({
            data: {
                email: pendingUser.email,
                name: pendingUser.name,
                passwordHash,
                role: (pendingUser as any).role,
            },
            select: { id: true, email: true, name: true, role: true },
        });

        const tokens = generateTokens(user.id, user.email, user.role);

        // Store refresh token
        await prisma.refreshToken.create({
            data: {
                token: tokens.refreshToken,
                userId: user.id,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });

        // Check for pending workspace invitations
        const pendingInvitations = await prisma.workspaceInvitation.findMany({
            where: {
                email: user.email,
                expiresAt: { gt: new Date() },
            },
        });

        if (pendingInvitations.length > 0) {
            for (const invitation of pendingInvitations) {
                await prisma.workspaceMember.create({
                    data: {
                        workspaceId: invitation.workspaceId,
                        userId: user.id,
                        role: invitation.role,
                    },
                });
            }

            await prisma.workspaceInvitation.deleteMany({
                where: {
                    id: { in: pendingInvitations.map((inv: any) => inv.id) },
                },
            });
        } else {
            // Create a default personal workspace for the user
            await prisma.workspace.create({
                data: {
                    name: `${user.name}'s Workspace`,
                    ownerId: user.id,
                    members: {
                        create: {
                            userId: user.id,
                            role: 'OWNER',
                        },
                    },
                },
            });
        }

        // Delete pending user
        await prisma.pendingUser.delete({
            where: { id: pendingUser.id },
        });

        res.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                },
                tokens,
            },
        });
    } catch (error) {
        next(error);
    }
});

// Login
router.post('/login', async (req, res: Response, next) => {
    try {
        const data = loginSchema.parse(req.body);

        const user = await prisma.user.findUnique({
            where: { email: data.email },
        });

        if (!user) {
            // Check if account is pending verification
            const pendingUser = await prisma.pendingUser.findUnique({
                where: { email: data.email },
            });

            if (pendingUser) {
                throw new AppError(401, 'Account pending verification. Please check your email.');
            }

            throw new AppError(401, 'Invalid credentials');
        }

        const validPassword = await bcrypt.compare(data.password, user.passwordHash);

        if (!validPassword) {
            throw new AppError(401, 'Invalid credentials');
        }

        const tokens = generateTokens(user.id, user.email, user.role);

        // Store refresh token
        await prisma.refreshToken.create({
            data: {
                token: tokens.refreshToken,
                userId: user.id,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });

        res.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                },
                tokens: {
                    accessToken: tokens.accessToken,
                    refreshToken: tokens.refreshToken,
                    expiresIn: 900,
                },
            },
        });
    } catch (error) {
        next(error);
    }
});

// Refresh token
router.post('/refresh', async (req, res: Response, next) => {
    try {
        const { refreshToken } = refreshSchema.parse(req.body);

        const storedToken = await prisma.refreshToken.findUnique({
            where: { token: refreshToken },
            include: { user: true },
        });

        if (!storedToken || storedToken.expiresAt < new Date()) {
            throw new AppError(401, 'Invalid or expired refresh token');
        }

        // Delete old refresh token
        await prisma.refreshToken.delete({ where: { id: storedToken.id } });

        const tokens = generateTokens(
            storedToken.user.id,
            storedToken.user.email,
            storedToken.user.role
        );

        // Store new refresh token
        await prisma.refreshToken.create({
            data: {
                token: tokens.refreshToken,
                userId: storedToken.user.id,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });

        res.json({
            success: true,
            data: {
                tokens: {
                    accessToken: tokens.accessToken,
                    refreshToken: tokens.refreshToken,
                    expiresIn: 900,
                },
            },
        });
    } catch (error) {
        next(error);
    }
});

// Logout
router.post('/logout', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const { refreshToken } = req.body;

        if (refreshToken) {
            await prisma.refreshToken.deleteMany({
                where: { token: refreshToken },
            });
        }

        res.json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
        next(error);
    }
});

// Get current user
router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
    res.json({
        success: true,
        data: { user: req.user },
    });
});

// Admin: Create Expert Account
router.post('/experts', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        if (req.user?.role !== 'ADMIN') {
            throw new AppError(403, 'Only admins can create expert accounts');
        }

        const { email, name } = req.body;

        if (!email || !name) {
            throw new AppError(400, 'Email and name are required');
        }

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            throw new AppError(400, 'User with this email already exists');
        }

        const token = nanoid(32);

        await prisma.pendingUser.upsert({
            where: { email },
            create: {
                email,
                name,
                token,
                role: 'EXPERT',
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
            } as any,
            update: {
                name,
                token,
                role: 'EXPERT',
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
            } as any,
        });

        const emailSent = await sendExpertInvitationEmail(email, name, token);

        res.status(201).json({
            success: true,
            message: emailSent
                ? 'Expert invitation email sent.'
                : 'Expert registered, but invitation email failed to send.',
        });
    } catch (error) {
        next(error);
    }
});

export default router;
