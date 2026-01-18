"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, CheckCircle2, XCircle, Loader2, KeyRound } from "lucide-react";
import { api, setTokens } from "@/lib/api";
import Link from "next/link";

function VerifyContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token");
    const isExpertInvite = searchParams.get("type") === "expert";

    const [status, setStatus] = useState<"loading" | "setup" | "success" | "error">("loading");
    const [error, setError] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!token) {
            setStatus("error");
            setError("Missing verification token.");
            return;
        }

        // If it's a normal verification, do it immediately
        if (!isExpertInvite) {
            verifyEmail();
        } else {
            setStatus("setup");
        }
    }, [token, isExpertInvite]);

    const verifyEmail = async (userPassword?: string) => {
        try {
            setSubmitting(true);
            const response = await api<{
                user: { id: string; email: string; name: string; role: string };
                tokens: { accessToken: string; refreshToken: string };
            }>("/auth/verify", {
                method: "POST",
                body: {
                    token,
                    password: userPassword
                },
            });

            if (response.success && response.data) {
                setTokens(response.data.tokens.accessToken, response.data.tokens.refreshToken);
                setStatus("success");
                // Auto redirect after 3 seconds
                setTimeout(() => {
                    router.push("/dashboard");
                }, 3000);
            } else {
                setStatus("error");
                setError(response.error || "Verification failed. The link may be expired.");
            }
        } catch {
            setStatus("error");
            setError("Network error. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleSetup = (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }
        if (password.length < 8) {
            setError("Password must be at least 8 characters");
            return;
        }
        verifyEmail(password);
    };

    return (
        <Card className="w-full max-w-md">
            <CardHeader className="text-center">
                <div className="flex justify-center mb-4">
                    <Shield className="h-10 w-10 text-primary" />
                </div>
                <CardTitle>
                    {status === "setup" ? "Set Up Your Expert Account" : "Email Verification"}
                </CardTitle>
                <CardDescription>
                    {status === "setup"
                        ? "Please set a password to complete your account setup."
                        : "Completing your registration"}
                </CardDescription>
            </CardHeader>
            <CardContent className="text-center py-6">
                {status === "loading" && (
                    <div className="space-y-4">
                        <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto" />
                        <p className="text-muted-foreground">Verifying your invitation...</p>
                    </div>
                )}

                {status === "setup" && (
                    <form onSubmit={handleSetup} className="space-y-4 text-left">
                        <div className="space-y-2">
                            <Label htmlFor="password">Create Password</Label>
                            <div className="relative">
                                <KeyRound className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="password"
                                    type="password"
                                    className="pl-10"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirm-password">Confirm Password</Label>
                            <div className="relative">
                                <KeyRound className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="confirm-password"
                                    type="password"
                                    className="pl-10"
                                    placeholder="••••••••"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        {error && <p className="text-sm text-destructive">{error}</p>}
                        <Button type="submit" className="w-full" disabled={submitting}>
                            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Complete Account Setup
                        </Button>
                    </form>
                )}

                {status === "success" && (
                    <div className="space-y-4">
                        <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto" />
                        <h3 className="text-xl font-semibold text-green-500">Account Ready!</h3>
                        <p className="text-muted-foreground">
                            Your account has been successfully set up. Redirecting you to the dashboard...
                        </p>
                    </div>
                )}

                {status === "error" && (
                    <div className="space-y-4">
                        <XCircle className="h-12 w-12 text-destructive mx-auto" />
                        <h3 className="text-xl font-semibold text-destructive">Setup Failed</h3>
                        <p className="text-muted-foreground">{error}</p>
                    </div>
                )}
            </CardContent>
            <CardFooter className="justify-center">
                {status === "error" ? (
                    <Button asChild className="w-full">
                        <Link href="/login">Back to Login</Link>
                    </Button>
                ) : status === "success" ? (
                    <Button asChild className="w-full">
                        <Link href="/dashboard">Go to Dashboard</Link>
                    </Button>
                ) : null}
            </CardFooter>
        </Card>
    );
}

export default function VerifyPage() {
    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <Suspense fallback={
                <Card className="w-full max-w-md">
                    <CardContent className="p-12 flex justify-center">
                        <Loader2 className="h-12 w-12 text-primary animate-spin" />
                    </CardContent>
                </Card>
            }>
                <VerifyContent />
            </Suspense>
        </div>
    );
}
