"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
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
    ChevronDown,
    BarChart3,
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

    // Dropdown menu state
    const [marketOpen, setMarketOpen] = useState(false);
    const [planningOpen, setPlanningOpen] = useState(false);
    const [discoveryOpen, setDiscoveryOpen] = useState(false);
    const [outputOpen, setOutputOpen] = useState(false);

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
        <div className="space-y-12">
            {/* Project Header - Brutalist Style */}
            <div className="border-b border-border pb-8">
                <div className="flex items-start justify-between">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-px w-12 bg-destructive" />
                            <span className="text-xs text-muted-foreground tracking-[0.3em] font-mono uppercase">
                                Project
                            </span>
                        </div>
                        <h1 className="text-4xl font-black text-foreground tracking-tighter uppercase">{project.name}</h1>
                        <p className="text-xs text-muted-foreground mt-3 font-mono uppercase tracking-wider">
                            Last updated: {new Date(project.updatedAt).toISOString().split('T')[0]}
                        </p>
                    </div>
                    {!isExpertView && (
                        <div className="flex items-center gap-4">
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
                                onClick={togglePublish}
                                disabled={publishing || isReadOnly}
                                className={`font-mono uppercase tracking-widest text-xs ${isPublic ? 'bg-foreground text-background' : 'border-border hover:bg-foreground hover:text-background'}`}
                            >
                                {publishing ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    isPublic ? "Published" : "Publish"
                                )}
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            {/* Verdict Panel - Brutalist Style */}
            {project.ideaAnalysis && !isExpertView && (
                <div className="border border-border">
                    <div className="p-6 border-b border-border">
                        <span className="text-xs font-black uppercase tracking-widest text-foreground">
                            Verdict
                        </span>
                    </div>

                    <div className="grid md:grid-cols-4 gap-0">
                        {/* Score */}
                        {project.verdictScore && (
                            <div className="p-6 border-r border-border">
                                <VerdictScoreBadge score={project.verdictScore} size="xl" showExplanation />
                            </div>
                        )}

                        {/* Recommendation */}
                        <div className="p-6 border-r border-border">
                            <RecommendationBadge recommendation={project.recommendation} size="md" showExplanation />
                        </div>

                        {/* Confidence */}
                        <div className="p-6 border-r border-border">
                            <ConfidenceScore score={project.ideaAnalysis.confidenceScore} size="lg" showExplanation />
                        </div>

                        {/* Risk */}
                        <div className="p-6">
                            <RiskIndicator level={riskLevel} size="md" showExplanation />
                        </div>
                    </div>

                    {/* AI Reasoning */}
                    {project.ideaAnalysis.aiReasoning && (
                        <div className="p-6 border-t border-border bg-muted/30">
                            <p className="verdict-prose text-muted-foreground leading-relaxed font-mono text-sm">
                                {project.ideaAnalysis.aiReasoning}
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* CTA for New Projects - Show when no analysis yet */}
            {!project.ideaAnalysis && !isExpertView && (
                <div className="border border-dashed border-destructive p-12 text-center">
                    <Zap className="h-16 w-16 mx-auto text-destructive opacity-50 mb-6" />
                    <h2 className="text-2xl font-black uppercase tracking-tight mb-4">Ready to Analyze</h2>
                    <p className="text-muted-foreground font-mono text-sm max-w-lg mx-auto mb-8">
                        Your idea has been saved. Run AI analysis to get a verdict score, identify risks,
                        and generate actionable insights.
                    </p>
                    <Button
                        onClick={runAnalysis}
                        disabled={analyzing || isReadOnly}
                        className="gap-2 font-mono uppercase tracking-widest text-sm bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background px-8 py-6"
                    >
                        {analyzing ? (
                            <>
                                <Loader2 className="h-5 w-5 animate-spin" />
                                Analyzing...
                            </>
                        ) : (
                            <>
                                <Zap className="h-5 w-5" />
                                Run AI Analysis
                            </>
                        )}
                    </Button>
                    <p className="text-xs text-muted-foreground font-mono mt-6 uppercase tracking-wider">
                        Takes 30-60 seconds • Uses GPT-4 to evaluate your idea
                    </p>
                </div>
            )}

            {/* Main Tabs - Brutalist Style */}
            {project.ideaAnalysis && (
                <Tabs defaultValue="details" className="space-y-8">
                    {/* Grouped Tab Navigation */}
                    <div className="flex border border-border">
                        {/* Overview Group */}
                        <TabsList className="bg-transparent p-0 h-auto">
                            <TabsTrigger value="details" className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-4 py-3 border-r border-border">
                                <FileText className="h-4 w-4" />
                                Details
                            </TabsTrigger>
                        </TabsList>

                        {!isExpertView && (
                            <>
                                <TabsList className="bg-transparent p-0 h-auto">
                                    <TabsTrigger value="analysis" className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-4 py-3 border-r border-border">
                                        <Zap className="h-4 w-4" />
                                        Analysis
                                    </TabsTrigger>
                                </TabsList>

                                {/* Market Group Dropdown */}
                                <DropdownMenu open={marketOpen} onOpenChange={setMarketOpen}>
                                    <DropdownMenuTrigger className="flex items-center gap-2 font-mono uppercase tracking-wider text-xs px-4 py-3 border-r border-border hover:bg-muted transition-colors">
                                        <BarChart3 className="h-4 w-4" />
                                        Market
                                        <ChevronDown className="h-3 w-3" />
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="border-border bg-background">
                                        <TabsList className="bg-transparent p-0 h-auto flex-col items-stretch w-full">
                                            <TabsTrigger value="competitors" onClick={() => setMarketOpen(false)} className="justify-start gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-4 py-3 border-b border-border">
                                                <Users className="h-4 w-4" />
                                                Competitors
                                            </TabsTrigger>
                                            <TabsTrigger value="intelligence" onClick={() => setMarketOpen(false)} className="justify-start gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-4 py-3 border-b border-border">
                                                <TrendingUp className="h-4 w-4" />
                                                Intelligence
                                            </TabsTrigger>
                                            <TabsTrigger value="differentiation" onClick={() => setMarketOpen(false)} className="justify-start gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-4 py-3">
                                                <GitCompare className="h-4 w-4" />
                                                Differentiation
                                            </TabsTrigger>
                                        </TabsList>
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                {/* Planning Group Dropdown */}
                                <DropdownMenu open={planningOpen} onOpenChange={setPlanningOpen}>
                                    <DropdownMenuTrigger className="flex items-center gap-2 font-mono uppercase tracking-wider text-xs px-4 py-3 border-r border-border hover:bg-muted transition-colors">
                                        <ListTodo className="h-4 w-4" />
                                        Planning
                                        <ChevronDown className="h-3 w-3" />
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="border-border bg-background">
                                        <TabsList className="bg-transparent p-0 h-auto flex-col items-stretch w-full">
                                            <TabsTrigger value="prd" onClick={() => setPlanningOpen(false)} className="justify-start gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-4 py-3 border-b border-border">
                                                <FileText className="h-4 w-4" />
                                                PRD
                                            </TabsTrigger>
                                            <TabsTrigger value="execution" onClick={() => setPlanningOpen(false)} className="justify-start gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-4 py-3 border-b border-border">
                                                <ListTodo className="h-4 w-4" />
                                                Execution
                                            </TabsTrigger>
                                            <TabsTrigger value="cost" onClick={() => setPlanningOpen(false)} className="justify-start gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-4 py-3 border-b border-border">
                                                <DollarSign className="h-4 w-4" />
                                                Cost
                                            </TabsTrigger>
                                            <TabsTrigger value="financial" onClick={() => setPlanningOpen(false)} className="justify-start gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-4 py-3">
                                                <DollarSign className="h-4 w-4" />
                                                Financial
                                            </TabsTrigger>
                                        </TabsList>
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                {/* Discovery Group Dropdown */}
                                <DropdownMenu open={discoveryOpen} onOpenChange={setDiscoveryOpen}>
                                    <DropdownMenuTrigger className="flex items-center gap-2 font-mono uppercase tracking-wider text-xs px-4 py-3 border-r border-border hover:bg-muted transition-colors">
                                        <Users className="h-4 w-4" />
                                        Discovery
                                        <ChevronDown className="h-3 w-3" />
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="border-border bg-background">
                                        <TabsList className="bg-transparent p-0 h-auto flex-col items-stretch w-full">
                                            <TabsTrigger value="research" onClick={() => setDiscoveryOpen(false)} className="justify-start gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-4 py-3 border-b border-border">
                                                <Users className="h-4 w-4" />
                                                Research
                                            </TabsTrigger>
                                            <TabsTrigger value="experts" onClick={() => setDiscoveryOpen(false)} className="justify-start gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-4 py-3">
                                                <Award className="h-4 w-4" />
                                                Experts
                                            </TabsTrigger>
                                        </TabsList>
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                {/* Output Group Dropdown */}
                                <DropdownMenu open={outputOpen} onOpenChange={setOutputOpen}>
                                    <DropdownMenuTrigger className="flex items-center gap-2 font-mono uppercase tracking-wider text-xs px-4 py-3 hover:bg-muted transition-colors">
                                        <Presentation className="h-4 w-4" />
                                        Output
                                        <ChevronDown className="h-3 w-3" />
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="border-border bg-background">
                                        <TabsList className="bg-transparent p-0 h-auto flex-col items-stretch w-full">
                                            <TabsTrigger value="pitch" onClick={() => setOutputOpen(false)} className="justify-start gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-4 py-3 border-b border-border">
                                                <Presentation className="h-4 w-4" />
                                                Pitch Deck
                                            </TabsTrigger>
                                            <TabsTrigger value="one-pager" onClick={() => setOutputOpen(false)} className="justify-start gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-4 py-3 border-b border-border">
                                                <FileText className="h-4 w-4" />
                                                One Pager
                                            </TabsTrigger>
                                            <TabsTrigger value="comments" onClick={() => setOutputOpen(false)} className="justify-start gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-4 py-3 border-b border-border">
                                                <MessageSquare className="h-4 w-4" />
                                                Comments
                                            </TabsTrigger>
                                            <TabsTrigger value="activity" onClick={() => setOutputOpen(false)} className="justify-start gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-4 py-3">
                                                <Clock className="h-4 w-4" />
                                                Activity
                                            </TabsTrigger>
                                        </TabsList>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </>
                        )}
                    </div>

                    {/* Details Tab - Brutalist Style */}
                    <TabsContent value="details" className="space-y-6">
                        <div className="border border-border">
                            <div className="p-6 border-b border-border">
                                <h2 className="text-lg font-black uppercase">Project Information</h2>
                            </div>
                            <div className="p-6 space-y-8">
                                <div>
                                    <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">The Idea</h3>
                                    <p className="text-foreground leading-relaxed">{project.rawIdea}</p>
                                </div>

                                {project.targetCustomer && (
                                    <div className="pt-6 border-t border-border">
                                        <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">Target Customer</h3>
                                        <p className="text-foreground">{project.targetCustomer}</p>
                                    </div>
                                )}

                                {project.industry && (
                                    <div className="pt-6 border-t border-border">
                                        <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">Industry</h3>
                                        <p className="text-foreground">{project.industry}</p>
                                    </div>
                                )}

                                <div className="pt-6 border-t border-border">
                                    <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">Tags</h3>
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
                            </div>
                        </div>
                    </TabsContent>

                    {/* Other Tabs - Hidden for experts */}
                    {!isExpertView && (
                        <>
                            <TabsContent value="analysis" className="space-y-6">
                                <div className="grid lg:grid-cols-2 gap-6">
                                    <div className="border border-border">
                                        <div className="p-6 border-b border-border">
                                            <h2 className="text-lg font-black uppercase">Structured Problem</h2>
                                        </div>
                                        <div className="p-6 space-y-6">
                                            <div>
                                                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Problem Statement</p>
                                                <p className="text-foreground">{project.ideaAnalysis?.structuredProblem}</p>
                                            </div>
                                            <div className="pt-6 border-t border-border">
                                                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Target User</p>
                                                <p className="text-foreground">{project.ideaAnalysis?.targetUser}</p>
                                            </div>
                                            <div className="pt-6 border-t border-border">
                                                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Proposed Solution</p>
                                                <p className="text-foreground">{project.ideaAnalysis?.proposedSolution}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="border border-border">
                                            <div className="p-6 border-b border-border">
                                                <h2 className="text-lg font-black uppercase">Risk Flags</h2>
                                            </div>
                                            <div className="p-6 space-y-4">
                                                {project.ideaAnalysis?.risks.map((risk, i) => (
                                                    <div key={i} className="flex items-start gap-4 pb-4 border-b border-border last:border-0 last:pb-0">
                                                        <span className={`px-2 py-1 text-xs font-mono uppercase tracking-wider border ${risk.severity === "high" ? "border-destructive text-destructive" : risk.severity === "medium" ? "border-yellow-500 text-yellow-500" : "border-muted-foreground text-muted-foreground"}`}>
                                                            {risk.severity}
                                                        </span>
                                                        <div>
                                                            <p className="font-black text-sm uppercase">{risk.risk}</p>
                                                            <p className="text-sm text-muted-foreground mt-1">{risk.mitigation}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="border border-border">
                                            <div className="p-6 border-b border-border">
                                                <h2 className="text-lg font-black uppercase">Weaknesses</h2>
                                            </div>
                                            <div className="p-6 space-y-4">
                                                {project.ideaAnalysis?.weaknesses.map((w, i) => (
                                                    <div key={i} className="p-4 border-l-2 border-yellow-500 bg-yellow-500/5">
                                                        <div className="flex items-start gap-3">
                                                            <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                                                            <div>
                                                                <p className="font-black text-sm uppercase">{w.issue}</p>
                                                                <p className="text-sm text-muted-foreground mt-1">{w.explanation}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="border border-border">
                                    <div className="p-6 border-b border-border">
                                        <h2 className="text-lg font-black uppercase">AI Analysis</h2>
                                        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mt-1">Honest assessment from your AI PM</p>
                                    </div>
                                    <div className="p-6">
                                        <p className="whitespace-pre-wrap text-sm font-mono text-muted-foreground leading-relaxed">{project.ideaAnalysis?.aiReasoning}</p>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="competitors" className="space-y-6">
                                <div className="border border-border">
                                    <div className="p-6 border-b border-border">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h2 className="text-lg font-black uppercase">Competitor Landscape</h2>
                                                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mt-1">Add competitors to understand the market</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <AutoDiscoverCompetitors projectId={projectId} onSuccess={fetchProject} disabled={isReadOnly} />
                                                <AddCompetitorDialog projectId={projectId} onSuccess={fetchProject} disabled={isReadOnly} />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        {project.competitors.length === 0 ? (
                                            <div className="text-center py-12">
                                                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-6" />
                                                <p className="text-muted-foreground font-mono uppercase tracking-wider text-sm">
                                                    No competitors added yet
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="space-y-0">
                                                {Array.from(
                                                    new Map(project.competitors.map(c => [c.name.toLowerCase(), c])).values()
                                                ).map((c, index, arr) => (
                                                    <div key={c.id} className={`p-6 ${index !== arr.length - 1 ? 'border-b border-border' : ''}`}>
                                                        <div className="flex items-start justify-between mb-4">
                                                            <div>
                                                                <div className="flex items-center gap-3">
                                                                    <h3 className="font-black text-lg uppercase">{c.name}</h3>
                                                                    {c.website && (
                                                                        <a href={c.website} target="_blank" rel="noopener noreferrer" className="text-xs font-mono uppercase text-destructive hover:underline">
                                                                            Visit ↗
                                                                        </a>
                                                                    )}
                                                                </div>
                                                                <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground mt-2 uppercase tracking-wider">
                                                                    {c.marketPosition && <span className="px-2 py-1 border border-border">{c.marketPosition}</span>}
                                                                    {c.pricing && <span>• {c.pricing}</span>}
                                                                </div>
                                                            </div>
                                                            <span className={`px-3 py-1 text-xs font-mono uppercase tracking-wider border ${c.threatLevel === "high" ? "border-destructive text-destructive" : c.threatLevel === "medium" ? "border-yellow-500 text-yellow-500" : "border-muted-foreground text-muted-foreground"}`}>
                                                                {c.threatLevel} threat
                                                            </span>
                                                        </div>

                                                        <p className="text-sm text-muted-foreground mb-4">{c.description}</p>

                                                        <div className="grid md:grid-cols-2 gap-6 text-sm">
                                                            {c.strengths && c.strengths.length > 0 && (
                                                                <div>
                                                                    <p className="font-mono uppercase tracking-wider text-xs text-proceed mb-2">Strengths</p>
                                                                    <ul className="space-y-1 text-muted-foreground">
                                                                        {c.strengths.map((s, i) => (
                                                                            <li key={i} className="flex items-start gap-2">
                                                                                <span className="text-proceed">+</span> {s}
                                                                            </li>
                                                                        ))}
                                                                    </ul>
                                                                </div>
                                                            )}
                                                            {c.weaknesses && c.weaknesses.length > 0 && (
                                                                <div>
                                                                    <p className="font-mono uppercase tracking-wider text-xs text-stop mb-2">Weaknesses</p>
                                                                    <ul className="space-y-1 text-muted-foreground">
                                                                        {c.weaknesses.map((w, i) => (
                                                                            <li key={i} className="flex items-start gap-2">
                                                                                <span className="text-stop">−</span> {w}
                                                                            </li>
                                                                        ))}
                                                                    </ul>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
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

                            <TabsContent value="differentiation" className="space-y-6">
                                {project.differentiation ? (
                                    <div className="border border-border">
                                        <div className="p-6 border-b border-border">
                                            <div className="flex items-center justify-between">
                                                <h2 className="text-lg font-black uppercase">Differentiation Assessment</h2>
                                                <span className={`px-3 py-1 text-xs font-mono uppercase tracking-wider border ${project.differentiation.isWeak ? "border-destructive text-destructive" : "border-proceed text-proceed"}`}>
                                                    {project.differentiation.differentiationType}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="p-6 space-y-6">
                                            <p className="text-foreground">{project.differentiation.explanation}</p>

                                            {project.differentiation.warningMessage && (
                                                <div className="p-4 border-l-2 border-yellow-500 bg-yellow-500/5">
                                                    <div className="flex items-start gap-3">
                                                        <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                                                        <p className="text-sm text-muted-foreground">{project.differentiation.warningMessage}</p>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="pt-6 border-t border-border">
                                                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">Sustainability Score</p>
                                                <ConfidenceScore score={project.differentiation.sustainabilityScore} />
                                            </div>

                                            <div className="pt-6 border-t border-border">
                                                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">Full Analysis</p>
                                                <p className="text-sm font-mono text-muted-foreground whitespace-pre-wrap leading-relaxed">{project.differentiation.aiReasoning}</p>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="border border-border p-16 text-center">
                                        <GitCompare className="h-12 w-12 mx-auto text-muted-foreground mb-6" />
                                        <h3 className="text-xl font-black uppercase mb-2">No Differentiation Assessment</h3>
                                        <p className="text-muted-foreground font-mono text-sm uppercase tracking-wider mb-6">
                                            Generate an AI assessment of your competitive differentiation
                                        </p>
                                        <Button onClick={generateDifferentiation} disabled={generatingDiff || isReadOnly} className="bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background font-mono uppercase tracking-widest">
                                            {generatingDiff && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                                            Generate Assessment
                                        </Button>
                                    </div>
                                )}
                            </TabsContent>

                            <TabsContent value="prd" className="space-y-6">
                                {project.prd ? (
                                    <>
                                        <div className="border border-border">
                                            <div className="p-6 border-b border-border">
                                                <div className="flex items-center justify-between">
                                                    <h2 className="text-lg font-black uppercase">Product Requirements</h2>
                                                    <ConfidenceScore score={project.prd.overallConfidence} showLabel={false} className="w-32" />
                                                </div>
                                            </div>
                                            <div className="p-6 space-y-8">
                                                <div>
                                                    <h4 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-4">Goals</h4>
                                                    <div className="space-y-3">
                                                        {project.prd.goals.map((g, i) => (
                                                            <div key={i} className="flex items-center gap-4 text-sm pb-3 border-b border-border last:border-0 last:pb-0">
                                                                <CheckCircle className="h-4 w-4 text-proceed flex-shrink-0" />
                                                                <span className="flex-1">{g.goal}</span>
                                                                <span className="font-mono text-muted-foreground">{g.confidence}%</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="pt-6 border-t border-border">
                                                    <h4 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-4">Non-Goals</h4>
                                                    <div className="space-y-3">
                                                        {project.prd.nonGoals.map((n, i) => (
                                                            <div key={i} className="flex items-start gap-4 text-sm pb-3 border-b border-border last:border-0 last:pb-0">
                                                                <AlertTriangle className="h-4 w-4 text-yellow-500 shrink-0 mt-0.5" />
                                                                <div>
                                                                    <span className="font-black text-sm uppercase">{n.item}</span>
                                                                    <span className="text-muted-foreground"> — {n.reason}</span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="pt-6 border-t border-border">
                                                    <h4 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-4">MVP Scope</h4>
                                                    <div className="space-y-3">
                                                        {project.prd.mvpScope.map((f, i) => (
                                                            <div key={i} className="flex items-center gap-4 text-sm pb-3 border-b border-border last:border-0 last:pb-0">
                                                                <span className={`px-2 py-1 text-xs font-mono uppercase tracking-wider border ${f.priority === "must-have" ? "border-foreground text-foreground" : f.priority === "should-have" ? "border-muted-foreground text-muted-foreground" : "border-muted text-muted-foreground"}`}>
                                                                    {f.priority}
                                                                </span>
                                                                <span className="flex-1">{f.feature}</span>
                                                                <span className="font-mono text-muted-foreground text-xs uppercase">{f.effort} effort</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="border border-border">
                                            <div className="p-6 border-b border-border">
                                                <h2 className="text-lg font-black uppercase">PRD Analysis</h2>
                                            </div>
                                            <div className="p-6">
                                                <p className="text-sm font-mono text-muted-foreground whitespace-pre-wrap leading-relaxed">{project.prd.aiReasoning}</p>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="border border-border p-16 text-center">
                                        <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-6" />
                                        <h3 className="text-xl font-black uppercase mb-2">No PRD Generated</h3>
                                        <p className="text-muted-foreground font-mono text-sm uppercase tracking-wider mb-6">
                                            Generate a realistic Product Requirements Document
                                        </p>
                                        <Button onClick={generatePRD} disabled={generatingPRD || isReadOnly} className="bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background font-mono uppercase tracking-widest">
                                            {generatingPRD && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                                            Generate PRD
                                        </Button>
                                    </div>
                                )}
                            </TabsContent>

                            <TabsContent value="execution">
                                <ExecutionDashboard projectId={projectId} />
                            </TabsContent>

                            <TabsContent value="cost" className="space-y-6">
                                {project.costEstimate ? (
                                    <div className="border border-border">
                                        <div className="p-6 border-b border-border">
                                            <h2 className="text-lg font-black uppercase">Cost & Complexity Estimate</h2>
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
                                        <div className="p-6">
                                            <h4 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-4">Hidden Complexity</h4>
                                            <div className="space-y-4">
                                                {project.costEstimate.hiddenComplexity.map((c, i) => (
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
                                    </div>
                                ) : (
                                    <div className="border border-border p-16 text-center">
                                        <DollarSign className="h-12 w-12 mx-auto text-muted-foreground mb-6" />
                                        <h3 className="text-xl font-black uppercase mb-2">No Cost Estimate</h3>
                                        <p className="text-muted-foreground font-mono text-sm uppercase tracking-wider mb-6">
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
                                        }} disabled={generatingCost || isReadOnly} className="bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background font-mono uppercase tracking-widest">
                                            {generatingCost && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                                            Generate Estimate
                                        </Button>
                                    </div>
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
