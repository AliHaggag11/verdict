"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { api, getToken } from "@/lib/api";
import { Loader2, MessageSquare, Upload, AlertTriangle } from "lucide-react";

interface Interview {
    id: string;
    targetPersona: string;
    script: string;
    questionsCount: number;
    createdAt: string;
}

export default function InterviewsPage() {
    const params = useParams();
    const projectId = params.id as string;
    const [interviews, setInterviews] = useState<Interview[]>([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [targetPersona, setTargetPersona] = useState("");

    useEffect(() => {
        fetchInterviews();
    }, [projectId]);

    const fetchInterviews = async () => {
        const token = getToken();
        if (!token) return;

        const response = await api<Interview[]>(`/projects/${projectId}/interviews`, { token });
        if (response.success && response.data) {
            setInterviews(response.data);
        }
        setLoading(false);
    };

    const generateScript = async () => {
        if (!targetPersona.trim()) return;

        setGenerating(true);
        const token = getToken();
        if (!token) return;

        await api(`/projects/${projectId}/interviews`, {
            method: "POST",
            token,
            body: { targetPersona },
        });

        setTargetPersona("");
        await fetchInterviews();
        setGenerating(false);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">User Interview Engine</h1>
                <p className="text-muted-foreground">Generate unbiased interview scripts</p>
            </div>

            {/* Generate Script */}
            <Card>
                <CardHeader>
                    <CardTitle>Generate Interview Script</CardTitle>
                    <CardDescription>
                        Create an unbiased interview script for your target persona
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <Label htmlFor="persona">Target Persona</Label>
                        <Textarea
                            id="persona"
                            placeholder="e.g., Busy professionals aged 25-40 who cook at home 3-5 times per week"
                            value={targetPersona}
                            onChange={(e) => setTargetPersona(e.target.value)}
                            rows={3}
                        />
                    </div>
                    <Button onClick={generateScript} disabled={generating || !targetPersona.trim()} className="gap-2">
                        {generating && <Loader2 className="h-4 w-4 animate-spin" />}
                        Generate Script
                    </Button>
                </CardContent>
            </Card>

            {/* Existing Scripts */}
            {interviews.length === 0 ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">
                            No interview scripts generated yet
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {interviews.map((interview) => (
                        <Card key={interview.id}>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div>
                                        <CardTitle className="text-lg">Interview Script</CardTitle>
                                        <CardDescription>{interview.targetPersona}</CardDescription>
                                    </div>
                                    <Badge variant="outline">{interview.questionsCount} questions</Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <pre className="whitespace-pre-wrap text-sm bg-muted p-4 rounded">
                                    {interview.script}
                                </pre>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
