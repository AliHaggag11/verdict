"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { UserPlus, Loader2 } from "lucide-react";
import { api, getToken } from "@/lib/api";

interface InviteDialogProps {
    workspaceId: string;
    onMemberInvited?: () => void;
}

export function InviteDialog({ workspaceId, onMemberInvited }: InviteDialogProps) {
    const [open, setOpen] = useState(false);
    const [email, setEmail] = useState("");
    const [role, setRole] = useState<"ADMIN" | "MEMBER">("MEMBER");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleInvite = async () => {
        if (!email.trim()) {
            setError("Email is required");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("Please enter a valid email address");
            return;
        }

        const token = getToken();
        if (!token) return;

        setLoading(true);
        setError("");

        const response = await api(`/workspaces/${workspaceId}/members`, {
            method: "POST",
            token,
            body: { email, role },
        });

        if (response.success) {
            setEmail("");
            setRole("MEMBER");
            setOpen(false);
            onMemberInvited?.();
        } else {
            setError(response.error || "Failed to invite member");
        }

        setLoading(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="gap-2">
                    <UserPlus className="h-4 w-4" />
                    Invite Member
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Invite team member</DialogTitle>
                    <DialogDescription>
                        Invite a new member to this workspace. They'll receive an email invitation.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="email">Email address</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="colleague@example.com"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setError("");
                            }}
                            disabled={loading}
                        />
                    </div>
                    <div>
                        <Label htmlFor="role">Role</Label>
                        <Select value={role} onValueChange={(value: "ADMIN" | "MEMBER") => setRole(value)}>
                            <SelectTrigger id="role" disabled={loading}>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="MEMBER">
                                    <div>
                                        <div className="font-medium">Member</div>
                                        <div className="text-xs text-muted-foreground">
                                            Can view and comment on projects
                                        </div>
                                    </div>
                                </SelectItem>
                                <SelectItem value="ADMIN">
                                    <div>
                                        <div className="font-medium">Admin</div>
                                        <div className="text-xs text-muted-foreground">
                                            Can manage members and projects
                                        </div>
                                    </div>
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    {error && (
                        <p className="text-sm text-destructive">{error}</p>
                    )}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
                        Cancel
                    </Button>
                    <Button onClick={handleInvite} disabled={loading}>
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Inviting...
                            </>
                        ) : (
                            "Send Invitation"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
