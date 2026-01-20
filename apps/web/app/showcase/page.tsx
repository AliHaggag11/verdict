'use client';

import { useEffect, useState } from 'react';
import { api, getToken } from '@/lib/api';
import { PublicProjectCard } from '@/components/community/public-project-card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Flame, Star, Clock } from 'lucide-react';

export default function ShowcasePage() {
    const [projects, setProjects] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [sort, setSort] = useState('trending');

    useEffect(() => {
        fetchProjects();
    }, [sort]);

    const fetchProjects = async () => {
        setLoading(true);
        try {
            const token = getToken();
            const res = await api(`/showcase?sort=${sort}`, { token: token || undefined });
            if (res.success) {
                setProjects((res.data as any) || []);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container max-w-5xl py-8 space-y-8">
            {/* Header - Brutalist */}
            <div className="flex flex-col md:flex-row justify-between items-start gap-6 md:items-center border-b border-border pb-8">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="h-px w-12 bg-destructive" />
                        <span className="text-xs text-muted-foreground tracking-[0.3em] font-mono uppercase">
                            Public Projects
                        </span>
                    </div>
                    <h1 className="text-5xl font-black uppercase tracking-tighter">
                        Verdict Showcase
                    </h1>
                    <p className="text-muted-foreground mt-2 font-mono text-sm uppercase tracking-wider">
                        Discover the next big thing. Validated by data, built by founders like you.
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <Button className="font-mono uppercase tracking-widest text-xs bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background">
                        Submit Your Project
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="trending" value={sort} onValueChange={setSort} className="w-full">
                <div className="flex justify-between items-center mb-6">
                    <TabsList className="bg-transparent border border-border p-0 h-auto">
                        <TabsTrigger value="trending" className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-6 py-3 border-r border-border">
                            <Flame className="h-4 w-4" />
                            Trending
                        </TabsTrigger>
                        <TabsTrigger value="top" className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-6 py-3 border-r border-border">
                            <Star className="h-4 w-4" />
                            Top Voted
                        </TabsTrigger>
                        <TabsTrigger value="new" className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-6 py-3">
                            <Clock className="h-4 w-4" />
                            Newest
                        </TabsTrigger>
                    </TabsList>
                </div>

                {loading ? (
                    <div className="py-20 flex justify-center">
                        <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
                    </div>
                ) : projects.length === 0 ? (
                    <div className="border border-dashed border-border p-16 text-center">
                        <p className="text-muted-foreground font-mono uppercase tracking-wider text-sm">No projects showcased yet. Be the first!</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 gap-6">
                        {projects.map((p: any) => (
                            <PublicProjectCard key={p.id} project={p} />
                        ))}
                    </div>
                )}
            </Tabs>
        </div>
    );
}
