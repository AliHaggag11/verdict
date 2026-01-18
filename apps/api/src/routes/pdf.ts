import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { generateProjectPDF } from '../services/pdf.js';
import { prisma } from '@verdict/database';

const router = Router();

// Export project as PDF
router.get('/:id/export/pdf', authenticate, async (req: AuthRequest, res: Response, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        // Verify project ownership
        const project = await prisma.project.findFirst({
            where: { id, userId: req.user!.id },
            select: { id: true, name: true },
        });

        if (!project) {
            throw new AppError(404, 'Project not found');
        }

        // Generate PDF
        const pdfBuffer = await generateProjectPDF(id);

        // Set headers for PDF download
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${project.name.replace(/[^a-z0-9]/gi, '_')}_Analysis.pdf"`);
        res.setHeader('Content-Length', pdfBuffer.length);

        res.send(pdfBuffer);
    } catch (error) {
        next(error);
    }
});

export default router;
