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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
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
        <div className="space-y-8">
            {/* Header - Brutalist */}
            <div className="flex items-center justify-between border-b border-border pb-6">
                <div>
                    <h2 className="text-xl font-black uppercase tracking-tight">User Research Hub</h2>
                    <p className="text-sm text-muted-foreground font-mono uppercase tracking-wider mt-1">Analyze interviews and collect user feedback</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        onClick={fetchData}
                        className="gap-2 font-mono uppercase tracking-widest text-xs border-border hover:bg-foreground hover:text-background"
                    >
                        <RefreshCw className="h-4 w-4" /> Refresh
                    </Button>
                    <Button
                        onClick={() => setShowBuilder(true)}
                        className="gap-2 font-mono uppercase tracking-widest text-xs bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background"
                    >
                        <Plus className="h-4 w-4" /> New Survey
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="themes" className="space-y-6">
                <TabsList className="bg-transparent border border-border p-0 h-auto">
                    <TabsTrigger value="themes" className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-6 py-3 border-r border-border">
                        <Brain className="h-4 w-4" /> Key Themes
                    </TabsTrigger>
                    <TabsTrigger value="surveys" className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-6 py-3 border-r border-border">
                        <ClipboardList className="h-4 w-4" /> Surveys
                    </TabsTrigger>
                    <TabsTrigger value="interviews" className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-6 py-3">
                        <MessageSquare className="h-4 w-4" /> Interview Analysis
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="themes" className="space-y-6">
                    {data?.themes.length === 0 ? (
                        <div className="border border-dashed border-border p-16 text-center">
                            <Brain className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
                            <p className="text-muted-foreground font-mono uppercase tracking-wider text-sm">No themes extracted yet. Paste an interview transcript to get started.</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 gap-0 border border-border">
                            {data?.themes.map((theme, idx) => (
                                <div key={theme.id} className={`p-6 ${idx % 2 === 0 ? 'border-r border-border' : ''} ${idx < (data?.themes.length || 0) - 2 ? 'border-b border-border' : ''}`}>
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-black uppercase">{theme.name}</h3>
                                        <span className={`px-3 py-1 text-xs font-mono uppercase tracking-wider border ${theme.sentiment > 0.3 ? "border-proceed text-proceed" : theme.sentiment < -0.3 ? "border-destructive text-destructive" : "border-muted-foreground text-muted-foreground"}`}>
                                            {theme.sentiment > 0.3 ? "Positive" : theme.sentiment < -0.3 ? "Critical" : "Neutral"}
                                        </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-4">{theme.description}</p>
                                    <div className="space-y-2 mb-4">
                                        {theme.quotes && (theme.quotes as any[]).map((q, i) => (
                                            <div key={i} className="bg-muted/30 p-4 text-sm italic relative border-l-2 border-destructive">
                                                <Quote className="h-3 w-3 absolute top-2 left-2 text-muted-foreground/40" />
                                                <span className="pl-4">"{q.text}"</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
                                        <span>Mentioned in {theme.mentions} interviews</span>
                                        <span>{new Date(theme.extractedAt).toLocaleDateString()}</span>
                                    </div>
                                    <Progress value={(theme.sentiment + 1) * 50} className="h-1 mt-4 rounded-none" />
                                </div>
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="surveys" className="space-y-6">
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
                        <>
                            {data?.surveys.length === 0 ? (
                                <div className="border border-dashed border-border p-16 text-center">
                                    <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
                                    <p className="text-muted-foreground font-mono uppercase tracking-wider text-sm mb-8">No surveys created for this project.</p>
                                    <Button
                                        variant="outline"
                                        onClick={() => setShowBuilder(true)}
                                        className="font-mono uppercase tracking-widest text-xs border-border hover:bg-foreground hover:text-background"
                                    >
                                        Create Your First Survey
                                    </Button>
                                </div>
                            ) : (
                                <div className="border border-border">
                                    {data?.surveys.map((survey, idx) => (
                                        <div key={survey.id} className={`p-6 flex items-center justify-between ${idx < (data?.surveys.length || 0) - 1 ? 'border-b border-border' : ''}`}>
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-3">
                                                    <h3 className="font-black uppercase">{survey.title}</h3>
                                                    {survey.isActive && (
                                                        <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-proceed border border-proceed">Active</span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-muted-foreground font-mono truncate max-w-md">{survey.description}</p>
                                            </div>
                                            <div className="flex items-center gap-8">
                                                <div className="text-center">
                                                    <div className="text-2xl font-light font-mono">{survey._count.responses}</div>
                                                    <div className="text-[10px] uppercase font-mono text-muted-foreground tracking-wider">Responses</div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="outline"
                                                        onClick={() => fetchSurveyDetails(survey)}
                                                        className="gap-2 font-mono uppercase tracking-widest text-xs border-border hover:bg-foreground hover:text-background"
                                                    >
                                                        <BarChart3 className="h-4 w-4" /> View Insights
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        onClick={() => copySurveyLink(survey.id)}
                                                        className="gap-2 font-mono uppercase tracking-widest text-xs min-w-[100px] hover:bg-foreground hover:text-background"
                                                    >
                                                        {copiedId === survey.id ? (
                                                            <>
                                                                <Check className="h-4 w-4 text-proceed" />
                                                                Copied!
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Share2 className="h-4 w-4" />
                                                                Copy Link
                                                            </>
                                                        )}
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        asChild
                                                        className="gap-2 font-mono uppercase tracking-widest text-xs border-border hover:bg-foreground hover:text-background"
                                                    >
                                                        <a href={`/public/surveys/${survey.id}`} target="_blank">
                                                            <ExternalLink className="h-4 w-4" /> Preview
                                                        </a>
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </TabsContent>

                <TabsContent value="interviews" className="space-y-6">
                    <div className="border border-destructive">
                        <div className="p-6 border-b border-destructive flex items-center gap-3">
                            <Brain className="h-5 w-5 text-destructive" />
                            <h3 className="text-base font-black uppercase">AI Transcript Synthesis</h3>
                        </div>
                        <div className="p-6">
                            <p className="text-sm text-muted-foreground font-mono mb-6">
                                Paste your interview transcripts below. Verdict AI will extract recurring patterns,
                                user pain points, and sentiment to help you validate your idea.
                            </p>
                            <Textarea
                                placeholder="Paste your transcript here... (e.g. 'I was talking to a potential customer and they said...')"
                                value={transcript}
                                onChange={(e) => setTranscript(e.target.value)}
                                className="min-h-[200px] font-mono text-sm bg-transparent border-border focus:border-destructive rounded-none"
                            />
                            <div className="flex justify-end mt-4">
                                <Button
                                    onClick={handleAnalyzeTranscript}
                                    disabled={analyzing || !transcript}
                                    className="gap-2 font-mono uppercase tracking-widest text-xs bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background"
                                >
                                    {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
                                    Analyze & Extract Themes
                                </Button>
                            </div>
                        </div>
                    </div>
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

    const COLORS = ['hsl(var(--destructive))', 'hsl(var(--proceed))', '#f97316', '#eab308', '#6366f1', '#a855f7'];

    return (
        <div className="space-y-8">
            <Button
                variant="ghost"
                onClick={onBack}
                className="gap-2 -ml-2 text-muted-foreground hover:text-foreground font-mono uppercase tracking-wider text-xs"
            >
                <ArrowLeft className="h-4 w-4" /> Back to Surveys
            </Button>

            <div className="flex items-center justify-between border-b border-border pb-6">
                <div>
                    <h2 className="text-2xl font-black uppercase">{survey.title}</h2>
                    <p className="text-muted-foreground font-mono text-sm mt-1">{survey.description}</p>
                </div>
                <div className="text-center">
                    <div className="text-4xl font-light font-mono text-destructive">{responses.length}</div>
                    <div className="text-[10px] uppercase font-mono text-muted-foreground tracking-widest">Responses</div>
                </div>
            </div>

            <Tabs defaultValue="overview" className="space-y-6">
                <TabsList className="bg-transparent border border-border p-0 h-auto">
                    <TabsTrigger value="overview" className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-6 py-3 border-r border-border">
                        <PieChart className="h-4 w-4" /> Results Overview
                    </TabsTrigger>
                    <TabsTrigger value="responses" className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-6 py-3">
                        <ListFilter className="h-4 w-4" /> Individual Responses
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                    {analytics?.aiSummary ? (
                        <div className="border border-destructive">
                            <div className="p-6 border-b border-destructive flex items-center gap-3">
                                <Brain className="h-4 w-4 text-destructive" />
                                <h3 className="text-sm font-black uppercase">AI Synthesis</h3>
                            </div>
                            <div className="p-6">
                                <p className="text-sm leading-relaxed text-muted-foreground mb-6">
                                    {analytics.aiSummary.summary}
                                </p>
                                <div className="grid md:grid-cols-3 gap-0 border border-border">
                                    {analytics.aiSummary.takeaways.map((takeaway: string, i: number) => (
                                        <div key={i} className={`p-4 flex gap-3 ${i < analytics.aiSummary.takeaways.length - 1 ? 'border-r border-border' : ''}`}>
                                            <div className="h-6 w-6 flex-shrink-0 flex items-center justify-center bg-destructive/10 text-destructive font-mono font-bold text-xs">{i + 1}</div>
                                            <span className="text-sm">{takeaway}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="border border-dashed border-border p-8 flex items-center gap-4">
                            <div className="h-12 w-12 flex items-center justify-center bg-muted">
                                <Brain className="h-6 w-6 text-muted-foreground opacity-50" />
                            </div>
                            <div>
                                <h4 className="text-sm font-black uppercase">AI Synthesis is warming up...</h4>
                                <p className="text-xs text-muted-foreground font-mono">Collect at least 3 responses to unlock AI-powered summaries and key takeaways.</p>
                            </div>
                        </div>
                    )}

                    <div className="grid md:grid-cols-2 gap-0 border border-border">
                        {analytics?.questions?.map((q: any, i: number) => (
                            <div key={i} className={`p-6 ${i % 2 === 0 ? 'border-r border-border' : ''} ${i < analytics.questions.length - 2 ? 'border-b border-border' : ''}`}>
                                <div className="flex justify-between items-start gap-4 mb-4">
                                    <h4 className="text-sm font-black uppercase leading-tight">
                                        {i + 1}. {q.question}
                                    </h4>
                                    <span className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider border border-border shrink-0">
                                        {q.type.replace('-', ' ')}
                                    </span>
                                </div>
                                {q.type === 'rating' && (
                                    <div className="flex items-center gap-2 mb-4">
                                        <span className="text-sm font-mono font-bold text-destructive">Avg: {q.average}</span>
                                        <div className="flex gap-0.5">
                                            {[1, 2, 3, 4, 5].map(n => (
                                                <div key={n} className={`h-2 w-4 ${n <= Math.round(q.average) ? 'bg-destructive' : 'bg-muted'}`} />
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {(q.type === 'multiple-choice' || q.type === 'rating') ? (
                                    <div className="h-[200px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={q.data} layout="vertical" margin={{ left: 0, right: 30 }}>
                                                <CartesianGrid strokeDasharray="3 3" horizontal={false} strokeOpacity={0.1} />
                                                <XAxis type="number" hide />
                                                <YAxis
                                                    dataKey="name"
                                                    type="category"
                                                    width={100}
                                                    tick={{ fontSize: 10, fontFamily: 'monospace' }}
                                                />
                                                <Tooltip
                                                    contentStyle={{ borderRadius: '0', border: '1px solid hsl(var(--border))', fontFamily: 'monospace' }}
                                                />
                                                <Bar dataKey="value" radius={[0, 0, 0, 0]}>
                                                    {q.data.map((_: any, index: number) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <div className="bg-muted/30 p-6 text-center text-xs text-muted-foreground border border-dashed border-border font-mono">
                                        Text responses are summarized in the AI Synthesis above or can be viewed in the Individual Responses tab.
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="responses" className="space-y-4">
                    {responses.length === 0 ? (
                        <div className="border border-dashed border-border p-16 text-center">
                            <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
                            <p className="text-muted-foreground font-mono uppercase tracking-wider text-sm">No responses yet for this survey.</p>
                        </div>
                    ) : (
                        <div className="border border-border">
                            {responses.map((resp, idx) => (
                                <div key={resp.id} className={`${idx < responses.length - 1 ? 'border-b border-border' : ''}`}>
                                    <div className="p-4 bg-muted/30 flex items-center justify-between border-b border-border">
                                        <span className="px-2 py-1 text-xs font-mono font-bold border border-border">#{responses.length - idx}</span>
                                        <div className="flex items-center gap-4 text-xs text-muted-foreground font-mono">
                                            <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(resp.createdAt).toLocaleDateString()}</span>
                                            {resp.metadata?.browser && <span className="flex items-center gap-1 uppercase"><Globe className="h-3 w-3" /> {resp.metadata.browser}</span>}
                                        </div>
                                    </div>
                                    <div className="p-6 space-y-4">
                                        {Object.entries(resp.answers || {}).map(([qId, answer]: [string, any], aIdx) => {
                                            const questionText = survey.questions.find((q: any) => q.id === qId)?.question || qId;
                                            return (
                                                <div key={aIdx} className="space-y-2">
                                                    <p className="text-[10px] uppercase font-mono font-bold text-muted-foreground tracking-widest">{questionText}</p>
                                                    <div className="text-sm bg-muted/20 p-3 border-l-2 border-destructive">
                                                        {typeof answer === 'object' ? JSON.stringify(answer) : String(answer)}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
