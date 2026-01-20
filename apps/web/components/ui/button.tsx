import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
    "inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40",
    {
        variants: {
            variant: {
                // Primary - authoritative, deliberate
                default:
                    "bg-foreground text-background hover:bg-foreground/90",

                // Destructive - requires attention
                destructive:
                    "bg-destructive/20 text-destructive border border-destructive/30 hover:bg-destructive/30",

                // Outline - secondary actions
                outline:
                    "border border-border bg-transparent hover:bg-muted text-foreground",

                // Secondary - subtle
                secondary:
                    "bg-muted text-foreground hover:bg-muted/80",

                // Ghost - minimal footprint
                ghost:
                    "hover:bg-muted text-muted-foreground hover:text-foreground",

                // Link - inline action
                link:
                    "text-foreground underline-offset-4 hover:underline p-0 h-auto",

                // Confirm - for important actions requiring acknowledgment
                confirm:
                    "bg-risk-low/20 text-risk-low border border-risk-low/30 hover:bg-risk-low/30 font-semibold",

                // Warning - caution required
                warning:
                    "bg-risk-medium/20 text-risk-medium border border-risk-medium/30 hover:bg-risk-medium/30",
            },
            size: {
                default: "h-9 px-4 py-2",
                sm: "h-8 px-3 text-xs",
                lg: "h-10 px-6",
                xl: "h-12 px-8 text-base",
                icon: "h-9 w-9",
                "icon-sm": "h-8 w-8",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "button";
        return (
            <Comp
                className={cn(buttonVariants({ variant, size, className }))}
                ref={ref}
                {...props}
            />
        );
    }
);
Button.displayName = "Button";

export { Button, buttonVariants };
