"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

interface Question {
    id: string;
    type: "multiple-choice" | "text" | "rating";
    question: string;
    options?: string[];
}

interface Survey {
    id: string;
    title: string;
    description: string;
    questions: Question[];
    project: { name: string };
}

export default function PublicSurveyPage() {
    const params = useParams();
    const surveyId = params.id as string;

    const [survey, setSurvey] = useState<Survey | null>(null);
    const [loading, setLoading] = useState(true);
    const [answers, setAnswers] = useState<Record<string, any>>({});
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        const fetchSurvey = async () => {
            const response = await api<Survey>(`/public/surveys/${surveyId}`);
            if (response.success && response.data) {
                setSurvey(response.data);
            }
            setLoading(false);
        };
        fetchSurvey();
    }, [surveyId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        const metadata = {
            userAgent: navigator.userAgent,
            timestamp: new Date().toISOString()
        };

        const response = await api(`/public/surveys/${surveyId}/responses`, {
            method: "POST",
            body: { answers, metadata }
        });

        if (response.success) {
            setSubmitted(true);
        }
        setSubmitting(false);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!survey || submitted) {
        return (
            <div className="flex items-center justify-center min-h-screen p-4">
                <Card className="max-w-md w-full text-center">
                    <CardContent className="py-12">
                        {submitted ? (
                            <>
                                <CheckCircle2 className="h-16 w-16 mx-auto text-green-500 mb-6" />
                                <h2 className="text-2xl font-bold mb-2">Thank You!</h2>
                                <p className="text-muted-foreground">Your feedback has been submitted successfully. Your input helps us build better products.</p>
                            </>
                        ) : (
                            <>
                                <h2 className="text-2xl font-bold mb-2">Survey Not Found</h2>
                                <p className="text-muted-foreground">This survey might have been moved or deactivated.</p>
                            </>
                        )}
                        <p className="mt-8 text-xs text-muted-foreground">Powered by Verdict AI</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted/30 py-12 px-4">
            <div className="max-w-2xl mx-auto space-y-8">
                <div className="text-center space-y-2">
                    <Badge variant="outline" className="mb-2">User Research</Badge>
                    <h1 className="text-3xl font-bold">{survey.title}</h1>
                    <p className="text-muted-foreground">{survey.description}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {survey.questions.map((q, idx) => (
                        <Card key={q.id}>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-medium">
                                    <span className="text-primary mr-2">{idx + 1}.</span>
                                    {q.question}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {q.type === "text" && (
                                    <Textarea
                                        required
                                        placeholder="Your answer..."
                                        value={answers[q.id] || ""}
                                        onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                                    />
                                )}

                                {q.type === "multiple-choice" && (
                                    <RadioGroup
                                        onValueChange={(val) => setAnswers({ ...answers, [q.id]: val })}
                                        className="space-y-3"
                                        required
                                    >
                                        {q.options?.map((opt, i) => (
                                            <div key={i} className="flex items-center space-x-3 bg-muted/50 p-3 rounded-md hover:bg-muted transition-colors cursor-pointer">
                                                <RadioGroupItem value={opt} id={`${q.id}-${i}`} />
                                                <Label htmlFor={`${q.id}-${i}`} className="flex-1 cursor-pointer">{opt}</Label>
                                            </div>
                                        ))}
                                    </RadioGroup>
                                )}

                                {q.type === "rating" && (
                                    <div className="flex justify-between items-center gap-2">
                                        {[1, 2, 3, 4, 5].map((n) => (
                                            <button
                                                key={n}
                                                type="button"
                                                onClick={() => setAnswers({ ...answers, [q.id]: n })}
                                                className={`flex-1 py-3 rounded-md border transition-all ${answers[q.id] === n
                                                    ? "bg-primary text-primary-foreground border-primary"
                                                    : "bg-background hover:bg-muted text-muted-foreground"
                                                    }`}
                                            >
                                                {n}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))}

                    <Button type="submit" size="lg" className="w-full gap-2 text-lg h-14" disabled={submitting}>
                        {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                        Submit Feedback
                    </Button>
                </form>

                <div className="text-center text-xs text-muted-foreground opacity-50">
                    Your responses are anonymous and collected for research purposes by {survey.project.name}.
                </div>
            </div>
        </div>
    );
}
