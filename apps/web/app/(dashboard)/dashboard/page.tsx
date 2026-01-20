"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { RecommendationInline } from "@/components/custom/recommendation-badge";
import { api, getToken } from "@/lib/api";
import { Plus, AlertTriangle, ChevronRight } from "lucide-react";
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

            const userResponse = await api<{ user: UserData }>("/auth/me", { token });
            if (userResponse.success && userResponse.data) {
                setUser(userResponse.data.user);

                if (userResponse.data.user.role === "EXPERT") {
                    router.push("/expert");
                    return;
                }
            }

            if (userResponse.data?.user.role === "ADMIN") {
                const projectsResponse = await api<any[]>("/projects", { token });
                if (projectsResponse.success && projectsResponse.data) {
                    setProjects(projectsResponse.data.map((p: any) => ({
                        ...p,
                        updatedAt: p.updatedAt,
                    })));
                }
            } else {
                // Fetch both workspace projects AND personal projects (without workspace)
                const allProjects: any[] = [];

                // Fetch workspace projects if workspace is selected
                if (currentWorkspace) {
                    const workspaceResponse = await api<{ projects: any[] }>(
                        `/workspaces/${currentWorkspace.id}`,
                        { token }
                    );
                    if (workspaceResponse.success && workspaceResponse.data) {
                        allProjects.push(...workspaceResponse.data.projects);
                    }
                }

                // Always fetch user's personal projects (those without workspace)
                const personalResponse = await api<any[]>("/projects", { token });
                if (personalResponse.success && personalResponse.data) {
                    // Filter out projects that are already in a workspace to avoid duplicates
                    const personalProjects = personalResponse.data.filter((p: any) =>
                        !p.workspaceId || (currentWorkspace && p.workspaceId !== currentWorkspace.id)
                    );
                    allProjects.push(...personalProjects);
                }

                // Transform and deduplicate projects
                const uniqueProjects = Array.from(
                    new Map(allProjects.map(p => [p.id, p])).values()
                );

                const transformedProjects = uniqueProjects.map((p: any) => ({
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

            setLoading(false);
        };

        fetchData();
    }, [router, currentWorkspace]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-white/60 font-mono text-sm animate-pulse">
                    LOADING PROJECTS...
                </div>
            </div>
        );
    }

    const isAdmin = user?.role === "ADMIN";

    // Categorize projects
    const activeProjects = projects.filter(p => p.status === 'ANALYZED' || p.status === 'IN_PROGRESS');
    const pendingProjects = projects.filter(p => p.status === 'PENDING' || p.status === 'DRAFT');
    const otherProjects = projects.filter(p =>
        !['ANALYZED', 'IN_PROGRESS', 'PENDING', 'DRAFT'].includes(p.status)
    );
    const highRiskProjects = projects.filter(p => p.riskLevel === 'HIGH' || p.recommendation === 'STOP');
    const showAllProjects = activeProjects.length === 0 && pendingProjects.length === 0 && otherProjects.length === 0;


    return (
        <div className="space-y-12">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-border pb-8">
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-px w-12 bg-destructive" />
                        <span className="text-xs text-muted-foreground tracking-[0.3em] font-mono uppercase">
                            {isAdmin ? "All Projects" : currentWorkspace?.name || "Projects"}
                        </span>
                    </div>
                    <h1 className="text-6xl font-black text-foreground tracking-tighter">
                        {projects.length} PROJECT{projects.length === 1 ? '' : 'S'}
                    </h1>
                </div>
                {!isAdmin && (
                    <Link href="/projects/new">
                        <Button className="bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background border-0 font-mono uppercase tracking-widest transition-all duration-300">
                            <Plus className="h-4 w-4 mr-2" />
                            New Project
                        </Button>
                    </Link>
                )}
            </div>

            {/* High Risk Alert */}
            {highRiskProjects.length > 0 && (
                <div className="bg-destructive/10 border border-destructive/30 p-6">
                    <div className="flex items-center gap-4">
                        <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0" />
                        <div>
                            <p className="text-sm font-black uppercase text-foreground">
                                {highRiskProjects.length} PROJECT{highRiskProjects.length === 1 ? '' : 'S'} REQUIRE{highRiskProjects.length === 1 ? 'S' : ''} ATTENTION
                            </p>
                            <p className="text-xs text-muted-foreground font-mono mt-1 uppercase tracking-wider">
                                High risk or recommended to stop
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {projects.length === 0 ? (
                <div className="border border-border p-16 text-center">
                    <p className="text-muted-foreground font-mono text-sm mb-8 uppercase tracking-wider">
                        {isAdmin
                            ? "No projects in the system yet."
                            : "Start by creating a project for analysis."}
                    </p>
                    {!isAdmin && (
                        <Link href="/projects/new">
                            <Button className="bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background border-0 font-mono uppercase tracking-widest">
                                Create Project
                            </Button>
                        </Link>
                    )}
                </div>
            ) : (
                <div className="space-y-12">
                    {/* Active Decisions */}
                    {activeProjects.length > 0 && (
                        <section>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-px w-8 bg-border" />
                                <span className="text-xs font-black uppercase tracking-widest text-foreground">
                                    Active Decisions
                                </span>
                            </div>
                            <div className="border border-border">
                                {activeProjects.map((project, index) => (
                                    <Link key={project.id} href={`/projects/${project.id}`}>
                                        <div className={`group flex items-center justify-between px-8 py-6 hover:bg-foreground hover:text-background transition-all duration-300 cursor-pointer ${index !== activeProjects.length - 1 ? 'border-b border-border' : ''
                                            }`}>
                                            <div className="flex items-center gap-8 flex-1 min-w-0">
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-base font-black uppercase truncate text-foreground group-hover:text-background transition-colors">
                                                        {project.name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground group-hover:text-background/70 mt-1 font-mono uppercase tracking-wider transition-colors">
                                                        Updated {new Date(project.updatedAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-6">
                                                    {project.verdictScore !== null && (
                                                        <div className="text-right">
                                                            <div className="text-2xl font-light font-mono text-foreground group-hover:text-background">
                                                                {project.verdictScore}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground group-hover:text-background/60 font-mono uppercase">Score</div>
                                                        </div>
                                                    )}
                                                    {project.confidenceScore !== null && (
                                                        <div className="text-right w-16">
                                                            <div className="text-2xl font-light font-mono text-foreground group-hover:text-background">
                                                                {project.confidenceScore}%
                                                            </div>
                                                            <div className="text-xs text-muted-foreground group-hover:text-background/60 font-mono uppercase">Conf</div>
                                                        </div>
                                                    )}
                                                    <div className="px-4 py-2 border border-border group-hover:border-background/30 font-mono text-xs uppercase tracking-wider">
                                                        <RecommendationInline recommendation={project.recommendation} />
                                                    </div>
                                                </div>
                                            </div>
                                            <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-background/60 ml-6" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Pending Analysis */}
                    {pendingProjects.length > 0 && (
                        <section>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-px w-8 bg-border" />
                                <span className="text-xs font-black uppercase tracking-widest text-foreground">
                                    Pending Analysis
                                </span>
                            </div>
                            <div className="border border-border">
                                {pendingProjects.map((project, index) => (
                                    <Link key={project.id} href={`/projects/${project.id}`}>
                                        <div className={`group flex items-center justify-between px-8 py-6 hover:bg-foreground hover:text-background transition-all duration-300 cursor-pointer ${index !== pendingProjects.length - 1 ? 'border-b border-border' : ''
                                            }`}>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-base font-black uppercase truncate text-foreground group-hover:text-background">
                                                    {project.name}
                                                </p>
                                                <p className="text-xs text-muted-foreground group-hover:text-background/70 mt-1 font-mono uppercase tracking-wider">
                                                    Created {new Date(project.updatedAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="px-4 py-2 border border-border group-hover:border-background/30 font-mono text-xs uppercase tracking-wider text-foreground group-hover:text-background">
                                                    PENDING
                                                </span>
                                                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-background/60" />
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Other Projects */}
                    {otherProjects.length > 0 && (
                        <section>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-px w-8 bg-border" />
                                <span className="text-xs font-black uppercase tracking-widest text-foreground">
                                    Other Projects
                                </span>
                            </div>
                            <div className="border border-border">
                                {otherProjects.map((project, index) => (
                                    <Link key={project.id} href={`/projects/${project.id}`}>
                                        <div className={`group flex items-center justify-between px-8 py-6 hover:bg-foreground hover:text-background transition-all duration-300 cursor-pointer ${index !== otherProjects.length - 1 ? 'border-b border-border' : ''
                                            }`}>
                                            <div className="flex items-center gap-8 flex-1 min-w-0">
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-base font-black uppercase truncate text-foreground group-hover:text-background">
                                                        {project.name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground group-hover:text-background/70 mt-1 font-mono uppercase tracking-wider">
                                                        Updated {new Date(project.updatedAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-6">
                                                    {project.verdictScore !== null && (
                                                        <div className="text-2xl font-light font-mono text-foreground group-hover:text-background">
                                                            {project.verdictScore}
                                                        </div>
                                                    )}
                                                    <span className="px-4 py-2 border border-border group-hover:border-background/30 font-mono text-xs uppercase tracking-wider text-foreground group-hover:text-background">
                                                        {project.status}
                                                    </span>
                                                </div>
                                            </div>
                                            <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-background/60 ml-6" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* All Projects Fallback */}
                    {showAllProjects && projects.length > 0 && (
                        <section>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-px w-8 bg-border" />
                                <span className="text-xs font-black uppercase tracking-widest text-foreground">
                                    All Projects
                                </span>
                            </div>
                            <div className="border border-border">
                                {projects.map((project, index) => (
                                    <Link key={project.id} href={`/projects/${project.id}`}>
                                        <div className={`group flex items-center justify-between px-8 py-6 hover:bg-foreground hover:text-background transition-all duration-300 cursor-pointer ${index !== projects.length - 1 ? 'border-b border-border' : ''
                                            }`}>
                                            <div className="flex items-center gap-8 flex-1 min-w-0">
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-base font-black uppercase truncate text-foreground group-hover:text-background">
                                                        {project.name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground group-hover:text-background/70 mt-1 font-mono uppercase tracking-wider">
                                                        Updated {new Date(project.updatedAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-6">
                                                    {project.verdictScore !== null && (
                                                        <div className="text-2xl font-light font-mono text-foreground group-hover:text-background">
                                                            {project.verdictScore}
                                                        </div>
                                                    )}
                                                    {project.confidenceScore !== null && (
                                                        <div className="text-2xl font-light font-mono text-foreground group-hover:text-background">
                                                            {project.confidenceScore}%
                                                        </div>
                                                    )}
                                                    <div className="px-4 py-2 border border-border group-hover:border-background/30 font-mono text-xs uppercase tracking-wider">
                                                        <RecommendationInline recommendation={project.recommendation} />
                                                    </div>
                                                </div>
                                            </div>
                                            <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-background/60 ml-6" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            )}

            {/* Stats Grid */}
            {projects.length > 0 && (
                <section className="pt-8 border-t border-border">
                    <div className="grid grid-cols-4 gap-0 border border-border">
                        <div className="p-8 border-r border-border">
                            <div className="text-5xl font-light font-mono text-foreground">{projects.length}</div>
                            <div className="text-xs text-muted-foreground uppercase tracking-wider mt-2 font-mono">Total</div>
                        </div>
                        <div className="p-8 border-r border-border">
                            <div className="text-5xl font-light font-mono text-proceed">
                                {projects.filter(p => p.recommendation === 'PROCEED').length}
                            </div>
                            <div className="text-xs text-muted-foreground uppercase tracking-wider mt-2 font-mono">Proceed</div>
                        </div>
                        <div className="p-8 border-r border-border">
                            <div className="text-5xl font-light font-mono text-validate">
                                {projects.filter(p => p.recommendation === 'VALIDATE').length}
                            </div>
                            <div className="text-xs text-muted-foreground uppercase tracking-wider mt-2 font-mono">Validate</div>
                        </div>
                        <div className="p-8">
                            <div className="text-5xl font-light font-mono text-stop">
                                {projects.filter(p => p.recommendation === 'STOP').length}
                            </div>
                            <div className="text-xs text-muted-foreground uppercase tracking-wider mt-2 font-mono">Stop</div>
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
}
