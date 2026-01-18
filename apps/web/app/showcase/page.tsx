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
    const [sort, setSort] = useState('trending'); // trending, top, new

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
            <div className="flex flex-col md:flex-row justify-between items-start gap-6 md:items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-orange-600 to-rose-600 bg-clip-text text-transparent">
                        Verdict Showcase
                    </h1>
                    <p className="text-muted-foreground mt-2 text-lg">
                        Discover the next big thing. Validated by data, built by founders like you.
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <Button size="lg" className="bg-gradient-to-r from-orange-500 to-rose-600 border-0 shadow-lg hover:opacity-90 transition-opacity">
                        Submit Your Project
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="trending" value={sort} onValueChange={setSort} className="w-full">
                <div className="flex justify-between items-center mb-6">
                    <TabsList className="bg-muted/50 p-1">
                        <TabsTrigger value="trending" className="gap-2">
                            <Flame className="h-4 w-4" />
                            Trending
                        </TabsTrigger>
                        <TabsTrigger value="top" className="gap-2">
                            <Star className="h-4 w-4" />
                            Top Voted
                        </TabsTrigger>
                        <TabsTrigger value="new" className="gap-2">
                            <Clock className="h-4 w-4" />
                            Newest
                        </TabsTrigger>
                    </TabsList>
                </div>

                {loading ? (
                    <div className="py-20 flex justify-center">
                        <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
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
