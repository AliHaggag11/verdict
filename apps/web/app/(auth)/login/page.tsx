"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { api, setTokens } from "@/lib/api";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await api<{ user: any; tokens: { accessToken: string; refreshToken: string } }>("/auth/login", {
                method: "POST",
                body: { email, password }
            });

            if (!response.success || !response.data) {
                throw new Error(response.error || "Login failed");
            }

            setTokens(response.data.tokens.accessToken, response.data.tokens.refreshToken);
            router.push("/dashboard");
        } catch (err: any) {
            setError(err.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-black flex">
            {/* Left - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 border-r border-white/20">
                <div className="w-full max-w-md space-y-8">
                    {/* Header */}
                    <div className="space-y-4">
                        <Link href="/" className="inline-block text-white text-2xl font-black tracking-tighter uppercase hover:text-red-500 transition-colors">
                            VERDICT
                        </Link>
                        <div className="h-px w-12 bg-red-500" />
                        <h1 className="text-5xl font-black text-white tracking-tighter">
                            LOG IN
                        </h1>
                        <p className="text-white/60 font-mono text-sm">
                            Access your validation dashboard
                        </p>
                    </div>

                    {/* Error Alert */}
                    {error && (
                        <Alert className="bg-red-500/10 border-red-500/30 text-red-500">
                            {error}
                        </Alert>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                            {/* Email */}
                            <div className="space-y-2">
                                <Label className="text-xs text-white/60 font-mono uppercase tracking-wider">Email</Label>
                                <Input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="bg-white/5 border-white/20 text-white focus:border-red-500 focus:ring-0 font-mono"
                                    placeholder="your@email.com"
                                />
                            </div>

                            {/* Password */}
                            <div className="space-y-2">
                                <Label className="text-xs text-white/60 font-mono uppercase tracking-wider">Password</Label>
                                <Input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="bg-white/5 border-white/20 text-white focus:border-red-500 focus:ring-0 font-mono"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        {/* Submit */}
                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-red-500 text-white hover:bg-white hover:text-black border-0 font-mono uppercase tracking-widest transition-all duration-300 disabled:opacity-50"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Logging in...
                                </>
                            ) : (
                                "Log In"
                            )}
                        </Button>
                    </form>

                    {/* Footer Links */}
                    <div className="border-t border-white/10 pt-6 space-y-3">
                        <p className="text-sm text-white/60 font-mono">
                            Don't have an account?{" "}
                            <Link href="/register" className="text-white hover:text-red-500 transition-colors">
                                Register
                            </Link>
                        </p>
                        <Link href="/" className="block text-xs text-white/40 hover:text-white/60 transition-colors font-mono uppercase tracking-wider">
                            ← Back to Home
                        </Link>
                    </div>
                </div>
            </div>

            {/* Right - Visual */}
            <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center p-16 relative overflow-hidden">
                {/* Grid pattern */}
                <div className="absolute inset-0 opacity-5" style={{
                    backgroundImage: 'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)',
                    backgroundSize: '50px 50px'
                }} />

                {/* Content */}
                <div className="relative z-10 space-y-12 max-w-lg">
                    <h2 className="text-6xl font-black text-white tracking-tighter leading-tight">
                        KILL BAD<br />IDEAS<br />FASTER
                    </h2>

                    {/* Stats */}
                    <div className="space-y-0 border border-white/20">
                        {[
                            { stat: '87%', label: 'Accuracy' },
                            { stat: '10K+', label: 'Validated' },
                            { stat: '40hrs', label: 'Saved' },
                        ].map((item, i) => (
                            <div key={i} className="flex items-baseline justify-between p-6 border-b border-white/10 last:border-b-0">
                                <span className="text-4xl font-light text-white">{item.stat}</span>
                                <span className="text-xs text-white/60 uppercase tracking-wider font-mono">{item.label}</span>
                            </div>
                        ))}
                    </div>

                    <p className="text-white/60 font-mono text-sm">
                        "AI validation that actually works. No fluff, just truth."
                    </p>
                </div>
            </div>
        </div>
    );
}
