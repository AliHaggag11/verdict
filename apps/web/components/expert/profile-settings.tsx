"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Save, X, Plus, Star, Award, DollarSign, Calendar } from "lucide-react";
import { api, getToken } from "@/lib/api";
import { toast } from "sonner";

interface ExpertProfile {
    id: string;
    bio: string;
    hourlyRate: number;
    specializations: string[];
    linkedinUrl: string | null;
    calendarUrl: string | null;
    rating: number;
    reviewCount: number;
    totalEarnings: number;
    bookings?: Array<{
        id: string;
        price: number;
        type: string;
        status: string;
        createdAt: string;
        project: { name: string };
    }>;
}

const COMMON_SPECIALIZATIONS = [
    "B2B SaaS", "Direct-to-Consumer", "Fintech", "Healthtech",
    "Marketplaces", "AI/ML", "Hardware", "E-commerce",
    "Product Strategy", "Growth Marketing", "Go-To-Market", "Technical Architecture"
];

export function ExpertProfileSettings() {
    const [profile, setProfile] = useState<ExpertProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [newSpec, setNewSpec] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            const token = getToken();
            if (!token) return;

            const response = await api<ExpertProfile>("/profile/me", { token });
            if (response.success && response.data) {
                // Also fetch bookings for the earnings history
                const bookingsRes = await api<any[]>("/bookings", { token });
                setProfile({
                    ...response.data,
                    bookings: bookingsRes.data || []
                });
            }
            setLoading(false);
        };

        fetchProfile();
    }, []);

    const handleSave = async () => {
        if (!profile) return;
        setSaving(true);
        const token = getToken();
        if (!token) return;

        const response = await api("/profile/me", {
            method: "PATCH",
            token,
            body: {
                bio: profile.bio,
                hourlyRate: profile.hourlyRate,
                specializations: profile.specializations,
                linkedinUrl: profile.linkedinUrl,
                calendarUrl: profile.calendarUrl
            }
        });

        setSaving(false);
        if (response.success) {
            toast.success("Profile updated successfully!");
        } else {
            toast.error(response.error || "Failed to update profile");
        }
    };

    const addSpec = (spec: string) => {
        if (!profile || profile.specializations.includes(spec)) return;
        setProfile({ ...profile, specializations: [...profile.specializations, spec] });
        setNewSpec("");
    };

    const removeSpec = (spec: string) => {
        if (!profile) return;
        setProfile({ ...profile, specializations: profile.specializations.filter(s => s !== spec) });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!profile) return null;

    return (
        <div className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Marketplace Profile</CardTitle>
                        <CardDescription>
                            This information will be visible to founders looking for expert advice.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Bio</label>
                            <Textarea
                                placeholder="Describe your experience and how you can help founders..."
                                value={profile.bio}
                                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                                className="min-h-[150px]"
                            />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Hourly Rate ($)</label>
                                <Input
                                    type="number"
                                    value={profile.hourlyRate}
                                    onChange={(e) => setProfile({ ...profile, hourlyRate: Number(e.target.value) })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">LinkedIn URL</label>
                                <Input
                                    placeholder="https://linkedin.com/in/..."
                                    value={profile.linkedinUrl || ""}
                                    onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Cal.com / Scheduling URL</label>
                            <Input
                                placeholder="https://cal.com/..."
                                value={profile.calendarUrl || ""}
                                onChange={(e) => setProfile({ ...profile, calendarUrl: e.target.value })}
                            />
                            <p className="text-xs text-muted-foreground">Used for booking 1-on-1 video consultations.</p>
                        </div>

                        <div className="space-y-3">
                            <label className="text-sm font-medium">Specializations</label>
                            <div className="flex flex-wrap gap-2">
                                {profile.specializations.map((spec) => (
                                    <Badge key={spec} variant="secondary" className="gap-1 pr-1">
                                        {spec}
                                        <button onClick={() => removeSpec(spec)} className="hover:text-destructive">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                            <div className="flex gap-2">
                                <Input
                                    placeholder="Add specialization..."
                                    value={newSpec}
                                    onChange={(e) => setNewSpec(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && addSpec(newSpec)}
                                />
                                <Button size="sm" variant="outline" onClick={() => addSpec(newSpec)}>
                                    <Plus className="h-4 w-4" />
                                </Button>
                            </div>
                            <div className="flex flex-wrap gap-1 mt-2">
                                {COMMON_SPECIALIZATIONS.filter(s => !profile.specializations.includes(s)).slice(0, 8).map(s => (
                                    <button
                                        key={s}
                                        onClick={() => addSpec(s)}
                                        className="text-[10px] bg-muted hover:bg-muted/80 px-2 py-1 rounded text-muted-foreground transition-colors"
                                    >
                                        + {s}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pt-4">
                            <Button onClick={handleSave} disabled={saving} className="gap-2">
                                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                Save Profile Changes
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Stats</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground flex items-center gap-2"><Star className="h-4 w-4 text-yellow-500" /> Rating</span>
                                <span className="font-bold">{profile.rating.toFixed(1)} / 5.0</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground flex items-center gap-2"><Award className="h-4 w-4 text-primary" /> Reviews</span>
                                <span className="font-bold">{profile.reviewCount}</span>
                            </div>
                            <div className="flex items-center justify-between border-t pt-4 mt-4">
                                <span className="text-sm text-muted-foreground flex items-center gap-2"><DollarSign className="h-4 w-4 text-green-500" /> Total Earnings</span>
                                <span className="text-lg font-bold text-green-600">${profile.totalEarnings.toLocaleString()}</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm font-medium">Earnings History</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {profile.bookings?.filter(b => b.status === "COMPLETED").slice(0, 5).map(b => (
                                <div key={b.id} className="flex justify-between items-center text-sm border-b pb-2 last:border-0 last:pb-0">
                                    <div>
                                        <p className="font-medium">{b.project.name}</p>
                                        <p className="text-[10px] text-muted-foreground">{new Date(b.createdAt).toLocaleDateString()}</p>
                                    </div>
                                    <div className="text-green-600 font-bold">+${b.price}</div>
                                </div>
                            ))}
                            {(!profile.bookings || profile.bookings.filter(b => b.status === "COMPLETED").length === 0) && (
                                <p className="text-xs text-muted-foreground text-center py-4">No earnings yet.</p>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="bg-primary/5 border-primary/20">
                        <CardContent className="pt-6">
                            <div className="flex gap-4">
                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                    <Calendar className="h-5 w-5 text-primary" />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-sm font-semibold">Payment Setup</h4>
                                    <p className="text-xs text-muted-foreground">Experts are currently paid via Verdict Credits. Stripe Connect integration coming in Phase 6.5.</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
