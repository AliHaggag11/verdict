"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api, getToken } from "@/lib/api";
import { History, RotateCcw, Loader2, Clock } from "lucide-react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ProjectVersion {
    id: string;
    changeType: string;
    description: string | null;
    createdAt: string;
    user: {
        name: string;
        email: string;
    };
    snapshot: any;
}

interface VersionHistoryProps {
    projectId: string;
    onRestore?: () => void;
}

const changeTypeLabels: Record<string, { label: string; color: string }> = {
    ANALYSIS_UPDATE: { label: "Analysis Updated", color: "bg-blue-500" },
    PRD_UPDATE: { label: "PRD Updated", color: "bg-purple-500" },
    MANUAL_SAVE: { label: "Manual Save", color: "bg-green-500" },
    COST_UPDATE: { label: "Cost Updated", color: "bg-yellow-500" },
    COMPETITOR_UPDATE: { label: "Competitor Updated", color: "bg-orange-500" },
};

export function VersionHistory({ projectId, onRestore }: VersionHistoryProps) {
    const [versions, setVersions] = useState<ProjectVersion[]>([]);
    const [loading, setLoading] = useState(true);
    const [restoring, setRestoring] = useState(false);
    const [selectedVersion, setSelectedVersion] = useState<ProjectVersion | null>(null);

    useEffect(() => {
        loadVersions();
    }, [projectId]);

    const loadVersions = async () => {
        const token = getToken();
        if (!token) return;

        const response = await api<ProjectVersion[]>(`/projects/${projectId}/versions`, { token });
        if (response.success && response.data) {
            setVersions(response.data);
        }
        setLoading(false);
    };

    const handleRestore = async (versionId: string) => {
        const token = getToken();
        if (!token) return;

        setRestoring(true);
        const response = await api(`/projects/${projectId}/restore/${versionId}`, {
            method: "POST",
            token,
        });

        if (response.success) {
            setSelectedVersion(null);
            loadVersions();
            onRestore?.();
        }
        setRestoring(false);
    };

    const formatTimestamp = (timestamp: string) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return "Just now";
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString() + " " + date.toLocaleTimeString();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (versions.length === 0) {
        return (
            <Card>
                <CardContent className="py-12 text-center">
                    <History className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-20" />
                    <p className="text-muted-foreground">No version history yet</p>
                    <p className="text-sm text-muted-foreground mt-1">
                        Versions are automatically created when you make significant changes
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <>
            <div className="space-y-3">
                {versions.map((version, index) => {
                    const typeConfig = changeTypeLabels[version.changeType] || {
                        label: version.changeType,
                        color: "bg-gray-500",
                    };

                    return (
                        <Card key={version.id} className="hover:border-foreground/20 transition-colors">
                            <CardContent className="py-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-start gap-3 flex-1">
                                        <div className="mt-1">
                                            <Clock className="h-5 w-5 text-muted-foreground" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Badge className={`${typeConfig.color} text-white`}>
                                                    {typeConfig.label}
                                                </Badge>
                                                {index === 0 && (
                                                    <Badge variant="outline">Current</Badge>
                                                )}
                                            </div>
                                            {version.description && (
                                                <p className="text-sm mb-1">{version.description}</p>
                                            )}
                                            <p className="text-xs text-muted-foreground">
                                                <span className="font-medium">{version.user.name}</span>
                                                {" • "}
                                                {formatTimestamp(version.createdAt)}
                                            </p>
                                        </div>
                                    </div>
                                    {index > 0 && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setSelectedVersion(version)}
                                            className="gap-2"
                                        >
                                            <RotateCcw className="h-4 w-4" />
                                            Restore
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <AlertDialog open={!!selectedVersion} onOpenChange={() => setSelectedVersion(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Restore this version?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will restore your project to the state it was in at{" "}
                            {selectedVersion && formatTimestamp(selectedVersion.createdAt)}.
                            Your current state will be saved as a new version before restoring.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={restoring}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => selectedVersion && handleRestore(selectedVersion.id)}
                            disabled={restoring}
                        >
                            {restoring ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Restoring...
                                </>
                            ) : (
                                "Restore Version"
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
