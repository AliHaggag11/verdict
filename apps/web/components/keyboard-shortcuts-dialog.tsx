"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Keyboard } from "lucide-react";
import { KEYBOARD_SHORTCUTS } from "@/hooks/use-keyboard-shortcuts";

export function KeyboardShortcutsDialog() {
    const [open, setOpen] = useState(false);

    const isMac = typeof window !== "undefined" && navigator.platform.toUpperCase().indexOf("MAC") >= 0;

    return (
        <>
            <Button
                variant="ghost"
                onClick={() => setOpen(true)}
                className="gap-2 font-mono uppercase tracking-widest text-xs hover:bg-foreground hover:text-background"
                data-shortcuts-trigger
            >
                <Keyboard className="h-4 w-4" />
                <span className="hidden md:inline">Shortcuts</span>
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Keyboard Shortcuts</DialogTitle>
                        <DialogDescription>
                            Speed up your workflow with these shortcuts
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-0 border border-border">
                        {KEYBOARD_SHORTCUTS.map((shortcut, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between px-4 py-3 border-b border-border last:border-0 hover:bg-muted transition-colors"
                            >
                                <span className="text-sm font-mono uppercase tracking-wider">{shortcut.description}</span>
                                <kbd className="px-3 py-1 text-xs font-mono uppercase bg-muted text-muted-foreground border border-border">
                                    {isMac ? shortcut.key : shortcut.windows}
                                </kbd>
                            </div>
                        ))}
                    </div>

                    <div className="text-xs text-muted-foreground text-center pt-4 font-mono uppercase tracking-wider">
                        Press <kbd className="px-2 py-1 bg-muted border border-border mx-1">?</kbd> anytime to see this dialog
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
