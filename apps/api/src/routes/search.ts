import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { prisma } from '@verdict/database';

const router = Router();

// Global search across projects
router.get('/search', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const { q } = req.query;
        const query = q as string;

        if (!query || query.trim().length < 2) {
            return res.json({ success: true, data: [] });
        }

        const searchTerm = query.toLowerCase().trim();

        // Search across projects
        const projects = await prisma.project.findMany({
            where: {
                userId: req.user!.id,
                OR: [
                    { name: { contains: searchTerm, mode: 'insensitive' } },
                    { rawIdea: { contains: searchTerm, mode: 'insensitive' } },
                    { targetCustomer: { contains: searchTerm, mode: 'insensitive' } },
                    { industry: { contains: searchTerm, mode: 'insensitive' } },
                    { tags: { hasSome: [searchTerm] } },
                ],
            },
            select: {
                id: true,
                name: true,
                rawIdea: true,
                status: true,
                recommendation: true,
                verdictScore: true,
                tags: true,
                targetCustomer: true,
                industry: true,
                updatedAt: true,
            },
            orderBy: { updatedAt: 'desc' },
            take: 10,
        });

        // Format results with match context
        const results = projects.map(project => {
            let matchType = 'name';
            let matchContext = '';

            if (project.name.toLowerCase().includes(searchTerm)) {
                matchType = 'name';
                matchContext = project.name;
            } else if (project.rawIdea.toLowerCase().includes(searchTerm)) {
                matchType = 'idea';
                // Extract context around match
                const index = project.rawIdea.toLowerCase().indexOf(searchTerm);
                const start = Math.max(0, index - 50);
                const end = Math.min(project.rawIdea.length, index + searchTerm.length + 50);
                matchContext = (start > 0 ? '...' : '') +
                    project.rawIdea.substring(start, end) +
                    (end < project.rawIdea.length ? '...' : '');
            } else if (project.targetCustomer?.toLowerCase().includes(searchTerm)) {
                matchType = 'customer';
                matchContext = project.targetCustomer;
            } else if (project.industry?.toLowerCase().includes(searchTerm)) {
                matchType = 'industry';
                matchContext = project.industry;
            } else if (project.tags.some(tag => tag.toLowerCase().includes(searchTerm))) {
                matchType = 'tag';
                matchContext = project.tags.find(tag => tag.toLowerCase().includes(searchTerm)) || '';
            }

            return {
                id: project.id,
                name: project.name,
                status: project.status,
                recommendation: project.recommendation,
                verdictScore: project.verdictScore,
                tags: project.tags,
                matchType,
                matchContext,
                updatedAt: project.updatedAt,
            };
        });

        res.json({ success: true, data: results });
    } catch (error) {
        next(error);
    }
});

export default router;
