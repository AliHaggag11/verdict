"use client";

import { useState } from "react";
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
        <div className="max-w-2xl mx-auto space-y-12">
            {/* Header */}
            <div className="border-b border-border pb-8">
                <div className="flex items-center gap-3 mb-4">
                    <div className="h-px w-12 bg-destructive" />
                    <span className="text-xs text-muted-foreground tracking-[0.3em] font-mono uppercase">
                        Admin Portal
                    </span>
                </div>
                <h1 className="text-5xl font-black text-foreground tracking-tighter uppercase">
                    EXPERT MANAGEMENT
                </h1>
                <p className="text-muted-foreground font-mono text-sm mt-4 uppercase tracking-wider">
                    Manage platform experts and roles
                </p>
            </div>

            {/* Invite Expert Form */}
            <div className="border border-border">
                <div className="p-8 border-b border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <UserPlus className="h-5 w-5 text-destructive" />
                        <h2 className="text-lg font-black uppercase">Invite New Expert</h2>
                    </div>
                    <p className="text-muted-foreground font-mono text-xs uppercase tracking-wider">
                        Send an invitation to a new expert. They will receive an email to set up their account.
                    </p>
                </div>
                <div className="p-8">
                    <form onSubmit={handleInvite} className="space-y-6">
                        <div className="space-y-3">
                            <Label htmlFor="name" className="text-xs uppercase tracking-widest text-muted-foreground font-mono">
                                Full Name
                            </Label>
                            <Input
                                id="name"
                                placeholder="John Doe"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                className="bg-transparent border-border focus:border-foreground font-mono"
                            />
                        </div>
                        <div className="space-y-3">
                            <Label htmlFor="email" className="text-xs uppercase tracking-widest text-muted-foreground font-mono">
                                Email Address
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="john@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="bg-transparent border-border focus:border-foreground font-mono"
                            />
                        </div>

                        {status === "success" && (
                            <Alert className="bg-green-500/10 text-green-500 border-green-500/20">
                                <CheckCircle2 className="h-4 w-4" />
                                <AlertTitle className="font-black uppercase">Success</AlertTitle>
                                <AlertDescription className="font-mono text-sm">{message}</AlertDescription>
                            </Alert>
                        )}

                        {status === "error" && (
                            <Alert variant="destructive" className="border-destructive bg-destructive/10">
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle className="font-black uppercase">Error</AlertTitle>
                                <AlertDescription className="font-mono text-sm">{message}</AlertDescription>
                            </Alert>
                        )}

                        <Button
                            type="submit"
                            className="w-full bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background font-mono uppercase tracking-widest"
                            disabled={loading}
                        >
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Send Invitation
                        </Button>
                    </form>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="border border-border">
                <div className="p-8 border-b border-border">
                    <h2 className="text-lg font-black uppercase">Expert Network Stats</h2>
                    <p className="text-muted-foreground font-mono text-xs uppercase tracking-wider mt-1">
                        Overview of current expert activity
                    </p>
                </div>
                <div className="grid grid-cols-3 gap-0">
                    <div className="p-8 text-center border-r border-border">
                        <div className="text-5xl font-light font-mono text-foreground">12</div>
                        <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-2">Active Experts</div>
                    </div>
                    <div className="p-8 text-center border-r border-border">
                        <div className="text-5xl font-light font-mono text-foreground">45</div>
                        <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-2">Total Reviews</div>
                    </div>
                    <div className="p-8 text-center">
                        <div className="text-5xl font-light font-mono text-foreground">4.8</div>
                        <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-2">Avg Rating</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
