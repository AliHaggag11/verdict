import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
    "inline-flex items-center border px-2 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-1 focus:ring-ring",
    {
        variants: {
            variant: {
                // Core variants - restrained
                default:
                    "border-border bg-muted text-foreground",
                secondary:
                    "border-transparent bg-secondary text-secondary-foreground",
                destructive:
                    "border-transparent bg-destructive/20 text-destructive",
                outline:
                    "border-border text-muted-foreground bg-transparent",
                ghost:
                    "border-transparent bg-transparent text-muted-foreground",

                // Semantic risk variants - muted, professional
                "risk-low":
                    "border-risk-low/30 bg-risk-low/10 text-risk-low",
                "risk-medium":
                    "border-risk-medium/30 bg-risk-medium/10 text-risk-medium",
                "risk-high":
                    "border-risk-high/30 bg-risk-high/10 text-risk-high",

                // Recommendation variants - clear semantic meaning
                proceed:
                    "border-recommendation-proceed/30 bg-recommendation-proceed/10 text-recommendation-proceed font-semibold uppercase tracking-wider",
                validate:
                    "border-recommendation-validate/30 bg-recommendation-validate/10 text-recommendation-validate font-semibold uppercase tracking-wider",
                stop:
                    "border-recommendation-stop/30 bg-recommendation-stop/10 text-recommendation-stop font-semibold uppercase tracking-wider",

                // Status variants
                pending:
                    "border-muted-foreground/30 bg-muted text-muted-foreground uppercase tracking-wider",
                active:
                    "border-foreground/20 bg-foreground/5 text-foreground uppercase tracking-wider",

                // Confidence variants
                "confidence-high":
                    "border-confidence-high/30 bg-confidence-high/10 text-confidence-high font-mono",
                "confidence-medium":
                    "border-confidence-medium/30 bg-confidence-medium/10 text-confidence-medium font-mono",
                "confidence-low":
                    "border-confidence-low/30 bg-confidence-low/10 text-confidence-low font-mono",
            },
            size: {
                default: "px-2 py-0.5 text-xs",
                sm: "px-1.5 py-0.5 text-2xs",
                lg: "px-3 py-1 text-sm",
            }
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
);

export interface BadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> { }

function Badge({ className, variant, size, ...props }: BadgeProps) {
    return (
        <div className={cn(badgeVariants({ variant, size }), className)} {...props} />
    );
}

export { Badge, badgeVariants };
