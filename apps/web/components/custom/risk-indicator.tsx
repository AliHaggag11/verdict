import { cn } from "@/lib/utils";

interface RiskIndicatorProps {
    level: "LOW" | "MEDIUM" | "HIGH" | null;
    showLabel?: boolean;
    showExplanation?: boolean;
    size?: "sm" | "md" | "lg";
    className?: string;
}

const config = {
    LOW: {
        label: "LOW",
        description: "Risk factors are manageable and well understood",
        colorClass: "text-risk-low",
        bgClass: "bg-risk-low/10 border-risk-low/30",
        dotClass: "bg-risk-low",
    },
    MEDIUM: {
        label: "MEDIUM",
        description: "Notable risks require monitoring and mitigation planning",
        colorClass: "text-risk-medium",
        bgClass: "bg-risk-medium/10 border-risk-medium/30",
        dotClass: "bg-risk-medium",
    },
    HIGH: {
        label: "HIGH",
        description: "Critical risks could fundamentally undermine viability",
        colorClass: "text-risk-high",
        bgClass: "bg-risk-high/10 border-risk-high/30",
        dotClass: "bg-risk-high",
    },
};

export function RiskIndicator({
    level,
    showLabel = true,
    showExplanation = false,
    size = "md",
    className
}: RiskIndicatorProps) {
    if (!level) {
        return (
            <div className={cn("flex items-center gap-2", className)}>
                <div className="w-2 h-2 rounded-full bg-muted-foreground/30" />
                <span className="text-xs uppercase tracking-widest text-muted-foreground font-medium">
                    UNKNOWN
                </span>
            </div>
        );
    }

    const { label, description, colorClass, dotClass } = config[level];

    const sizes = {
        sm: "text-2xs",
        md: "text-xs",
        lg: "text-sm",
    };

    const dotSizes = {
        sm: "w-1.5 h-1.5",
        md: "w-2 h-2",
        lg: "w-2.5 h-2.5",
    };

    return (
        <div className={cn("flex flex-col", className)}>
            <div className="flex items-center gap-2">
                <div className={cn("rounded-full", dotClass, dotSizes[size])} />
                {showLabel && (
                    <span className={cn(
                        "uppercase tracking-widest font-semibold",
                        colorClass,
                        sizes[size]
                    )}>
                        {label} RISK
                    </span>
                )}
            </div>
            {showExplanation && (
                <p className="text-xs text-muted-foreground mt-1 max-w-[200px] leading-relaxed ml-4">
                    {description}
                </p>
            )}
        </div>
    );
}

// Bar visualization for risk level
export function RiskBar({
    level,
    className
}: {
    level: "LOW" | "MEDIUM" | "HIGH" | null;
    className?: string;
}) {
    const getLevelWidth = (level: "LOW" | "MEDIUM" | "HIGH" | null): string => {
        if (!level) return "w-0";
        if (level === "LOW") return "w-1/3";
        if (level === "MEDIUM") return "w-2/3";
        return "w-full";
    };

    const getColorClass = (level: "LOW" | "MEDIUM" | "HIGH" | null): string => {
        if (!level) return "bg-muted";
        return config[level].dotClass;
    };

    return (
        <div className={cn("h-1 bg-muted w-full", className)}>
            <div className={cn(
                "h-full transition-all duration-300",
                getLevelWidth(level),
                getColorClass(level)
            )} />
        </div>
    );
}
