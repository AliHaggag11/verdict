"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import { Loader2, Check } from "lucide-react";
import { api, setTokens } from "@/lib/api";

export default function RegisterPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords don't match");
            return;
        }

        setLoading(true);

        try {
            const response = await api<{ message: string }>("/auth/register", {
                method: "POST",
                body: { email, password, name: email.split('@')[0] }
            });

            if (!response.success) {
                throw new Error(response.error || "Registration failed");
            }

            setSuccess(true);
            // Note: The API sends a verification email, so we show success and redirect after a delay
            setTimeout(() => router.push("/login"), 2000);
        } catch (err: any) {
            setError(err.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-black flex">
            {/* Left - Visual */}
            <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center p-16 relative overflow-hidden border-r border-white/20">
                {/* Grid pattern */}
                <div className="absolute inset-0 opacity-5" style={{
                    backgroundImage: 'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)',
                    backgroundSize: '50px 50px'
                }} />

                {/* Content */}
                <div className="relative z-10 space-y-12 max-w-lg">
                    <h2 className="text-6xl font-black text-white tracking-tighter leading-tight">
                        DON'T<br />WASTE<br />TIME
                    </h2>

                    {/* Features */}
                    <div className="space-y-4">
                        {[
                            'AI-powered validation',
                            'Competitive intelligence',
                            'Financial modeling',
                            'Execution framework',
                        ].map((feature, i) => (
                            <div key={i} className="flex items-center gap-3 border-l-2 border-red-500 pl-4">
                                <span className="text-white/70 font-mono text-sm">{feature}</span>
                            </div>
                        ))}
                    </div>

                    <p className="text-white/60 font-mono text-sm">
                        Join 500+ founders building smarter
                    </p>
                </div>
            </div>

            {/* Right - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
                <div className="w-full max-w-md space-y-8">
                    {success ? (
                        /* Success State */
                        <div className="space-y-6 text-center">
                            <div className="inline-flex items-center justify-center w-20 h-20 border-2 border-green-500 text-green-500">
                                <Check className="w-10 h-10" />
                            </div>
                            <h1 className="text-4xl font-black text-white tracking-tighter">
                                CHECK YOUR EMAIL
                            </h1>
                            <p className="text-white/60 font-mono text-sm">
                                Verification link sent. Check your inbox to activate your account.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Header */}
                            <div className="space-y-4">
                                <Link href="/" className="inline-block text-white text-2xl font-black tracking-tighter uppercase hover:text-red-500 transition-colors">
                                    VERDICT
                                </Link>
                                <div className="h-px w-12 bg-red-500" />
                                <h1 className="text-5xl font-black text-white tracking-tighter">
                                    REGISTER
                                </h1>
                                <p className="text-white/60 font-mono text-sm">
                                    Start validating your ideas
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
                                            minLength={8}
                                            className="bg-white/5 border-white/20 text-white focus:border-red-500 focus:ring-0 font-mono"
                                            placeholder="••••••••"
                                        />
                                    </div>

                                    {/* Confirm Password */}
                                    <div className="space-y-2">
                                        <Label className="text-xs text-white/60 font-mono uppercase tracking-wider">Confirm Password</Label>
                                        <Input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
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
                                            Creating account...
                                        </>
                                    ) : (
                                        "Create Account"
                                    )}
                                </Button>
                            </form>

                            {/* Footer Links */}
                            <div className="border-t border-white/10 pt-6 space-y-3">
                                <p className="text-sm text-white/60 font-mono">
                                    Already have an account?{" "}
                                    <Link href="/login" className="text-white hover:text-red-500 transition-colors">
                                        Log in
                                    </Link>
                                </p>
                                <Link href="/" className="block text-xs text-white/40 hover:text-white/60 transition-colors font-mono uppercase tracking-wider">
                                    ← Back to Home
                                </Link>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
