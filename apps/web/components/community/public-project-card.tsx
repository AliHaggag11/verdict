'use client';

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageSquare, Eye, ChevronUp, Share2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { api, getToken } from '@/lib/api';
import { toast } from 'sonner';

interface PublicProjectCardProps {
    project: {
        id: string;
        projectId: string; // The public ID
        isPublic: boolean;
        upvotes: number;
        views: number;
        publishedAt: string;
        project: {
            id: string; // The internal project ID (same as above really)
            name: string;
            rawIdea: string;
            tags: string[];
            verdictScore: number | null;
            user: {
                id: string;
                name: string;
            };
        };
    };
}

export function PublicProjectCard({ project }: PublicProjectCardProps) {
    const [upvotes, setUpvotes] = useState(project.upvotes);
    const [hasUpvoted, setHasUpvoted] = useState(false); // In real app, check if user upvoted

    const handleUpvote = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (hasUpvoted) return;

        try {
            const token = getToken();
            if (!token) {
                toast.error("Please login to upvote");
                return;
            }

            const res = await api(`/showcase/${project.id}/upvote`, {
                method: 'POST',
                token
            });

            if (res.success) {
                setUpvotes(prev => prev + 1);
                setHasUpvoted(true);
            }
        } catch (error) {
            toast.error("Failed to upvote");
        }
    };

    return (
        <Card className="hover:border-primary/50 transition-colors duration-300">
            <CardHeader className="pb-3">
                <div className="flex justify-between items-start gap-4">
                    <div className="flex gap-4">
                        <Link href={`/showcase/${project.project.id}`}>
                            <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl shadow-md cursor-pointer hover:opacity-90 transition-opacity">
                                {project.project.name.charAt(0)}
                            </div>
                        </Link>
                        <div>
                            <Link href={`/showcase/${project.project.id}`} className="hover:underline">
                                <CardTitle className="text-xl font-bold">{project.project.name}</CardTitle>
                            </Link>
                            <p className="text-sm text-muted-foreground line-clamp-1 mt-1 font-medium">
                                {project.project.rawIdea.substring(0, 60)}...
                            </p>
                        </div>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pb-3">
                <div className="flex flex-wrap gap-2 mb-4">
                    {project.project.tags.slice(0, 3).map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                            #{tag}
                        </Badge>
                    ))}
                    {project.project.verdictScore && (
                        <Badge variant="outline" className={`ml-auto ${project.project.verdictScore > 70 ? 'border-green-500 text-green-600' :
                            project.project.verdictScore > 40 ? 'border-amber-500 text-amber-600' : 'border-red-500 text-red-600'
                            }`}>
                            Verdict: {project.project.verdictScore}
                        </Badge>
                    )}
                </div>
            </CardContent>
            <CardFooter className="pt-0 flex justify-between items-center text-sm text-muted-foreground border-t bg-muted/20 p-3">
                <div className="flex items-center gap-4">
                    <Button
                        size="sm"
                        variant={hasUpvoted ? "default" : "outline"}
                        className={`h-8 gap-1.5 ${hasUpvoted ? 'bg-orange-500 hover:bg-orange-600 text-white border-orange-500' : 'hover:border-orange-500 hover:text-orange-600'}`}
                        onClick={handleUpvote}
                    >
                        <ChevronUp className="h-4 w-4" />
                        <span className="font-bold">{upvotes}</span>
                    </Button>
                    <div className="flex items-center gap-1.5 hover:text-foreground cursor-pointer transition-colors">
                        <MessageSquare className="h-4 w-4" />
                        <span>Discuss</span>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1.5">
                        <Eye className="h-3.5 w-3.5" />
                        {project.views}
                    </span>
                    <div className="flex items-center gap-2 pl-2 border-l">
                        <Avatar className="h-5 w-5">
                            <AvatarFallback className="text-[10px]">{project.project.user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="text-xs truncate max-w-[100px]">{project.project.user.name}</span>
                    </div>
                </div>
            </CardFooter>
        </Card>
    );
}
