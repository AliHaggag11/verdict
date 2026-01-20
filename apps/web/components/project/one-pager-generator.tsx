'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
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
        <div className="space-y-8">
            {/* Header - Brutalist */}
            <div className="flex justify-between items-start print:hidden border-b border-border pb-6">
                <div>
                    <h2 className="text-xl font-black uppercase tracking-tight">Executive Summary</h2>
                    <p className="text-sm text-muted-foreground font-mono uppercase tracking-wider mt-1">A single-page overview for investor intros.</p>
                </div>
                <div className="flex gap-2">
                    {onePager && (
                        <>
                            <Button
                                variant="outline"
                                onClick={handleSave}
                                disabled={saving}
                                className="gap-2 font-mono uppercase tracking-widest text-xs border-border hover:bg-foreground hover:text-background"
                            >
                                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                Save Changes
                            </Button>
                            <Button
                                variant="outline"
                                onClick={handlePrint}
                                className="gap-2 font-mono uppercase tracking-widest text-xs border-border hover:bg-foreground hover:text-background"
                            >
                                <Printer className="h-4 w-4" /> Print / PDF
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {!onePager ? (
                <div className="border border-dashed border-border p-16 text-center print:hidden">
                    <h3 className="text-xl font-black uppercase mb-2">Create One-Pager</h3>
                    <p className="text-muted-foreground font-mono text-sm mb-8 max-w-sm mx-auto">
                        Generate a concise executive summary condensing your problem, solution, and ask.
                    </p>
                    <Button
                        onClick={handleGenerate}
                        disabled={generating}
                        className="gap-2 font-mono uppercase tracking-widest bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background"
                    >
                        {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                        Generate Summary
                    </Button>
                </div>
            ) : (
                <div className="mx-auto max-w-[210mm] bg-background border border-border p-10 min-h-[297mm] print:shadow-none print:border-none print:p-0">
                    <div className="mb-8 border-b-4 border-destructive pb-4">
                        <input
                            className="w-full text-4xl font-black uppercase tracking-tight border-none outline-none bg-transparent placeholder:text-muted-foreground/30"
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
        <div className={`space-y-2 ${highlight ? 'border border-destructive p-4' : ''}`}>
            <h4 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">{title}</h4>
            <Textarea
                className={`min-h-[100px] resize-none border-none shadow-none focus-visible:ring-0 p-0 text-base leading-relaxed bg-transparent rounded-none ${highlight ? 'font-bold' : ''}`}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    );
}
