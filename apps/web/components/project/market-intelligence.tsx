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
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

    // Get all column names for the table (Project + Competitors)
    const entityNames = featureNames.length > 0
        ? Object.keys(data.featureMatrix!.features[featureNames[0]] || {})
        : [];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-semibold">Market Intelligence</h2>
                    <p className="text-sm text-muted-foreground">Competitor statistics and feature comparison</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={syncIntelligence}
                        disabled={syncing || data.competitors.length === 0}
                        className="gap-2"
                    >
                        {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                        Sync Stats
                    </Button>
                    <Button
                        size="sm"
                        onClick={generateMatrix}
                        disabled={generating || (data.competitors.length === 0)}
                        className="gap-2"
                    >
                        {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <BarChart2 className="h-4 w-4" />}
                        {data.featureMatrix ? "Update Matrix" : "Create Feature Matrix"}
                    </Button>
                </div>
            </div>

            {/* Competitor Stats Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.competitors.length === 0 ? (
                    <Card className="md:col-span-2 lg:col-span-3 py-12">
                        <CardContent className="text-center">
                            <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
                            <p className="text-muted-foreground">No competitors identified yet for research.</p>
                        </CardContent>
                    </Card>
                ) : (
                    data.competitors.map((comp) => (
                        <Card key={comp.id} className="relative overflow-hidden group">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base flex items-center justify-between">
                                    <span className="truncate pr-4">{comp.name}</span>
                                    {comp.website && (
                                        <a href={comp.website} target="_blank" rel="noopener noreferrer" className="shrink-0">
                                            <ExternalLink className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
                                        </a>
                                    )}
                                </CardTitle>
                                <CardDescription className="line-clamp-1">{comp.description}</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="space-y-2">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">GitHub Performance</p>
                                    {comp.intelligence?.githubStats ? (
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="bg-muted/50 p-2 rounded-md">
                                                <p className="text-[10px] text-muted-foreground">Stars</p>
                                                <p className="text-sm font-semibold">{comp.intelligence.githubStats.stars.toLocaleString()}</p>
                                            </div>
                                            <div className="bg-muted/50 p-2 rounded-md">
                                                <p className="text-[10px] text-muted-foreground">Forks</p>
                                                <p className="text-sm font-semibold">{comp.intelligence.githubStats.forks.toLocaleString()}</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-xs text-muted-foreground italic bg-muted/20 p-2 rounded-md">
                                            GitHub repo not found
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Hacker News Buzz</p>
                                    {comp.intelligence?.hnMentions && comp.intelligence.hnMentions.length > 0 ? (
                                        <div className="space-y-1.5">
                                            {comp.intelligence.hnMentions.slice(0, 3).map((mention: any, i: number) => (
                                                <a
                                                    key={i}
                                                    href={mention.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-2 group/mention"
                                                >
                                                    <div className="h-1 w-1 rounded-full bg-orange-500 shrink-0" />
                                                    <span className="text-[11px] truncate text-muted-foreground group-hover/mention:text-foreground group-hover/mention:underline transition-colors">
                                                        {mention.title}
                                                    </span>
                                                </a>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-xs text-muted-foreground italic bg-muted/20 p-2 rounded-md">
                                            No recent discussions
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                            {comp.intelligence?.lastUpdated && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-muted group-hover:bg-primary/20 transition-colors" />
                            )}
                        </Card>
                    ))
                )}
            </div>

            {/* Feature Matrix */}
            {data.featureMatrix ? (
                <Card className="border-t-4 border-t-primary">
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <BarChart2 className="h-5 w-5 text-primary" />
                            Feature Comparison Matrix
                        </CardTitle>
                        <CardDescription>{data.featureMatrix.explanation}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-md border overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted/50">
                                        <TableHead className="w-[200px] font-bold">Feature / Capability</TableHead>
                                        {entityNames.map((name) => (
                                            <TableHead key={name} className="text-center font-bold">{name}</TableHead>
                                        ))}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {featureNames.map((featureName) => (
                                        <TableRow key={featureName}>
                                            <TableCell className="font-medium">{featureName}</TableCell>
                                            {entityNames.map((entityName) => {
                                                const hasFeature = data.featureMatrix!.features[featureName][entityName];
                                                return (
                                                    <TableCell key={entityName} className="text-center">
                                                        {hasFeature ? (
                                                            <div className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-green-500/10 text-green-600">
                                                                <Check className="h-3.5 w-3.5" />
                                                            </div>
                                                        ) : (
                                                            <span className="text-muted-foreground opacity-20 text-xs">—</span>
                                                        )}
                                                    </TableCell>
                                                );
                                            })}
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                        <div className="flex items-center justify-between mt-4">
                            <p className="text-[10px] text-muted-foreground italic">
                                AI Comparison generated on {new Date(data.featureMatrix.generatedAt).toLocaleString()}
                            </p>
                            <Button variant="ghost" size="sm" className="h-6 text-[10px] gap-1" onClick={generateMatrix} disabled={generating}>
                                <RefreshCw className={`h-3 w-3 ${generating ? 'animate-spin' : ''}`} />
                                Refresh Analysis
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ) : data.competitors.length > 0 && (
                <Card className="bg-muted/30 border-dashed">
                    <CardContent className="py-12 text-center">
                        <BarChart2 className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
                        <h3 className="text-lg font-medium mb-2">Compare Features</h3>
                        <p className="max-w-md mx-auto text-muted-foreground mb-6 text-sm">
                            Analyze how your idea stacks up against the competition.
                            AI will identify key features and build a professional comparison matrix.
                        </p>
                        <Button onClick={generateMatrix} disabled={generating} className="gap-2">
                            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <BarChart2 className="h-4 w-4" />}
                            Run Competitive Analysis
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
