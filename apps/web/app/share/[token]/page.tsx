"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VerdictScoreBadge } from "@/components/custom/verdict-score-badge";
import { RecommendationBadge } from "@/components/custom/recommendation-badge";
import { ConfidenceScore } from "@/components/custom/confidence-score";
import { Loader2, Shield, ExternalLink } from "lucide-react";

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
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (error || !project) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4">
                <Shield className="h-16 w-16 text-muted-foreground" />
                <h1 className="text-2xl font-semibold">Project Not Found</h1>
                <p className="text-muted-foreground">
                    {error || "This link may have been revoked or doesn't exist"}
                </p>
                <Link href="/">
                    <Button>Go to Verdict</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b bg-muted/30">
                <div className="container mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Shield className="h-5 w-5" />
                            <span className="font-semibold">Verdict</span>
                            <Badge variant="outline" className="ml-2">Read-Only</Badge>
                        </div>
                        <Link href="/">
                            <Button variant="outline" size="sm" className="gap-2">
                                Create Your Own Project
                                <ExternalLink className="h-4 w-4" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Content */}
            <main className="container mx-auto px-6 py-8 max-w-5xl">
                <div className="space-y-6">
                    {/* Project Header */}
                    <div>
                        <div className="flex items-start justify-between mb-2">
                            <h1 className="text-3xl font-bold">{project.name}</h1>
                            {project.verdictScore && (
                                <VerdictScoreBadge score={project.verdictScore} size="lg" />
                            )}
                        </div>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <span>By {project.createdBy}</span>
                            <span>•</span>
                            <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                            {project.recommendation && (
                                <>
                                    <span>•</span>
                                    <RecommendationBadge recommendation={project.recommendation} size="sm" />
                                </>
                            )}
                        </div>
                    </div>

                    {/* Idea */}
                    <Card>
                        <CardHeader>
                            <CardTitle>The Idea</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="whitespace-pre-wrap">{project.rawIdea}</p>
                            {project.targetCustomer && (
                                <div className="mt-4 pt-4 border-t">
                                    <p className="text-sm font-medium mb-1">Target Customer</p>
                                    <p className="text-sm text-muted-foreground">{project.targetCustomer}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Analysis Tabs */}
                    {project.ideaAnalysis && (
                        <Tabs defaultValue="analysis">
                            <TabsList className="grid w-full grid-cols-4">
                                <TabsTrigger value="analysis">Analysis</TabsTrigger>
                                <TabsTrigger value="differentiation">Differentiation</TabsTrigger>
                                <TabsTrigger value="prd">PRD</TabsTrigger>
                                <TabsTrigger value="cost">Cost</TabsTrigger>
                            </TabsList>

                            <TabsContent value="analysis" className="space-y-4">
                                {project.ideaAnalysis.confidenceScore && (
                                    <Card>
                                        <CardContent className="pt-6">
                                            <ConfidenceScore score={project.ideaAnalysis.confidenceScore} />
                                        </CardContent>
                                    </Card>
                                )}
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Problem Statement</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p>{project.ideaAnalysis.structuredProblem}</p>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="differentiation">
                                {project.differentiation ? (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Competitive Differentiation</CardTitle>
                                            <CardDescription>
                                                Type: {project.differentiation.differentiationType}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <p>{project.differentiation.explanation}</p>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <Card>
                                        <CardContent className="py-8 text-center text-muted-foreground">
                                            No differentiation analysis available
                                        </CardContent>
                                    </Card>
                                )}
                            </TabsContent>

                            <TabsContent value="prd">
                                {project.prd ? (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Product Requirements</CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div>
                                                <h4 className="font-medium mb-2">Goals</h4>
                                                <ul className="list-disc list-inside space-y-1">
                                                    {project.prd.goals.map((goal: any, i: number) => (
                                                        <li key={i} className="text-sm">{goal.goal}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <Card>
                                        <CardContent className="py-8 text-center text-muted-foreground">
                                            No PRD available
                                        </CardContent>
                                    </Card>
                                )}
                            </TabsContent>

                            <TabsContent value="cost">
                                {project.costEstimate ? (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Cost Estimate</CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Engineering Time</p>
                                                    <p className="text-2xl font-bold">
                                                        {project.costEstimate.engineeringTimeMin}-{project.costEstimate.engineeringTimeMax} weeks
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Cost Range</p>
                                                    <p className="text-2xl font-bold">
                                                        ${project.costEstimate.costRangeMin.toLocaleString()}-${project.costEstimate.costRangeMax.toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <Card>
                                        <CardContent className="py-8 text-center text-muted-foreground">
                                            No cost estimate available
                                        </CardContent>
                                    </Card>
                                )}
                            </TabsContent>
                        </Tabs>
                    )}

                    {/* CTA */}
                    <Card className="bg-primary/5 border-primary/20">
                        <CardContent className="py-8 text-center">
                            <h3 className="text-lg font-semibold mb-2">Want to analyze your own idea?</h3>
                            <p className="text-muted-foreground mb-4">
                                Get brutally honest AI feedback on your product ideas
                            </p>
                            <Link href="/">
                                <Button size="lg">Try Verdict Free</Button>
                            </Link>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
