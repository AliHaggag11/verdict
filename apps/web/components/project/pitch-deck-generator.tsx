'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Wand2, Download, Save, Presentation } from "lucide-react";
import { toast } from "sonner";
import { api, getToken } from "@/lib/api";
import pptxgen from "pptxgenjs";
import { PITCH_DECK_THEMES, getThemeConfig, PitchDeckTheme, ThemeConfig } from "@/lib/pitch-deck-themes";
import { SlideRenderer } from "./slide-renderer";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Slide {
    title: string;
    type: string;
    content: {
        bulletPoints: string[];
        text: string;
    };
    notes: string;
}

interface PitchDeck {
    id: string;
    template: string;
    slides: Slide[];
}

interface PitchDeckGeneratorProps {
    projectId: string;
}

export function PitchDeckGenerator({ projectId }: PitchDeckGeneratorProps) {
    const [deck, setDeck] = useState<PitchDeck | null>(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [saving, setSaving] = useState(false);
    const [selectedTheme, setSelectedTheme] = useState<PitchDeckTheme>('MODERN_DARK');
    const [structure, setStructure] = useState<'VC' | 'ANGEL' | 'ACCELERATOR'>('VC');

    useEffect(() => {
        fetchDeck();
    }, [projectId]);

    const fetchDeck = async () => {
        try {
            const token = getToken();
            if (!token) return;
            const res = await api<PitchDeck[]>(`/projects/${projectId}/pitch-decks`, { token });
            if (res.success && res.data && res.data.length > 0) {
                setDeck(res.data[0]);
                if (res.data[0].template && PITCH_DECK_THEMES[res.data[0].template]) {
                    setSelectedTheme(res.data[0].template as PitchDeckTheme);
                }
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

            const res = await api<PitchDeck>(`/projects/${projectId}/pitch-deck/generate`, {
                method: 'POST',
                body: { structure },
                token
            });

            if (!res.success) throw new Error(res.error || 'Failed to generate deck');

            setDeck(res.data || null);
            if (res.data?.template) {
                setSelectedTheme(res.data.template as PitchDeckTheme);
            }
            toast.success("Pitch deck generated!");
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setGenerating(false);
        }
    };

    const handleSave = async () => {
        if (!deck) return;
        setSaving(true);
        try {
            const token = getToken();
            const res = await api<PitchDeck>(`/pitch-decks/${deck.id}`, {
                method: 'PATCH',
                body: {
                    slides: deck.slides,
                    template: selectedTheme
                },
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

    const updateSlide = (index: number, field: string, value: any) => {
        if (!deck) return;
        const newSlides = [...deck.slides];

        if (field === 'notes') {
            newSlides[index].notes = value;
        } else if (field === 'text') {
            newSlides[index].content.text = value;
        } else if (field === 'bulletPoints') {
            newSlides[index].content.bulletPoints = value;
        }

        setDeck({ ...deck, slides: newSlides });
    };

    const exportToPPTX = () => {
        if (!deck) return;

        const pres = new pptxgen();
        pres.layout = 'LAYOUT_16x9';

        const themeConfig = getThemeConfig(selectedTheme);

        deck.slides.forEach((slide) => {
            const pptSlide = pres.addSlide();
            pptSlide.background = { color: themeConfig.colors.background.replace('#', '') };

            const headingFont = themeConfig.fonts.heading.includes('serif') ? 'Georgia' : 'Arial';
            const bodyFont = 'Arial';

            pptSlide.addText(slide.title, {
                x: 0.5, y: 0.5, w: '90%', h: 1,
                fontSize: 32,
                bold: true,
                color: themeConfig.colors.primary.replace('#', ''),
                fontFace: headingFont,
                align: themeConfig.layout.titleAlign
            });

            if (slide.content.text) {
                pptSlide.addText(slide.content.text, {
                    x: 0.5, y: 1.5, w: '90%', h: 1.5,
                    fontSize: 18,
                    color: themeConfig.colors.text.replace('#', ''),
                    fontFace: bodyFont,
                    align: themeConfig.layout.contentAlign
                });
            }

            if (slide.content.bulletPoints && slide.content.bulletPoints.length > 0) {
                pptSlide.addText(slide.content.bulletPoints.map(bp => `${bp}`).join('\n'), {
                    x: 0.5, y: slide.content.text ? 3 : 1.5, w: '90%', h: 4,
                    fontSize: 18,
                    color: themeConfig.colors.text.replace('#', ''),
                    fontFace: bodyFont,
                    bullet: true,
                    lineSpacing: 24
                });
            }

            if (slide.notes) {
                pptSlide.addNotes(slide.notes);
            }
        });

        pres.writeFile({ fileName: `Pitch_Deck_${new Date().toISOString().split('T')[0]}.pptx` });
        toast.success("Downloaded PPTX!");
    };

    if (loading) return <div className="p-8"><Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" /></div>;

    return (
        <div className="space-y-8">
            {/* Header - Brutalist */}
            <div className="flex justify-between items-start border-b border-border pb-6">
                <div>
                    <h2 className="text-xl font-black uppercase tracking-tight">Pitch Deck Generator</h2>
                    <p className="text-sm text-muted-foreground font-mono uppercase tracking-wider mt-1">Turn your project analysis into an investor-ready presentation.</p>
                </div>
                <div className="flex gap-2 items-center">
                    {deck && (
                        <>
                            <Select value={selectedTheme} onValueChange={(v) => setSelectedTheme(v as PitchDeckTheme)}>
                                <SelectTrigger className="w-[180px] border-border font-mono text-xs uppercase">
                                    <SelectValue placeholder="Select Theme" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.values(PITCH_DECK_THEMES).map(t => (
                                        <SelectItem key={t.name} value={t.name} className="font-mono text-xs uppercase">{t.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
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
                                onClick={exportToPPTX}
                                className="gap-2 font-mono uppercase tracking-widest text-xs border-border hover:bg-foreground hover:text-background"
                            >
                                <Download className="h-4 w-4" /> Export PPTX
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {!deck ? (
                <div className="border border-dashed border-border p-16 text-center">
                    <Presentation className="h-16 w-16 mx-auto text-muted-foreground opacity-20 mb-4" />
                    <h3 className="text-xl font-black uppercase mb-2">Generate Your Deck</h3>
                    <p className="text-muted-foreground font-mono text-sm mb-8 max-w-sm mx-auto">
                        AI will draft 10 slides covering your Problem, Solution, Market, and Business Model.
                    </p>
                    <div className="flex justify-center gap-4 mb-8">
                        <Select value={structure} onValueChange={(v: any) => setStructure(v)}>
                            <SelectTrigger className="w-[200px] border-border font-mono text-xs uppercase">
                                <SelectValue placeholder="Select Audience" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="VC" className="font-mono text-xs uppercase">Feature-Led (VC)</SelectItem>
                                <SelectItem value="ANGEL" className="font-mono text-xs uppercase">Vision-Led (Angel)</SelectItem>
                                <SelectItem value="ACCELERATOR" className="font-mono text-xs uppercase">Demo Day (Accelerator)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button
                        onClick={handleGenerate}
                        disabled={generating}
                        className="gap-2 font-mono uppercase tracking-widest bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background"
                    >
                        {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                        Generate Pitch Deck
                    </Button>
                </div>
            ) : (
                <div className="grid gap-8">
                    {deck.slides.map((slide, i) => (
                        <div key={i} className="border border-border">
                            <div className="p-4 border-b border-border flex justify-between items-center">
                                <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Slide {i + 1}: {slide.type}</span>
                            </div>
                            <div className="p-6 grid md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div className="border border-border overflow-hidden">
                                        <SlideRenderer
                                            slide={slide}
                                            theme={getThemeConfig(selectedTheme)}
                                            aspectRatio="aspect-video"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Speaker Notes (Editable)</label>
                                        <Textarea
                                            value={slide.notes}
                                            onChange={(e) => updateSlide(i, 'notes', e.target.value)}
                                            className="h-32 font-mono text-sm bg-transparent border-border focus:border-destructive rounded-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
