"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VerdictScoreBadge } from "@/components/custom/verdict-score-badge";
import { RecommendationBadge } from "@/components/custom/recommendation-badge";
import { ConfidenceScore } from "@/components/custom/confidence-score";
import { Loader2, Shield, ExternalLink, Zap, GitCompare, FileText, DollarSign, CheckCircle, AlertTriangle } from "lucide-react";

export default function SharePage() {
    const params = useParams();
    const token = params.token as string;
    const [project, setProject] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchProject = async () => {
            try {
                const response = await fetch(`http://localhost:3001/api/v1/projects/share/${token}`);
                const data = await response.json();

                if (data.success) {
                    setProject(data.data);
                } else {
                    setError(data.error || "Project not found");
                }
            } catch (err) {
                setError("Failed to load project");
            } finally {
                setLoading(false);
            }
        };

        fetchProject();
    }, [token]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (error || !project) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-6 bg-background">
                <Shield className="h-16 w-16 text-muted-foreground" />
                <h1 className="text-3xl font-black uppercase">Project Not Found</h1>
                <p className="text-muted-foreground font-mono uppercase tracking-wider text-sm">
                    {error || "This link may have been revoked or doesn't exist"}
                </p>
                <Link href="/">
                    <Button className="bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background font-mono uppercase tracking-widest">
                        Go to Verdict
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header - Brutalist */}
            <header className="border-b border-border">
                <div className="container mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <Shield className="h-5 w-5" />
                                <span className="font-black uppercase tracking-wider">Verdict</span>
                            </div>
                            <span className="px-3 py-1 text-xs font-mono uppercase tracking-widest border border-border text-muted-foreground">
                                Read-Only
                            </span>
                        </div>
                        <Link href="/">
                            <Button variant="outline" className="gap-2 font-mono uppercase tracking-widest text-xs border-border hover:bg-foreground hover:text-background">
                                Create Your Own Project
                                <ExternalLink className="h-4 w-4" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Content */}
            <main className="container mx-auto px-6 py-12 max-w-5xl">
                <div className="space-y-8">
                    {/* Project Header - Brutalist */}
                    <div className="border-b-4 border-destructive pb-6">
                        <div className="flex items-start justify-between mb-4">
                            <h1 className="text-4xl font-black uppercase tracking-tight">{project.name}</h1>
                            {project.verdictScore && (
                                <VerdictScoreBadge score={project.verdictScore} size="lg" />
                            )}
                        </div>
                        <div className="flex items-center gap-4 font-mono text-sm uppercase tracking-wider text-muted-foreground">
                            <span>By {project.createdBy}</span>
                            <span className="text-border">|</span>
                            <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                            {project.recommendation && (
                                <>
                                    <span className="text-border">|</span>
                                    <RecommendationBadge recommendation={project.recommendation} size="sm" />
                                </>
                            )}
                        </div>
                    </div>

                    {/* Idea - Brutalist Container */}
                    <div className="border border-border">
                        <div className="p-6 border-b border-border">
                            <h2 className="text-lg font-black uppercase">The Idea</h2>
                        </div>
                        <div className="p-6">
                            <p className="whitespace-pre-wrap leading-relaxed">{project.rawIdea}</p>
                            {project.targetCustomer && (
                                <div className="mt-6 pt-6 border-t border-border">
                                    <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Target Customer</p>
                                    <p className="text-muted-foreground">{project.targetCustomer}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Analysis Tabs - Brutalist */}
                    {project.ideaAnalysis && (
                        <Tabs defaultValue="analysis" className="space-y-6">
                            <TabsList className="bg-transparent border border-border p-0 h-auto">
                                <TabsTrigger value="analysis" className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-6 py-3 border-r border-border">
                                    <Zap className="h-4 w-4" />
                                    Analysis
                                </TabsTrigger>
                                <TabsTrigger value="differentiation" className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-6 py-3 border-r border-border">
                                    <GitCompare className="h-4 w-4" />
                                    Differentiation
                                </TabsTrigger>
                                <TabsTrigger value="prd" className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-6 py-3 border-r border-border">
                                    <FileText className="h-4 w-4" />
                                    PRD
                                </TabsTrigger>
                                <TabsTrigger value="cost" className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-6 py-3">
                                    <DollarSign className="h-4 w-4" />
                                    Cost
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="analysis" className="space-y-6">
                                {project.ideaAnalysis.confidenceScore && (
                                    <div className="border border-border p-6">
                                        <ConfidenceScore score={project.ideaAnalysis.confidenceScore} />
                                    </div>
                                )}
                                <div className="border border-border">
                                    <div className="p-6 border-b border-border">
                                        <h3 className="text-lg font-black uppercase">Problem Statement</h3>
                                    </div>
                                    <div className="p-6">
                                        <p className="leading-relaxed">{project.ideaAnalysis.structuredProblem}</p>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="differentiation">
                                {project.differentiation ? (
                                    <div className="border border-border">
                                        <div className="p-6 border-b border-border">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-lg font-black uppercase">Competitive Differentiation</h3>
                                                <span className={`px-3 py-1 text-xs font-mono uppercase tracking-wider border ${project.differentiation.isWeak ? "border-destructive text-destructive" : "border-proceed text-proceed"}`}>
                                                    {project.differentiation.differentiationType}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="p-6">
                                            <p className="leading-relaxed">{project.differentiation.explanation}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="border border-border p-16 text-center">
                                        <p className="text-muted-foreground font-mono uppercase tracking-wider text-sm">
                                            No differentiation analysis available
                                        </p>
                                    </div>
                                )}
                            </TabsContent>

                            <TabsContent value="prd">
                                {project.prd ? (
                                    <div className="border border-border">
                                        <div className="p-6 border-b border-border">
                                            <h3 className="text-lg font-black uppercase">Product Requirements</h3>
                                        </div>
                                        <div className="p-6">
                                            <h4 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-4">Goals</h4>
                                            <div className="space-y-3">
                                                {project.prd.goals.map((goal: any, i: number) => (
                                                    <div key={i} className="flex items-center gap-4 text-sm pb-3 border-b border-border last:border-0 last:pb-0">
                                                        <CheckCircle className="h-4 w-4 text-proceed flex-shrink-0" />
                                                        <span className="flex-1">{goal.goal}</span>
                                                        <span className="font-mono text-muted-foreground">{goal.confidence}%</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="border border-border p-16 text-center">
                                        <p className="text-muted-foreground font-mono uppercase tracking-wider text-sm">
                                            No PRD available
                                        </p>
                                    </div>
                                )}
                            </TabsContent>

                            <TabsContent value="cost">
                                {project.costEstimate ? (
                                    <div className="border border-border">
                                        <div className="p-6 border-b border-border">
                                            <h3 className="text-lg font-black uppercase">Cost Estimate</h3>
                                        </div>
                                        <div className="grid md:grid-cols-3 gap-0 border-b border-border">
                                            <div className="p-6 border-r border-border text-center">
                                                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Engineering Time</p>
                                                <p className="text-4xl font-light font-mono">
                                                    {project.costEstimate.engineeringTimeMin}–{project.costEstimate.engineeringTimeMax}
                                                </p>
                                                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mt-1">weeks</p>
                                            </div>
                                            <div className="p-6 border-r border-border text-center">
                                                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Cost Range</p>
                                                <p className="text-3xl font-light font-mono">
                                                    ${project.costEstimate.costRangeMin.toLocaleString()}–${project.costEstimate.costRangeMax.toLocaleString()}
                                                </p>
                                            </div>
                                            <div className="p-6 text-center">
                                                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Required Seniority</p>
                                                <p className="text-3xl font-light font-mono uppercase">{project.costEstimate.requiredSeniority}</p>
                                            </div>
                                        </div>
                                        {project.costEstimate.hiddenComplexity && project.costEstimate.hiddenComplexity.length > 0 && (
                                            <div className="p-6">
                                                <h4 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-4">Hidden Complexity</h4>
                                                <div className="space-y-4">
                                                    {project.costEstimate.hiddenComplexity.map((c: any, i: number) => (
                                                        <div key={i} className="flex items-start gap-4 pb-4 border-b border-border last:border-0 last:pb-0">
                                                            <span className={`px-2 py-1 text-xs font-mono uppercase tracking-wider border ${c.impact === "high" ? "border-destructive text-destructive" : c.impact === "medium" ? "border-yellow-500 text-yellow-500" : "border-muted-foreground text-muted-foreground"}`}>
                                                                {c.impact}
                                                            </span>
                                                            <div>
                                                                <p className="font-black text-sm uppercase">{c.item}</p>
                                                                <p className="text-sm text-muted-foreground mt-1">{c.explanation}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="border border-border p-16 text-center">
                                        <p className="text-muted-foreground font-mono uppercase tracking-wider text-sm">
                                            No cost estimate available
                                        </p>
                                    </div>
                                )}
                            </TabsContent>
                        </Tabs>
                    )}

                    {/* CTA - Brutalist */}
                    <div className="border border-destructive bg-destructive/5 p-12 text-center">
                        <h3 className="text-2xl font-black uppercase mb-4">Want to analyze your own idea?</h3>
                        <p className="text-muted-foreground font-mono uppercase tracking-wider text-sm mb-8">
                            Get brutally honest AI feedback on your product ideas
                        </p>
                        <Link href="/">
                            <Button className="bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background font-mono uppercase tracking-widest px-8 py-6 text-lg">
                                Try Verdict Free
                            </Button>
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}
