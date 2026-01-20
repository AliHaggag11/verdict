'use client';

import { useState, useEffect } from 'react';
import { MilestoneCard } from '../execution/milestone-card';
import { Button } from "@/components/ui/button";
import { Wand2, Plus, Loader2, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { api, getToken } from "@/lib/api";

interface ExecutionDashboardProps {
    projectId: string;
}

export function ExecutionDashboard({ projectId }: ExecutionDashboardProps) {
    const [milestones, setMilestones] = useState<any[]>([]);
    const [health, setHealth] = useState<any>(null);
    const [reports, setReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [generatingReport, setGeneratingReport] = useState(false);

    const fetchExecution = async () => {
        try {
            const token = getToken();
            if (!token) return;
            const res = await api<any>(`/projects/${projectId}/execution`, { token });
            if (res.success) {
                setMilestones(res.data.milestones || []);
            }

            const healthRes = await api<any>(`/projects/${projectId}/execution/health`, { token });
            if (healthRes.success) {
                if (healthRes.success) {
                    setHealth(healthRes.data);
                }

                const reportsRes = await api<any>(`/projects/${projectId}/execution/reports`, { token });
                if (reportsRes.success) {
                    setReports(reportsRes.data);
                }
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to fetch execution plan");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExecution();
    }, [projectId]);

    const handleGenerate = async () => {
        setGenerating(true);
        try {
            const token = getToken();
            if (!token) throw new Error("Authentication required");

            const res = await api<any>(`/projects/${projectId}/execution/generate`, {
                method: 'POST',
                token
            });

            if (!res.success) throw new Error(res.error || 'Failed to generate');

            toast.success("Execution plan generated!");
            fetchExecution();
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setGenerating(false);
        }
    };

    const handleGenerateReport = async () => {
        setGeneratingReport(true);
        try {
            const token = getToken();
            if (!token) return;

            const res = await api<any>(`/projects/${projectId}/execution/report`, {
                method: 'POST',
                token
            });

            if (!res.success) throw new Error(res.error || 'Failed to generate report');

            toast.success("Weekly report generated!");
            fetchExecution();
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setGeneratingReport(false);
        }
    };

    const handleTaskUpdate = async (taskId: string, status: string) => {
        const oldMilestones = JSON.parse(JSON.stringify(milestones));
        setMilestones(prev => prev.map((m: any) => ({
            ...m,
            tasks: m.tasks.map((t: any) => t.id === taskId ? { ...t, status } : t)
        })));

        try {
            const token = getToken();
            if (!token) return;

            const res = await api(`/tasks/${taskId}`, {
                method: 'PATCH',
                body: { status },
                token
            });
            if (!res.success) throw new Error();
        } catch (error) {
            setMilestones(oldMilestones);
            toast.error("Failed to update task");
        }
    };

    if (loading) {
        return <div className="flex justify-center p-8"><Loader2 className="animate-spin h-8 w-8 text-muted-foreground" /></div>;
    }

    return (
        <div className="space-y-8">
            {/* Header - Brutalist */}
            <div className="flex justify-between items-start border-b border-border pb-6">
                <div>
                    <h2 className="text-xl font-black uppercase tracking-tight">Execution Plan</h2>
                    <p className="text-sm text-muted-foreground font-mono uppercase tracking-wider mt-1">Turn your PRD into actionable sprints.</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        onClick={handleGenerateReport}
                        disabled={generatingReport}
                        className="gap-2 font-mono uppercase tracking-widest text-xs border-border hover:bg-foreground hover:text-background"
                    >
                        {generatingReport ? <Loader2 className="h-4 w-4 animate-spin" /> : <TrendingUp className="h-4 w-4" />}
                        Generate Weekly Report
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => toast.info("Manual creation coming soon")}
                        className="gap-2 font-mono uppercase tracking-widest text-xs border-border hover:bg-foreground hover:text-background"
                    >
                        <Plus className="h-4 w-4" />
                        Add Milestone
                    </Button>
                    <Button
                        onClick={handleGenerate}
                        disabled={generating || milestones.length > 0}
                        className="gap-2 font-mono uppercase tracking-widest text-xs bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background"
                    >
                        {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                        Generate from PRD
                    </Button>
                </div>
            </div>

            {/* Health Metrics - Brutalist Grid */}
            {health && (
                <div className="grid md:grid-cols-4 gap-0 border border-border">
                    <div className="p-6 border-r border-border">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Status</p>
                            {health.status === 'ON_TRACK' ? <CheckCircle className="h-4 w-4 text-proceed" /> :
                                health.status === 'AT_RISK' ? <AlertTriangle className="h-4 w-4 text-yellow-500" /> :
                                    <AlertTriangle className="h-4 w-4 text-destructive" />}
                        </div>
                        <p className={`text-2xl font-light font-mono uppercase ${health.status === 'ON_TRACK' ? 'text-proceed' : health.status === 'AT_RISK' ? 'text-yellow-500' : 'text-destructive'}`}>
                            {health.status.replace('_', ' ')}
                        </p>
                        <p className="text-xs text-muted-foreground font-mono mt-2">{health.message}</p>
                    </div>
                    <div className="p-6 border-r border-border">
                        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Total Tasks</p>
                        <p className="text-4xl font-light font-mono">{health.total}</p>
                    </div>
                    <div className="p-6 border-r border-border">
                        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Completed</p>
                        <p className="text-4xl font-light font-mono text-proceed">{health.completed}</p>
                    </div>
                    <div className="p-6">
                        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Blocked</p>
                        <p className="text-4xl font-light font-mono text-destructive">{health.blocked}</p>
                    </div>
                </div>
            )}

            {/* Weekly Reports - Brutalist */}
            {reports.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-lg font-black uppercase">Weekly Progress Reports</h3>
                    <div className="grid md:grid-cols-2 gap-0 border border-border">
                        {reports.filter((report, index, self) =>
                            index === self.findIndex((t) => (
                                new Date(t.weekEnding).toLocaleDateString() === new Date(report.weekEnding).toLocaleDateString()
                            ))
                        ).map((report, idx) => (
                            <div key={report.id} className={`p-6 ${idx % 2 === 0 ? 'border-r border-border' : ''} ${idx < reports.length - 2 ? 'border-b border-border' : ''}`}>
                                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-4">
                                    Week Ending {new Date(report.weekEnding).toLocaleDateString()}
                                </p>
                                <div className="flex gap-6 font-mono text-sm mb-4">
                                    <span className="text-proceed">✓ {report.tasksCompleted} Completed</span>
                                    <span className="text-muted-foreground">• {report.tasksPlanned} Planned</span>
                                </div>
                                <div className="mb-4">
                                    <div className="flex items-center gap-2 text-proceed text-xs font-mono uppercase tracking-wider mb-2">
                                        <TrendingUp className="h-3 w-3" /> Wins
                                    </div>
                                    <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 pl-1">
                                        {report.wins.map((win: string, i: number) => (
                                            <li key={i}>{win}</li>
                                        ))}
                                    </ul>
                                </div>
                                {report.blockers.length > 0 && (
                                    <div>
                                        <div className="flex items-center gap-2 text-destructive text-xs font-mono uppercase tracking-wider mb-2">
                                            <AlertTriangle className="h-3 w-3" /> Blockers
                                        </div>
                                        <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 pl-1">
                                            {report.blockers.map((blocker: string, i: number) => (
                                                <li key={i}>{blocker}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Milestones */}
            {milestones.length === 0 ? (
                <div className="border border-dashed border-border p-16 text-center">
                    <Wand2 className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
                    <h3 className="text-lg font-black uppercase mb-2">No Milestones Yet</h3>
                    <p className="text-muted-foreground font-mono text-sm mb-8 max-w-sm mx-auto">
                        Generate a plan from your PRD to get started with suggested milestones and tasks.
                    </p>
                    <Button
                        onClick={handleGenerate}
                        disabled={generating}
                        className="gap-2 font-mono uppercase tracking-widest bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background"
                    >
                        {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Generate Plan"}
                    </Button>
                </div>
            ) : (
                <div className="grid gap-6">
                    {milestones.map(m => (
                        <MilestoneCard key={m.id} milestone={m} onTaskUpdate={handleTaskUpdate} />
                    ))}
                </div>
            )}
        </div>
    );
}
