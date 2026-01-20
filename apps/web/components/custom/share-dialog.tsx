"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, getToken } from "@/lib/api";
import { Share2, Copy, Check, Trash2 } from "lucide-react";

interface ShareDialogProps {
    projectId: string;
    projectName: string;
    existingShareToken?: string | null;
    onShareGenerated?: (token: string) => void;
    disabled?: boolean;
}

export function ShareDialog({ projectId, projectName, existingShareToken, onShareGenerated, disabled }: ShareDialogProps) {
    const [open, setOpen] = useState(false);
    const [shareToken, setShareToken] = useState(existingShareToken);
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    const shareUrl = shareToken
        ? `${window.location.origin}/share/${shareToken}`
        : null;

    const generateShareLink = async () => {
        setLoading(true);
        const token = getToken();
        if (!token) return;

        const response = await api<{ shareToken: string; shareUrl: string }>(
            `/projects/${projectId}/share`,
            { method: "POST", token }
        );

        if (response.success && response.data) {
            setShareToken(response.data.shareToken);
            onShareGenerated?.(response.data.shareToken);
        }
        setLoading(false);
    };

    const revokeShareLink = async () => {
        setLoading(true);
        const token = getToken();
        if (!token) return;

        const response = await api(`/projects/${projectId}/share`, {
            method: "DELETE",
            token,
        });

        if (response.success) {
            setShareToken(null);
            onShareGenerated?.(null as any);
        }
        setLoading(false);
    };

    const copyToClipboard = () => {
        if (shareUrl) {
            navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    className="gap-2 font-mono uppercase tracking-widest text-xs border-border hover:bg-foreground hover:text-background"
                    disabled={disabled}
                >
                    <Share2 className="h-4 w-4" />
                    Share
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Share Project</DialogTitle>
                    <DialogDescription>
                        Create a read-only link to share "{projectName}" with others
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                    {!shareToken ? (
                        <div className="text-center py-8 border border-border">
                            <p className="text-sm text-muted-foreground font-mono uppercase tracking-wider mb-6">
                                No share link generated yet
                            </p>
                            <Button
                                onClick={generateShareLink}
                                disabled={loading || disabled}
                                className="bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background font-mono uppercase tracking-widest"
                            >
                                Generate Share Link
                            </Button>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-3">
                                <Label className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                                    Share URL
                                </Label>
                                <div className="flex gap-2">
                                    <Input
                                        value={shareUrl || ""}
                                        readOnly
                                        className="font-mono text-sm bg-muted border-border"
                                    />
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={copyToClipboard}
                                        className="border-border hover:bg-foreground hover:text-background flex-shrink-0"
                                    >
                                        {copied ? (
                                            <Check className="h-4 w-4 text-proceed" />
                                        ) : (
                                            <Copy className="h-4 w-4" />
                                        )}
                                    </Button>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-6 border-t border-border">
                                <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
                                    Anyone with this link can view your project
                                </p>
                                <Button
                                    variant="outline"
                                    onClick={revokeShareLink}
                                    disabled={loading || disabled}
                                    className="gap-2 font-mono uppercase tracking-widest text-xs border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                                >
                                    <Trash2 className="h-4 w-4" />
                                    Revoke
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
