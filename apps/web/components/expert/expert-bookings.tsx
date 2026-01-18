"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Loader2,
    CheckCircle2,
    XCircle,
    ExternalLink,
    Calendar,
    MessageSquare,
    Video,
    Clock
} from "lucide-react";
import { api, getToken } from "@/lib/api";
import { toast } from "sonner";

interface Booking {
    id: string;
    type: 'REVIEW' | 'VIDEO_CALL';
    price: number;
    status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
    createdAt: string;
    project: {
        id: string;
        name: string;
    };
    expert: {
        name: string;
    };
}

export function ExpertBookings() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionId, setActionId] = useState<string | null>(null);

    const fetchBookings = async () => {
        const token = getToken();
        if (!token) return;

        const response = await api<Booking[]>("/bookings", { token });
        if (response.success && response.data) {
            setBookings(response.data);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const updateStatus = async (bookingId: string, status: string) => {
        setActionId(bookingId + status);
        const token = getToken();
        if (!token) return;

        const response = await api(`/bookings/${bookingId}/status`, {
            method: "PATCH",
            token,
            body: { status }
        });

        if (response.success) {
            toast.success(`Booking ${status.toLowerCase()}ed!`);
            fetchBookings();
        } else {
            toast.error(response.error || "Failed to update booking status");
        }
        setActionId(null);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (bookings.length === 0) {
        return (
            <Card className="border-dashed bg-muted/30">
                <CardContent className="py-12 text-center text-muted-foreground">
                    <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-20" />
                    <p>No marketplace bookings yet.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="grid gap-4">
            {bookings.map((booking) => (
                <Card key={booking.id} className="overflow-hidden">
                    <div className="flex flex-col md:flex-row">
                        <div className="p-6 flex-1 flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="flex items-start justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <CardTitle className="text-lg">{booking.project.name}</CardTitle>
                                            <Badge variant={
                                                booking.status === 'PENDING' ? 'outline' :
                                                    booking.status === 'CONFIRMED' ? 'default' :
                                                        booking.status === 'COMPLETED' ? 'success' : 'secondary'
                                            }>
                                                {booking.status}
                                            </Badge>
                                        </div>
                                        <CardDescription className="flex items-center gap-2">
                                            {booking.type === 'REVIEW' ? <MessageSquare className="h-3 w-3" /> : <Video className="h-3 w-3" />}
                                            {booking.type === 'REVIEW' ? 'Project Review' : '1-on-1 Consultation'}
                                        </CardDescription>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-lg font-bold">${booking.price}</p>
                                        <p className="text-[10px] text-muted-foreground">{new Date(booking.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 flex items-center gap-3">
                                {booking.status === 'PENDING' && (
                                    <>
                                        <Button
                                            size="sm"
                                            className="gap-2"
                                            disabled={!!actionId}
                                            onClick={() => updateStatus(booking.id, 'CONFIRMED')}
                                        >
                                            {actionId === booking.id + 'CONFIRMED' ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3" />}
                                            Accept Request
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                                            disabled={!!actionId}
                                            onClick={() => updateStatus(booking.id, 'CANCELLED')}
                                        >
                                            <XCircle className="h-3 w-3" />
                                            Decline
                                        </Button>
                                    </>
                                )}
                                {booking.status === 'CONFIRMED' && (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="gap-2 border-green-500/50 text-green-600 hover:bg-green-50"
                                        disabled={!!actionId}
                                        onClick={() => updateStatus(booking.id, 'COMPLETED')}
                                    >
                                        {actionId === booking.id + 'COMPLETED' ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3" />}
                                        Mark as Completed
                                    </Button>
                                )}
                                <Button size="sm" variant="ghost" className="gap-2 ml-auto" asChild>
                                    <a href={`/projects/${booking.project.id}`} target="_blank">
                                        <ExternalLink className="h-3 w-3" />
                                        View Project
                                    </a>
                                </Button>
                            </div>
                        </div>
                    </div>
                </Card>
            ))}
        </div>
    );
}

function Briefcase(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            <rect width="20" height="14" x="2" y="6" rx="2" />
        </svg>
    );
}
