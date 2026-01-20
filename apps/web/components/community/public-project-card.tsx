'use client';

import { Button } from '@/components/ui/button';
import { MessageSquare, Eye, ChevronUp } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { api, getToken } from '@/lib/api';
import { toast } from 'sonner';

interface PublicProjectCardProps {
    project: {
        id: string;
        projectId: string;
        isPublic: boolean;
        upvotes: number;
        views: number;
        publishedAt: string;
        project: {
            id: string;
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
    const [hasUpvoted, setHasUpvoted] = useState(false);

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
        <div className="border border-border hover:border-foreground transition-colors">
            {/* Header */}
            <div className="p-6 border-b border-border">
                <div className="flex gap-4">
                    <Link href={`/showcase/${project.project.id}`}>
                        <div className="h-14 w-14 bg-destructive flex items-center justify-center text-destructive-foreground font-black text-2xl cursor-pointer hover:opacity-80 transition-opacity">
                            {project.project.name.charAt(0)}
                        </div>
                    </Link>
                    <div className="flex-1">
                        <Link href={`/showcase/${project.project.id}`} className="hover:text-destructive transition-colors">
                            <h3 className="text-xl font-black uppercase">{project.project.name}</h3>
                        </Link>
                        <p className="text-sm text-muted-foreground font-mono line-clamp-1 mt-1">
                            {project.project.rawIdea.substring(0, 80)}...
                        </p>
                    </div>
                </div>
            </div>

            {/* Tags & Score */}
            <div className="p-6 border-b border-border">
                <div className="flex flex-wrap gap-2 items-center">
                    {project.project.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider border border-border">
                            #{tag}
                        </span>
                    ))}
                    {project.project.verdictScore && (
                        <span className={`ml-auto px-3 py-1 text-xs font-mono font-bold border ${project.project.verdictScore > 70 ? 'border-proceed text-proceed' :
                            project.project.verdictScore > 40 ? 'border-yellow-500 text-yellow-500' : 'border-destructive text-destructive'
                            }`}>
                            Verdict: {project.project.verdictScore}
                        </span>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="p-4 flex justify-between items-center bg-muted/20">
                <div className="flex items-center gap-4">
                    <Button
                        variant="outline"
                        className={`h-9 gap-2 font-mono uppercase text-xs rounded-none ${hasUpvoted ? 'bg-destructive text-destructive-foreground border-destructive hover:bg-destructive' : 'border-border hover:bg-foreground hover:text-background hover:border-foreground'}`}
                        onClick={handleUpvote}
                    >
                        <ChevronUp className="h-4 w-4" />
                        <span className="font-bold">{upvotes}</span>
                    </Button>
                    <div className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground cursor-pointer transition-colors font-mono text-xs uppercase">
                        <MessageSquare className="h-4 w-4" />
                        <span>Discuss</span>
                    </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        <Eye className="h-3.5 w-3.5" />
                        {project.views}
                    </span>
                    <div className="flex items-center gap-2 pl-3 border-l border-border">
                        <div className="h-5 w-5 bg-muted flex items-center justify-center text-[10px] font-bold">
                            {project.project.user.name.charAt(0)}
                        </div>
                        <span className="truncate max-w-[80px]">{project.project.user.name}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
