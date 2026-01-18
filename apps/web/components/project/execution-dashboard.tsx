'use client';

import { useState, useEffect } from 'react';
import { MilestoneCard } from '../execution/milestone-card';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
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
            fetchExecution(); // Refresh data to show new report if needed
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setGeneratingReport(false);
        }
    };

    const handleTaskUpdate = async (taskId: string, status: string) => {
        // Optimistic update
        const oldMilestones = JSON.parse(JSON.stringify(milestones));
        setMilestones(prev => prev.map((m: any) => ({
            ...m,
            tasks: m.tasks.map((t: any) => t.id === taskId ? { ...t, status } : t)
        })));

        try {
            const token = getToken();
            if (!token) return; // Should handle auth error better ideally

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
        return <div className="flex justify-center p-8"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="space-y-6">
                <div className="flex justify-between items-start">
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight">Execution Plan</h2>
                        <p className="text-muted-foreground">Turn your PRD into actionable sprints.</p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={handleGenerateReport} disabled={generatingReport} size="sm">
                            {generatingReport ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <TrendingUp className="mr-2 h-4 w-4" />}
                            Generate Weekly Report
                        </Button>
                        <Button variant="outline" onClick={() => toast.info("Manual creation coming soon")} size="sm">
                            <Plus className="mr-2 h-4 w-4" /> Add Milestone
                        </Button>
                        <Button onClick={handleGenerate} disabled={generating || milestones.length > 0} size="sm">
                            {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                            Generate from PRD
                        </Button>
                    </div>
                </div>

                {health && (
                    <div className="grid md:grid-cols-4 gap-4">
                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-sm font-medium">Status</p>
                                    {health.status === 'ON_TRACK' ? <CheckCircle className="h-4 w-4 text-green-500" /> :
                                        health.status === 'AT_RISK' ? <AlertTriangle className="h-4 w-4 text-amber-500" /> :
                                            <AlertTriangle className="h-4 w-4 text-red-500" />}
                                </div>
                                <div className="text-2xl font-bold">{health.status.replace('_', ' ')}</div>
                                <p className="text-xs text-muted-foreground">{health.message}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-sm font-medium mb-2">Total Tasks</div>
                                <div className="text-2xl font-bold">{health.total}</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-sm font-medium mb-2">Completed</div>
                                <div className="text-2xl font-bold">{health.completed}</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-sm font-medium mb-2">Blocked</div>
                                <div className="text-2xl font-bold text-red-500">{health.blocked}</div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {reports.length > 0 && (
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Weekly Progress Reports</h3>
                        <div className="grid md:grid-cols-2 gap-4">
                            {reports.filter((report, index, self) =>
                                index === self.findIndex((t) => (
                                    new Date(t.weekEnding).toLocaleDateString() === new Date(report.weekEnding).toLocaleDateString()
                                ))
                            ).map((report) => (
                                <Card key={report.id}>
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm font-medium">
                                            Week Ending {new Date(report.weekEnding).toLocaleDateString()}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4 text-sm">
                                        <div className="flex gap-4 text-muted-foreground">
                                            <span>✓ {report.tasksCompleted} Completed</span>
                                            <span>• {report.tasksPlanned} Planned</span>
                                        </div>
                                        <div>
                                            <div className="font-medium text-green-600 mb-1 flex items-center gap-1">
                                                <TrendingUp className="h-3 w-3" /> Wins
                                            </div>
                                            <ul className="list-disc list-inside text-muted-foreground pl-1">
                                                {report.wins.map((win: string, i: number) => (
                                                    <li key={i}>{win}</li>
                                                ))}
                                            </ul>
                                        </div>
                                        {report.blockers.length > 0 && (
                                            <div>
                                                <div className="font-medium text-red-600 mb-1 flex items-center gap-1">
                                                    <AlertTriangle className="h-3 w-3" /> Blockers
                                                </div>
                                                <ul className="list-disc list-inside text-muted-foreground pl-1">
                                                    {report.blockers.map((blocker: string, i: number) => (
                                                        <li key={i}>{blocker}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {milestones.length === 0 ? (
                    <div className="text-center py-12 border rounded-lg bg-muted/20">
                        <Wand2 className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                        <h3 className="text-lg font-medium">No Milestones Yet</h3>
                        <p className="text-muted-foreground mb-4 max-w-sm mx-auto">
                            Generate a plan from your PRD to get started with suggested milestones and tasks.
                        </p>
                        <Button onClick={handleGenerate} disabled={generating}>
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
        </div>
    );
}
