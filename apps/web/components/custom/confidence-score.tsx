"use client";

import { cn } from "@/lib/utils";

interface ConfidenceScoreProps {
    score: number;
    showLabel?: boolean;
    showExplanation?: boolean;
    size?: "sm" | "md" | "lg" | "xl";
    className?: string;
}

const getAssessment = (score: number): { label: string; description: string } => {
    if (score >= 80) return {
        label: 'High',
        description: 'Analysis confidence is strong'
    };
    if (score >= 60) return {
        label: 'Moderate',
        description: 'Some factors remain uncertain'
    };
    if (score >= 40) return {
        label: 'Limited',
        description: 'Significant uncertainty in assessment'
    };
    return {
        label: 'Low',
        description: 'Analysis based on incomplete information'
    };
};

const getColorClass = (score: number): string => {
    if (score >= 80) return 'text-risk-low';
    if (score >= 60) return 'text-foreground';
    if (score >= 40) return 'text-risk-medium';
    return 'text-risk-high';
};

const getBarColorClass = (score: number): string => {
    if (score >= 80) return 'bg-risk-low';
    if (score >= 60) return 'bg-foreground/40';
    if (score >= 40) return 'bg-risk-medium';
    return 'bg-risk-high';
};

export function ConfidenceScore({
    score,
    showLabel = true,
    showExplanation = false,
    size = "md",
    className
}: ConfidenceScoreProps) {
    const assessment = getAssessment(score);

    const scoreSizes = {
        sm: "text-sm",
        md: "text-lg",
        lg: "text-2xl",
        xl: "text-3xl",
    };

    const labelSizes = {
        sm: "text-2xs",
        md: "text-xs",
        lg: "text-sm",
        xl: "text-base",
    };

    return (
        <div className={cn("flex flex-col", className)}>
            <div className="flex items-baseline gap-2">
                <span className={cn(
                    "font-mono font-medium",
                    scoreSizes[size],
                    getColorClass(score)
                )}>
                    {score}%
                </span>
                {showLabel && (
                    <span className={cn(
                        "uppercase tracking-widest text-muted-foreground font-medium",
                        labelSizes[size]
                    )}>
                        {assessment.label}
                    </span>
                )}
            </div>
            {showExplanation && (
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {assessment.description}
                </p>
            )}
        </div>
    );
}

// Bar variant for visual representation
export function ConfidenceBar({
    score,
    showValue = true,
    className
}: {
    score: number;
    showValue?: boolean;
    className?: string;
}) {
    return (
        <div className={cn("flex items-center gap-3", className)}>
            <div className="flex-1 h-1 bg-muted overflow-hidden">
                <div
                    className={cn("h-full transition-all duration-300", getBarColorClass(score))}
                    style={{ width: `${score}%` }}
                />
            </div>
            {showValue && (
                <span className={cn(
                    "font-mono text-xs font-medium min-w-[3ch]",
                    getColorClass(score)
                )}>
                    {score}
                </span>
            )}
        </div>
    );
}

// Compact inline variant
export function ConfidenceInline({
    score,
    className
}: {
    score: number;
    className?: string;
}) {
    return (
        <span className={cn(
            "font-mono text-sm font-medium",
            getColorClass(score),
            className
        )}>
            {score}%
        </span>
    );
}
