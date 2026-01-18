import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertTriangle, XCircle } from "lucide-react";

interface RecommendationBadgeProps {
    recommendation: "PROCEED" | "VALIDATE" | "STOP" | null;
    size?: "sm" | "md" | "lg";
    showIcon?: boolean;
    className?: string;
}

export function RecommendationBadge({
    recommendation,
    size = "md",
    showIcon = true,
    className
}: RecommendationBadgeProps) {
    if (!recommendation) return null;

    const config = {
        PROCEED: {
            variant: "proceed" as const,
            label: "Proceed",
            Icon: CheckCircle,
        },
        VALIDATE: {
            variant: "validate" as const,
            label: "Validate",
            Icon: AlertTriangle,
        },
        STOP: {
            variant: "stop" as const,
            label: "Stop",
            Icon: XCircle,
        },
    };

    const { variant, label, Icon } = config[recommendation];

    const sizes = {
        sm: "text-xs px-2 py-0.5",
        md: "text-sm px-2.5 py-0.5",
        lg: "text-base px-3 py-1",
    };

    const iconSizes = {
        sm: "h-3 w-3",
        md: "h-4 w-4",
        lg: "h-5 w-5",
    };

    return (
        <Badge
            variant={variant}
            className={cn("inline-flex items-center gap-1.5 font-semibold", sizes[size], className)}
        >
            {showIcon && <Icon className={iconSizes[size]} />}
            {label}
        </Badge>
    );
}
