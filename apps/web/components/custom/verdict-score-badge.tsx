import { cn } from "@/lib/utils";

interface VerdictScoreBadgeProps {
    score: number;
    showLabel?: boolean;
    size?: "sm" | "md" | "lg";
    className?: string;
}

export function VerdictScoreBadge({
    score,
    showLabel = true,
    size = "md",
    className
}: VerdictScoreBadgeProps) {
    const getGrade = (score: number): string => {
        if (score >= 85) return 'A+';
        if (score >= 80) return 'A';
        if (score >= 75) return 'A-';
        if (score >= 70) return 'B+';
        if (score >= 65) return 'B';
        if (score >= 60) return 'B-';
        if (score >= 55) return 'C+';
        if (score >= 50) return 'C';
        if (score >= 45) return 'C-';
        if (score >= 40) return 'D';
        return 'F';
    };

    const getColor = (score: number): string => {
        if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
        if (score >= 70) return 'text-blue-600 bg-blue-50 border-blue-200';
        if (score >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        if (score >= 50) return 'text-orange-600 bg-orange-50 border-orange-200';
        return 'text-red-600 bg-red-50 border-red-200';
    };

    const sizeClasses = {
        sm: "text-xs px-2 py-0.5",
        md: "text-sm px-3 py-1",
        lg: "text-base px-4 py-1.5"
    };

    const grade = getGrade(score);
    const colorClass = getColor(score);

    return (
        <div className={cn(
            "inline-flex items-center gap-2 rounded-full border font-semibold",
            colorClass,
            sizeClasses[size],
            className
        )}>
            <span className="font-bold">{score}</span>
            <span className="opacity-60">/</span>
            <span className="opacity-60">100</span>
            {showLabel && (
                <>
                    <span className="opacity-40">•</span>
                    <span>{grade}</span>
                </>
            )}
        </div>
    );
}
