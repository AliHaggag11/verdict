"use client";

import { useState, useEffect } from "react";
import {
    FileText,
    MessageSquare,
    UserPlus,
    CheckCircle,
    TrendingUp,
    Share2,
    History,
    Loader2,
} from "lucide-react";
import { api, getToken } from "@/lib/api";
import { useWebSocket } from "@/hooks/use-websocket";

interface Activity {
    id: string;
    type: string;
    userId: string;
    user: {
        name: string;
        email: string;
    };
    metadata: any;
    createdAt: string;
}

interface ActivityFeedProps {
    projectId: string;
}

const activityConfig = {
    PROJECT_CREATED: {
        icon: FileText,
        color: "text-blue-500",
        label: "Project created",
    },
    ANALYSIS_COMPLETED: {
        icon: CheckCircle,
        color: "text-proceed",
        label: "Analysis completed",
    },
    COMMENT_ADDED: {
        icon: MessageSquare,
        color: "text-purple-500",
        label: "Comment added",
    },
    MEMBER_INVITED: {
        icon: UserPlus,
        color: "text-orange-500",
        label: "Member invited",
    },
    EXPERT_REVIEW_REQUESTED: {
        icon: UserPlus,
        color: "text-indigo-500",
        label: "Expert review requested",
    },
    VERDICT_SCORE_UPDATED: {
        icon: TrendingUp,
        color: "text-destructive",
        label: "Verdict score updated",
    },
    PROJECT_SHARED: {
        icon: Share2,
        color: "text-pink-500",
        label: "Project shared",
    },
    VERSION_RESTORED: {
        icon: History,
        color: "text-cyan-500",
        label: "Version restored",
    },
};

export function ActivityFeed({ projectId }: ActivityFeedProps) {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);
    const { socket, isConnected } = useWebSocket({ projectId });

    useEffect(() => {
        const fetchActivities = async () => {
            const token = getToken();
            if (!token) return;

            const response = await api<Activity[]>(`/projects/${projectId}/activity`, { token });
            if (response.success && response.data) {
                setActivities(response.data);
            }
            setLoading(false);
        };

        fetchActivities();
    }, [projectId]);

    useEffect(() => {
        if (!socket) return;

        const handleNewActivity = (activity: Activity) => {
            setActivities((prev) => [activity, ...prev]);
        };

        socket.on("activity-added", handleNewActivity);

        return () => {
            socket.off("activity-added", handleNewActivity);
        };
    }, [socket]);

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
        return date.toLocaleDateString();
    };

    const getActivityDescription = (activity: Activity) => {
        const config = activityConfig[activity.type as keyof typeof activityConfig];
        if (!config) return activity.type;

        switch (activity.type) {
            case "COMMENT_ADDED":
                return `commented on ${activity.metadata?.section || "project"}`;
            case "VERDICT_SCORE_UPDATED":
                return `updated verdict score to ${activity.metadata?.score || "N/A"}`;
            case "MEMBER_INVITED":
                return `invited ${activity.metadata?.email || "a member"}`;
            case "VERSION_RESTORED":
                return `restored version from ${formatTimestamp(activity.metadata?.versionDate || activity.createdAt)}`;
            case "ANALYSIS_COMPLETED":
                switch (activity.metadata?.type) {
                    case "idea": return "completed initial idea analysis";
                    case "competitor": return `added competitor: ${activity.metadata?.name}`;
                    case "competitor_removed": return `removed competitor: ${activity.metadata?.name}`;
                    case "prd": return "generated PRD";
                    case "cost": return "estimated project costs";
                    case "differentiation": return "assessed market differentiation";
                    case "expert_review": return `submitted expert review (Rating: ${activity.metadata?.rating}/5)`;
                    default: return "completed an analysis phase";
                }
            case "PROJECT_SHARED":
                return "generated a project share link";
            default:
                return config.label.toLowerCase();
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (activities.length === 0) {
        return (
            <div className="border border-dashed border-border p-12 text-center">
                <FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-20" />
                <p className="text-muted-foreground font-mono uppercase tracking-wider text-sm">No activity yet</p>
                <p className="text-xs text-muted-foreground font-mono mt-1">
                    Activity will appear here as you work on this project
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {isConnected && (
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-proceed">
                    <div className="h-1.5 w-1.5 bg-proceed" />
                    Live updates enabled
                </div>
            )}

            <div className="border border-border">
                {activities.map((activity, idx) => {
                    const config = activityConfig[activity.type as keyof typeof activityConfig] || {
                        icon: FileText,
                        color: "text-muted-foreground",
                        label: activity.type,
                    };
                    const Icon = config.icon;

                    return (
                        <div
                            key={activity.id}
                            className={`p-4 flex items-start gap-4 hover:bg-muted/30 transition-colors ${idx < activities.length - 1 ? 'border-b border-border' : ''}`}
                        >
                            <div className={`mt-0.5 ${config.color}`}>
                                <Icon className="h-5 w-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm">
                                    <span className="font-black uppercase">{activity.user.name}</span>
                                    {" "}
                                    <span className="text-muted-foreground">
                                        {getActivityDescription(activity)}
                                    </span>
                                </p>
                                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mt-1">
                                    {formatTimestamp(activity.createdAt)}
                                </p>
                            </div>
                            <span className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider border border-border shrink-0">
                                {config.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
