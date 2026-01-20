import { cn } from "@/lib/utils";

interface RecommendationBadgeProps {
    recommendation: "PROCEED" | "VALIDATE" | "STOP" | null;
    size?: "sm" | "md" | "lg";
    showExplanation?: boolean;
    className?: string;
}

const config = {
    PROCEED: {
        label: "PROCEED",
        description: "Fundamentals are sound. Begin execution with confidence.",
        colorClass: "text-risk-low border-risk-low/30 bg-risk-low/10",
    },
    VALIDATE: {
        label: "VALIDATE",
        description: "Key assumptions remain untested. Gather evidence before committing.",
        colorClass: "text-risk-medium border-risk-medium/30 bg-risk-medium/10",
    },
    STOP: {
        label: "STOP",
        description: "Critical issues identified. Do not proceed without substantial changes.",
        colorClass: "text-risk-high border-risk-high/30 bg-risk-high/10",
    },
};

export function RecommendationBadge({
    recommendation,
    size = "md",
    showExplanation = false,
    className
}: RecommendationBadgeProps) {
    if (!recommendation) {
        return (
            <div className={cn("flex flex-col", className)}>
                <span className="text-xs uppercase tracking-widest text-muted-foreground font-medium">
                    PENDING
                </span>
                {showExplanation && (
                    <p className="text-xs text-muted-foreground/60 mt-1">
                        Analysis not yet completed
                    </p>
                )}
            </div>
        );
    }

    const { label, description, colorClass } = config[recommendation];

    const sizes = {
        sm: "text-xs px-2 py-1",
        md: "text-sm px-3 py-1.5",
        lg: "text-base px-4 py-2",
    };

    return (
        <div className={cn("flex flex-col", className)}>
            <div className={cn(
                "inline-flex items-center border font-semibold uppercase tracking-widest",
                colorClass,
                sizes[size]
            )}>
                {label}
            </div>
            {showExplanation && (
                <p className="text-xs text-muted-foreground mt-2 max-w-[240px] leading-relaxed">
                    {description}
                </p>
            )}
        </div>
    );
}

// Inline variant for compact display
export function RecommendationInline({
    recommendation,
    className
}: {
    recommendation: "PROCEED" | "VALIDATE" | "STOP" | null;
    className?: string;
}) {
    if (!recommendation) {
        return (
            <span className={cn(
                "text-xs uppercase tracking-widest text-muted-foreground font-medium",
                className
            )}>
                PENDING
            </span>
        );
    }

    const { label, colorClass } = config[recommendation];

    return (
        <span className={cn(
            "text-xs uppercase tracking-widest font-semibold",
            colorClass.split(' ')[0], // Just the text color
            className
        )}>
            {label}
        </span>
    );
}
