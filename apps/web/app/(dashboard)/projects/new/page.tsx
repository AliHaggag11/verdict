"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { api, getToken } from "@/lib/api";
import { ArrowLeft, ArrowRight, Loader2, AlertCircle } from "lucide-react";

const STEPS = [
    { id: 1, title: "Your Idea", description: "Tell us what you want to build" },
    { id: 2, title: "Target Customer", description: "Who is this for?" },
    { id: 3, title: "Industry & Constraints", description: "Context and limitations" },
    { id: 4, title: "Revenue Intent", description: "How will this make money?" },
];

export default function NewProjectPage() {
    const router = useRouter();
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
                return true; // Optional step
            case 4:
                return true; // Optional step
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
                },
            });

            if (!response.success) {
                setError(response.error || "Failed to create project");
                return;
            }

            if (response.data) {
                router.push(`/projects/${response.data.id}`);
            }
        } catch {
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            {/* Progress indicator */}
            <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                    {STEPS.map((s, index) => (
                        <div key={s.id} className="flex items-center">
                            <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= s.id
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted text-muted-foreground"
                                    }`}
                            >
                                {s.id}
                            </div>
                            {index < STEPS.length - 1 && (
                                <div
                                    className={`w-16 md:w-24 h-0.5 mx-2 ${step > s.id ? "bg-primary" : "bg-muted"
                                        }`}
                                />
                            )}
                        </div>
                    ))}
                </div>
                <div className="text-center">
                    <p className="text-sm text-muted-foreground">
                        Step {step} of {STEPS.length}
                    </p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>{STEPS[step - 1].title}</CardTitle>
                    <CardDescription>{STEPS[step - 1].description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {error && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    {step === 1 && (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="name">Project Name</Label>
                                <Input
                                    id="name"
                                    placeholder="e.g., AI Recipe Planner"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="rawIdea">Describe Your Idea</Label>
                                <Textarea
                                    id="rawIdea"
                                    placeholder="Be as detailed as you want. Include the problem you're solving, your proposed solution, and why you think it will work. Don't worry about structure — we'll help organize it."
                                    value={rawIdea}
                                    onChange={(e) => setRawIdea(e.target.value)}
                                    className="min-h-[160px]"
                                />
                                <p className="text-xs text-muted-foreground">
                                    {rawIdea.length < 10
                                        ? "Please provide at least 10 characters"
                                        : "Good. Be as detailed as possible."}
                                </p>
                            </div>
                        </>
                    )}

                    {step === 2 && (
                        <div className="space-y-2">
                            <Label htmlFor="targetCustomer">Target Customer</Label>
                            <Textarea
                                id="targetCustomer"
                                placeholder="Who is this for? Be specific about demographics, behaviors, and pain points. e.g., 'Busy professionals aged 25-40 who cook at home but hate meal planning'"
                                value={targetCustomer}
                                onChange={(e) => setTargetCustomer(e.target.value)}
                                className="min-h-[120px]"
                            />
                        </div>
                    )}

                    {step === 3 && (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="industry">Industry / Category</Label>
                                <Input
                                    id="industry"
                                    placeholder="e.g., Food Tech, B2B SaaS, Consumer Health"
                                    value={industry}
                                    onChange={(e) => setIndustry(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="constraints">Constraints (Optional)</Label>
                                <Textarea
                                    id="constraints"
                                    placeholder="Any limitations? Budget, timeline, technical skills, regulatory requirements..."
                                    value={constraints}
                                    onChange={(e) => setConstraints(e.target.value)}
                                    className="min-h-[100px]"
                                />
                            </div>
                        </>
                    )}

                    {step === 4 && (
                        <div className="space-y-2">
                            <Label htmlFor="revenueIntent">Revenue Model (Optional)</Label>
                            <Textarea
                                id="revenueIntent"
                                placeholder="How do you plan to make money? e.g., 'Freemium with $9.99/month premium tier' or 'B2B SaaS at $99/seat/month'"
                                value={revenueIntent}
                                onChange={(e) => setRevenueIntent(e.target.value)}
                                className="min-h-[100px]"
                            />
                        </div>
                    )}

                    {/* Navigation buttons */}
                    <div className="flex justify-between pt-4">
                        <Button
                            variant="outline"
                            onClick={handleBack}
                            disabled={step === 1}
                            className="gap-2"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back
                        </Button>

                        {step < 4 ? (
                            <Button
                                onClick={handleNext}
                                disabled={!canProceed()}
                                className="gap-2"
                            >
                                Next
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        ) : (
                            <Button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="gap-2"
                            >
                                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                                Create Project
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
