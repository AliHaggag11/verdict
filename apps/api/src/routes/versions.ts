import { Router, Response } from 'express';
import { prisma } from '@verdict/database';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

// Get project versions
router.get('/:id/versions', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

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

        const versions = await prisma.projectVersion.findMany({
            where: { projectId: id },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        res.json({
            success: true,
            data: versions,
        });
    } catch (error) {
        next(error);
    }
});

// Get specific version
router.get('/:id/versions/:versionId', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const versionId = Array.isArray(req.params.versionId) ? req.params.versionId[0] : req.params.versionId;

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

        const version = await prisma.projectVersion.findUnique({
            where: { id: versionId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        if (!version || version.projectId !== id) {
            throw new AppError(404, 'Version not found');
        }

        res.json({
            success: true,
            data: version,
        });
    } catch (error) {
        next(error);
    }
});

// Create manual snapshot
router.post('/:id/versions', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const { description } = req.body;

        // Verify project access
        const project = await prisma.project.findFirst({
            where: req.user!.role === 'ADMIN' ? { id } : {
                id,
                OR: [
                    { userId: req.user!.id },
                    { workspace: { members: { some: { userId: req.user!.id } } } },
                ],
            },
            include: {
                ideaAnalysis: true,
                differentiation: true,
                prd: true,
                costEstimate: true,
                competitors: true,
            },
        });

        if (!project) {
            throw new AppError(404, 'Project not found or access denied');
        }

        const version = await prisma.projectVersion.create({
            data: {
                projectId: id,
                changedBy: req.user!.id,
                changeType: 'MANUAL_SAVE',
                description: description || 'Manual snapshot',
                snapshot: project as any,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        res.status(201).json({
            success: true,
            data: version,
        });
    } catch (error) {
        next(error);
    }
});

// Restore version
router.post('/:id/restore/:versionId', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const versionId = Array.isArray(req.params.versionId) ? req.params.versionId[0] : req.params.versionId;

        // Verify project access
        const project = await prisma.project.findFirst({
            where: req.user!.role === 'ADMIN' ? { id } : {
                id,
                OR: [
                    { userId: req.user!.id },
                    { workspace: { members: { some: { userId: req.user!.id } } } },
                ],
            },
            include: {
                ideaAnalysis: true,
                differentiation: true,
                prd: true,
                costEstimate: true,
                competitors: true,
            },
        });

        if (!project) {
            throw new AppError(404, 'Project not found or access denied');
        }

        const version = await prisma.projectVersion.findUnique({
            where: { id: versionId },
        });

        if (!version || version.projectId !== id) {
            throw new AppError(404, 'Version not found');
        }

        // Create a snapshot of current state before restoring
        await prisma.projectVersion.create({
            data: {
                projectId: id,
                changedBy: req.user!.id,
                changeType: 'MANUAL_SAVE',
                description: 'Auto-saved before restore',
                snapshot: project as any,
            },
        });

        const snapshot = version.snapshot as any;

        await prisma.$transaction(async (tx) => {
            // 1. Update project base fields
            await tx.project.update({
                where: { id },
                data: {
                    name: snapshot.name,
                    rawIdea: snapshot.rawIdea,
                    targetCustomer: snapshot.targetCustomer,
                    industry: snapshot.industry,
                    constraints: snapshot.constraints,
                    revenueIntent: snapshot.revenueIntent,
                    status: snapshot.status,
                    recommendation: snapshot.recommendation,
                    verdictScore: snapshot.verdictScore,
                    tags: snapshot.tags || [],
                },
            });

            // 2. Restore IdeaAnalysis
            if (snapshot.ideaAnalysis) {
                const { id: _, projectId: __, createdAt: ___, updatedAt: ____, ...analysisData } = snapshot.ideaAnalysis;
                await tx.ideaAnalysis.upsert({
                    where: { projectId: id },
                    create: { ...analysisData, projectId: id },
                    update: analysisData,
                });
            } else {
                await tx.ideaAnalysis.deleteMany({ where: { projectId: id } });
            }

            // 3. Restore DifferentiationAssessment
            if (snapshot.differentiation) {
                const { id: _, projectId: __, createdAt: ___, updatedAt: ____, ...diffData } = snapshot.differentiation;
                await tx.differentiationAssessment.upsert({
                    where: { projectId: id },
                    create: { ...diffData, projectId: id },
                    update: diffData,
                });
            } else {
                await tx.differentiationAssessment.deleteMany({ where: { projectId: id } });
            }

            // 4. Restore PRD
            if (snapshot.prd) {
                const { id: _, projectId: __, createdAt: ___, updatedAt: ____, ...prdData } = snapshot.prd;
                await tx.pRD.upsert({
                    where: { projectId: id },
                    create: { ...prdData, projectId: id },
                    update: prdData,
                });
            } else {
                await tx.pRD.deleteMany({ where: { projectId: id } });
            }

            // 5. Restore CostEstimate
            if (snapshot.costEstimate) {
                const { id: _, projectId: __, createdAt: ___, updatedAt: ____, ...costData } = snapshot.costEstimate;
                await tx.costEstimate.upsert({
                    where: { projectId: id },
                    create: { ...costData, projectId: id },
                    update: costData,
                });
            } else {
                await tx.costEstimate.deleteMany({ where: { projectId: id } });
            }

            // 6. Restore Competitors (Delete current and re-insert)
            await tx.competitor.deleteMany({ where: { projectId: id } });
            if (snapshot.competitors && Array.isArray(snapshot.competitors)) {
                for (const comp of snapshot.competitors) {
                    const { id: _, projectId: __, createdAt: ___, updatedAt: ____, ...compData } = comp;
                    await tx.competitor.create({
                        data: { ...compData, projectId: id },
                    });
                }
            }
        });

        // Create activity
        await prisma.activity.create({
            data: {
                projectId: id,
                workspaceId: project.workspaceId,
                userId: req.user!.id,
                type: 'VERSION_RESTORED',
                metadata: {
                    versionId: version.id,
                    description: version.description,
                },
            },
        });

        res.json({
            success: true,
            message: 'Version restored successfully',
        });
    } catch (error) {
        next(error);
    }
});

export default router;
