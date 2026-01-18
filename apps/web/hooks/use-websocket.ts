"use client";

import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { getToken } from "@/lib/api";

interface UseWebSocketOptions {
    projectId?: string;
    onCommentAdded?: (comment: any) => void;
    onCommentUpdated?: (data: { commentId: string; content: string }) => void;
    onCommentDeleted?: (data: { commentId: string }) => void;
    onActivityAdded?: (activity: any) => void;
    onUserTyping?: (data: { userId: string; userName: string; isTyping: boolean }) => void;
    onUserJoined?: (data: { userId: string; userName: string }) => void;
    onUserLeft?: (data: { userId: string; userName: string }) => void;
    onProjectUpdated?: (data: any) => void;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
    const socketRef = useRef<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [activeUsers, setActiveUsers] = useState<Set<string>>(new Set());

    useEffect(() => {
        const token = getToken();
        if (!token) return;

        // Connect to WebSocket server
        const socket = io(process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001', {
            auth: { token },
            transports: ['websocket', 'polling'],
        });

        socketRef.current = socket;

        // Connection events
        socket.on('connect', () => {
            console.log('✅ WebSocket connected');
            setIsConnected(true);

            // Join project room if projectId is provided
            if (options.projectId) {
                socket.emit('join-project', options.projectId);
            }
        });

        socket.on('disconnect', () => {
            console.log('🔌 WebSocket disconnected');
            setIsConnected(false);
        });

        socket.on('connect_error', (error) => {
            console.error('❌ WebSocket connection error:', error);
            setIsConnected(false);
        });

        // Real-time event listeners
        if (options.onCommentAdded) {
            socket.on('new-comment', options.onCommentAdded);
        }

        if (options.onCommentUpdated) {
            socket.on('comment-updated', options.onCommentUpdated);
        }

        if (options.onCommentDeleted) {
            socket.on('comment-deleted', options.onCommentDeleted);
        }

        if (options.onActivityAdded) {
            socket.on('new-activity', options.onActivityAdded);
        }

        if (options.onUserTyping) {
            socket.on('user-typing', options.onUserTyping);
        }

        if (options.onUserJoined) {
            socket.on('user-joined', (data) => {
                setActiveUsers(prev => new Set(prev).add(data.userId));
                options.onUserJoined?.(data);
            });
        }

        if (options.onUserLeft) {
            socket.on('user-left', (data) => {
                setActiveUsers(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(data.userId);
                    return newSet;
                });
                options.onUserLeft?.(data);
            });
        }

        if (options.onProjectUpdated) {
            socket.on('project-updated', options.onProjectUpdated);
        }

        // Cleanup on unmount
        return () => {
            if (options.projectId) {
                socket.emit('leave-project', options.projectId);
            }
            socket.disconnect();
        };
    }, [options.projectId]);

    // Helper functions to emit events
    const emitCommentAdded = (comment: any) => {
        if (socketRef.current && options.projectId) {
            socketRef.current.emit('comment-added', {
                projectId: options.projectId,
                comment,
            });
        }
    };

    const emitCommentUpdated = (commentId: string, content: string) => {
        if (socketRef.current && options.projectId) {
            socketRef.current.emit('comment-updated', {
                projectId: options.projectId,
                commentId,
                content,
            });
        }
    };

    const emitCommentDeleted = (commentId: string) => {
        if (socketRef.current && options.projectId) {
            socketRef.current.emit('comment-deleted', {
                projectId: options.projectId,
                commentId,
            });
        }
    };

    const emitTypingStart = (section?: string) => {
        if (socketRef.current && options.projectId) {
            socketRef.current.emit('typing-start', {
                projectId: options.projectId,
                section,
            });
        }
    };

    const emitTypingStop = () => {
        if (socketRef.current && options.projectId) {
            socketRef.current.emit('typing-stop', {
                projectId: options.projectId,
            });
        }
    };

    const emitActivityAdded = (activity: any) => {
        if (socketRef.current && options.projectId) {
            socketRef.current.emit('activity-added', {
                projectId: options.projectId,
                activity,
            });
        }
    };

    return {
        socket: socketRef.current,
        isConnected,
        activeUsers: Array.from(activeUsers),
        emitCommentAdded,
        emitCommentUpdated,
        emitCommentDeleted,
        emitTypingStart,
        emitTypingStop,
        emitActivityAdded,
    };
}
