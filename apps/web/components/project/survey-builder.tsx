"use client";

import { useState } from "react";
import { Plus, Trash2, Save, Loader2, GripVertical, CheckCircle2, Sparkles, Brain } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { api, getToken } from "@/lib/api";
import { toast } from "sonner";

interface Question {
    id: string;
    type: "multiple-choice" | "text" | "rating";
    question: string;
    options?: string[];
}

export function SurveyBuilder({ projectId, onComplete }: { projectId: string, onComplete: () => void }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [questions, setQuestions] = useState<Question[]>([
        { id: Math.random().toString(36).substr(2, 9), type: "text", question: "" }
    ]);
    const [saving, setSaving] = useState(false);
    const [aiGoal, setAiGoal] = useState("");
    const [generating, setGenerating] = useState(false);
    const [showAiInput, setShowAiInput] = useState(false);

    const addQuestion = () => {
        setQuestions([...questions, { id: Math.random().toString(36).substr(2, 9), type: "text", question: "" }]);
    };

    const removeQuestion = (id: string) => {
        setQuestions(questions.filter(q => q.id !== id));
    };

    const updateQuestion = (id: string, updates: Partial<Question>) => {
        setQuestions(questions.map(q => q.id === id ? { ...q, ...updates } : q));
    };

    const addOption = (questionId: string) => {
        setQuestions(questions.map(q => {
            if (q.id === questionId) {
                return { ...q, options: [...(q.options || []), ""] };
            }
            return q;
        }));
    };

    const updateOption = (questionId: string, index: number, value: string) => {
        setQuestions(questions.map(q => {
            if (q.id === questionId) {
                const newOptions = [...(q.options || [])];
                newOptions[index] = value;
                return { ...q, options: newOptions };
            }
            return q;
        }));
    };

    const saveSurvey = async () => {
        if (!title || !projectId) {
            if (!title) toast.error("Survey title is required");
            return;
        }

        setSaving(true);
        const token = getToken();
        if (!token) {
            toast.error("You must be logged in to save a survey");
            setSaving(false);
            return;
        }

        const response = await api(`/projects/${projectId}/surveys`, {
            method: "POST",
            token,
            body: { title, description, questions }
        });

        if (response.success) {
            toast.success("Survey saved and activated!");
            onComplete();
        } else {
            toast.error(response.error || "Failed to save survey");
        }
        setSaving(false);
    };

    const generateWithAI = async () => {
        if (!aiGoal || !projectId) {
            if (!projectId) toast.error("Missing project ID");
            return;
        }

        setGenerating(true);
        const token = getToken();
        if (!token) {
            toast.error("You must be logged in to generate a survey");
            setGenerating(false);
            return;
        }

        const response = await api<any>(`/projects/${projectId}/surveys/generate`, {
            method: "POST",
            token,
            body: { goal: aiGoal }
        });

        if (response.success && response.data) {
            setTitle(response.data.title);
            setDescription(response.data.description || "");
            setQuestions(response.data.questions);
            setShowAiInput(false);
            toast.success("Survey generated successfully!");
        } else {
            toast.error(response.error || "Failed to generate survey. You may need to log in again.");
        }
        setGenerating(false);
    };

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            {!showAiInput ? (
                <Card className="border-primary/20 bg-primary/5">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0">
                        <div>
                            <CardTitle>Create New Survey</CardTitle>
                            <CardDescription>Design questions to gather data from potential users</CardDescription>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            className="gap-2 border-primary/20 text-primary hover:bg-primary/10"
                            onClick={() => setShowAiInput(true)}
                        >
                            <Sparkles className="h-4 w-4" />
                            Generate with AI
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Survey Title</label>
                            <Input
                                placeholder="e.g., Meal Planning Habits & Pain Points"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Description (Optional)</label>
                            <Textarea
                                placeholder="Tell your respondents what this survey is about..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <Card className="border-primary border-2 bg-primary/5">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Sparkles className="h-5 w-5 text-primary" />
                            AI Survey Generator
                        </CardTitle>
                        <CardDescription>Describe what you want to learn from users. Verdict AI will handle the rest.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Research Goal</label>
                            <Textarea
                                placeholder="e.g., I want to understand if people would pay for high-protein meal plans and what their biggest struggle is with weekly grocery shopping."
                                value={aiGoal}
                                onChange={(e) => setAiGoal(e.target.value)}
                                className="min-h-[120px]"
                            />
                        </div>
                        <div className="flex gap-2 justify-end">
                            <Button variant="ghost" onClick={() => setShowAiInput(false)}>Cancel</Button>
                            <Button onClick={generateWithAI} disabled={generating || !aiGoal} className="gap-2">
                                {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
                                Generate Questions
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="space-y-4">
                {questions.map((q, idx) => (
                    <Card key={q.id} className="relative group">
                        <CardContent className="pt-6 space-y-4">
                            <div className="flex items-start gap-4">
                                <span className="mt-2 text-muted-foreground font-medium text-sm w-4">{idx + 1}.</span>
                                <div className="flex-1 space-y-4">
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Enter your question here..."
                                            value={q.question}
                                            onChange={(e) => updateQuestion(q.id, { question: e.target.value })}
                                            className="flex-1"
                                        />
                                        <Select
                                            value={q.type}
                                            onValueChange={(val: any) => updateQuestion(q.id, { type: val, options: val === 'multiple-choice' ? ['Option 1'] : undefined })}
                                        >
                                            <SelectTrigger className="w-[160px]">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="text">Short Text</SelectItem>
                                                <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                                                <SelectItem value="rating">Rating (1-5)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => removeQuestion(q.id)}
                                            className="text-muted-foreground hover:text-destructive"
                                            disabled={questions.length === 1}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>

                                    {q.type === 'multiple-choice' && (
                                        <div className="pl-8 space-y-2">
                                            {q.options?.map((opt, optIdx) => (
                                                <div key={optIdx} className="flex gap-2 items-center">
                                                    <div className="h-2 w-2 rounded-full border border-muted-foreground" />
                                                    <Input
                                                        placeholder={`Option ${optIdx + 1}`}
                                                        value={opt}
                                                        onChange={(e) => updateOption(q.id, optIdx, e.target.value)}
                                                        className="h-8 text-sm"
                                                    />
                                                </div>
                                            ))}
                                            <Button variant="ghost" size="sm" onClick={() => addOption(q.id)} className="text-xs h-7">
                                                <Plus className="h-3 w-3 mr-1" /> Add Option
                                            </Button>
                                        </div>
                                    )}

                                    {q.type === 'rating' && (
                                        <div className="pl-8 flex gap-1">
                                            {[1, 2, 3, 4, 5].map(n => (
                                                <div key={n} className="w-8 h-8 rounded border flex items-center justify-center text-xs text-muted-foreground">
                                                    {n}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="flex justify-between items-center py-4">
                <Button variant="outline" onClick={addQuestion} className="gap-2">
                    <Plus className="h-4 w-4" /> Add Question
                </Button>
                <div className="flex gap-3">
                    <Button variant="ghost" onClick={onComplete}>Cancel</Button>
                    <Button onClick={saveSurvey} disabled={saving || !title} className="gap-2">
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Save & Activate Survey
                    </Button>
                </div>
            </div>
        </div>
    );
}
