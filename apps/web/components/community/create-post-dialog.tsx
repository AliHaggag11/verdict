'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, MessageSquarePlus } from 'lucide-react';
import { toast } from 'sonner';
import { api, getToken } from '@/lib/api';

interface CreatePostDialogProps {
    onSuccess?: () => void;
}

export function CreatePostDialog({ onSuccess }: CreatePostDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [category, setCategory] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const token = getToken();
            if (!token) {
                toast.error("Please login to post");
                return;
            }

            const res = await api('/community/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: { title, content, category },
                token
            });

            if (res.success) {
                toast.success("Post created!");
                setOpen(false);
                setTitle('');
                setContent('');
                setCategory('');
                onSuccess?.();
            } else {
                toast.error(res.error || "Failed to create post");
            }
        } catch (error) {
            toast.error("An error occurred");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="gap-2 font-mono uppercase tracking-widest text-xs bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background">
                    <MessageSquarePlus className="h-4 w-4" />
                    New Discussion
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle className="font-black uppercase text-xl">Start a Discussion</DialogTitle>
                        <DialogDescription className="font-mono text-sm">
                            Share an idea, ask for feedback, or discuss trends.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-6 py-6">
                        <div className="grid gap-2">
                            <Label htmlFor="title" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Title</Label>
                            <Input
                                id="title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="What's on your mind?"
                                required
                                minLength={5}
                                className="bg-transparent border-border focus:border-destructive rounded-none font-mono"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="category" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Category</Label>
                            <Select value={category} onValueChange={setCategory} required>
                                <SelectTrigger className="border-border rounded-none font-mono text-sm">
                                    <SelectValue placeholder="Select a topic" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="GENERAL" className="font-mono">General Discussion</SelectItem>
                                    <SelectItem value="SAAS" className="font-mono">SaaS & B2B</SelectItem>
                                    <SelectItem value="HARDWARE" className="font-mono">Hardware & IoT</SelectItem>
                                    <SelectItem value="MARKETPLACE" className="font-mono">Marketplaces</SelectItem>
                                    <SelectItem value="ROAST_MY_IDEA" className="font-mono">🔥 Roast My Idea</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="content" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Content</Label>
                            <Textarea
                                id="content"
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="Elaborate on your topic..."
                                className="min-h-[150px] bg-transparent border-border focus:border-destructive rounded-none font-mono"
                                required
                                minLength={10}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="font-mono uppercase tracking-widest text-xs bg-destructive text-destructive-foreground hover:bg-foreground hover:text-background"
                        >
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Post Discussion
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
