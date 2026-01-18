"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api, getToken } from "@/lib/api";
import { Loader2, Clock } from "lucide-react";

interface Decision {
    id: string;
    action: string;
    description: string;
    reasoning: string | null;
    confidence: number | null;
    createdAt: string;
}

export default function DecisionsPage() {
    const params = useParams();
    const projectId = params.id as string;
    const [decisions, setDecisions] = useState<Decision[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDecisions();
    }, [projectId]);

    const fetchDecisions = async () => {
        const token = getToken();
        if (!token) return;

        const response = await api<Decision[]>(`/projects/${projectId}/decisions`, { token });
        if (response.success && response.data) {
            setDecisions(response.data);
        }
        setLoading(false);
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
                <h1 className="text-2xl font-semibold">Decision History</h1>
                <p className="text-muted-foreground">Track all decisions and changes over time</p>
            </div>

            {decisions.length === 0 ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No decisions logged yet</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {decisions.map((decision) => (
                        <Card key={decision.id}>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Badge variant="outline">{decision.action.replace(/_/g, " ")}</Badge>
                                            {decision.confidence !== null && (
                                                <span className="text-sm text-muted-foreground">
                                                    {decision.confidence}% confidence
                                                </span>
                                            )}
                                        </div>
                                        <CardTitle className="text-base">{decision.description}</CardTitle>
                                    </div>
                                    <span className="text-sm text-muted-foreground">
                                        {new Date(decision.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </CardHeader>
                            {decision.reasoning && (
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">{decision.reasoning}</p>
                                </CardContent>
                            )}
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
