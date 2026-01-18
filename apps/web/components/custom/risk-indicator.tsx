import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface RiskIndicatorProps {
    level: "LOW" | "MEDIUM" | "HIGH" | null;
    showLabel?: boolean;
    className?: string;
}

export function RiskIndicator({ level, showLabel = true, className }: RiskIndicatorProps) {
    if (!level) return null;

    const variant = {
        LOW: "risk-low",
        MEDIUM: "risk-medium",
        HIGH: "risk-high",
    }[level] as "risk-low" | "risk-medium" | "risk-high";

    return (
        <Badge variant={variant} className={cn("font-medium", className)}>
            {showLabel && "Risk: "}
            {level}
        </Badge>
    );
}
