'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api, getToken } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowLeft, MessageSquare, Send } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

export default function PostPage() {
    const params = useParams();
    const [post, setPost] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [replyContent, setReplyContent] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchPost();
    }, [params.id]);

    const fetchPost = async () => {
        setLoading(true);
        try {
            const token = getToken();
            const res = await api(`/community/posts/${params.id}`, { token: token || undefined });
            if (res.success) {
                setPost(res.data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleReply = async () => {
        if (!replyContent.trim()) return;
        setSubmitting(true);
        try {
            const token = getToken();
            if (!token) {
                toast.error("Please login to reply");
                return;
            }

            const res = await api(`/community/posts/${params.id}/replies`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: { content: replyContent },
                token
            });

            if (res.success) {
                toast.success("Reply posted");
                setReplyContent('');
                fetchPost(); // Refresh to show new reply
            } else {
                toast.error("Failed to post reply");
            }
        } catch (error) {
            toast.error("An error occurred");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    if (!post) return <div className="container py-8">Post not found</div>;

    return (
        <div className="container max-w-4xl py-8 space-y-6">
            <Link href="/community" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to Discussions
            </Link>

            {/* Original Post */}
            <Card>
                <CardHeader className="pb-4">
                    <div className="flex flex-col gap-4">
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarFallback>{post.user.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold text-sm">{post.user.name}</p>
                                    <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(post.createdAt))} ago</p>
                                </div>
                            </div>
                            <Badge variant="secondary">{post.category}</Badge>
                        </div>
                        <h1 className="text-2xl font-bold">{post.title}</h1>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <p className="whitespace-pre-wrap leading-relaxed">
                        {post.content}
                    </p>
                </CardContent>
            </Card>

            <Separator className="my-8" />

            {/* Replies */}
            <div className="space-y-6">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    {post.replies.length} Replies
                </h3>

                {post.replies.map((reply: any) => (
                    <Card key={reply.id} className="bg-muted/30 border-none shadow-none">
                        <CardContent className="pt-6">
                            <div className="flex items-start gap-4">
                                <Avatar className="h-8 w-8 mt-1">
                                    <AvatarFallback className="text-xs bg-muted border">{reply.user.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1 space-y-1">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-medium">{reply.user.name}</p>
                                        <span className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(reply.createdAt))} ago</span>
                                    </div>
                                    <p className="text-sm leading-relaxed">{reply.content}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}

                {/* Reply Input */}
                <div className="pt-6">
                    <div className="flex gap-4">
                        <Avatar className="h-10 w-10">
                            <AvatarFallback>Me</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-2">
                            <Textarea
                                placeholder="Add to the discussion..."
                                value={replyContent}
                                onChange={(e) => setReplyContent(e.target.value)}
                                className="min-h-[100px]"
                            />
                            <div className="flex justify-end">
                                <Button onClick={handleReply} disabled={submitting || !replyContent.trim()}>
                                    {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                                    Post Reply
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
