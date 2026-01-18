"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, AlertCircle, Loader2 } from "lucide-react";
import { api, setTokens } from "@/lib/api";

export default function RegisterPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await api<{
                user: { id: string; email: string; name: string; role: string };
                tokens: { accessToken: string; refreshToken: string };
            }>("/auth/register", {
                method: "POST",
                body: { name, email, password },
            });

            if (response.success) {
                setSuccess(true);
            }
        } catch {
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="flex items-center justify-center gap-2 mb-8">
                    <Shield className="h-8 w-8" />
                    <span className="text-2xl font-semibold">Verdict</span>
                </div>

                <Card>
                    <CardHeader className="text-center">
                        <CardTitle>Create your account</CardTitle>
                        <CardDescription>Start validating your ideas with honest feedback</CardDescription>
                    </CardHeader>
                    <form onSubmit={handleSubmit}>
                        <CardContent className="space-y-4">
                            {success ? (
                                <div className="text-center py-8 space-y-4">
                                    <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Shield className="h-8 w-8 text-primary" />
                                    </div>
                                    <h3 className="text-xl font-semibold">Verify your email</h3>
                                    <p className="text-muted-foreground">
                                        We've sent a verification link to <strong>{email}</strong>.
                                        Please check your inbox to complete your registration.
                                    </p>
                                    <Button variant="outline" className="w-full" asChild>
                                        <Link href="/login">Return to login</Link>
                                    </Button>
                                </div>
                            ) : (
                                <>
                                    {error && (
                                        <Alert variant="destructive">
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>{error}</AlertDescription>
                                        </Alert>
                                    )}
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Name</Label>
                                        <Input
                                            id="name"
                                            type="text"
                                            placeholder="Your name"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="you@example.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="password">Password</Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            placeholder="At least 8 characters"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                            minLength={8}
                                        />
                                    </div>
                                </>
                            )}
                        </CardContent>
                        {!success && (
                            <CardFooter className="flex flex-col gap-4">
                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Create Account
                                </Button>
                                <p className="text-sm text-muted-foreground text-center">
                                    Already have an account?{" "}
                                    <Link href="/login" className="text-primary hover:underline">
                                        Sign in
                                    </Link>
                                </p>
                            </CardFooter>
                        )}
                    </form>
                </Card>
            </div>
        </div>
    );
}
