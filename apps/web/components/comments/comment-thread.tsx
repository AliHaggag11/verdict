"use client";

import { useState, useEffect } from "react";
import { MessageSquare, Trash2 } from "lucide-react";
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
        return <div className="text-muted-foreground font-mono text-sm uppercase tracking-wider">Loading comments...</div>;
    }

    return (
        <div className="space-y-6">
            {isConnected && (
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-proceed">
                    <div className="h-1.5 w-1.5 bg-proceed" />
                    Live updates enabled
                </div>
            )}

            <CommentInput
                projectId={projectId}
                section={section}
                onCommentAdded={loadComments}
                disabled={readOnly}
            />

            {typingUsers.size > 0 && (
                <div className="text-sm text-muted-foreground font-mono italic">
                    {Array.from(typingUsers).join(", ")} {typingUsers.size === 1 ? 'is' : 'are'} typing...
                </div>
            )}

            <div className="space-y-0 border border-border">
                {comments.length === 0 ? (
                    <div className="p-12 text-center">
                        <MessageSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-20" />
                        <p className="text-muted-foreground font-mono uppercase tracking-wider text-sm">No comments yet. Be the first to comment!</p>
                    </div>
                ) : (
                    comments.map((comment, idx) => (
                        <div key={comment.id} className={`${idx < comments.length - 1 ? 'border-b border-border' : ''}`}>
                            <div className="p-4 flex items-start justify-between">
                                <div>
                                    <p className="font-black uppercase text-sm">{comment.user.name}</p>
                                    <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                                        {new Date(comment.createdAt).toLocaleString()}
                                    </p>
                                </div>
                                {!readOnly && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => deleteComment(comment.id)}
                                        className="hover:bg-destructive hover:text-destructive-foreground"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                            <div className="px-4 pb-4">
                                <p className="whitespace-pre-wrap text-sm">{comment.content}</p>

                                {comment.replies && comment.replies.length > 0 && (
                                    <div className="mt-4 ml-4 space-y-2 border-l-2 border-destructive pl-4">
                                        {comment.replies.map((reply) => (
                                            <div key={reply.id} className="text-sm">
                                                <p className="font-bold uppercase text-xs">{reply.user.name}</p>
                                                <p className="text-muted-foreground">{reply.content}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
