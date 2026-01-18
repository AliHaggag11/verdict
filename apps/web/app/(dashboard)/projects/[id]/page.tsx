"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { RiskIndicator } from "@/components/custom/risk-indicator";
import { RecommendationBadge } from "@/components/custom/recommendation-badge";
import { ConfidenceScore } from "@/components/custom/confidence-score";
import { AddCompetitorDialog } from "@/components/custom/add-competitor-dialog";
import { ShareDialog } from "@/components/custom/share-dialog";
import { TagInput } from "@/components/custom/tag-input";
import { VerdictScoreBadge } from "@/components/custom/verdict-score-badge";
import { MarketIntelligence } from "@/components/project/market-intelligence";
import { FinancialDashboard } from "@/components/project/financial-dashboard";
import { ResearchDashboard } from "@/components/project/research-dashboard";
import { ExpertMarketplace } from "@/components/project/expert-marketplace";
import { AutoDiscoverCompetitors } from "@/components/custom/auto-discover-competitors";
import { CommentThread } from "@/components/comments/comment-thread";
import { ActivityFeed } from "@/components/activity/activity-feed";
import { ExecutionDashboard } from "@/components/project/execution-dashboard";
import { PitchDeckGenerator } from "@/components/project/pitch-deck-generator";
import { OnePagerGenerator } from "@/components/project/one-pager-generator";
import { api, getToken } from "@/lib/api";
import { getRiskLevelFromScore } from "@verdict/shared";
import {
    Loader2,
    Zap,
    ListTodo,
    Users,
    GitCompare,
    FileText,
    MessageSquare,
    DollarSign,
    AlertTriangle,
    CheckCircle,
    Clock,
    FileDown,
    TrendingUp,
    Award,
    Presentation,
    Globe,
} from "lucide-react";

interface Project {
    id: string;
    userId: string;
    name: string;
    rawIdea: string;
    targetCustomer: string | null;
    industry: string | null;
    constraints: string | null;
    revenueIntent: string | null;
    status: string;
    recommendation: "PROCEED" | "VALIDATE" | "STOP" | null;
    verdictScore: number | null;
    tags: string[];
    shareToken: string | null;
    ideaAnalysis: {
        structuredProblem: string;
        targetUser: string;
        proposedSolution: string;
        assumptions: { assumption: string; tested: boolean }[];
        risks: { risk: string; severity: string; mitigation: string }[];
        confidenceScore: number;
        weaknesses: { issue: string; explanation: string; severity: string }[];
        aiReasoning: string;
    } | null;
    competitors: {
        id: string;
        name: string;
        description: string;
        website: string | null;
        pricing: string | null;
        strengths: string[];
        weaknesses: string[];
        marketPosition: string | null;
        threatLevel: string;
    }[];
    differentiation: {
        differentiationType: string;
        explanation: string;
        isWeak: boolean;
        warningMessage: string | null;
        sustainabilityScore: number;
        aiReasoning: string;
    } | null;
    prd: {
        goals: { goal: string; confidence: number; riskNotes: string }[];
        nonGoals: { item: string; reason: string }[];
        mvpScope: { feature: string; priority: string; effort: string; confidence: number }[];
        overallConfidence: number;
        aiReasoning: string;
    } | null;
    costEstimate: {
        engineeringTimeMin: number;
        engineeringTimeMax: number;
        requiredSeniority: string;
        costRangeMin: number;
        costRangeMax: number;
        hiddenComplexity: { item: string; impact: string; explanation: string }[];
        scopeWarnings: { warning: string; recommendation: string }[];
        aiReasoning: string;
    } | null;
    updatedAt: string;
}

// Parse JSON fields from database
function parseProjectData(rawProject: any): Project {
    return {
        ...rawProject,
        ideaAnalysis: rawProject.ideaAnalysis ? {
            ...rawProject.ideaAnalysis,
            assumptions: typeof rawProject.ideaAnalysis.assumptions === 'string'
                ? JSON.parse(rawProject.ideaAnalysis.assumptions)
                : rawProject.ideaAnalysis.assumptions,
            risks: typeof rawProject.ideaAnalysis.risks === 'string'
                ? JSON.parse(rawProject.ideaAnalysis.risks)
                : rawProject.ideaAnalysis.risks,
            weaknesses: typeof rawProject.ideaAnalysis.weaknesses === 'string'
                ? JSON.parse(rawProject.ideaAnalysis.weaknesses)
                : rawProject.ideaAnalysis.weaknesses,
        } : null,
        prd: rawProject.prd ? {
            ...rawProject.prd,
            goals: typeof rawProject.prd.goals === 'string'
                ? JSON.parse(rawProject.prd.goals)
                : rawProject.prd.goals,
            nonGoals: typeof rawProject.prd.nonGoals === 'string'
                ? JSON.parse(rawProject.prd.nonGoals)
                : rawProject.prd.nonGoals,
            mvpScope: typeof rawProject.prd.mvpScope === 'string'
                ? JSON.parse(rawProject.prd.mvpScope)
                : rawProject.prd.mvpScope,
        } : null,
        costEstimate: rawProject.costEstimate ? {
            ...rawProject.costEstimate,
            hiddenComplexity: typeof rawProject.costEstimate.hiddenComplexity === 'string'
                ? JSON.parse(rawProject.costEstimate.hiddenComplexity)
                : rawProject.costEstimate.hiddenComplexity,
            scopeWarnings: typeof rawProject.costEstimate.scopeWarnings === 'string'
                ? JSON.parse(rawProject.costEstimate.scopeWarnings)
                : rawProject.costEstimate.scopeWarnings,
        } : null,
    };
}

export default function ProjectPage() {
    const params = useParams();
    const projectId = params.id as string;
    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [analyzing, setAnalyzing] = useState(false);
    const [generatingDiff, setGeneratingDiff] = useState(false);
    const [generatingPRD, setGeneratingPRD] = useState(false);
    const [isPublic, setIsPublic] = useState(false);
    const [publishing, setPublishing] = useState(false);
    const [generatingCost, setGeneratingCost] = useState(false);

    const [user, setUser] = useState<{ id: string, role: string } | null>(null);
    const [isReadOnly, setIsReadOnly] = useState(false);
    const [isExpertView, setIsExpertView] = useState(false);

    const fetchProject = async () => {
        const token = getToken();
        if (!token) return;

        // Fetch user first if not yet fetched
        let currentUser = user;
        if (!currentUser) {
            const userRes = await api<{ user: { id: string, role: string } }>('/auth/me', { token });
            if (userRes.success && userRes.data) {
                currentUser = userRes.data.user;
                setUser(currentUser);
            }
        }

        const response = await api<any>(`/projects/${projectId}`, { token });
        if (response.success && response.data) {
            const projectData = parseProjectData(response.data);
            setProject(projectData);

            // Determine access level
            if (currentUser) {
                const isOwner = projectData.userId === currentUser.id;
                const isAdmin = currentUser.role === 'ADMIN';
                const isExpert = currentUser.role === 'EXPERT';

                setIsReadOnly(isAdmin && !isOwner);
                setIsExpertView(isExpert && !isOwner && !isAdmin);
            }
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchProject();
    }, [projectId]);

    const runAnalysis = async () => {
        setAnalyzing(true);
        const token = getToken();
        if (!token) return;

        await api(`/projects/${projectId}/analyze`, { method: "POST", token });
        await fetchProject();
        setAnalyzing(false);
    };

    const generateDifferentiation = async () => {
        setGeneratingDiff(true);
        const token = getToken();
        if (!token) return;

        await api(`/projects/${projectId}/differentiation`, { method: "POST", token });
        await fetchProject();
        setGeneratingDiff(false);
    };

    const generatePRD = async () => {
        setGeneratingPRD(true);
        const token = getToken();
        if (!token) return;

        await api(`/projects/${projectId}/prd`, { method: "POST", token });
        await fetchProject();
        setGeneratingPRD(false);
    };

    const togglePublish = async () => {
        setPublishing(true);
        const token = getToken();
        if (!token) return;

        try {
            const res = await api(`/projects/${projectId}/publish`, {
                method: 'POST',
                body: { isPublic: !isPublic },
                token
            });

            if (res.success) {
                setIsPublic(!isPublic);
            }
        } catch (error) {
            console.error('Failed to toggle publish status', error);
        } finally {
            setPublishing(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!project) {
        return (
            <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Project not found</AlertTitle>
                <AlertDescription>
                    <Link href="/dashboard" className="underline">Return to dashboard</Link>
                </AlertDescription>
            </Alert>
        );
    }

    const riskLevel = project.ideaAnalysis?.confidenceScore
        ? getRiskLevelFromScore(project.ideaAnalysis.confidenceScore)
        : null;

    return (
        <div className="space-y-6">
            {/* Project Header */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-semibold">{project.name}</h1>
                    <p className="text-muted-foreground mt-1">
                        Last updated: {new Date(project.updatedAt).toLocaleString()}
                    </p>
                </div>
                {!isExpertView && (
                    <div className="flex items-center gap-3">
                        <ShareDialog
                            projectId={project.id}
                            projectName={project.name}
                            existingShareToken={project.shareToken}
                            onShareGenerated={(token) => {
                                setProject(prev => prev ? { ...prev, shareToken: token } : null);
                            }}
                            disabled={isReadOnly}
                        />
                        <Button
                            variant={isPublic ? "default" : "outline"}
                            size="sm"
                            onClick={togglePublish}
                            disabled={publishing || isReadOnly}
                            className="gap-2"
                        >
                            {publishing ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Globe className="h-4 w-4" />
                            )}
                            {isPublic ? "Published" : "Publish to Showcase"}
                        </Button>
                        {project.verdictScore && (
                            <VerdictScoreBadge score={project.verdictScore} size="lg" />
                        )}
                        <RiskIndicator level={riskLevel} />
                        <RecommendationBadge recommendation={project.recommendation} size="lg" />
                    </div>
                )}
            </div>

            {/* Summary Card - Hide for experts */}
            {project.ideaAnalysis && !isExpertView && (
                <Card>
                    <CardContent className="pt-6">
                        <div className="grid md:grid-cols-3 gap-6">
                            <div>
                                <p className="text-sm text-muted-foreground mb-2">Confidence Score</p>
                                <ConfidenceScore score={project.ideaAnalysis.confidenceScore} />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-2">Risk Level</p>
                                <RiskIndicator level={riskLevel} />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-2">Recommendation</p>
                                <RecommendationBadge recommendation={project.recommendation} />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Main Tabs */}
            {project.ideaAnalysis && (
                <Tabs defaultValue="details" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="details" className="gap-2">
                            <FileText className="h-4 w-4" />
                            Details
                        </TabsTrigger>

                        {!isExpertView && (
                            <>
                                <TabsTrigger value="analysis" className="gap-2">
                                    <Zap className="h-4 w-4" />
                                    Analysis
                                </TabsTrigger>
                                <TabsTrigger value="competitors" className="gap-2">
                                    <Users className="h-4 w-4" />
                                    Competitors
                                </TabsTrigger>
                                <TabsTrigger value="intelligence" className="gap-2">
                                    <TrendingUp className="h-4 w-4" />
                                    Intelligence
                                </TabsTrigger>
                                <TabsTrigger value="financial" className="gap-2">
                                    <DollarSign className="h-4 w-4" />
                                    Financial
                                </TabsTrigger>
                                <TabsTrigger value="research" className="gap-2">
                                    <Users className="h-4 w-4" />
                                    Research
                                </TabsTrigger>
                                <TabsTrigger value="experts" className="gap-2">
                                    <Award className="h-4 w-4" />
                                    Experts
                                </TabsTrigger>
                                <TabsTrigger value="differentiation" className="gap-2">
                                    <GitCompare className="h-4 w-4" />
                                    Differentiation
                                </TabsTrigger>
                                <TabsTrigger value="prd" className="gap-2">
                                    <FileText className="h-4 w-4" />
                                    PRD
                                </TabsTrigger>
                                <TabsTrigger value="execution" className="gap-2">
                                    <ListTodo className="h-4 w-4" />
                                    Execution
                                </TabsTrigger>
                                <TabsTrigger value="cost" className="gap-2">
                                    <DollarSign className="h-4 w-4" />
                                    Cost
                                </TabsTrigger>
                                <TabsTrigger value="comments" className="gap-2">
                                    <MessageSquare className="h-4 w-4" />
                                    Comments
                                </TabsTrigger>
                                <TabsTrigger value="activity" className="gap-2">
                                    <Clock className="h-4 w-4" />
                                    Activity
                                </TabsTrigger>
                                <TabsTrigger value="pitch" className="gap-2">
                                    <Presentation className="h-4 w-4" />
                                    Pitch Deck
                                </TabsTrigger>
                                <TabsTrigger value="one-pager" className="gap-2">
                                    <FileText className="h-4 w-4" />
                                    One Pager
                                </TabsTrigger>
                            </>
                        )}
                    </TabsList>

                    {/* Details Tab - Visible to everyone */}
                    <TabsContent value="details" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Project Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h3 className="font-medium mb-2">The Idea</h3>
                                    <p className="text-muted-foreground">{project.rawIdea}</p>
                                </div>

                                {project.targetCustomer && (
                                    <div>
                                        <h3 className="font-medium mb-2">Target Customer</h3>
                                        <p className="text-muted-foreground">{project.targetCustomer}</p>
                                    </div>
                                )}

                                {project.industry && (
                                    <div>
                                        <h3 className="font-medium mb-2">Industry</h3>
                                        <p className="text-muted-foreground">{project.industry}</p>
                                    </div>
                                )}

                                <Separator />

                                <div>
                                    <h3 className="font-medium mb-2">Tags</h3>
                                    <TagInput
                                        tags={project.tags || []}
                                        readOnly={isReadOnly || isExpertView}
                                        onChange={async (newTags) => {
                                            const token = getToken();
                                            if (!token) return;

                                            const response = await api(`/projects/${project.id}/tags`, {
                                                method: 'PATCH',
                                                token,
                                                body: { tags: newTags },
                                            });

                                            if (response.success) {
                                                setProject(prev => prev ? { ...prev, tags: newTags } : null);
                                            }
                                        }}
                                        placeholder="Add tags (e.g., saas, b2b, mvp)..."
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Other Tabs - Hidden for experts */}
                    {!isExpertView && (
                        <>
                            <TabsContent value="analysis" className="space-y-4">
                                <div className="grid lg:grid-cols-2 gap-4">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="text-lg">Structured Problem</CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div>
                                                <p className="text-sm text-muted-foreground mb-1">Problem Statement</p>
                                                <p>{project.ideaAnalysis?.structuredProblem}</p>
                                            </div>
                                            <Separator />
                                            <div>
                                                <p className="text-sm text-muted-foreground mb-1">Target User</p>
                                                <p>{project.ideaAnalysis?.targetUser}</p>
                                            </div>
                                            <Separator />
                                            <div>
                                                <p className="text-sm text-muted-foreground mb-1">Proposed Solution</p>
                                                <p>{project.ideaAnalysis?.proposedSolution}</p>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <div className="space-y-4">
                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="text-lg">Risk Flags</CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="space-y-3">
                                                    {project.ideaAnalysis?.risks.map((risk, i) => (
                                                        <div key={i} className="flex items-start gap-3">
                                                            <Badge
                                                                variant={
                                                                    risk.severity === "high" ? "risk-high" :
                                                                        risk.severity === "medium" ? "risk-medium" : "risk-low"
                                                                }
                                                                className="shrink-0 mt-0.5"
                                                            >
                                                                {risk.severity}
                                                            </Badge>
                                                            <div>
                                                                <p className="font-medium">{risk.risk}</p>
                                                                <p className="text-sm text-muted-foreground">{risk.mitigation}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </CardContent>
                                        </Card>

                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="text-lg">Weaknesses</CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="space-y-3">
                                                    {project.ideaAnalysis?.weaknesses.map((w, i) => (
                                                        <Alert key={i} variant="warning">
                                                            <AlertTriangle className="h-4 w-4" />
                                                            <AlertTitle>{w.issue}</AlertTitle>
                                                            <AlertDescription>{w.explanation}</AlertDescription>
                                                        </Alert>
                                                    ))}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </div>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">AI Analysis</CardTitle>
                                        <CardDescription>Honest assessment from your AI PM</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="whitespace-pre-wrap text-sm">{project.ideaAnalysis?.aiReasoning}</p>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="competitors" className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <CardTitle className="text-lg">Competitor Landscape</CardTitle>
                                                <CardDescription>Add competitors to understand the market</CardDescription>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <AutoDiscoverCompetitors projectId={projectId} onSuccess={fetchProject} disabled={isReadOnly} />
                                                <AddCompetitorDialog projectId={projectId} onSuccess={fetchProject} disabled={isReadOnly} />
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        {project.competitors.length === 0 ? (
                                            <div className="text-center py-8">
                                                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                                                <p className="text-muted-foreground">
                                                    No competitors added yet
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="space-y-6">
                                                {Array.from(
                                                    new Map(project.competitors.map(c => [c.name.toLowerCase(), c])).values()
                                                ).map((c) => (
                                                    <div key={c.id} className="border rounded-lg p-4 space-y-3">
                                                        <div className="flex items-start justify-between">
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <h3 className="font-semibold text-lg">{c.name}</h3>
                                                                    {c.website && (
                                                                        <a href={c.website} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:underline">
                                                                            Visit Website ↗
                                                                        </a>
                                                                    )}
                                                                </div>
                                                                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                                                    {c.marketPosition && <Badge variant="outline" className="text-xs font-normal">{c.marketPosition}</Badge>}
                                                                    {c.pricing && <span>• {c.pricing}</span>}
                                                                </div>
                                                            </div>
                                                            <Badge
                                                                variant={
                                                                    c.threatLevel === "high" ? "risk-high" :
                                                                        c.threatLevel === "medium" ? "risk-medium" : "risk-low"
                                                                }
                                                            >
                                                                {c.threatLevel} threat
                                                            </Badge>
                                                        </div>

                                                        <p className="text-sm">{c.description}</p>

                                                        <div className="grid md:grid-cols-2 gap-4 text-sm">
                                                            {c.strengths && c.strengths.length > 0 && (
                                                                <div>
                                                                    <p className="font-medium mb-1 text-green-600">Strengths</p>
                                                                    <ul className="list-disc list-inside text-muted-foreground">
                                                                        {c.strengths.map((s, i) => (
                                                                            <li key={i}>{s}</li>
                                                                        ))}
                                                                    </ul>
                                                                </div>
                                                            )}
                                                            {c.weaknesses && c.weaknesses.length > 0 && (
                                                                <div>
                                                                    <p className="font-medium mb-1 text-red-600">Weaknesses</p>
                                                                    <ul className="list-disc list-inside text-muted-foreground">
                                                                        {c.weaknesses.map((w, i) => (
                                                                            <li key={i}>{w}</li>
                                                                        ))}
                                                                    </ul>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="intelligence">
                                <MarketIntelligence projectId={projectId} />
                            </TabsContent>

                            <TabsContent value="financial">
                                <FinancialDashboard projectId={projectId} />
                            </TabsContent>

                            <TabsContent value="research">
                                <ResearchDashboard projectId={projectId} />
                            </TabsContent>

                            <TabsContent value="experts">
                                <ExpertMarketplace projectId={projectId} />
                            </TabsContent>

                            <TabsContent value="differentiation" className="space-y-4">
                                {project.differentiation ? (
                                    <Card>
                                        <CardHeader>
                                            <div className="flex items-center justify-between">
                                                <CardTitle className="text-lg">Differentiation Assessment</CardTitle>
                                                <Badge variant={project.differentiation.isWeak ? "risk-high" : "risk-low"}>
                                                    {project.differentiation.differentiationType}
                                                </Badge>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <p>{project.differentiation.explanation}</p>

                                            {project.differentiation.warningMessage && (
                                                <Alert variant="warning">
                                                    <AlertTriangle className="h-4 w-4" />
                                                    <AlertDescription>{project.differentiation.warningMessage}</AlertDescription>
                                                </Alert>
                                            )}

                                            <div>
                                                <p className="text-sm text-muted-foreground mb-2">Sustainability Score</p>
                                                <ConfidenceScore score={project.differentiation.sustainabilityScore} />
                                            </div>

                                            <Separator />

                                            <div>
                                                <p className="text-sm text-muted-foreground mb-2">Full Analysis</p>
                                                <p className="text-sm whitespace-pre-wrap">{project.differentiation.aiReasoning}</p>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <Card>
                                        <CardContent className="py-8 text-center">
                                            <GitCompare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                                            <h3 className="text-lg font-medium mb-2">No Differentiation Assessment</h3>
                                            <p className="text-muted-foreground mb-4">
                                                Generate an AI assessment of your competitive differentiation
                                            </p>
                                            <Button onClick={generateDifferentiation} disabled={generatingDiff || isReadOnly} className="gap-2">
                                                {generatingDiff && <Loader2 className="h-4 w-4 animate-spin" />}
                                                Generate Assessment
                                            </Button>
                                        </CardContent>
                                    </Card>
                                )}
                            </TabsContent>

                            <TabsContent value="prd" className="space-y-4">
                                {project.prd ? (
                                    <>
                                        <Card>
                                            <CardHeader>
                                                <div className="flex items-center justify-between">
                                                    <CardTitle className="text-lg">Product Requirements</CardTitle>
                                                    <ConfidenceScore score={project.prd.overallConfidence} showLabel={false} className="w-32" />
                                                </div>
                                            </CardHeader>
                                            <CardContent className="space-y-6">
                                                <div>
                                                    <h4 className="font-medium mb-2">Goals</h4>
                                                    <div className="space-y-2">
                                                        {project.prd.goals.map((g, i) => (
                                                            <div key={i} className="flex items-center gap-3 text-sm">
                                                                <CheckCircle className="h-4 w-4 text-green-600" />
                                                                <span className="flex-1">{g.goal}</span>
                                                                <span className="text-muted-foreground">{g.confidence}%</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <Separator />

                                                <div>
                                                    <h4 className="font-medium mb-2">Non-Goals</h4>
                                                    <div className="space-y-2">
                                                        {project.prd.nonGoals.map((n, i) => (
                                                            <div key={i} className="flex items-start gap-3 text-sm">
                                                                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                                                                <div>
                                                                    <span className="font-medium">{n.item}</span>
                                                                    <span className="text-muted-foreground"> — {n.reason}</span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <Separator />

                                                <div>
                                                    <h4 className="font-medium mb-2">MVP Scope</h4>
                                                    <div className="space-y-2">
                                                        {project.prd.mvpScope.map((f, i) => (
                                                            <div key={i} className="flex items-center gap-3 text-sm">
                                                                <Badge variant={
                                                                    f.priority === "must-have" ? "default" :
                                                                        f.priority === "should-have" ? "secondary" : "outline"
                                                                }>
                                                                    {f.priority}
                                                                </Badge>
                                                                <span className="flex-1">{f.feature}</span>
                                                                <span className="text-muted-foreground">{f.effort} effort</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>

                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="text-lg">PRD Analysis</CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <p className="text-sm whitespace-pre-wrap">{project.prd.aiReasoning}</p>
                                            </CardContent>
                                        </Card>
                                    </>
                                ) : (
                                    <Card>
                                        <CardContent className="py-8 text-center">
                                            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                                            <h3 className="text-lg font-medium mb-2">No PRD Generated</h3>
                                            <p className="text-muted-foreground mb-4">
                                                Generate a realistic Product Requirements Document
                                            </p>
                                            <Button onClick={generatePRD} disabled={generatingPRD || isReadOnly} className="gap-2">
                                                {generatingPRD && <Loader2 className="h-4 w-4 animate-spin" />}
                                                Generate PRD
                                            </Button>
                                        </CardContent>
                                    </Card>
                                )}
                            </TabsContent>

                            <TabsContent value="execution">
                                <ExecutionDashboard projectId={projectId} />
                            </TabsContent>

                            <TabsContent value="cost" className="space-y-4">
                                {project.costEstimate ? (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="text-lg">Cost & Complexity Estimate</CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-6">
                                            <div className="grid md:grid-cols-3 gap-6">
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Engineering Time</p>
                                                    <p className="text-2xl font-semibold">
                                                        {project.costEstimate.engineeringTimeMin}–{project.costEstimate.engineeringTimeMax} weeks
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Cost Range</p>
                                                    <p className="text-2xl font-semibold">
                                                        ${project.costEstimate.costRangeMin.toLocaleString()}–${project.costEstimate.costRangeMax.toLocaleString()}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Required Seniority</p>
                                                    <p className="text-2xl font-semibold capitalize">{project.costEstimate.requiredSeniority}</p>
                                                </div>
                                            </div>

                                            <Separator />

                                            <div>
                                                <h4 className="font-medium mb-3">Hidden Complexity</h4>
                                                <div className="space-y-3">
                                                    {project.costEstimate.hiddenComplexity.map((c, i) => (
                                                        <div key={i} className="flex items-start gap-3">
                                                            <Badge
                                                                variant={
                                                                    c.impact === "high" ? "risk-high" :
                                                                        c.impact === "medium" ? "risk-medium" : "risk-low"
                                                                }
                                                            >
                                                                {c.impact}
                                                            </Badge>
                                                            <div>
                                                                <p className="font-medium">{c.item}</p>
                                                                <p className="text-sm text-muted-foreground">{c.explanation}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <Card>
                                        <CardContent className="py-8 text-center">
                                            <DollarSign className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                                            <h3 className="text-lg font-medium mb-2">No Cost Estimate</h3>
                                            <p className="text-muted-foreground mb-4">
                                                Generate an estimate of time, cost, and complexity
                                            </p>
                                            <Button onClick={async () => {
                                                setGeneratingCost(true);
                                                const token = getToken();
                                                if (token) {
                                                    await api(`/projects/${projectId}/cost`, { method: "POST", token });
                                                    await fetchProject();
                                                }
                                                setGeneratingCost(false);
                                            }} disabled={generatingCost || isReadOnly} className="gap-2">
                                                {generatingCost && <Loader2 className="h-4 w-4 animate-spin" />}
                                                Generate Estimate
                                            </Button>
                                        </CardContent>
                                    </Card>
                                )}
                            </TabsContent>

                            <TabsContent value="comments" className="min-h-[400px]">
                                <CommentThread projectId={projectId} />
                            </TabsContent>

                            <TabsContent value="activity">
                                <ActivityFeed projectId={projectId} />
                            </TabsContent>

                            <TabsContent value="pitch">
                                <PitchDeckGenerator projectId={projectId} />
                            </TabsContent>

                            <TabsContent value="one-pager">
                                <OnePagerGenerator projectId={projectId} />
                            </TabsContent>
                        </>
                    )}
                </Tabs>
            )}
        </div>
    );
}
