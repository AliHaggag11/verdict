"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api, getToken } from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Clock, AlertCircle, Settings, ClipboardList, Briefcase, ChevronRight } from "lucide-react";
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
                <div className="text-muted-foreground font-mono text-sm animate-pulse uppercase tracking-wider">
                    Loading reviews...
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-12">
            {/* Header */}
            <div className="border-b border-border pb-8">
                <div className="flex items-center gap-3 mb-4">
                    <div className="h-px w-12 bg-destructive" />
                    <span className="text-xs text-muted-foreground tracking-[0.3em] font-mono uppercase">
                        Expert Portal
                    </span>
                </div>
                <h1 className="text-5xl font-black text-foreground tracking-tighter uppercase">
                    EXPERT DASHBOARD
                </h1>
                <p className="text-muted-foreground font-mono text-sm mt-4 uppercase tracking-wider">
                    Review projects submitted for expert feedback
                </p>
            </div>

            <Tabs defaultValue="reviews" className="space-y-8">
                <TabsList className="bg-transparent border border-border p-0 h-auto">
                    <TabsTrigger
                        value="reviews"
                        className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-6 py-3"
                    >
                        <ClipboardList className="h-4 w-4" /> Pending Reviews
                    </TabsTrigger>
                    <TabsTrigger
                        value="bookings"
                        className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-6 py-3 border-l border-border"
                    >
                        <Briefcase className="h-4 w-4" /> Marketplace Bookings
                    </TabsTrigger>
                    <TabsTrigger
                        value="profile"
                        className="gap-2 font-mono uppercase tracking-wider text-xs data-[state=active]:bg-foreground data-[state=active]:text-background rounded-none px-6 py-3 border-l border-border"
                    >
                        <Settings className="h-4 w-4" /> Marketplace Profile
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="reviews" className="space-y-6">
                    {reviews.length === 0 ? (
                        <div className="border border-border p-16 text-center">
                            <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-6" />
                            <h3 className="text-xl font-black uppercase mb-2">No Pending Reviews</h3>
                            <p className="text-muted-foreground font-mono text-sm uppercase tracking-wider">
                                Check back later for new review requests
                            </p>
                        </div>
                    ) : (
                        <div className="border border-border">
                            {reviews.map((review, index) => (
                                <div
                                    key={review.id}
                                    className={`p-8 ${index !== reviews.length - 1 ? 'border-b border-border' : ''}`}
                                >
                                    <div className="flex items-start justify-between mb-6">
                                        <div>
                                            <h3 className="text-lg font-black uppercase">{review.project.name}</h3>
                                            <p className="text-xs text-muted-foreground font-mono mt-1 uppercase tracking-wider">
                                                Submitted by {review.project.user.name} on {new Date(review.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`px-3 py-1 border font-mono text-xs uppercase tracking-wider ${review.priority === "urgent" ? "border-destructive text-destructive" :
                                                    review.priority === "high" ? "border-yellow-500 text-yellow-500" : "border-border text-muted-foreground"
                                                }`}>
                                                {review.priority} priority
                                            </span>
                                            <span className="px-3 py-1 border border-border font-mono text-xs uppercase tracking-wider text-muted-foreground">
                                                {review.status}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="space-y-4 mb-6">
                                        <div>
                                            <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-2">Idea Summary</p>
                                            <p className="text-sm line-clamp-3">{review.project.rawIdea}</p>
                                        </div>

                                        {review.requestNote && (
                                            <div>
                                                <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-2">Founder&apos;s Note</p>
                                                <p className="text-sm bg-muted p-4 border-l-2 border-border">{review.requestNote}</p>
                                            </div>
                                        )}

                                        {review.project.ideaAnalysis && (
                                            <div className="flex items-center gap-2 text-sm font-mono">
                                                <AlertCircle className="h-4 w-4 text-muted-foreground" />
                                                <span className="uppercase tracking-wider">AI Confidence: {review.project.ideaAnalysis.confidenceScore}%</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex gap-3 pt-6 border-t border-border">
                                        <Button
                                            onClick={async () => {
                                                if (review.status === 'PENDING') {
                                                    await api(`/expert/reviews/${review.id}/start`, {
                                                        method: 'POST',
                                                        token: getToken() || undefined
                                                    });
                                                }
                                                router.push(`/expert/review/${review.id}`);
                                            }}
                                            className="bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background font-mono uppercase tracking-widest"
                                        >
                                            {review.status === 'IN_PROGRESS' ? 'Continue Review' : 'Start Review'}
                                            <ChevronRight className="h-4 w-4 ml-2" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            asChild
                                            className="border-border hover:bg-foreground hover:text-background font-mono uppercase tracking-widest"
                                        >
                                            <Link href={`/projects/${review.project.id}`}>
                                                View Full Project
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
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
