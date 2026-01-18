"use client";

import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ConfidenceScore } from "./confidence-score";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";

interface StructuredSectionProps {
    title: string;
    description?: string;
    confidence?: number;
    riskNote?: string;
    children: React.ReactNode;
    className?: string;
}

export function StructuredSection({
    title,
    description,
    confidence,
    riskNote,
    children,
    className,
}: StructuredSectionProps) {
    return (
        <Card className={cn("overflow-hidden", className)}>
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <CardTitle className="text-lg">{title}</CardTitle>
                        {description && (
                            <CardDescription className="mt-1">{description}</CardDescription>
                        )}
                    </div>
                    {confidence !== undefined && (
                        <div className="w-32 shrink-0">
                            <ConfidenceScore score={confidence} size="sm" showLabel={false} />
                            <p className="text-xs text-muted-foreground mt-1 text-right">
                                {confidence}% confidence
                            </p>
                        </div>
                    )}
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {children}
                {riskNote && (
                    <Alert variant="warning" className="mt-4">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>{riskNote}</AlertDescription>
                    </Alert>
                )}
            </CardContent>
        </Card>
    );
}
