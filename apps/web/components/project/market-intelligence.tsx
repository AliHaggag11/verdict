"use client";

import { useState, useEffect } from "react";
import {
    Github,
    TrendingUp,
    BarChart2,
    RefreshCw,
    ExternalLink,
    Loader2,
    Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, getToken } from "@/lib/api";

interface IntelligenceData {
    competitors: {
        id: string;
        name: string;
        description: string;
        website: string | null;
        intelligence: {
            githubStats: { stars: number; forks: number; lastCommit: string } | null;
            hnMentions: { title: string; url: string; points: number; created_at: string }[] | null;
            lastUpdated: string;
        } | null;
    }[];
    featureMatrix: {
        features: Record<string, Record<string, boolean>>;
        explanation: string;
        generatedAt: string;
    } | null;
}

export function MarketIntelligence({ projectId }: { projectId: string }) {
    const [data, setData] = useState<IntelligenceData | null>(null);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);
    const [generating, setGenerating] = useState(false);

    const fetchData = async () => {
        const token = getToken();
        if (!token) return;

        const response = await api<IntelligenceData>(`/projects/${projectId}/intelligence`, { token });
        if (response.success && response.data) {
            setData(response.data);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [projectId]);

    const syncIntelligence = async () => {
        setSyncing(true);
        const token = getToken();
        if (!token) return;

        await api(`/projects/${projectId}/intelligence/sync`, { method: "POST", token });
        await fetchData();
        setSyncing(false);
    };

    const generateMatrix = async () => {
        setGenerating(true);
        const token = getToken();
        if (!token) return;

        await api(`/projects/${projectId}/feature-matrix`, { method: "POST", token });
        await fetchData();
        setGenerating(false);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!data) return null;

    const featureNames = data.featureMatrix
        ? Object.keys(data.featureMatrix.features)
        : [];

    const entityNames = featureNames.length > 0
        ? Object.keys(data.featureMatrix!.features[featureNames[0]] || {})
        : [];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border pb-6">
                <div>
                    <h2 className="text-xl font-black uppercase tracking-tight">Market Intelligence</h2>
                    <p className="text-sm text-muted-foreground font-mono uppercase tracking-wider mt-1">Competitor statistics and feature comparison</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        onClick={syncIntelligence}
                        disabled={syncing || data.competitors.length === 0}
                        className="gap-2 font-mono uppercase tracking-widest text-xs border-border hover:bg-foreground hover:text-background"
                    >
                        {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                        Sync Stats
                    </Button>
                    <Button
                        onClick={generateMatrix}
                        disabled={generating || (data.competitors.length === 0)}
                        className="gap-2 font-mono uppercase tracking-widest text-xs bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background"
                    >
                        {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <BarChart2 className="h-4 w-4" />}
                        {data.featureMatrix ? "Update Matrix" : "Create Feature Matrix"}
                    </Button>
                </div>
            </div>

            {/* Competitor Stats Grid - Brutalist */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-0 border border-border">
                {data.competitors.length === 0 ? (
                    <div className="md:col-span-2 lg:col-span-3 py-16 text-center">
                        <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
                        <p className="text-muted-foreground font-mono uppercase tracking-wider text-sm">No competitors identified yet for research.</p>
                    </div>
                ) : (
                    data.competitors.map((comp, index) => (
                        <div key={comp.id} className={`border-border ${index % 3 !== 2 ? 'border-r' : ''} ${index < data.competitors.length - 3 ? 'border-b' : ''} p-6`}>
                            {/* Competitor Header */}
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-black uppercase truncate pr-4">{comp.name}</h3>
                                {comp.website && (
                                    <a href={comp.website} target="_blank" rel="noopener noreferrer" className="shrink-0 hover:text-destructive transition-colors">
                                        <ExternalLink className="h-4 w-4" />
                                    </a>
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground font-mono line-clamp-1 mb-4">{comp.description}</p>

                            {/* GitHub Stats */}
                            <div className="mb-4">
                                <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">GitHub Performance</p>
                                {comp.intelligence?.githubStats ? (
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="border border-border p-3 text-center">
                                            <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Stars</p>
                                            <p className="text-lg font-light font-mono">{comp.intelligence.githubStats.stars.toLocaleString()}</p>
                                        </div>
                                        <div className="border border-border p-3 text-center">
                                            <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Forks</p>
                                            <p className="text-lg font-light font-mono">{comp.intelligence.githubStats.forks.toLocaleString()}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-xs text-muted-foreground font-mono border border-dashed border-border p-3 text-center">
                                        GitHub repo not found
                                    </div>
                                )}
                            </div>

                            {/* HN Mentions */}
                            <div>
                                <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Hacker News Buzz</p>
                                {comp.intelligence?.hnMentions && comp.intelligence.hnMentions.length > 0 ? (
                                    <div className="space-y-2">
                                        {comp.intelligence.hnMentions.slice(0, 3).map((mention: any, i: number) => (
                                            <a
                                                key={i}
                                                href={mention.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-2 group"
                                            >
                                                <div className="h-1.5 w-1.5 bg-orange-500 shrink-0" />
                                                <span className="text-[11px] font-mono truncate text-muted-foreground group-hover:text-foreground transition-colors">
                                                    {mention.title}
                                                </span>
                                            </a>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-xs text-muted-foreground font-mono border border-dashed border-border p-3 text-center">
                                        No recent discussions
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Feature Matrix - Brutalist */}
            {data.featureMatrix ? (
                <div className="border border-border">
                    <div className="p-6 border-b border-border flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <BarChart2 className="h-5 w-5 text-destructive" />
                            <h3 className="text-lg font-black uppercase">Feature Comparison Matrix</h3>
                        </div>
                    </div>
                    <div className="p-6 border-b border-border">
                        <p className="text-sm text-muted-foreground font-mono">{data.featureMatrix.explanation}</p>
                    </div>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="border-border hover:bg-transparent">
                                    <TableHead className="font-black uppercase text-xs tracking-wider py-4 border-r border-border">Feature / Capability</TableHead>
                                    {entityNames.map((name) => (
                                        <TableHead key={name} className="text-center font-black uppercase text-xs tracking-wider py-4 border-r border-border last:border-r-0">{name}</TableHead>
                                    ))}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {featureNames.map((featureName) => (
                                    <TableRow key={featureName} className="border-border hover:bg-muted/50">
                                        <TableCell className="font-mono text-sm border-r border-border py-4">{featureName}</TableCell>
                                        {entityNames.map((entityName) => {
                                            const hasFeature = data.featureMatrix!.features[featureName][entityName];
                                            return (
                                                <TableCell key={entityName} className="text-center border-r border-border last:border-r-0 py-4">
                                                    {hasFeature ? (
                                                        <div className="inline-flex items-center justify-center h-6 w-6 bg-proceed/10 text-proceed">
                                                            <Check className="h-4 w-4" />
                                                        </div>
                                                    ) : (
                                                        <span className="text-muted-foreground/30 font-mono">—</span>
                                                    )}
                                                </TableCell>
                                            );
                                        })}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                    <div className="p-4 border-t border-border flex items-center justify-between">
                        <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
                            AI Comparison generated on {new Date(data.featureMatrix.generatedAt).toLocaleString()}
                        </p>
                        <Button
                            variant="ghost"
                            onClick={generateMatrix}
                            disabled={generating}
                            className="h-8 text-xs gap-2 font-mono uppercase tracking-wider hover:bg-foreground hover:text-background"
                        >
                            <RefreshCw className={`h-3 w-3 ${generating ? 'animate-spin' : ''}`} />
                            Refresh Analysis
                        </Button>
                    </div>
                </div>
            ) : data.competitors.length > 0 && (
                <div className="border border-dashed border-border p-16 text-center">
                    <BarChart2 className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
                    <h3 className="text-lg font-black uppercase mb-2">Compare Features</h3>
                    <p className="max-w-md mx-auto text-muted-foreground font-mono text-sm mb-8">
                        Analyze how your idea stacks up against the competition.
                        AI will identify key features and build a professional comparison matrix.
                    </p>
                    <Button
                        onClick={generateMatrix}
                        disabled={generating}
                        className="gap-2 font-mono uppercase tracking-widest bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background"
                    >
                        {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <BarChart2 className="h-4 w-4" />}
                        Run Competitive Analysis
                    </Button>
                </div>
            )}
        </div>
    );
}
