"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Crown, Shield, User, Trash2 } from "lucide-react";
import { api, getToken } from "@/lib/api";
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

interface Member {
    id: string;
    role: "OWNER" | "ADMIN" | "MEMBER";
    user: {
        id: string;
        name: string;
        email: string;
    };
    joinedAt: string;
}

interface Invitation {
    id: string;
    email: string;
    role: "ADMIN" | "MEMBER";
    createdAt: string;
    inviter: {
        name: string;
    };
}

interface MemberListProps {
    workspaceId: string;
    members: Member[];
    invitations?: Invitation[];
    currentUserId: string;
    currentUserRole: "OWNER" | "ADMIN" | "MEMBER";
    onMemberRemoved?: () => void;
    onRoleUpdated?: () => void;
}

const roleConfig = {
    OWNER: {
        icon: Crown,
        label: "Owner",
        color: "text-yellow-500",
        badgeVariant: "default" as const,
    },
    ADMIN: {
        icon: Shield,
        label: "Admin",
        color: "text-blue-500",
        badgeVariant: "secondary" as const,
    },
    MEMBER: {
        icon: User,
        label: "Member",
        color: "text-gray-500",
        badgeVariant: "outline" as const,
    },
};

export function MemberList({
    workspaceId,
    members,
    invitations,
    currentUserId,
    currentUserRole,
    onMemberRemoved,
    onRoleUpdated,
}: MemberListProps) {
    const [removingMember, setRemovingMember] = useState<Member | null>(null);
    const [loading, setLoading] = useState(false);

    const canManageMembers = currentUserRole === "OWNER" || currentUserRole === "ADMIN";
    const isOwner = currentUserRole === "OWNER";

    const handleRemoveMember = async (memberId: string) => {
        const token = getToken();
        if (!token) return;

        setLoading(true);
        const response = await api(`/workspaces/${workspaceId}/members/${memberId}`, {
            method: "DELETE",
            token,
        });

        if (response.success) {
            setRemovingMember(null);
            onMemberRemoved?.();
        }
        setLoading(false);
    };

    const handleUpdateRole = async (memberId: string, newRole: string) => {
        const token = getToken();
        if (!token) return;

        const response = await api(`/workspaces/${workspaceId}/members/${memberId}`, {
            method: "PATCH",
            token,
            body: { role: newRole },
        });

        if (response.success) {
            onRoleUpdated?.();
        }
    };

    const getInitials = (name: string) => {
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <>
            <div className="space-y-6">
                <div className="space-y-3">
                    {members.map((member) => {
                        const config = roleConfig[member.role];
                        const Icon = config.icon;
                        const isCurrentUser = member.user.id === currentUserId;
                        const canRemove = canManageMembers && !isCurrentUser && member.role !== "OWNER";
                        const canChangeRole = isOwner && !isCurrentUser && member.role !== "OWNER";

                        return (
                            <Card key={member.id}>
                                <CardContent className="py-4">
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                            <Avatar>
                                                <AvatarFallback className="bg-primary/10 text-primary">
                                                    {getInitials(member.user.name)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <p className="font-medium truncate">
                                                        {member.user.name}
                                                        {isCurrentUser && (
                                                            <span className="text-muted-foreground ml-1">(You)</span>
                                                        )}
                                                    </p>
                                                </div>
                                                <p className="text-sm text-muted-foreground truncate">
                                                    {member.user.email}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant={config.badgeVariant} className="gap-1">
                                                <Icon className="h-3 w-3" />
                                                {config.label}
                                            </Badge>
                                            {(canRemove || canChangeRole) && (
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm">
                                                            <MoreVertical className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        {canChangeRole && (
                                                            <>
                                                                {member.role !== "ADMIN" && (
                                                                    <DropdownMenuItem
                                                                        onClick={() =>
                                                                            handleUpdateRole(member.user.id, "ADMIN")
                                                                        }
                                                                    >
                                                                        <Shield className="mr-2 h-4 w-4" />
                                                                        Make Admin
                                                                    </DropdownMenuItem>
                                                                )}
                                                                {member.role !== "MEMBER" && (
                                                                    <DropdownMenuItem
                                                                        onClick={() =>
                                                                            handleUpdateRole(member.user.id, "MEMBER")
                                                                        }
                                                                    >
                                                                        <User className="mr-2 h-4 w-4" />
                                                                        Make Member
                                                                    </DropdownMenuItem>
                                                                )}
                                                            </>
                                                        )}
                                                        {canRemove && (
                                                            <DropdownMenuItem
                                                                onClick={() => setRemovingMember(member)}
                                                                className="text-destructive"
                                                            >
                                                                <Trash2 className="mr-2 h-4 w-4" />
                                                                Remove
                                                            </DropdownMenuItem>
                                                        )}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {invitations && invitations.length > 0 && (
                    <div className="space-y-3 pt-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                                Pending Invitations ({invitations.length})
                            </h3>
                        </div>
                        {invitations.map((invitation) => {
                            const config = roleConfig[invitation.role];
                            const Icon = config.icon;

                            return (
                                <Card key={invitation.id} className="opacity-70 grayscale-[0.5]">
                                    <CardContent className="py-4">
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                                <Avatar>
                                                    <AvatarFallback className="bg-muted text-muted-foreground italic">
                                                        ?
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium truncate">{invitation.email}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Invited by {invitation.inviter.name}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
                                                    Pending
                                                </Badge>
                                                <Badge variant={config.badgeVariant} className="gap-1">
                                                    <Icon className="h-3 w-3" />
                                                    {config.label}
                                                </Badge>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>

            <AlertDialog open={!!removingMember} onOpenChange={() => setRemovingMember(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Remove member?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to remove {removingMember?.user.name} from this workspace?
                            They will lose access to all projects in this workspace.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => removingMember && handleRemoveMember(removingMember.user.id)}
                            disabled={loading}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {loading ? "Removing..." : "Remove Member"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
