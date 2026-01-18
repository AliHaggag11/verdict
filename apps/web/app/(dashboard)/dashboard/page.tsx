"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RiskIndicator } from "@/components/custom/risk-indicator";
import { RecommendationBadge } from "@/components/custom/recommendation-badge";
import { ConfidenceScore } from "@/components/custom/confidence-score";
import { VerdictScoreBadge } from "@/components/custom/verdict-score-badge";
import { api, getToken } from "@/lib/api";
import { Plus, Loader2, FolderOpen, Shield, UserPlus } from "lucide-react";
import { useWorkspace } from "@/contexts/workspace-context";

// Helper function to calculate risk level from confidence score
function getRiskLevelFromScore(score: number): "LOW" | "MEDIUM" | "HIGH" {
    if (score >= 70) return "LOW";
    if (score >= 40) return "MEDIUM";
    return "HIGH";
}

interface ProjectSummary {
    id: string;
    name: string;
    status: string;
    recommendation: "PROCEED" | "VALIDATE" | "STOP" | null;
    confidenceScore: number | null;
    riskLevel: "LOW" | "MEDIUM" | "HIGH" | null;
    verdictScore: number | null;
    updatedAt: string;
}

interface UserData {
    id: string;
    name: string;
    email: string;
    role: string;
}

export default function DashboardPage() {
    const router = useRouter();
    const { currentWorkspace } = useWorkspace();
    const [projects, setProjects] = useState<ProjectSummary[]>([]);
    const [user, setUser] = useState<UserData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            const token = getToken();
            if (!token) {
                router.push("/login");
                return;
            }

            // Fetch user data
            const userResponse = await api<{ user: UserData }>("/auth/me", { token });
            if (userResponse.success && userResponse.data) {
                setUser(userResponse.data.user);

                // Redirect experts to their dashboard
                if (userResponse.data.user.role === "EXPERT") {
                    router.push("/expert");
                    return;
                }
            }

            // Fetch projects
            if (userResponse.data?.user.role === "ADMIN") {
                const projectsResponse = await api<any[]>("/projects", { token });
                if (projectsResponse.success && projectsResponse.data) {
                    setProjects(projectsResponse.data.map((p: any) => ({
                        ...p,
                        // Ensure updatedAt is handled correctly if it's a string from API
                        updatedAt: p.updatedAt,
                    })));
                }
            } else if (currentWorkspace) {
                // Fetch projects for current workspace
                const projectsResponse = await api<{ projects: any[] }>(
                    `/workspaces/${currentWorkspace.id}`,
                    { token }
                );
                if (projectsResponse.success && projectsResponse.data) {
                    // Transform projects to include all necessary fields
                    const transformedProjects = projectsResponse.data.projects.map((p: any) => ({
                        id: p.id,
                        name: p.name,
                        status: p.status,
                        recommendation: p.recommendation,
                        confidenceScore: p.ideaAnalysis?.confidenceScore || null,
                        riskLevel: p.ideaAnalysis ? getRiskLevelFromScore(p.ideaAnalysis.confidenceScore) : null,
                        verdictScore: p.verdictScore,
                        updatedAt: p.updatedAt,
                    }));
                    setProjects(transformedProjects);
                }
            }

            setLoading(false);
        };

        fetchData();
    }, [router, currentWorkspace]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    const isAdmin = user?.role === "ADMIN";

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold">
                        {isAdmin ? "All Projects" : "My Projects"}
                    </h1>
                    <p className="text-muted-foreground">
                        {isAdmin
                            ? "View and manage all projects across the platform"
                            : "Manage and analyze your product ideas"}
                    </p>
                </div>
                {!isAdmin && (
                    <Link href="/projects/new">
                        <Button className="gap-2">
                            <Plus className="h-4 w-4" />
                            New Project
                        </Button>
                    </Link>
                )}
            </div>

            {isAdmin && (
                <Card className="bg-muted/50">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Shield className="h-5 w-5 text-primary" />
                                <p className="text-sm font-medium">Admin View</p>
                                <span className="text-sm text-muted-foreground">
                                    — You can see all projects from all users
                                </span>
                            </div>
                            <Link href="/admin/experts">
                                <Button size="sm" variant="outline" className="gap-2">
                                    <UserPlus className="h-4 w-4" />
                                    Manage Experts
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            )}

            {projects.length === 0 ? (
                <Card className="py-12">
                    <div className="text-center">
                        <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-medium mb-2">
                            {isAdmin ? "No projects in the system" : "No projects yet"}
                        </h3>
                        <p className="text-muted-foreground mb-4">
                            {isAdmin
                                ? "Users haven't created any projects yet"
                                : "Start by creating your first project for analysis"}
                        </p>
                        {!isAdmin && (
                            <Link href="/projects/new">
                                <Button>Create Your First Project</Button>
                            </Link>
                        )}
                    </div>
                </Card>
            ) : (
                <div className="grid gap-4">
                    {projects.map((project) => (
                        <Link key={project.id} href={`/projects/${project.id}`}>
                            <Card className="hover:border-foreground/20 transition-colors cursor-pointer">
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <CardTitle className="text-lg">{project.name}</CardTitle>
                                            <CardDescription className="mt-1">
                                                Last updated: {new Date(project.updatedAt).toLocaleDateString()}
                                            </CardDescription>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="outline">{project.status}</Badge>
                                            <RecommendationBadge recommendation={project.recommendation} size="sm" />
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center justify-between gap-6">
                                        <div className="flex items-center gap-6">
                                            {project.confidenceScore !== null && (
                                                <div className="flex-1 max-w-xs">
                                                    <ConfidenceScore score={project.confidenceScore} size="sm" />
                                                </div>
                                            )}
                                            <RiskIndicator level={project.riskLevel} />
                                        </div>
                                        {project.verdictScore !== null && (
                                            <VerdictScoreBadge score={project.verdictScore} size="sm" />
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
