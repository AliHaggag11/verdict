"use client";

import { useState, useEffect } from "react";
import {
    Users,
    MessageSquare,
    ClipboardList,
    Plus,
    Share2,
    CheckCircle2,
    Loader2,
    Brain,
    PieChart,
    Search,
    ExternalLink,
    Quote,
    RefreshCw,
    Check,
    ArrowLeft,
    Calendar,
    Globe,
    BarChart3,
    ListFilter
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { api, getToken } from "@/lib/api";
import { SurveyBuilder } from "./survey-builder";
import { toast } from "sonner";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from 'recharts';

interface Theme {
    id: string;
    name: string;
    description: string;
    sentiment: number;
    mentions: number;
    quotes: any;
    extractedAt: string;
}

interface Survey {
    id: string;
    title: string;
    description: string;
    _count: { responses: number };
    isActive: boolean;
    createdAt: string;
    questions: any[];
}

export function ResearchDashboard({ projectId }: { projectId: string }) {
    const [data, setData] = useState<{ themes: Theme[], surveys: Survey[] } | null>(null);
    const [loading, setLoading] = useState(true);
    const [showBuilder, setShowBuilder] = useState(false);
    const [selectedSurvey, setSelectedSurvey] = useState<Survey | null>(null);
    const [responses, setResponses] = useState<any[]>([]);
    const [analytics, setAnalytics] = useState<any>(null);
    const [loadingResponses, setLoadingResponses] = useState(false);
    const [transcript, setTranscript] = useState("");
    const [analyzing, setAnalyzing] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const fetchData = async () => {
        const token = getToken();
        if (!token) return;

        const response = await api<{ themes: Theme[], surveys: Survey[] }>(`/projects/${projectId}/research`, { token });
        if (response.success && response.data) {
            setData(response.data);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [projectId]);

    const handleAnalyzeTranscript = async () => {
        if (!transcript) return;
        setAnalyzing(true);
        const token = getToken();
        if (!token) return;

        const response = await api(`/projects/${projectId}/research/analyze-transcript`, {
            method: "POST",
            token,
            body: { transcript }
        });

        if (response.success) {
            toast.success("Transcript analyzed and themes extracted!");
            setTranscript("");
            fetchData();
        }
        setAnalyzing(false);
    };

    const copySurveyLink = (surveyId: string) => {
        const url = `${window.location.origin}/public/surveys/${surveyId}`;
        navigator.clipboard.writeText(url);
        setCopiedId(surveyId);
        toast.success("Survey link copied to clipboard!");
        setTimeout(() => setCopiedId(null), 2000);
    };

    const fetchSurveyDetails = async (survey: Survey) => {
        setSelectedSurvey(survey);
        setLoadingResponses(true);
        const token = getToken();
        if (!token) return;

        try {
            const [respData, analData] = await Promise.all([
                api<any[]>(`/projects/${projectId}/surveys/${survey.id}/responses`, { token }),
                api<any>(`/projects/${projectId}/surveys/${survey.id}/analytics`, { token })
            ]);

            if (respData.success) setResponses(respData.data || []);
            if (analData.success) setAnalytics(analData.data || null);
        } catch (error) {
            toast.error("Failed to load survey details");
        } finally {
            setLoadingResponses(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (showBuilder) {
        return <SurveyBuilder projectId={projectId} onComplete={() => { setShowBuilder(false); fetchData(); }} />;
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-semibold">User Research Hub</h2>
                    <p className="text-sm text-muted-foreground">Analyze interviews and collect user feedback</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={fetchData} className="gap-2">
                        <RefreshCw className="h-4 w-4" /> Refresh
                    </Button>
                    <Button size="sm" onClick={() => setShowBuilder(true)} className="gap-2">
                        <Plus className="h-4 w-4" /> New Survey
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="themes" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="themes" className="gap-2">
                        <Brain className="h-4 w-4" /> Key Themes
                    </TabsTrigger>
                    <TabsTrigger value="surveys" className="gap-2">
                        <ClipboardList className="h-4 w-4" /> Surveys
                    </TabsTrigger>
                    <TabsTrigger value="interviews" className="gap-2">
                        <MessageSquare className="h-4 w-4" /> Interview Analysis
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="themes" className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                        {data?.themes.length === 0 ? (
                            <Card className="col-span-2 border-dashed bg-muted/30">
                                <CardContent className="py-12 text-center">
                                    <Brain className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
                                    <p className="text-muted-foreground">No themes extracted yet. Paste an interview transcript to get started.</p>
                                </CardContent>
                            </Card>
                        ) : (
                            data?.themes.map((theme) => (
                                <Card key={theme.id} className="overflow-hidden">
                                    <CardHeader className="pb-2">
                                        <div className="flex justify-between items-start">
                                            <CardTitle className="text-lg">{theme.name}</CardTitle>
                                            <Badge variant={theme.sentiment > 0 ? "default" : theme.sentiment < -0.3 ? "destructive" : "secondary"}>
                                                {theme.sentiment > 0.3 ? "Positive" : theme.sentiment < -0.3 ? "Critical" : "Neutral"}
                                            </Badge>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <p className="text-sm text-muted-foreground">{theme.description}</p>
                                        <div className="space-y-2">
                                            {theme.quotes && (theme.quotes as any[]).map((q, i) => (
                                                <div key={i} className="bg-muted/50 p-3 rounded-lg text-sm italic relative">
                                                    <Quote className="h-3 w-3 absolute -top-1 -left-1 text-primary/40" />
                                                    "{q.text}"
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                                            <span>Mentioned in {theme.mentions} interviews</span>
                                            <span>{new Date(theme.extractedAt).toLocaleDateString()}</span>
                                        </div>
                                    </CardContent>
                                    <Progress value={(theme.sentiment + 1) * 50} className="h-1 rounded-none bg-muted" />
                                </Card>
                            ))
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="surveys" className="space-y-4">
                    {selectedSurvey ? (
                        <SurveyDetail
                            survey={selectedSurvey}
                            responses={responses}
                            analytics={analytics}
                            loading={loadingResponses}
                            onBack={() => {
                                setSelectedSurvey(null);
                                setAnalytics(null);
                            }}
                        />
                    ) : (
                        <div className="grid gap-4">
                            {data?.surveys.length === 0 ? (
                                <Card className="border-dashed bg-muted/30">
                                    <CardContent className="py-12 text-center">
                                        <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
                                        <p className="text-muted-foreground mb-4">No surveys created for this project.</p>
                                        <Button variant="outline" onClick={() => setShowBuilder(true)}>Create Your First Survey</Button>
                                    </CardContent>
                                </Card>
                            ) : (
                                data?.surveys.map((survey) => (
                                    <Card key={survey.id}>
                                        <CardContent className="py-4 flex items-center justify-between">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-medium">{survey.title}</h3>
                                                    {survey.isActive && <Badge variant="outline" className="text-[10px] text-green-600 border-green-200 bg-green-50">Active</Badge>}
                                                </div>
                                                <p className="text-xs text-muted-foreground truncate max-w-md">{survey.description}</p>
                                            </div>
                                            <div className="flex items-center gap-8">
                                                <div className="text-center">
                                                    <div className="text-xl font-bold">{survey._count.responses}</div>
                                                    <div className="text-[10px] uppercase text-muted-foreground">Responses</div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="secondary"
                                                        size="sm"
                                                        onClick={() => fetchSurveyDetails(survey)}
                                                        className="gap-2"
                                                    >
                                                        <BarChart3 className="h-4 w-4" /> View Insights
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => copySurveyLink(survey.id)}
                                                        className="gap-2 min-w-[100px]"
                                                    >
                                                        {copiedId === survey.id ? (
                                                            <>
                                                                <Check className="h-4 w-4 text-green-500" />
                                                                Copied!
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Share2 className="h-4 w-4" />
                                                                Copy Link
                                                            </>
                                                        )}
                                                    </Button>
                                                    <Button variant="outline" size="sm" asChild>
                                                        <a href={`/public/surveys/${survey.id}`} target="_blank" className="gap-2">
                                                            <ExternalLink className="h-4 w-4" /> Preview
                                                        </a>
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))
                            )}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="interviews" className="space-y-4">
                    <Card className="border-primary/20 bg-primary/5">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2 text-primary">
                                <Brain className="h-5 w-5" />
                                AI Transcript Synthesis
                            </CardTitle>
                            <CardDescription>
                                Paste your interview transcripts below. Verdict AI will extract recurring patterns,
                                user pain points, and sentiment to help you validate your idea.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Textarea
                                placeholder="Paster your transcript here... (e.g. 'I was talking to a potential customer and they said...')"
                                value={transcript}
                                onChange={(e) => setTranscript(e.target.value)}
                                className="min-h-[200px] font-mono text-sm"
                            />
                            <div className="flex justify-end">
                                <Button onClick={handleAnalyzeTranscript} disabled={analyzing || !transcript} className="gap-2">
                                    {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
                                    Analyze & Extract Themes
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
export function SurveyDetail({ survey, responses, analytics, loading, onBack }: { survey: Survey, responses: any[], analytics: any, loading: boolean, onBack: () => void }) {
    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#f97316', '#eab308'];

    return (
        <div className="space-y-6">
            <Button variant="ghost" size="sm" onClick={onBack} className="gap-2 -ml-2 text-muted-foreground hover:text-primary">
                <ArrowLeft className="h-4 w-4" /> Back to Surveys
            </Button>

            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold">{survey.title}</h2>
                    <p className="text-muted-foreground">{survey.description}</p>
                </div>
                <div className="text-right flex gap-8">
                    <div>
                        <div className="text-3xl font-bold text-primary">{responses.length}</div>
                        <div className="text-[10px] uppercase text-muted-foreground font-semibold tracking-wider">Responses</div>
                    </div>
                </div>
            </div>

            <Tabs defaultValue="overview" className="space-y-4">
                <TabsList className="bg-background border">
                    <TabsTrigger value="overview" className="gap-2">
                        <PieChart className="h-4 w-4" /> Results Overview
                    </TabsTrigger>
                    <TabsTrigger value="responses" className="gap-2">
                        <ListFilter className="h-4 w-4" /> Individual Responses
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                    {analytics?.aiSummary ? (
                        <Card className="border-primary/20 bg-primary/5">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                                    <Brain className="h-4 w-4 text-primary" /> AI Synthesis
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-sm leading-relaxed text-muted-foreground">
                                    {analytics.aiSummary.summary}
                                </p>
                                <div className="grid md:grid-cols-3 gap-3">
                                    {analytics.aiSummary.takeaways.map((takeaway: string, i: number) => (
                                        <div key={i} className="bg-background p-3 rounded-lg border text-xs font-medium flex gap-2">
                                            <div className="h-4 w-4 rounded-full bg-primary/10 text-primary flex-shrink-0 flex items-center justify-center font-bold">{i + 1}</div>
                                            {takeaway}
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        <Card className="border-dashed bg-muted/30">
                            <CardContent className="py-6 flex items-center gap-4">
                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                    <Brain className="h-5 w-5 text-primary opacity-50" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-semibold">AI Synthesis is warming up...</h4>
                                    <p className="text-xs text-muted-foreground">Collect at least 3 responses to unlock AI-powered summaries and key takeaways.</p>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    <div className="grid md:grid-cols-2 gap-6">
                        {analytics?.questions?.map((q: any, i: number) => (
                            <Card key={i} className="overflow-hidden">
                                <CardHeader className="pb-2">
                                    <div className="flex justify-between items-start gap-4">
                                        <CardTitle className="text-sm font-medium leading-tight">
                                            {i + 1}. {q.question}
                                        </CardTitle>
                                        <Badge variant="secondary" className="text-[10px] shrink-0 uppercase">
                                            {q.type.replace('-', ' ')}
                                        </Badge>
                                    </div>
                                    {q.type === 'rating' && (
                                        <div className="flex items-center gap-1 mt-1">
                                            <div className="text-xs font-bold text-primary">Avg: {q.average}</div>
                                            <div className="flex gap-0.5">
                                                {[1, 2, 3, 4, 5].map(n => (
                                                    <div key={n} className={`h-1.5 w-3 rounded-full ${n <= Math.round(q.average) ? 'bg-primary' : 'bg-muted'}`} />
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </CardHeader>
                                <CardContent className="pt-0">
                                    {(q.type === 'multiple-choice' || q.type === 'rating') ? (
                                        <div className="h-[200px] w-full mt-4">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={q.data} layout="vertical" margin={{ left: 0, right: 30 }}>
                                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} strokeOpacity={0.1} />
                                                    <XAxis type="number" hide />
                                                    <YAxis
                                                        dataKey="name"
                                                        type="category"
                                                        width={100}
                                                        tick={{ fontSize: 10 }}
                                                        className="text-muted-foreground"
                                                    />
                                                    <Tooltip
                                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                                    />
                                                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                                                        {q.data.map((_: any, index: number) => (
                                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                        ))}
                                                    </Bar>
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    ) : (
                                        <div className="bg-muted/30 rounded-lg p-6 text-center text-xs text-muted-foreground border-dashed border">
                                            Text responses are summarized in the AI Synthesis above or can be viewed in the Individual Responses tab.
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="responses" className="space-y-4">
                    {responses.length === 0 ? (
                        <Card className="border-dashed bg-muted/30">
                            <CardContent className="py-12 text-center">
                                <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
                                <p className="text-muted-foreground">No responses yet for this survey.</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            {responses.map((resp, idx) => (
                                <Card key={resp.id} className="transition-all hover:border-primary/30">
                                    <CardHeader className="py-3 bg-muted/30 flex flex-row items-center justify-between space-y-0">
                                        <Badge variant="outline" className="text-[10px] font-bold"># {responses.length - idx}</Badge>
                                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                            <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(resp.createdAt).toLocaleDateString()}</span>
                                            {resp.metadata?.browser && <span className="flex items-center gap-1 uppercase"><Globe className="h-3 w-3" /> {resp.metadata.browser}</span>}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="py-4 space-y-4">
                                        {Object.entries(resp.answers || {}).map(([qId, answer]: [string, any], aIdx) => {
                                            const questionText = survey.questions.find((q: any) => q.id === qId)?.question || qId;
                                            return (
                                                <div key={aIdx} className="space-y-1">
                                                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">{questionText}</p>
                                                    <div className="text-sm bg-muted/20 p-2 rounded border-l-2 border-primary/30">
                                                        {typeof answer === 'object' ? JSON.stringify(answer) : String(answer)}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
