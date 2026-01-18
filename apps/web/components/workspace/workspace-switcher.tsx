"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronsUpDown, Plus, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, getToken } from "@/lib/api";
import { useWorkspace } from "@/contexts/workspace-context";

export function WorkspaceSwitcher() {
    const { currentWorkspace, workspaces, setCurrentWorkspace, loadWorkspaces } = useWorkspace();
    const [newWorkspaceName, setNewWorkspaceName] = useState("");
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    const createWorkspace = async () => {
        const token = getToken();
        if (!token || !newWorkspaceName.trim()) return;

        const response = await api('/workspaces', {
            method: 'POST',
            token,
            body: { name: newWorkspaceName.trim() },
        });

        if (response.success) {
            setNewWorkspaceName("");
            setIsCreateOpen(false);
            loadWorkspaces();
        }
    };

    return (
        <div className="flex items-center gap-2">
            <DropdownMenu>
                <DropdownMenuTrigger asChild suppressHydrationWarning>
                    <Button variant="outline" className="gap-2" suppressHydrationWarning>
                        {currentWorkspace?.name || "Select Workspace"}
                        <ChevronsUpDown className="h-4 w-4 opacity-50" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-64">
                    <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {workspaces.map((workspace) => (
                        <DropdownMenuItem
                            key={workspace.id}
                            onClick={() => setCurrentWorkspace(workspace)}
                            className="flex items-center justify-between"
                        >
                            <span>{workspace.name}</span>
                            {currentWorkspace?.id === workspace.id && (
                                <Check className="h-4 w-4" />
                            )}
                        </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                    {currentWorkspace && (
                        <DropdownMenuItem asChild>
                            <Link href={`/workspaces/${currentWorkspace.id}/settings`} className="flex items-center">
                                <Settings className="mr-2 h-4 w-4" />
                                Workspace Settings
                            </Link>
                        </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild>
                            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                <Plus className="mr-2 h-4 w-4" />
                                Create Workspace
                            </DropdownMenuItem>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Create New Workspace</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="workspace-name">Workspace Name</Label>
                                    <Input
                                        id="workspace-name"
                                        value={newWorkspaceName}
                                        onChange={(e) => setNewWorkspaceName(e.target.value)}
                                        placeholder="My Team Workspace"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') createWorkspace();
                                        }}
                                    />
                                </div>
                                <Button onClick={createWorkspace} className="w-full">
                                    Create Workspace
                                </Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
