"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { api, getToken } from "@/lib/api";
import { Loader2, ArrowLeft, Save, CheckCircle, Clock, XCircle } from "lucide-react";
import Link from "next/link";

interface Review {
    id: string;
    status: string;
    projectId: string;
    requestNote: string | null;
    project: {
        name: string;
        rawIdea: string;
    };
}

export default function SubmitReviewPage() {
    const params = useParams();
    const router = useRouter();
    const reviewId = params.reviewId as string;

    const [review, setReview] = useState<Review | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [feedback, setFeedback] = useState("");
    const [rating, setRating] = useState("3");
    const [recommendation, setRecommendation] = useState<"PROCEED" | "VALIDATE" | "STOP">("VALIDATE");

    useEffect(() => {
        const fetchReview = async () => {
            const token = getToken();
            if (!token) return;

            // We'll fetch the pending review details. 
            // Since we don't have a direct "get review" endpoint yet, 
            // we'll fetch all pending and find this one, or just assume the data from context.
            // For now, let's just fetch it. 
            const response = await api<any[]>("/projects/expert/pending", { token });
            if (response.success && response.data) {
                const found = response.data.find(r => r.id === reviewId);
                if (found) {
                    setReview(found);
                }
            }
            setLoading(false);
        };

        fetchReview();
    }, [reviewId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const response = await api(`/expert/reviews/${reviewId}/submit`, {
                method: "POST",
                token: getToken() || undefined,
                body: {
                    feedback,
                    rating: parseInt(rating),
                    recommendation,
                    strengths: [],
                    concerns: [],
                },
            });

            if (response.success) {
                router.push("/expert");
            }
        } catch (error) {
            console.error("Failed to submit review", error);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!review) {
        return (
            <div className="text-center py-12">
                <h2 className="text-xl font-semibold">Review not found</h2>
                <Button asChild className="mt-4">
                    <Link href="/expert">Back to Dashboard</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/expert">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-2xl font-semibold">Submit Expert Review</h1>
                    <p className="text-muted-foreground">Reviewing: {review.project.name}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Your Feedback</CardTitle>
                            <CardDescription>Provide an honest, brutal assessment of the idea.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form id="review-form" onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="feedback">Detailed Assessment</Label>
                                    <Textarea
                                        id="feedback"
                                        placeholder="What are the biggest challenges? What is the founder missing? Be direct."
                                        className="min-h-[300px]"
                                        value={feedback}
                                        onChange={(e) => setFeedback(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="space-y-4">
                                    <Label>Recommendation</Label>
                                    <RadioGroup
                                        value={recommendation}
                                        onValueChange={(val: any) => setRecommendation(val)}
                                        className="grid grid-cols-3 gap-4"
                                    >
                                        <div>
                                            <RadioGroupItem value="PROCEED" id="proceed" className="sr-only" />
                                            <Label
                                                htmlFor="proceed"
                                                className={`flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer ${recommendation === 'PROCEED' ? 'border-primary' : ''}`}
                                            >
                                                <CheckCircle className="mb-2 h-6 w-6 text-green-500" />
                                                Proceed
                                            </Label>
                                        </div>
                                        <div>
                                            <RadioGroupItem value="VALIDATE" id="validate" className="sr-only" />
                                            <Label
                                                htmlFor="validate"
                                                className={`flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer ${recommendation === 'VALIDATE' ? 'border-primary' : ''}`}
                                            >
                                                <Clock className="mb-2 h-6 w-6 text-yellow-500" />
                                                Validate
                                            </Label>
                                        </div>
                                        <div>
                                            <RadioGroupItem value="STOP" id="stop" className="sr-only" />
                                            <Label
                                                htmlFor="stop"
                                                className={`flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer ${recommendation === 'STOP' ? 'border-primary' : ''}`}
                                            >
                                                <XCircle className="mb-2 h-6 w-6 text-red-500" />
                                                Stop
                                            </Label>
                                        </div>
                                    </RadioGroup>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="rating">Verdict Rating (1-5)</Label>
                                    <Input
                                        id="rating"
                                        type="number"
                                        min="1"
                                        max="5"
                                        value={rating}
                                        onChange={(e) => setRating(e.target.value)}
                                        required
                                    />
                                </div>
                            </form>
                        </CardContent>
                        <CardFooter className="flex justify-between border-t p-6">
                            <Button variant="outline" asChild>
                                <Link href="/expert">Cancel</Link>
                            </Button>
                            <Button type="submit" form="review-form" disabled={submitting}>
                                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Submit Final Review
                            </Button>
                        </CardFooter>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm font-medium">Project Context</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm space-y-4">
                            <div>
                                <p className="text-muted-foreground mb-1">Raw Idea</p>
                                <p className="italic">{review.project.rawIdea}</p>
                            </div>
                            {review.requestNote && (
                                <div>
                                    <p className="text-muted-foreground mb-1">Founder&apos;s Request</p>
                                    <p className="bg-muted p-2 rounded">{review.requestNote}</p>
                                </div>
                            )}
                            <Button variant="outline" className="w-full" asChild>
                                <Link href={`/projects/${review.projectId}`}>
                                    View Full Project Details
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
