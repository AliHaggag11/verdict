"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, getToken } from "@/lib/api";
import { Loader2, UserPlus, CheckCircle2, AlertCircle } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

export default function AdminExpertsPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
    const [message, setMessage] = useState("");

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setStatus("idle");
        setMessage("");

        try {
            const response = await api("/auth/experts", {
                method: "POST",
                token: getToken() || undefined,
                body: { name, email },
            });

            if (response.success) {
                setStatus("success");
                setMessage(response.message || "Expert invitation sent successfully.");
                setName("");
                setEmail("");
            } else {
                setStatus("error");
                setMessage(response.error || "Failed to invite expert.");
            }
        } catch (error) {
            setStatus("error");
            setMessage("A network error occurred.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
                <p className="text-muted-foreground">Manage platform experts and roles</p>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <UserPlus className="h-5 w-5 text-primary" />
                        <CardTitle>Invite New Expert</CardTitle>
                    </div>
                    <CardDescription>
                        Send an invitation to a new expert. They will receive an email to set up their account.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleInvite} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                                id="name"
                                placeholder="John Doe"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="john@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        {status === "success" && (
                            <Alert className="bg-green-500/10 text-green-500 border-green-500/20">
                                <CheckCircle2 className="h-4 w-4" />
                                <AlertTitle>Success</AlertTitle>
                                <AlertDescription>{message}</AlertDescription>
                            </Alert>
                        )}

                        {status === "error" && (
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>Error</AlertTitle>
                                <AlertDescription>{message}</AlertDescription>
                            </Alert>
                        )}

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Send Invitation
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Expert Network Stats</CardTitle>
                    <CardDescription>Overiew of current expert activity</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-3 gap-4 text-center">
                        <div className="p-4 bg-muted rounded-lg">
                            <p className="text-2xl font-bold">12</p>
                            <p className="text-xs text-muted-foreground">Active Experts</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg">
                            <p className="text-2xl font-bold">45</p>
                            <p className="text-xs text-muted-foreground">Total Reviews</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg">
                            <p className="text-2xl font-bold">4.8</p>
                            <p className="text-xs text-muted-foreground">Avg Rating</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
