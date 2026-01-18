"use client";

import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

interface ConfidenceScoreProps {
    score: number;
    showLabel?: boolean;
    size?: "sm" | "md" | "lg";
    className?: string;
}

export function ConfidenceScore({
    score,
    showLabel = true,
    size = "md",
    className
}: ConfidenceScoreProps) {
    const getColorClass = (score: number) => {
        if (score >= 70) return "bg-green-500";
        if (score >= 40) return "bg-amber-500";
        return "bg-red-500";
    };

    const getLabel = (score: number) => {
        if (score >= 70) return "High";
        if (score >= 40) return "Medium";
        return "Low";
    };

    const heights = {
        sm: "h-2",
        md: "h-3",
        lg: "h-4",
    };

    return (
        <div className={cn("space-y-1", className)}>
            {showLabel && (
                <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Confidence</span>
                    <span className="font-medium">
                        {score}% ({getLabel(score)})
                    </span>
                </div>
            )}
            <Progress
                value={score}
                className={heights[size]}
                indicatorClassName={getColorClass(score)}
            />
        </div>
    );
}
