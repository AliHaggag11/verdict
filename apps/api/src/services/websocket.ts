import { Server as HTTPServer } from 'http';
import { Server, Socket } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import jwt from 'jsonwebtoken';

interface AuthenticatedSocket extends Socket {
    userId?: string;
    userName?: string;
}

export function setupWebSocket(httpServer: HTTPServer) {
    const io = new Server(httpServer, {
        cors: {
            origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
            credentials: true,
        },
        path: '/socket.io',
    });

    // Setup Redis adapter for horizontal scaling
    const setupRedisAdapter = async () => {
        try {
            const pubClient = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
            const subClient = pubClient.duplicate();

            await Promise.all([pubClient.connect(), subClient.connect()]);

            io.adapter(createAdapter(pubClient, subClient));
            console.log('✅ Socket.io Redis adapter configured');
        } catch (error) {
            console.warn('⚠️  Redis adapter setup failed, using in-memory adapter:', error);
        }
    };

    setupRedisAdapter();

    // Authentication middleware
    io.use(async (socket: AuthenticatedSocket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error('Authentication token required'));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
            socket.userId = decoded.userId;

            // Fetch user name from database
            try {
                const { prisma } = await import('@verdict/database');
                const user = await prisma.user.findUnique({
                    where: { id: decoded.userId },
                    select: { name: true },
                });
                socket.userName = user?.name || 'Unknown User';
            } catch (error) {
                console.error('Failed to fetch user name:', error);
                socket.userName = 'Unknown User';
            }

            next();
        } catch (error) {
            next(new Error('Invalid authentication token'));
        }
    });

    // Connection handler
    io.on('connection', (socket: AuthenticatedSocket) => {
        console.log(`🔌 User connected: ${socket.userName} (${socket.userId})`);

        // Join project room
        socket.on('join-project', (projectId: string) => {
            socket.join(`project:${projectId}`);
            console.log(`📁 ${socket.userName} joined project:${projectId}`);

            // Notify others in the room
            socket.to(`project:${projectId}`).emit('user-joined', {
                userId: socket.userId,
                userName: socket.userName,
                timestamp: new Date().toISOString(),
            });
        });

        // Leave project room
        socket.on('leave-project', (projectId: string) => {
            socket.leave(`project:${projectId}`);
            console.log(`📁 ${socket.userName} left project:${projectId}`);

            socket.to(`project:${projectId}`).emit('user-left', {
                userId: socket.userId,
                userName: socket.userName,
                timestamp: new Date().toISOString(),
            });
        });

        // Comment added
        socket.on('comment-added', (data: { projectId: string; comment: any }) => {
            console.log(`💬 New comment in project:${data.projectId} by ${socket.userName}`);

            io.to(`project:${data.projectId}`).emit('new-comment', {
                ...data.comment,
                timestamp: new Date().toISOString(),
            });
        });

        // Comment updated
        socket.on('comment-updated', (data: { projectId: string; commentId: string; content: string }) => {
            io.to(`project:${data.projectId}`).emit('comment-updated', {
                commentId: data.commentId,
                content: data.content,
                timestamp: new Date().toISOString(),
            });
        });

        // Comment deleted
        socket.on('comment-deleted', (data: { projectId: string; commentId: string }) => {
            io.to(`project:${data.projectId}`).emit('comment-deleted', {
                commentId: data.commentId,
                timestamp: new Date().toISOString(),
            });
        });

        // User typing indicator
        socket.on('typing-start', (data: { projectId: string; section?: string }) => {
            socket.to(`project:${data.projectId}`).emit('user-typing', {
                userId: socket.userId,
                userName: socket.userName,
                section: data.section,
                isTyping: true,
            });
        });

        socket.on('typing-stop', (data: { projectId: string }) => {
            socket.to(`project:${data.projectId}`).emit('user-typing', {
                userId: socket.userId,
                userName: socket.userName,
                isTyping: false,
            });
        });

        // Project updated
        socket.on('project-updated', (data: { projectId: string; changes: any }) => {
            io.to(`project:${data.projectId}`).emit('project-updated', {
                changes: data.changes,
                updatedBy: socket.userName,
                timestamp: new Date().toISOString(),
            });
        });

        // Activity added
        socket.on('activity-added', (data: { projectId: string; activity: any }) => {
            io.to(`project:${data.projectId}`).emit('new-activity', {
                ...data.activity,
                timestamp: new Date().toISOString(),
            });
        });

        // Disconnect handler
        socket.on('disconnect', () => {
            console.log(`🔌 User disconnected: ${socket.userName}`);
        });

        // Error handler
        socket.on('error', (error) => {
            console.error(`❌ Socket error for ${socket.userName}:`, error);
        });
    });

    console.log('🚀 WebSocket server initialized');
    return io;
}
