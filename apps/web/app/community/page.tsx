'use client';

import { useEffect, useState } from 'react';
import { api, getToken } from '@/lib/api';
import { CreatePostDialog } from '@/components/community/create-post-dialog';
import { Button } from '@/components/ui/button';
import { Loader2, MessageSquare, Filter } from 'lucide-react';
import Link from 'next/link';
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

    const categories = ['ALL', 'GENERAL', 'SAAS', 'HARDWARE', 'MARKETPLACE', 'ROAST_MY_IDEA'];

    return (
        <div className="container max-w-5xl py-8 space-y-8">
            {/* Header - Brutalist */}
            <div className="flex flex-col md:flex-row justify-between items-start gap-4 md:items-center border-b border-border pb-8">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="h-px w-12 bg-destructive" />
                        <span className="text-xs text-muted-foreground tracking-[0.3em] font-mono uppercase">
                            Connect & Learn
                        </span>
                    </div>
                    <h1 className="text-5xl font-black uppercase tracking-tighter">
                        Founder Community
                    </h1>
                    <p className="text-muted-foreground mt-2 font-mono text-sm uppercase tracking-wider">
                        Connect, learn, and grow with other founders.
                    </p>
                </div>
                <CreatePostDialog onSuccess={fetchPosts} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {/* Sidebar - Brutalist */}
                <div className="space-y-6">
                    <div className="border border-border">
                        <div className="p-4 border-b border-border flex items-center gap-2">
                            <Filter className="h-4 w-4 text-destructive" />
                            <h3 className="text-sm font-black uppercase">Topics</h3>
                        </div>
                        <div className="flex flex-col">
                            {categories.map((cat, idx) => (
                                <Button
                                    key={cat}
                                    variant="ghost"
                                    className={`justify-start w-full text-left font-mono text-xs uppercase tracking-wider rounded-none h-auto py-3 px-4 ${idx < categories.length - 1 ? 'border-b border-border' : ''} ${category === cat ? 'bg-foreground text-background hover:bg-foreground hover:text-background' : 'hover:bg-muted'}`}
                                    onClick={() => setCategory(cat)}
                                >
                                    {cat === 'ROAST_MY_IDEA' ? '🔥 Roast My Idea' :
                                        cat === 'ALL' ? 'All Topics' :
                                            cat.charAt(0) + cat.slice(1).toLowerCase().replace('_', ' ')}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <div className="border border-destructive p-4 hidden md:block">
                        <h4 className="text-xs font-mono uppercase tracking-widest text-destructive mb-4">Community Guidelines</h4>
                        <div className="space-y-2 text-sm text-muted-foreground font-mono">
                            <p>👋 Be kind and constructive.</p>
                            <p>🚫 No self-promotion spam.</p>
                            <p>🤝 Help others validating ideas.</p>
                        </div>
                    </div>
                </div>

                {/* Main Feed - Brutalist */}
                <div className="md:col-span-3">
                    {loading ? (
                        <div className="py-20 flex justify-center">
                            <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
                        </div>
                    ) : posts.length === 0 ? (
                        <div className="border border-dashed border-border p-16 text-center">
                            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-20" />
                            <h3 className="text-lg font-black uppercase mb-2">No discussions yet</h3>
                            <p className="text-muted-foreground font-mono text-sm mb-4">Be the first to start a conversation!</p>
                        </div>
                    ) : (
                        <div className="border border-border">
                            {posts.map((post: any, idx: number) => (
                                <Link href={`/community/posts/${post.id}`} key={post.id} className="block">
                                    <div className={`p-6 hover:bg-muted/30 transition-colors ${idx < posts.length - 1 ? 'border-b border-border' : ''}`}>
                                        <div className="flex justify-between items-start gap-4">
                                            <div className="space-y-2">
                                                <h3 className="text-lg font-black uppercase leading-tight hover:text-destructive transition-colors">
                                                    {post.title}
                                                </h3>
                                                <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground uppercase tracking-wider">
                                                    <span className="px-2 py-0.5 border border-border">
                                                        {post.category}
                                                    </span>
                                                    <span>|</span>
                                                    <span>Posted by {post.user.name}</span>
                                                    <span>|</span>
                                                    <span>{formatDistanceToNow(new Date(post.createdAt))} ago</span>
                                                </div>
                                                <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                                                    {post.content}
                                                </p>
                                            </div>
                                            <div className="flex flex-col items-center gap-1 min-w-[3rem] text-muted-foreground">
                                                <MessageSquare className="h-5 w-5" />
                                                <span className="text-xs font-mono font-bold">{post._count.replies}</span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
