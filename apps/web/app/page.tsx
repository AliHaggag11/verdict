import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, AlertTriangle, Target } from "lucide-react";

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b">
                <div className="container mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Shield className="h-6 w-6" />
                        <span className="text-xl font-semibold">Verdict</span>
                    </div>
                    <nav className="flex items-center gap-4">
                        <Link href="/login">
                            <Button variant="ghost">Log in</Button>
                        </Link>
                        <Link href="/register">
                            <Button>Get Started</Button>
                        </Link>
                    </nav>
                </div>
            </header>

            {/* Hero */}
            <section className="container mx-auto px-6 py-24 text-center max-w-3xl">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
                    Decide before you build
                </h1>
                <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                    An AI Product Manager that challenges weak ideas, flags risks,
                    and prevents you from wasting months on products nobody wants.
                </p>
                <Link href="/register">
                    <Button size="lg" className="gap-2">
                        Start Your Analysis <ArrowRight className="h-4 w-4" />
                    </Button>
                </Link>
            </section>

            {/* Value Props */}
            <section className="border-t bg-muted/30">
                <div className="container mx-auto px-6 py-16">
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="space-y-3">
                            <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center">
                                <AlertTriangle className="h-5 w-5 text-red-600" />
                            </div>
                            <h3 className="text-lg font-semibold">Brutally Honest</h3>
                            <p className="text-muted-foreground">
                                No fake encouragement. If your idea is weak, we&apos;ll tell you why.
                                Real PMs save founders from wasting years.
                            </p>
                        </div>
                        <div className="space-y-3">
                            <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center">
                                <Target className="h-5 w-5 text-amber-600" />
                            </div>
                            <h3 className="text-lg font-semibold">Decision Support</h3>
                            <p className="text-muted-foreground">
                                Clear Proceed / Validate / Stop signals.
                                Reduce uncertainty and kill bad ideas early.
                            </p>
                        </div>
                        <div className="space-y-3">
                            <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                                <Shield className="h-5 w-5 text-green-600" />
                            </div>
                            <h3 className="text-lg font-semibold">Full Analysis</h3>
                            <p className="text-muted-foreground">
                                Idea interrogation, competitor analysis, differentiation,
                                PRD generation, user interviews, and cost estimation.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Philosophy */}
            <section className="border-t">
                <div className="container mx-auto px-6 py-16 max-w-2xl text-center">
                    <h2 className="text-2xl font-semibold mb-4">Our Philosophy</h2>
                    <p className="text-muted-foreground leading-relaxed">
                        Most startup tools tell you what you want to hear.
                        Verdict tells you what you need to hear.
                        Clarity over encouragement. Opinionated over generic.
                        Every output reduces uncertainty or kills a bad idea early.
                    </p>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t">
                <div className="container mx-auto px-6 py-8">
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                            <Shield className="h-4 w-4" />
                            <span>Verdict</span>
                        </div>
                        <p>Built for founders who value truth over comfort.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
