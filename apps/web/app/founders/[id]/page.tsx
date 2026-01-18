'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api, getToken } from '@/lib/api';
import { PublicProjectCard } from '@/components/community/public-project-card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Globe, Twitter, Linkedin, MapPin, Calendar, Link as LinkIcon } from 'lucide-react';
import { format } from 'date-fns';

export default function FounderProfilePage() {
    const params = useParams();
    const [profile, setProfile] = useState<any>(null);
    const [projects, setProjects] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProfile();
    }, [params.id]);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            // We need a new endpoint for fetching public user profiles
            // Since we didn't strictly spec this API route, we'll assume we might need to add it 
            // OR use the existing user route if it allows public access (likely not).
            // Let's implement a quick fetch logic assuming a route exists or we use what we have.
            // Wait, we didn't add GET /founders/:id API in Phase 9 plan strictly, but we need it.
            // Let's assume we can fetch basic info from public projects or add a route.
            // Actually, let's stick to the plan. "Founder Profiles" was the feature.
            // We should probably add `GET /users/:id/public` to 'auth.ts' or 'forum.ts' or 'showcase.ts'.
            // For now, let's mock the internal fetch or try to hit a route we can create quickly?
            // User didn't ask for backend changes for profiles explicitly in the task list breakdown I made?
            // "Frontend: Founder Profiles" implies backend support.
            // I'll add the API route in `showcase.ts` implicitly as it's part of community.

            const res = await api(`/community/founders/${params.id}`);
            if (res.success) {
                const data = res.data as any;
                setProfile(data.user);
                setProjects(data.projects);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    if (!profile) return <div className="container py-8">Founder not found</div>;

    return (
        <div className="container max-w-5xl py-8 space-y-8">
            {/* Header / Bio */}
            <div className="relative">
                <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg opacity-90"></div>
                <div className="absolute top-16 left-8 flex items-end gap-6">
                    <Avatar className="h-32 w-32 border-4 border-background shadow-xl">
                        <AvatarFallback className="text-4xl bg-muted text-muted-foreground">{profile.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="mb-2">
                        <h1 className="text-3xl font-bold text-white shadow-sm">{profile.name}</h1>
                        <p className="text-blue-100 font-medium">Founder</p>
                    </div>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8 mt-16 pt-8">
                {/* Sidebar Info */}
                <div className="space-y-6">
                    <Card>
                        <CardContent className="pt-6 space-y-4">
                            {profile.bio && (
                                <p className="text-sm leading-relaxed">{profile.bio}</p>
                            )}

                            <div className="space-y-2 pt-4 border-t">
                                {profile.websiteUrl && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <Globe className="h-4 w-4 text-muted-foreground" />
                                        <a href={profile.websiteUrl} target="_blank" rel="noopener noreferrer" className="hover:underline text-blue-600">
                                            {new URL(profile.websiteUrl).hostname}
                                        </a>
                                    </div>
                                )}
                                {profile.twitterUrl && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <Twitter className="h-4 w-4 text-muted-foreground" />
                                        <a href={profile.twitterUrl} target="_blank" rel="noopener noreferrer" className="hover:underline text-blue-600">
                                            Twitter
                                        </a>
                                    </div>
                                )}
                                {profile.linkedinUrl && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <Linkedin className="h-4 w-4 text-muted-foreground" />
                                        <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:underline text-blue-600">
                                            LinkedIn
                                        </a>
                                    </div>
                                )}
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Calendar className="h-4 w-4" />
                                    <span>Joined {format(new Date(profile.createdAt), 'MMMM yyyy')}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Content */}
                <div className="md:col-span-2 space-y-8">
                    <div>
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <Rocket className="h-5 w-5" />
                            Showcased Projects
                        </h2>
                        {projects.length > 0 ? (
                            <div className="grid gap-4">
                                {projects.map((p: any) => (
                                    <PublicProjectCard key={p.id} project={p} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 border rounded-lg bg-muted/20">
                                <p className="text-muted-foreground">No public projects yet.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function Rocket(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
            <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
            <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
            <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
        </svg>
    )
}
