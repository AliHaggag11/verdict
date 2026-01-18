import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export class AppError extends Error {
    constructor(
        public statusCode: number,
        public message: string,
        public isOperational = true
    ) {
        super(message);
        Object.setPrototypeOf(this, AppError.prototype);
    }
}

export const errorHandler = (
    err: any,
    _req: Request,
    res: Response,
    _next: NextFunction
): void => {
    console.error('--- API Error ---');
    console.error(err);
    console.error('-----------------');

    if (err instanceof ZodError) {
        res.status(400).json({
            success: false,
            error: 'Validation failed',
            details: err.errors.map((e) => ({
                field: e.path.join('.'),
                message: e.message,
            })),
        });
        return;
    }

    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            success: false,
            error: err.message,
        });
        return;
    }

    // Prisma errors
    if (err.code && err.code.startsWith('P')) {
        res.status(400).json({
            success: false,
            error: `Database error (${err.code}): ${err.message}`,
            code: err.code
        });
        return;
    }

    // Default error
    const isProd = process.env.NODE_ENV === 'production';
    res.status(500).json({
        success: false,
        error: isProd ? 'Internal server error' : (err.message || String(err)),
        stack: isProd ? undefined : err.stack,
        details: isProd ? undefined : err
    });
};
