import { cn } from "@/lib/utils";

interface VerdictScoreBadgeProps {
    score: number;
    showExplanation?: boolean;
    showLabel?: boolean;
    size?: "sm" | "md" | "lg" | "xl";
    className?: string;
}

export function VerdictScoreBadge({
    score,
    showExplanation = false,
    showLabel = true,
    size = "md",
    className
}: VerdictScoreBadgeProps) {

    // Semantic assessment based on score
    const getAssessment = (score: number): { label: string; description: string } => {
        if (score >= 80) return {
            label: 'Strong',
            description: 'Idea demonstrates solid fundamentals and clear market viability'
        };
        if (score >= 65) return {
            label: 'Viable',
            description: 'Core concept is sound but key assumptions remain unvalidated'
        };
        if (score >= 50) return {
            label: 'Uncertain',
            description: 'Significant gaps in market fit or competitive positioning'
        };
        if (score >= 35) return {
            label: 'Weak',
            description: 'Critical weaknesses in value proposition or market opportunity'
        };
        return {
            label: 'Critical',
            description: 'Fundamental issues require substantial rethinking'
        };
    };

    // Color based on score tier
    const getColorClass = (score: number): string => {
        if (score >= 80) return 'text-risk-low';
        if (score >= 65) return 'text-foreground';
        if (score >= 50) return 'text-risk-medium';
        return 'text-risk-high';
    };

    const sizeClasses = {
        sm: "text-lg",
        md: "text-2xl",
        lg: "text-4xl",
        xl: "text-5xl"
    };

    const labelSizes = {
        sm: "text-2xs",
        md: "text-xs",
        lg: "text-sm",
        xl: "text-base"
    };

    const assessment = getAssessment(score);
    const colorClass = getColorClass(score);

    return (
        <div className={cn("flex flex-col", className)}>
            <div className="flex items-baseline gap-2">
                <span className={cn(
                    "font-mono font-medium tracking-tighter",
                    sizeClasses[size],
                    colorClass
                )}>
                    {score}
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
                <p className="text-xs text-muted-foreground mt-1 max-w-[200px] leading-relaxed">
                    {assessment.description}
                </p>
            )}
        </div>
    );
}

// Compact inline variant for use in tables/lists
export function VerdictScoreInline({
    score,
    className
}: {
    score: number;
    className?: string;
}) {
    const getColorClass = (score: number): string => {
        if (score >= 80) return 'text-risk-low';
        if (score >= 65) return 'text-foreground';
        if (score >= 50) return 'text-risk-medium';
        return 'text-risk-high';
    };

    return (
        <span className={cn(
            "font-mono text-sm font-medium",
            getColorClass(score),
            className
        )}>
            {score}
        </span>
    );
}
