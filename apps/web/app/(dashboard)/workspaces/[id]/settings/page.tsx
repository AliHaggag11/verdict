"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!workspace) {
        return (
            <div className="text-center py-12">
                <p className="text-muted-foreground">Workspace not found</p>
            </div>
        );
    }

    const currentMember = workspace.members.find((m) => m.user.id === currentUserId);
    const currentUserRole = currentMember?.role || "MEMBER";

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                </Button>
                <div>
                    <h1 className="text-2xl font-semibold">Workspace Settings</h1>
                    <p className="text-muted-foreground">Manage your workspace and team members</p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Workspace Details</CardTitle>
                    <CardDescription>Update your workspace name and settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <Label htmlFor="workspace-name">Workspace Name</Label>
                        <div className="flex gap-2">
                            <Input
                                id="workspace-name"
                                value={workspaceName}
                                onChange={(e) => setWorkspaceName(e.target.value)}
                                placeholder="My Workspace"
                                disabled={currentUserRole !== "OWNER" && currentUserRole !== "ADMIN"}
                            />
                            {(currentUserRole === "OWNER" || currentUserRole === "ADMIN") && (
                                <Button onClick={handleSave} disabled={saving || workspaceName === workspace.name}>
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
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Team Members</CardTitle>
                            <CardDescription>
                                Manage who has access to this workspace ({workspace.members.length} member
                                {workspace.members.length !== 1 ? "s" : ""})
                            </CardDescription>
                        </div>
                        {(currentUserRole === "OWNER" || currentUserRole === "ADMIN") && (
                            <InviteDialog workspaceId={workspaceId} onMemberInvited={loadWorkspace} />
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    <MemberList
                        workspaceId={workspaceId}
                        members={workspace.members}
                        invitations={workspace.invitations}
                        currentUserId={currentUserId}
                        currentUserRole={currentUserRole}
                        onMemberRemoved={loadWorkspace}
                        onRoleUpdated={loadWorkspace}
                    />
                </CardContent>
            </Card>
        </div>
    );
}
