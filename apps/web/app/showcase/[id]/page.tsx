'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { api, getToken } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Loader2,
    ArrowLeft,
    TrendingUp,
    Target,
    Lightbulb,
    Users as UsersIcon,
    ChevronUp,
    ExternalLink,
    AlertTriangle,
    CheckCircle2,
    Zap,
    GitCompare,
    Brain,
    Shield,
    Award,
    DollarSign,
    Clock
} from 'lucide-react';
import { toast } from 'sonner';

export default function PublicProjectPage() {
    const params = useParams();
    const [project, setProject] = useState<any>(null);
    const [publicData, setPublicData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [upvoting, setUpvoting] = useState(false);

    useEffect(() => {
        fetchProject();
    }, [params.id]);

    const fetchProject = async () => {
        setLoading(true);
        try {
            const token = getToken();
            // Fetch full project data
            const res = await api(`/projects/${params.id}`, { token: token || undefined });
            if (res.success) {
                setProject((res.data as any));
            }

            // Fetch public showcase data for upvotes
            const showcaseRes = await api(`/showcase?sort=new`);
            if (showcaseRes.success) {
                const projects = (showcaseRes.data as any) || [];
                const publicProject = projects.find((p: any) => p.project.id === params.id);
                if (publicProject) {
                    setPublicData(publicProject);
                }
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpvote = async () => {
        if (!publicData) return;
        setUpvoting(true);
        try {
            const token = getToken();
            if (!token) {
                toast.error("Please login to upvote");
                return;
            }

            const res = await api(`/showcase/${publicData.id}/upvote`, {
                method: 'POST',
                token
            });

            if (res.success) {
                setPublicData({ ...publicData, upvotes: publicData.upvotes + 1 });
                toast.success("Upvoted!");
            }
        } catch (error) {
            toast.error("Failed to upvote");
        } finally {
            setUpvoting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!project) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center space-y-4">
                    <h2 className="text-2xl font-bold">Project Not Found</h2>
                    <p className="text-muted-foreground">This project is not publicly available.</p>
                    <Link href="/showcase">
                        <Button variant="outline">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Showcase
                        </Button>
                    </Link>
                </div>
            </div>
        );
    }

    const analysis = project.ideaAnalysis;
    const diff = project.differentiation;
    const prd = project.prd;

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b bg-card sticky top-0 z-50 backdrop-blur">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <Link href="/showcase" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Showcase
                        </Link>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleUpvote}
                            disabled={upvoting}
                            className="gap-2"
                        >
                            <ChevronUp className="h-4 w-4" />
                            {publicData?.upvotes || 0}
                        </Button>
                    </div>
                </div>
            </header>

            <div className="container max-w-5xl mx-auto px-4 py-8 space-y-8">
                {/* Hero Section */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-8 text-white shadow-2xl">
                    <div className="relative z-10 space-y-4">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex gap-4 flex-1">
                                <div className="h-20 w-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-white font-bold text-3xl shadow-xl flex-shrink-0 border-2 border-white/30">
                                    {project.name.charAt(0)}
                                </div>
                                <div className="flex-1">
                                    <h1 className="text-4xl font-bold tracking-tight mb-2">{project.name}</h1>
                                    <p className="text-white/90 text-lg mb-3">{project.rawIdea}</p>
                                    <div className="flex items-center gap-3 flex-wrap">
                                        {project.tags?.map((tag: string) => (
                                            <Badge key={tag} variant="secondary" className="bg-white/20 text-white border-white/30">
                                                #{tag}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            {project.verdictScore && (
                                <div className="text-center bg-white/20 backdrop-blur rounded-xl p-4 border-2 border-white/30">
                                    <div className="text-5xl font-bold">{project.verdictScore}</div>
                                    <div className="text-sm text-white/80 mt-1">Verdict Score</div>
                                </div>
                            )}
                        </div>

                        {/* Founder Info */}
                        <div className="flex items-center gap-3 pt-4 border-t border-white/20">
                            <Avatar className="h-10 w-10 border-2 border-white/30">
                                <AvatarFallback className="bg-white/20 text-white">{project.user?.name?.charAt(0) || 'U'}</AvatarFallback>
                            </Avatar>
                            <div>
                                <div className="text-sm text-white/70">Created by</div>
                                <Link
                                    href={`/founders/${project.user?.id}`}
                                    className="font-semibold hover:underline"
                                >
                                    {project.user?.name || 'Anonymous'}
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                </div>

                {/* Key Metrics */}
                {analysis && (
                    <div className="grid md:grid-cols-3 gap-4">
                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-muted-foreground">Confidence</span>
                                    <Brain className="h-4 w-4 text-blue-500" />
                                </div>
                                <div className="text-3xl font-bold mb-2">{analysis.confidenceScore}%</div>
                                <Progress value={analysis.confidenceScore} className="h-2" />
                            </CardContent>
                        </Card>

                        {diff && (
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm text-muted-foreground">Sustainability</span>
                                        <Shield className="h-4 w-4 text-green-500" />
                                    </div>
                                    <div className="text-3xl font-bold mb-2">{diff.sustainabilityScore}%</div>
                                    <Progress value={diff.sustainabilityScore} className="h-2" />
                                </CardContent>
                            </Card>
                        )}

                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-muted-foreground">Recommendation</span>
                                    <Award className="h-4 w-4 text-amber-500" />
                                </div>
                                <Badge
                                    variant={project.recommendation === 'PROCEED' ? 'default' : project.recommendation === 'VALIDATE' ? 'secondary' : 'destructive'}
                                    className="text-lg px-3 py-1"
                                >
                                    {project.recommendation || 'PENDING'}
                                </Badge>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Main Content Tabs */}
                <Tabs defaultValue="analysis" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="analysis">Analysis</TabsTrigger>
                        <TabsTrigger value="competition">Competition</TabsTrigger>
                        <TabsTrigger value="strategy">Strategy</TabsTrigger>
                        <TabsTrigger value="execution">Execution</TabsTrigger>
                    </TabsList>

                    {/* Analysis Tab */}
                    <TabsContent value="analysis" className="space-y-6 mt-6">
                        {analysis ? (
                            <>
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Target className="h-5 w-5 text-blue-500" />
                                            Problem & Solution
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div>
                                            <h4 className="font-semibold mb-2 text-sm text-muted-foreground">Problem</h4>
                                            <p className="leading-relaxed">{analysis.structuredProblem}</p>
                                        </div>
                                        <Separator />
                                        <div>
                                            <h4 className="font-semibold mb-2 text-sm text-muted-foreground">Solution</h4>
                                            <p className="leading-relaxed">{analysis.proposedSolution}</p>
                                        </div>
                                        <Separator />
                                        <div>
                                            <h4 className="font-semibold mb-2 text-sm text-muted-foreground">Target User</h4>
                                            <p className="leading-relaxed">{analysis.targetUser}</p>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Assumptions */}
                                {analysis.assumptions?.length > 0 && (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <Zap className="h-5 w-5 text-amber-500" />
                                                Key Assumptions
                                            </CardTitle>
                                            <CardDescription>Critical assumptions that need validation</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-3">
                                                {analysis.assumptions.map((assumption: any, idx: number) => (
                                                    <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                                                        <div className={`mt-0.5 ${assumption.tested ? 'text-green-500' : 'text-amber-500'}`}>
                                                            {assumption.tested ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="leading-relaxed">{assumption.assumption}</p>
                                                            <Badge variant={assumption.tested ? "default" : "secondary"} className="mt-2">
                                                                {assumption.tested ? "Validated" : "Needs Testing"}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                                {/* Risks */}
                                {analysis.risks?.length > 0 && (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <AlertTriangle className="h-5 w-5 text-red-500" />
                                                Risk Analysis
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-4">
                                                {analysis.risks.map((risk: any, idx: number) => (
                                                    <div key={idx} className="border-l-4 border-red-500 pl-4 py-2">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <h4 className="font-semibold">{risk.risk}</h4>
                                                            <Badge variant="destructive">{risk.severity}</Badge>
                                                        </div>
                                                        <p className="text-sm text-muted-foreground mb-2">{risk.explanation}</p>
                                                        <div className="bg-muted/50 rounded p-2 mt-2">
                                                            <span className="text-xs font-semibold text-green-600">Mitigation: </span>
                                                            <span className="text-sm">{risk.mitigation}</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}
                            </>
                        ) : (
                            <Alert>
                                <AlertDescription>Analysis not available yet.</AlertDescription>
                            </Alert>
                        )}
                    </TabsContent>

                    {/* Competition Tab */}
                    <TabsContent value="competition" className="space-y-6 mt-6">
                        {project.competitors?.length > 0 ? (
                            <div className="grid md:grid-cols-2 gap-4">
                                {project.competitors.map((competitor: any) => (
                                    <Card key={competitor.id}>
                                        <CardHeader>
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <CardTitle>{competitor.name}</CardTitle>
                                                    <CardDescription className="mt-1">{competitor.description}</CardDescription>
                                                </div>
                                                <Badge variant={
                                                    competitor.threatLevel === 'HIGH' ? 'destructive' :
                                                        competitor.threatLevel === 'MEDIUM' ? 'secondary' : 'outline'
                                                }>
                                                    {competitor.threatLevel}
                                                </Badge>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            {competitor.website && (
                                                <a href={competitor.website} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                                                    Visit Website <ExternalLink className="h-3 w-3" />
                                                </a>
                                            )}
                                            {competitor.strengths?.length > 0 && (
                                                <div>
                                                    <h5 className="text-sm font-semibold mb-2 text-green-600">Strengths</h5>
                                                    <ul className="text-sm space-y-1">
                                                        {competitor.strengths.map((s: string, i: number) => (
                                                            <li key={i} className="flex items-start gap-2">
                                                                <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                                                <span>{s}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                            {competitor.weaknesses?.length > 0 && (
                                                <div>
                                                    <h5 className="text-sm font-semibold mb-2 text-red-600">Weaknesses</h5>
                                                    <ul className="text-sm space-y-1">
                                                        {competitor.weaknesses.map((w: string, i: number) => (
                                                            <li key={i} className="flex items-start gap-2">
                                                                <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                                                                <span>{w}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <Alert>
                                <AlertDescription>No competitive analysis available yet.</AlertDescription>
                            </Alert>
                        )}
                    </TabsContent>

                    {/* Strategy Tab */}
                    <TabsContent value="strategy" className="space-y-6 mt-6">
                        {diff ? (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <GitCompare className="h-5 w-5 text-purple-500" />
                                        Differentiation Strategy
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <Badge variant="outline" className="mb-3">{diff.differentiationType}</Badge>
                                        <p className="leading-relaxed">{diff.explanation}</p>
                                    </div>
                                    {diff.warningMessage && (
                                        <Alert variant="destructive">
                                            <AlertTriangle className="h-4 w-4" />
                                            <AlertDescription>{diff.warningMessage}</AlertDescription>
                                        </Alert>
                                    )}
                                    <div className="bg-muted/50 rounded-lg p-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm font-semibold">Sustainability Score</span>
                                            <span className="text-2xl font-bold">{diff.sustainabilityScore}%</span>
                                        </div>
                                        <Progress value={diff.sustainabilityScore} className="h-2" />
                                    </div>
                                </CardContent>
                            </Card>
                        ) : (
                            <Alert>
                                <AlertDescription>Differentiation analysis not available.</AlertDescription>
                            </Alert>
                        )}
                    </TabsContent>

                    {/* Execution Tab */}
                    <TabsContent value="execution" className="space-y-6 mt-6">
                        {prd?.mvpScope?.length > 0 ? (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Clock className="h-5 w-5 text-indigo-500" />
                                        MVP Roadmap
                                    </CardTitle>
                                    <CardDescription>Prioritized features for the minimum viable product</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {prd.mvpScope.map((feature: any, idx: number) => (
                                            <div key={idx} className="flex items-start gap-3 p-3 rounded-lg border">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <h4 className="font-semibold">{feature.feature}</h4>
                                                        <Badge variant={
                                                            feature.priority === 'HIGH' ? 'default' :
                                                                feature.priority === 'MEDIUM' ? 'secondary' : 'outline'
                                                        }>
                                                            {feature.priority}
                                                        </Badge>
                                                        <Badge variant="outline">{feature.effort}</Badge>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs text-muted-foreground">Confidence:</span>
                                                        <Progress value={feature.confidence} className="h-1.5 flex-1 max-w-[100px]" />
                                                        <span className="text-xs font-semibold">{feature.confidence}%</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        ) : (
                            <Alert>
                                <AlertDescription>Execution roadmap not available.</AlertDescription>
                            </Alert>
                        )}

                        {project.costEstimate && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <DollarSign className="h-5 w-5 text-green-500" />
                                        Cost Estimate
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="bg-muted/50 rounded-lg p-4">
                                            <div className="text-sm text-muted-foreground mb-1">Engineering Time</div>
                                            <div className="text-2xl font-bold">
                                                {project.costEstimate.engineeringTimeMin || 0}-{project.costEstimate.engineeringTimeMax || 0} months
                                            </div>
                                        </div>
                                        <div className="bg-muted/50 rounded-lg p-4">
                                            <div className="text-sm text-muted-foreground mb-1">Estimated Cost</div>
                                            <div className="text-2xl font-bold">
                                                ${(project.costEstimate.totalCostMin || 0).toLocaleString()}-${(project.costEstimate.totalCostMax || 0).toLocaleString()}
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>
                </Tabs>

                {/* CTA Section */}
                <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 border-indigo-200 dark:border-indigo-800">
                    <CardContent className="pt-6">
                        <div className="text-center space-y-4">
                            <h3 className="text-2xl font-bold">Want to validate your own idea?</h3>
                            <p className="text-muted-foreground text-lg">
                                Get AI-powered analysis, competitive insights, and execution roadmaps for your startup.
                            </p>
                            <div className="flex gap-3 justify-center pt-2">
                                <Link href="/register">
                                    <Button size="lg" className="gap-2 text-lg px-8">
                                        Start Free Analysis
                                        <ExternalLink className="h-5 w-5" />
                                    </Button>
                                </Link>
                                <Link href="/showcase">
                                    <Button size="lg" variant="outline" className="text-lg px-8">
                                        Explore More Projects
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
