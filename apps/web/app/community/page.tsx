'use client';

import { useEffect, useState } from 'react';
import { api, getToken } from '@/lib/api';
import { CreatePostDialog } from '@/components/community/create-post-dialog';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, MessageSquare, Flame, Filter } from 'lucide-react';
import Link from 'next/link';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';

export default function CommunityPage() {
    const [posts, setPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [category, setCategory] = useState('ALL');

    useEffect(() => {
        fetchPosts();
    }, [category]);

    const fetchPosts = async () => {
        setLoading(true);
        try {
            const token = getToken();
            const query = category !== 'ALL' ? `?category=${category}` : '';
            const res = await api(`/community/forums${query}`, { token: token || undefined });
            if (res.success) {
                setPosts((res.data as any) || []);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container max-w-5xl py-8 space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start gap-4 md:items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Founder Community</h1>
                    <p className="text-muted-foreground mt-1">
                        Connect, learn, and grow with other founders.
                    </p>
                </div>
                <CreatePostDialog onSuccess={fetchPosts} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {/* Sidebar / Filters */}
                <div className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Filter className="h-4 w-4" />
                                Topics
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-2 pt-0">
                            <div className="flex flex-col gap-1">
                                {['ALL', 'GENERAL', 'SAAS', 'HARDWARE', 'MARKETPLACE', 'ROAST_MY_IDEA'].map((cat) => (
                                    <Button
                                        key={cat}
                                        variant={category === cat ? "secondary" : "ghost"}
                                        className="justify-start w-full text-left font-normal"
                                        onClick={() => setCategory(cat)}
                                    >
                                        {cat === 'ROAST_MY_IDEA' ? '🔥 Roast My Idea' :
                                            cat === 'ALL' ? 'All Topics' :
                                                cat.charAt(0) + cat.slice(1).toLowerCase().replace('_', ' ')}
                                    </Button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-none shadow-sm hidden md:block">
                        <CardHeader>
                            <CardTitle className="text-sm font-semibold text-indigo-700">Community Guidelines</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-indigo-600/80 space-y-2">
                            <p>👋 Be kind and constructive.</p>
                            <p>🚫 No self-promotion spam.</p>
                            <p>🤝 Help others validating ideas.</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Feed */}
                <div className="md:col-span-3 space-y-4">
                    {loading ? (
                        <div className="py-20 flex justify-center">
                            <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
                        </div>
                    ) : posts.length === 0 ? (
                        <div className="text-center py-20 border rounded-lg bg-muted/20">
                            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                            <h3 className="text-lg font-medium">No discussions yet</h3>
                            <p className="text-muted-foreground mb-4">Be the first to start a conversation!</p>
                        </div>
                    ) : (
                        posts.map((post: any) => (
                            <Link href={`/community/posts/${post.id}`} key={post.id} className="block">
                                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                                    <CardHeader className="pb-2">
                                        <div className="flex justify-between items-start gap-4">
                                            <div className="space-y-1">
                                                <CardTitle className="text-lg leading-tight group-hover:underline">
                                                    {post.title}
                                                </CardTitle>
                                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                    <Badge variant="outline" className="font-normal text-[10px] h-5 px-1.5">
                                                        {post.category}
                                                    </Badge>
                                                    <span>•</span>
                                                    <span>Posted by {post.user.name}</span>
                                                    <span>•</span>
                                                    <span>{formatDistanceToNow(new Date(post.createdAt))} ago</span>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-center gap-1 min-w-[3rem] text-muted-foreground">
                                                <MessageSquare className="h-5 w-5" />
                                                <span className="text-xs font-medium">{post._count.replies}</span>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-muted-foreground line-clamp-2">
                                            {post.content}
                                        </p>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
