"use client";

import { useState, useEffect } from "react";
import { MessageSquare, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CommentInput } from "./comment-input";
import { api, getToken } from "@/lib/api";
import { useWebSocket } from "@/hooks/use-websocket";

interface Comment {
    id: string;
    content: string;
    createdAt: string;
    user: {
        id: string;
        name: string;
    };
    replies?: Comment[];
}

interface CommentThreadProps {
    projectId: string;
    section?: string;
    readOnly?: boolean;
}

export function CommentThread({ projectId, section, readOnly }: CommentThreadProps) {
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);
    const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());

    // WebSocket for real-time updates
    const { isConnected, emitCommentDeleted } = useWebSocket({
        projectId,
        onCommentAdded: (comment) => {
            setComments(prev => [comment, ...prev]);
        },
        onCommentDeleted: (data) => {
            setComments(prev => prev.filter(c => c.id !== data.commentId));
        },
        onUserTyping: (data) => {
            if (data.isTyping) {
                setTypingUsers(prev => new Set(prev).add(data.userName));
                setTimeout(() => {
                    setTypingUsers(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(data.userName);
                        return newSet;
                    });
                }, 3000);
            } else {
                setTypingUsers(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(data.userName);
                    return newSet;
                });
            }
        },
    });

    useEffect(() => {
        loadComments();
    }, [projectId, section]);

    const loadComments = async () => {
        const token = getToken();
        if (!token) return;

        const endpoint = section
            ? `/projects/${projectId}/comments?section=${section}`
            : `/projects/${projectId}/comments`;

        const response = await api<Comment[]>(endpoint, { token });
        if (response.success && response.data) {
            setComments(response.data);
        }
        setLoading(false);
    };

    const deleteComment = async (commentId: string) => {
        const token = getToken();
        if (!token) return;

        const response = await api(`/projects/comments/${commentId}`, {
            method: 'DELETE',
            token,
        });

        if (response.success) {
            emitCommentDeleted(commentId);
            loadComments();
        }
    };

    if (loading) {
        return <div>Loading comments...</div>;
    }

    return (
        <div className="space-y-4">
            {isConnected && (
                <div className="text-xs text-green-600 dark:text-green-400">
                    ● Live updates enabled
                </div>
            )}

            <CommentInput
                projectId={projectId}
                section={section}
                onCommentAdded={loadComments}
                disabled={readOnly}
            />

            {typingUsers.size > 0 && (
                <div className="text-sm text-muted-foreground italic">
                    {Array.from(typingUsers).join(", ")} {typingUsers.size === 1 ? 'is' : 'are'} typing...
                </div>
            )}

            <div className="space-y-3">
                {comments.length === 0 ? (
                    <Card>
                        <CardContent className="py-8 text-center text-muted-foreground">
                            <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                            <p>No comments yet. Be the first to comment!</p>
                        </CardContent>
                    </Card>
                ) : (
                    comments.map((comment) => (
                        <Card key={comment.id}>
                            <CardHeader className="pb-3">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="font-medium">{comment.user.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {new Date(comment.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                    {!readOnly && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => deleteComment(comment.id)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="whitespace-pre-wrap">{comment.content}</p>

                                {comment.replies && comment.replies.length > 0 && (
                                    <div className="mt-4 ml-6 space-y-2 border-l-2 pl-4">
                                        {comment.replies.map((reply) => (
                                            <div key={reply.id} className="text-sm">
                                                <p className="font-medium">{reply.user.name}</p>
                                                <p className="text-muted-foreground">{reply.content}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
