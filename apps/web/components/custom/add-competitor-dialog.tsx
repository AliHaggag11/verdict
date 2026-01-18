"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { api, getToken } from "@/lib/api";
import { Loader2, Plus } from "lucide-react";

interface AddCompetitorDialogProps {
    projectId: string;
    onSuccess: () => void;
    disabled?: boolean;
}

export function AddCompetitorDialog({ projectId, onSuccess, disabled }: AddCompetitorDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        website: "",
        pricing: "",
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const token = getToken();
        if (!token) return;

        const response = await api(`/projects/${projectId}/competitors`, {
            method: "POST",
            token,
            body: formData,
        });

        if (response.success) {
            setFormData({ name: "", description: "", website: "", pricing: "" });
            setOpen(false);
            onSuccess();
        }

        setLoading(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm" className="gap-2" disabled={disabled}>
                    <Plus className="h-4 w-4" />
                    Add Competitor
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add Competitor</DialogTitle>
                    <DialogDescription>
                        AI will analyze this competitor and assess threat level
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="name">Competitor Name *</Label>
                        <Input
                            id="name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="description">Description *</Label>
                        <Textarea
                            id="description"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={3}
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="website">Website</Label>
                        <Input
                            id="website"
                            type="url"
                            value={formData.website}
                            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                        />
                    </div>
                    <div>
                        <Label htmlFor="pricing">Pricing</Label>
                        <Input
                            id="pricing"
                            value={formData.pricing}
                            onChange={(e) => setFormData({ ...formData, pricing: e.target.value })}
                            placeholder="e.g., Free tier, Pro at $9.99/month"
                        />
                    </div>
                    <div className="flex gap-2 justify-end">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading} className="gap-2">
                            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                            Add & Analyze
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
