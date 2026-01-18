"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
    Loader2,
    Star,
    MessageSquare,
    Video,
    Search,
    Filter,
    ExternalLink,
    Check
} from "lucide-react";
import { api, getToken } from "@/lib/api";
import { toast } from "sonner";

interface Expert {
    id: string;
    bio: string;
    hourlyRate: number;
    specializations: string[];
    linkedinUrl: string | null;
    calendarUrl: string | null;
    rating: number;
    reviewCount: number;
    user: {
        id: string;
        name: string;
    }
}

export function ExpertMarketplace({ projectId }: { projectId: string }) {
    const [experts, setExperts] = useState<Expert[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [bookingId, setBookingId] = useState<string | null>(null);

    useEffect(() => {
        const fetchExperts = async () => {
            const token = getToken();
            if (!token) return;

            const response = await api<Expert[]>("/experts", { token });
            if (response.success && response.data) {
                setExperts(response.data);
            }
            setLoading(false);
        };

        fetchExperts();
    }, []);

    const handleBook = async (expertUserId: string, type: 'REVIEW' | 'VIDEO_CALL', price: number) => {
        console.log(`[Marketplace] Attempting to book: ${type} with expert ${expertUserId} for price ${price}`);
        setBookingId(expertUserId + type);
        const token = getToken();
        if (!token) {
            console.error("[Marketplace] No auth token found");
            toast.error("Please log in to book an expert");
            setBookingId(null);
            return;
        }

        try {
            const response = await api<any>("/bookings", {
                method: "POST",
                token,
                body: {
                    projectId,
                    expertId: expertUserId,
                    type,
                    price
                }
            });

            console.log("[Marketplace] Booking response:", response);

            if (response.success) {
                toast.success("Booking request sent! The expert will be notified.");
            } else {
                toast.error(response.error || "Failed to create booking");
            }
        } catch (error) {
            console.error("[Marketplace] Booking error:", error);
            toast.error("An unexpected error occurred");
        }
        setBookingId(null);
    };

    const filteredExperts = experts.filter(e =>
        e.user.name.toLowerCase().includes(search.toLowerCase()) ||
        e.specializations.some(s => s.toLowerCase().includes(search.toLowerCase())) ||
        e.bio.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center p-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-semibold">Expert Marketplace</h2>
                    <p className="text-sm text-muted-foreground">Get personalized feedback from industry veterans</p>
                </div>
                <div className="flex gap-2 w-full max-w-sm">
                    <div className="relative w-full">
                        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Search by name, industry, or skill..."
                            className="pl-9"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {filteredExperts.length === 0 ? (
                <Card className="border-dashed bg-muted/30">
                    <CardContent className="py-12 text-center text-muted-foreground">
                        No experts found matching your search.
                    </CardContent>
                </Card>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredExperts.map((expert) => (
                        <Card key={expert.id} className="flex flex-col">
                            <CardHeader className="pb-2">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle className="text-lg">{expert.user.name}</CardTitle>
                                        <div className="flex items-center gap-1 mt-1">
                                            <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                                            <span className="text-xs font-bold">{expert.rating.toFixed(1)}</span>
                                            <span className="text-xs text-muted-foreground">({expert.reviewCount} reviews)</span>
                                        </div>
                                    </div>
                                    {expert.linkedinUrl && (
                                        <a href={expert.linkedinUrl} target="_blank" className="text-muted-foreground hover:text-primary transition-colors">
                                            <ExternalLink className="h-4 w-4" />
                                        </a>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent className="flex-1 space-y-4">
                                <p className="text-sm text-muted-foreground line-clamp-3">
                                    {expert.bio}
                                </p>
                                <div className="flex flex-wrap gap-1">
                                    {expert.specializations.map(spec => (
                                        <Badge key={spec} variant="secondary" className="text-[10px] uppercase font-bold tracking-wider">
                                            {spec}
                                        </Badge>
                                    ))}
                                </div>
                            </CardContent>
                            <CardFooter className="pt-4 border-t bg-muted/30 grid grid-cols-2 gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-2"
                                    disabled={bookingId === expert.user.id + 'REVIEW'}
                                    onClick={() => handleBook(expert.user.id, 'REVIEW', 50)} // Simple fixed price for now
                                >
                                    {bookingId === expert.user.id + 'REVIEW' ? <Loader2 className="h-3 w-3 animate-spin" /> : <MessageSquare className="h-3 w-3" />}
                                    Book Review
                                </Button>
                                <Button
                                    size="sm"
                                    className="gap-2"
                                    disabled={!expert.calendarUrl || bookingId === expert.user.id + 'VIDEO_CALL'}
                                    onClick={() => handleBook(expert.user.id, 'VIDEO_CALL', expert.hourlyRate)}
                                >
                                    {bookingId === expert.user.id + 'VIDEO_CALL' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Video className="h-3 w-3" />}
                                    Consultation
                                </Button>
                                <div className="col-span-2 text-[10px] text-center text-muted-foreground pt-1">
                                    {expert.calendarUrl ? `Starts at $${expert.hourlyRate}/hr` : "No video calls available"}
                                </div>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
