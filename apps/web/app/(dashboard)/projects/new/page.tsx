"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { api, getToken } from "@/lib/api";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { useWorkspace } from "@/contexts/workspace-context";

const STEPS = [
    { id: 1, title: "IDEA", description: "What are you building?" },
    { id: 2, title: "CUSTOMER", description: "Who is this for?" },
    { id: 3, title: "CONTEXT", description: "Industry & constraints" },
    { id: 4, title: "REVENUE", description: "How will this make money?" },
];

export default function NewProjectPage() {
    const router = useRouter();
    const { currentWorkspace } = useWorkspace();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Form state
    const [name, setName] = useState("");
    const [rawIdea, setRawIdea] = useState("");
    const [targetCustomer, setTargetCustomer] = useState("");
    const [industry, setIndustry] = useState("");
    const [constraints, setConstraints] = useState("");
    const [revenueIntent, setRevenueIntent] = useState("");

    const canProceed = () => {
        switch (step) {
            case 1:
                return name.trim().length >= 3 && rawIdea.trim().length >= 10;
            case 2:
                return targetCustomer.trim().length >= 5;
            case 3:
                return true;
            case 4:
                return true;
            default:
                return false;
        }
    };

    const handleNext = () => {
        if (step < 4) {
            setStep(step + 1);
        }
    };

    const handleBack = () => {
        if (step > 1) {
            setStep(step - 1);
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError("");

        try {
            const token = getToken();
            if (!token) {
                router.push("/login");
                return;
            }

            console.log('[NewProject] Submitting project:', { name, rawIdea, targetCustomer, industry, constraints, revenueIntent });

            const response = await api<{ id: string }>("/projects", {
                method: "POST",
                token,
                body: {
                    name,
                    rawIdea,
                    targetCustomer: targetCustomer || undefined,
                    industry: industry || undefined,
                    constraints: constraints || undefined,
                    revenueIntent: revenueIntent || undefined,
                    workspaceId: currentWorkspace?.id || undefined,
                },
            });

            console.log('[NewProject] API Response:', response);

            if (!response.success) {
                console.error('[NewProject] API Error:', response.error);
                setError(response.error || "Failed to create project");
                return;
            }

            if (response.data?.id) {
                console.log('[NewProject] Navigating to project:', response.data.id);
                router.push(`/projects/${response.data.id}`);
            } else {
                console.error('[NewProject] No project ID in response:', response);
                setError("Project created but no ID returned. Please check your projects list.");
            }
        } catch (err) {
            console.error('[NewProject] Network error:', err);
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            {/* Header */}
            <div className="mb-12 border-b border-border pb-8">
                <div className="flex items-center gap-3 mb-4">
                    <div className="h-px w-12 bg-destructive" />
                    <span className="text-xs text-muted-foreground tracking-[0.3em] font-mono uppercase">
                        New Project
                    </span>
                </div>
                <h1 className="text-5xl font-black text-foreground tracking-tighter uppercase">
                    CREATE ANALYSIS
                </h1>
            </div>

            {/* Progress - Brutalist Steps */}
            <div className="flex items-center gap-0 mb-12 border border-border">
                {STEPS.map((s, index) => (
                    <div
                        key={s.id}
                        className={`flex-1 px-4 py-3 text-center font-mono text-xs uppercase tracking-wider transition-colors ${step >= s.id
                            ? "bg-foreground text-background"
                            : "bg-transparent text-muted-foreground"
                            } ${index !== STEPS.length - 1 ? "border-r border-border" : ""}`}
                    >
                        {s.title}
                    </div>
                ))}
            </div>

            {/* Form */}
            <div className="border-l-2 border-border pl-8 space-y-8">
                {error && (
                    <Alert variant="destructive" className="border-destructive bg-destructive/10">
                        <AlertDescription className="font-mono uppercase text-sm">{error}</AlertDescription>
                    </Alert>
                )}

                {step === 1 && (
                    <div className="space-y-8">
                        <div className="space-y-4">
                            <Label htmlFor="name" className="text-xs uppercase tracking-widest text-muted-foreground font-mono">
                                Project Name
                            </Label>
                            <Input
                                id="name"
                                placeholder="e.g., AI Recipe Planner"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="bg-transparent border-border focus:border-foreground font-mono"
                            />
                        </div>
                        <div className="space-y-4">
                            <Label htmlFor="rawIdea" className="text-xs uppercase tracking-widest text-muted-foreground font-mono">
                                Describe Your Idea
                            </Label>
                            <Textarea
                                id="rawIdea"
                                placeholder="Include the problem you're solving, your proposed solution, and why you think it will work. Be as detailed as possible."
                                value={rawIdea}
                                onChange={(e) => setRawIdea(e.target.value)}
                                className="min-h-[200px] bg-transparent border-border focus:border-foreground resize-none font-mono"
                            />
                            <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
                                {rawIdea.length} CHARACTERS
                            </p>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-4">
                        <Label htmlFor="targetCustomer" className="text-xs uppercase tracking-widest text-muted-foreground font-mono">
                            Target Customer
                        </Label>
                        <Textarea
                            id="targetCustomer"
                            placeholder="Who is this for? Be specific about demographics, behaviors, and pain points."
                            value={targetCustomer}
                            onChange={(e) => setTargetCustomer(e.target.value)}
                            className="min-h-[160px] bg-transparent border-border focus:border-foreground resize-none font-mono"
                        />
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-8">
                        <div className="space-y-4">
                            <Label htmlFor="industry" className="text-xs uppercase tracking-widest text-muted-foreground font-mono">
                                Industry
                            </Label>
                            <Input
                                id="industry"
                                placeholder="e.g., Food Tech, B2B SaaS, Consumer Health"
                                value={industry}
                                onChange={(e) => setIndustry(e.target.value)}
                                className="bg-transparent border-border focus:border-foreground font-mono"
                            />
                        </div>
                        <div className="space-y-4">
                            <Label htmlFor="constraints" className="text-xs uppercase tracking-widest text-muted-foreground font-mono">
                                Constraints <span className="text-muted-foreground/50">(optional)</span>
                            </Label>
                            <Textarea
                                id="constraints"
                                placeholder="Budget, timeline, technical limitations, regulatory requirements..."
                                value={constraints}
                                onChange={(e) => setConstraints(e.target.value)}
                                className="min-h-[120px] bg-transparent border-border focus:border-foreground resize-none font-mono"
                            />
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div className="space-y-4">
                        <Label htmlFor="revenueIntent" className="text-xs uppercase tracking-widest text-muted-foreground font-mono">
                            Revenue Model <span className="text-muted-foreground/50">(optional)</span>
                        </Label>
                        <Textarea
                            id="revenueIntent"
                            placeholder="How do you plan to make money? e.g., 'Freemium with $9.99/month premium' or 'B2B SaaS at $99/seat/month'"
                            value={revenueIntent}
                            onChange={(e) => setRevenueIntent(e.target.value)}
                            className="min-h-[120px] bg-transparent border-border focus:border-foreground resize-none font-mono"
                        />
                    </div>
                )}

                {/* Navigation */}
                <div className="flex justify-between pt-8 border-t border-border">
                    <Button
                        variant="outline"
                        onClick={handleBack}
                        disabled={step === 1}
                        className="border-border hover:bg-foreground hover:text-background font-mono uppercase tracking-widest"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                    </Button>

                    {step < 4 ? (
                        <Button
                            onClick={handleNext}
                            disabled={!canProceed()}
                            className="bg-foreground text-background hover:bg-destructive font-mono uppercase tracking-widest"
                        >
                            Continue
                            <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                    ) : (
                        <Button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background font-mono uppercase tracking-widest"
                        >
                            {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                            Create Project
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
