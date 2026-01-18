"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { api, getToken } from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Clock, AlertCircle, Settings, ClipboardList, Briefcase } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExpertProfileSettings } from "@/components/expert/profile-settings";
import { ExpertBookings } from "@/components/expert/expert-bookings";

interface PendingReview {
    id: string;
    status: string;
    priority: string;
    requestNote: string | null;
    project: {
        id: string;
        name: string;
        rawIdea: string;
        user: { name: string };
        ideaAnalysis: { confidenceScore: number } | null;
    };
    createdAt: string;
}

export default function ExpertDashboardPage() {
    const router = useRouter();
    const [reviews, setReviews] = useState<PendingReview[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReviews = async () => {
            const token = getToken();
            if (!token) return;

            const response = await api<PendingReview[]>("/projects/expert/pending", {
                token: getToken() || undefined
            });
            if (response.success && response.data) {
                setReviews(response.data);
            }
            setLoading(false);
        };

        fetchReviews();
    }, []);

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
                <h1 className="text-2xl font-semibold">Expert Dashboard</h1>
                <p className="text-muted-foreground">Review projects submitted for expert feedback</p>
            </div>

            <Tabs defaultValue="reviews" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="reviews" className="gap-2">
                        <ClipboardList className="h-4 w-4" /> Pending Reviews
                    </TabsTrigger>
                    <TabsTrigger value="bookings" className="gap-2">
                        <Briefcase className="h-4 w-4" /> Marketplace Bookings
                    </TabsTrigger>
                    <TabsTrigger value="profile" className="gap-2">
                        <Settings className="h-4 w-4" /> Marketplace Profile
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="reviews" className="space-y-4">
                    {reviews.length === 0 ? (
                        <Card>
                            <CardContent className="py-12 text-center">
                                <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                                <h3 className="text-lg font-medium mb-2">No pending reviews</h3>
                                <p className="text-muted-foreground">
                                    Check back later for new review requests
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            {reviews.map((review) => (
                                <Card key={review.id}>
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <CardTitle className="text-lg">{review.project.name}</CardTitle>
                                                <CardDescription>
                                                    Submitted by {review.project.user.name} on{" "}
                                                    {new Date(review.createdAt).toLocaleDateString()}
                                                </CardDescription>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge
                                                    variant={
                                                        review.priority === "urgent" ? "destructive" :
                                                            review.priority === "high" ? "risk-high" : "outline"
                                                    }
                                                >
                                                    {review.priority} priority
                                                </Badge>
                                                <Badge variant="outline">{review.status}</Badge>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div>
                                            <p className="text-sm text-muted-foreground mb-1">Idea Summary</p>
                                            <p className="text-sm line-clamp-3">{review.project.rawIdea}</p>
                                        </div>

                                        {review.requestNote && (
                                            <div>
                                                <p className="text-sm text-muted-foreground mb-1">Founder&apos;s Note</p>
                                                <p className="text-sm bg-muted p-3 rounded">{review.requestNote}</p>
                                            </div>
                                        )}

                                        {review.project.ideaAnalysis && (
                                            <div className="flex items-center gap-2 text-sm">
                                                <AlertCircle className="h-4 w-4 text-muted-foreground" />
                                                <span>AI Confidence: {review.project.ideaAnalysis.confidenceScore}%</span>
                                            </div>
                                        )}

                                        <Separator />

                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                onClick={async () => {
                                                    if (review.status === 'PENDING') {
                                                        await api(`/expert/reviews/${review.id}/start`, {
                                                            method: 'POST',
                                                            token: getToken() || undefined
                                                        });
                                                    }
                                                    router.push(`/expert/review/${review.id}`);
                                                }}
                                            >
                                                {review.status === 'IN_PROGRESS' ? 'Continue Review' : 'Start Review'}
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                asChild
                                            >
                                                <Link href={`/projects/${review.project.id}`}>
                                                    View Full Project
                                                </Link>
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="bookings" className="space-y-4">
                    <ExpertBookings />
                </TabsContent>

                <TabsContent value="profile">
                    <ExpertProfileSettings />
                </TabsContent>
            </Tabs>
        </div>
    );
}
