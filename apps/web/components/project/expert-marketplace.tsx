"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Loader2,
    Star,
    MessageSquare,
    Video,
    Search,
    ExternalLink,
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
        setBookingId(expertUserId + type);
        const token = getToken();
        if (!token) {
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

            if (response.success) {
                toast.success("Booking request sent! The expert will be notified.");
            } else {
                toast.error(response.error || "Failed to create booking");
            }
        } catch (error) {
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
        <div className="space-y-8">
            {/* Header - Brutalist */}
            <div className="flex items-center justify-between border-b border-border pb-6">
                <div>
                    <h2 className="text-xl font-black uppercase tracking-tight">Expert Marketplace</h2>
                    <p className="text-sm text-muted-foreground font-mono uppercase tracking-wider mt-1">Get personalized feedback from industry veterans</p>
                </div>
                <div className="relative w-full max-w-sm">
                    <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search by name, industry, or skill..."
                        className="pl-9 bg-transparent border-border focus:border-destructive rounded-none font-mono text-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {filteredExperts.length === 0 ? (
                <div className="border border-dashed border-border p-16 text-center">
                    <p className="text-muted-foreground font-mono uppercase tracking-wider text-sm">
                        No experts found matching your search.
                    </p>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-0 border border-border">
                    {filteredExperts.map((expert, idx) => (
                        <div
                            key={expert.id}
                            className={`p-6 flex flex-col ${idx % 3 !== 2 ? 'border-r border-border' : ''} ${idx < filteredExperts.length - 3 ? 'border-b border-border' : ''}`}
                        >
                            {/* Expert Header */}
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-black uppercase">{expert.user.name}</h3>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                                        <span className="text-xs font-mono font-bold">{expert.rating.toFixed(1)}</span>
                                        <span className="text-xs font-mono text-muted-foreground">({expert.reviewCount} reviews)</span>
                                    </div>
                                </div>
                                {expert.linkedinUrl && (
                                    <a href={expert.linkedinUrl} target="_blank" className="text-muted-foreground hover:text-destructive transition-colors">
                                        <ExternalLink className="h-4 w-4" />
                                    </a>
                                )}
                            </div>

                            {/* Bio */}
                            <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
                                {expert.bio}
                            </p>

                            {/* Specializations */}
                            <div className="flex flex-wrap gap-1 mb-6">
                                {expert.specializations.map(spec => (
                                    <span key={spec} className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider border border-border">
                                        {spec}
                                    </span>
                                ))}
                            </div>

                            {/* Actions */}
                            <div className="grid grid-cols-2 gap-2 pt-4 border-t border-border">
                                <Button
                                    variant="outline"
                                    disabled={bookingId === expert.user.id + 'REVIEW'}
                                    onClick={() => handleBook(expert.user.id, 'REVIEW', 50)}
                                    className="gap-2 font-mono uppercase tracking-widest text-xs border-border hover:bg-foreground hover:text-background"
                                >
                                    {bookingId === expert.user.id + 'REVIEW' ? <Loader2 className="h-3 w-3 animate-spin" /> : <MessageSquare className="h-3 w-3" />}
                                    Book Review
                                </Button>
                                <Button
                                    disabled={!expert.calendarUrl || bookingId === expert.user.id + 'VIDEO_CALL'}
                                    onClick={() => handleBook(expert.user.id, 'VIDEO_CALL', expert.hourlyRate)}
                                    className="gap-2 font-mono uppercase tracking-widest text-xs bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background"
                                >
                                    {bookingId === expert.user.id + 'VIDEO_CALL' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Video className="h-3 w-3" />}
                                    Consultation
                                </Button>
                            </div>
                            <div className="text-[10px] text-center text-muted-foreground font-mono mt-2">
                                {expert.calendarUrl ? `Starts at $${expert.hourlyRate}/hr` : "No video calls available"}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
