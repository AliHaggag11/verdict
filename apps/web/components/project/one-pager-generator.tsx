'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, Wand2, Save, Printer } from "lucide-react";
import { toast } from "sonner";
import { api, getToken } from "@/lib/api";
import { Textarea } from "@/components/ui/textarea";

interface OnePager {
    id: string;
    headline: string;
    problem: string;
    solution: string;
    market: string;
    traction: string;
    team: string;
    ask: string;
}

interface OnePagerGeneratorProps {
    projectId: string;
}

export function OnePagerGenerator({ projectId }: OnePagerGeneratorProps) {
    const [onePager, setOnePager] = useState<OnePager | null>(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchOnePager();
    }, [projectId]);

    const fetchOnePager = async () => {
        try {
            const token = getToken();
            if (!token) return;
            const res = await api<OnePager>(`/projects/${projectId}/one-pager`, { token });
            if (res.success && res.data) {
                setOnePager(res.data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerate = async () => {
        setGenerating(true);
        try {
            const token = getToken();
            if (!token) return;

            const res = await api<OnePager>(`/projects/${projectId}/one-pager/generate`, {
                method: 'POST',
                token
            });

            if (!res.success) throw new Error(res.error || 'Failed to generate');

            setOnePager(res.data || null);
            toast.success("Executive summary generated!");
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setGenerating(false);
        }
    };

    const handleSave = async () => {
        if (!onePager) return;
        setSaving(true);
        try {
            const token = getToken();
            const res = await api<OnePager>(`/one-pagers/${onePager.id}`, {
                method: 'PATCH',
                body: { ...onePager },
                token: token || undefined
            });

            if (!res.success) throw new Error('Failed to save');
            toast.success("Changes saved!");
        } catch (error) {
            toast.error("Failed to save changes");
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (field: keyof OnePager, value: string) => {
        if (!onePager) return;
        setOnePager({ ...onePager, [field]: value });
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading) return <div className="p-8"><Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" /></div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-start print:hidden">
                <div>
                    <h2 className="text-2xl font-semibold tracking-tight">Executive Summary</h2>
                    <p className="text-muted-foreground">A single-page overview for investor intros.</p>
                </div>
                <div className="flex gap-2">
                    {onePager && (
                        <>
                            <Button variant="outline" onClick={handleSave} disabled={saving}>
                                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                Save Changes
                            </Button>
                            <Button variant="outline" onClick={handlePrint}>
                                <Printer className="mr-2 h-4 w-4" /> Print / PDF
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {!onePager ? (
                <div className="text-center py-24 border rounded-lg bg-muted/20 print:hidden">
                    <h3 className="text-xl font-medium mb-2">Create One-Pager</h3>
                    <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                        Generate a concise executive summary condensing your problem, solution, and ask.
                    </p>
                    <Button onClick={handleGenerate} disabled={generating} size="lg">
                        {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                        Generate Summary
                    </Button>
                </div>
            ) : (
                <div className="mx-auto max-w-[210mm] bg-white shadow-lg p-10 min-h-[297mm] print:shadow-none print:p-0">
                    <div className="mb-8 border-b pb-4">
                        <input
                            className="w-full text-4xl font-bold border-none outline-none placeholder:text-gray-300"
                            value={onePager.headline}
                            onChange={(e) => handleChange('headline', e.target.value)}
                            placeholder="Compelling Headline"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-6">
                            <Section
                                title="The Problem"
                                value={onePager.problem}
                                onChange={(v) => handleChange('problem', v)}
                            />
                            <Section
                                title="The Solution"
                                value={onePager.solution}
                                onChange={(v) => handleChange('solution', v)}
                            />
                            <Section
                                title="Market Opportunity"
                                value={onePager.market}
                                onChange={(v) => handleChange('market', v)}
                            />
                        </div>
                        <div className="space-y-6">
                            <Section
                                title="Traction & Validation"
                                value={onePager.traction}
                                onChange={(v) => handleChange('traction', v)}
                            />
                            <Section
                                title="The Team"
                                value={onePager.team}
                                onChange={(v) => handleChange('team', v)}
                            />
                            <Section
                                title="The Ask"
                                value={onePager.ask}
                                onChange={(v) => handleChange('ask', v)}
                                highlight
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function Section({ title, value, onChange, highlight }: { title: string, value: string, onChange: (v: string) => void, highlight?: boolean }) {
    return (
        <div className={`space-y-2 ${highlight ? 'bg-slate-50 p-4 rounded-lg border' : ''}`}>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500">{title}</h4>
            <Textarea
                className={`min-h-[100px] resize-none border-none shadow-none focus-visible:ring-0 p-0 text-base leading-relaxed ${highlight ? 'bg-transparent' : ''}`}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    );
}
