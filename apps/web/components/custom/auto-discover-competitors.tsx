"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api, getToken } from "@/lib/api";
import { Loader2, Sparkles } from "lucide-react";

interface AutoDiscoverCompetitorsProps {
    projectId: string;
    onSuccess: () => void;
    disabled?: boolean;
}

export function AutoDiscoverCompetitors({ projectId, onSuccess, disabled }: AutoDiscoverCompetitorsProps) {
    const [loading, setLoading] = useState(false);

    const handleAutoDiscover = async () => {
        setLoading(true);
        const token = getToken();
        if (!token) return;

        try {
            const response = await api(`/projects/${projectId}/competitors/generate`, {
                method: "POST",
                token,
            });

            if (response.success) {
                onSuccess();
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={handleAutoDiscover}
            disabled={disabled || loading}
        >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-purple-500" />}
            Auto-Find Competitors
        </Button>
    );
}
