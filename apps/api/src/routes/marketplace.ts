import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { z } from 'zod';
import { authenticate, AuthRequest, requireExpert, requireFounderOrAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const updateProfileSchema = z.object({
    bio: z.string().min(10),
    hourlyRate: z.number().min(0),
    specializations: z.array(z.string()),
    linkedinUrl: z.string().url().nullable().optional().or(z.literal("")),
    calendarUrl: z.string().url().nullable().optional().or(z.literal("")),
});

const createBookingSchema = z.object({
    projectId: z.string(),
    expertId: z.string(),
    type: z.enum(['REVIEW', 'VIDEO_CALL']),
    price: z.number().min(0),
});

const updateBookingStatusSchema = z.object({
    status: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']),
});

const rateBookingSchema = z.object({
    rating: z.number().min(1).max(5),
    feedback: z.string().optional(),
});

// List all experts
router.get('/experts', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const experts = await prisma.expertProfile.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });
        res.json({ success: true, data: experts });
    } catch (error) {
        next(error);
    }
});

// Get a single expert
router.get('/experts/:id', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const expert = await prisma.expertProfile.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });
        if (!expert) throw new AppError(404, 'Expert not found');
        res.json({ success: true, data: expert });
    } catch (error) {
        next(error);
    }
});

// Get/Update my own expert profile
router.get('/profile/me', authenticate, requireExpert, async (req: AuthRequest, res: Response, next) => {
    try {
        const userId = Array.isArray(req.user!.id) ? req.user!.id[0] : req.user!.id;
        let profile = await prisma.expertProfile.findUnique({
            where: { userId }
        });

        if (!profile) {
            // Create a default empty profile if it doesn't exist
            profile = await prisma.expertProfile.create({
                data: {
                    userId,
                    bio: 'No bio provided yet.',
                    hourlyRate: 0,
                    specializations: []
                }
            });
        }

        res.json({ success: true, data: profile });
    } catch (error) {
        next(error);
    }
});

router.patch('/profile/me', authenticate, requireExpert, async (req: AuthRequest, res: Response, next) => {
    try {
        const userId = Array.isArray(req.user!.id) ? req.user!.id[0] : req.user!.id;
        const validated = updateProfileSchema.parse(req.body);
        const profile = await prisma.expertProfile.upsert({
            where: { userId },
            update: validated,
            create: {
                ...validated,
                userId,
                bio: validated.bio || 'No bio provided yet.'
            }
        });
        res.json({ success: true, data: profile });
    } catch (error) {
        console.error('[Marketplace API] Profile update error:', error instanceof Error ? error.message : String(error));
        next(error);
    }
});

// Book an expert
router.post('/bookings', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const { projectId, expertId, type, price } = createBookingSchema.parse(req.body);

        // Verify project ownership
        const userId = Array.isArray(req.user!.id) ? req.user!.id[0] : req.user!.id;
        const project = await prisma.project.findFirst({
            where: { id: projectId, userId }
        });
        if (!project) throw new AppError(404, 'Project not found');

        const booking = await prisma.expertBooking.create({
            data: {
                projectId,
                expertId,
                type,
                price,
                status: 'PENDING'
            }
        });

        // Log activity
        await prisma.activity.create({
            data: {
                projectId,
                userId,
                type: 'EXPERT_REVIEW_REQUESTED', // Reusing existing activity type for now
                metadata: { bookingId: booking.id, expertId, type }
            }
        });

        res.status(201).json({ success: true, data: booking });
    } catch (error) {
        next(error);
    }
});

// List my bookings (as a founder or expert)
router.get('/bookings', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const userId = Array.isArray(req.user!.id) ? req.user!.id[0] : req.user!.id;
        const isExpert = req.user!.role === 'EXPERT';
        const bookings = await prisma.expertBooking.findMany({
            where: isExpert ? { expertId: userId } : { project: { userId: userId } },
            include: {
                project: { select: { id: true, name: true } },
                expert: { select: { name: true } },
                rating: true
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json({ success: true, data: bookings });
    } catch (error) {
        next(error);
    }
});

// Update booking status (Expert only)
router.patch('/bookings/:id/status', authenticate, requireExpert, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const { status } = updateBookingStatusSchema.parse(req.body);

        const userId = Array.isArray(req.user!.id) ? req.user!.id[0] : req.user!.id;
        const booking = await prisma.expertBooking.findFirst({
            where: { id, expertId: userId }
        });
        if (!booking) throw new AppError(404, 'Booking not found');

        const updated = await prisma.expertBooking.update({
            where: { id },
            data: {
                status,
                completedAt: status === 'COMPLETED' ? new Date() : null
            }
        });

        // If CONFIRMED and type is REVIEW, create an ExpertReview record
        if (status === 'CONFIRMED' && booking.type === 'REVIEW') {
            await prisma.expertReview.create({
                data: {
                    projectId: booking.projectId,
                    expertId: userId,
                    status: 'PENDING',
                    priority: 'high', // Marketplace bookings are priority
                    requestNote: `Booking #${booking.id}`
                }
            });
        }

        // If completed, update expert stats
        if (status === 'COMPLETED') {
            const expertId = Array.isArray(req.user!.id) ? req.user!.id[0] : req.user!.id;
            const profile = await prisma.expertProfile.findUnique({ where: { userId: expertId } });
            if (profile) {
                await prisma.expertProfile.update({
                    where: { userId: expertId },
                    data: {
                        reviewCount: { increment: 1 },
                        totalEarnings: { increment: booking.price }
                    }
                });
            }
        }

        res.json({ success: true, data: updated });
    } catch (error) {
        next(error);
    }
});

// Rate a booking (Founder only)
router.post('/bookings/:id/rate', authenticate, requireFounderOrAdmin, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const { rating, feedback } = rateBookingSchema.parse(req.body);

        const userId = Array.isArray(req.user!.id) ? req.user!.id[0] : req.user!.id;
        const booking = await prisma.expertBooking.findFirst({
            where: { id, project: { userId }, status: 'COMPLETED' },
            include: { rating: true }
        });

        if (!booking) throw new AppError(404, 'Completed booking not found');
        if (booking.rating) throw new AppError(400, 'Booking already rated');

        const newRating = await prisma.expertRating.create({
            data: {
                bookingId: id,
                rating,
                feedback
            }
        });

        // Update expert average rating
        const allRatings = await prisma.expertRating.findMany({
            where: { booking: { expertId: booking.expertId } }
        });
        const avg = allRatings.length > 0
            ? allRatings.reduce((acc: number, r) => acc + r.rating, 0) / allRatings.length
            : 0; // Default to 0 if no ratings to prevent NaN

        await prisma.expertProfile.update({
            where: { userId: booking.expertId },
            data: { rating: avg }
        });

        res.json({ success: true, data: newRating });
    } catch (error) {
        next(error);
    }
});

export default router;
