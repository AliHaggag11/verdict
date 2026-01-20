"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MemberList } from "@/components/workspace/member-list";
import { InviteDialog } from "@/components/workspace/invite-dialog";
import { api, getToken } from "@/lib/api";
import { Loader2, ArrowLeft, Save } from "lucide-react";

interface Workspace {
    id: string;
    name: string;
    owner: {
        id: string;
        name: string;
        email: string;
    };
    members: Array<{
        id: string;
        role: "OWNER" | "ADMIN" | "MEMBER";
        user: {
            id: string;
            name: string;
            email: string;
        };
        joinedAt: string;
    }>;
    invitations: Array<{
        id: string;
        email: string;
        role: "ADMIN" | "MEMBER";
        createdAt: string;
        inviter: {
            name: string;
        };
    }>;
}

export default function WorkspaceSettingsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id: workspaceId } = use(params);
    const router = useRouter();
    const [workspace, setWorkspace] = useState<Workspace | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [workspaceName, setWorkspaceName] = useState("");
    const [currentUserId, setCurrentUserId] = useState("");

    useEffect(() => {
        loadWorkspace();
        loadCurrentUser();
    }, [workspaceId]);

    const loadCurrentUser = async () => {
        const token = getToken();
        if (!token) return;

        const response = await api<{ user: { id: string } }>("/auth/me", { token });
        if (response.success && response.data) {
            setCurrentUserId(response.data.user.id);
        }
    };

    const loadWorkspace = async () => {
        const token = getToken();
        if (!token) {
            router.push("/login");
            return;
        }

        const response = await api<Workspace>(`/workspaces/${workspaceId}`, { token });
        if (response.success && response.data) {
            setWorkspace(response.data);
            setWorkspaceName(response.data.name);
        }
        setLoading(false);
    };

    const handleSave = async () => {
        if (!workspaceName.trim()) return;

        const token = getToken();
        if (!token) return;

        setSaving(true);
        const response = await api(`/workspaces/${workspaceId}`, {
            method: "PATCH",
            token,
            body: { name: workspaceName.trim() },
        });

        if (response.success) {
            loadWorkspace();
        }
        setSaving(false);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-muted-foreground font-mono text-sm animate-pulse uppercase tracking-wider">
                    Loading workspace...
                </div>
            </div>
        );
    }

    if (!workspace) {
        return (
            <div className="border border-border p-16 text-center">
                <p className="text-muted-foreground font-mono uppercase tracking-wider">Workspace not found</p>
            </div>
        );
    }

    const currentMember = workspace.members.find((m) => m.user.id === currentUserId);
    const currentUserRole = currentMember?.role || "MEMBER";

    return (
        <div className="space-y-12">
            {/* Header */}
            <div className="border-b border-border pb-8">
                <Button
                    variant="ghost"
                    onClick={() => router.back()}
                    className="mb-6 font-mono uppercase tracking-widest text-xs hover:bg-foreground hover:text-background -ml-4"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                </Button>
                <div className="flex items-center gap-3 mb-4">
                    <div className="h-px w-12 bg-destructive" />
                    <span className="text-xs text-muted-foreground tracking-[0.3em] font-mono uppercase">
                        Settings
                    </span>
                </div>
                <h1 className="text-5xl font-black text-foreground tracking-tighter uppercase">
                    WORKSPACE SETTINGS
                </h1>
                <p className="text-muted-foreground font-mono text-sm mt-4 uppercase tracking-wider">
                    Manage your workspace and team members
                </p>
            </div>

            {/* Workspace Details */}
            <div className="border border-border">
                <div className="p-8 border-b border-border">
                    <h2 className="text-lg font-black uppercase">Workspace Details</h2>
                    <p className="text-muted-foreground font-mono text-xs uppercase tracking-wider mt-1">
                        Update your workspace name and settings
                    </p>
                </div>
                <div className="p-8">
                    <div className="space-y-4">
                        <Label htmlFor="workspace-name" className="text-xs uppercase tracking-widest text-muted-foreground font-mono">
                            Workspace Name
                        </Label>
                        <div className="flex gap-4">
                            <Input
                                id="workspace-name"
                                value={workspaceName}
                                onChange={(e) => setWorkspaceName(e.target.value)}
                                placeholder="My Workspace"
                                disabled={currentUserRole !== "OWNER" && currentUserRole !== "ADMIN"}
                                className="bg-transparent border-border focus:border-foreground font-mono flex-1"
                            />
                            {(currentUserRole === "OWNER" || currentUserRole === "ADMIN") && (
                                <Button
                                    onClick={handleSave}
                                    disabled={saving || workspaceName === workspace.name}
                                    className="bg-foreground text-background hover:bg-destructive font-mono uppercase tracking-widest"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="mr-2 h-4 w-4" />
                                            Save
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Team Members */}
            <div className="border border-border">
                <div className="p-8 border-b border-border">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-black uppercase">Team Members</h2>
                            <p className="text-muted-foreground font-mono text-xs uppercase tracking-wider mt-1">
                                Manage who has access to this workspace ({workspace.members.length} member{workspace.members.length !== 1 ? "s" : ""})
                            </p>
                        </div>
                        {(currentUserRole === "OWNER" || currentUserRole === "ADMIN") && (
                            <InviteDialog workspaceId={workspaceId} onMemberInvited={loadWorkspace} />
                        )}
                    </div>
                </div>
                <div className="p-8">
                    <MemberList
                        workspaceId={workspaceId}
                        members={workspace.members}
                        invitations={workspace.invitations}
                        currentUserId={currentUserId}
                        currentUserRole={currentUserRole}
                        onMemberRemoved={loadWorkspace}
                        onRoleUpdated={loadWorkspace}
                    />
                </div>
            </div>
        </div>
    );
}
