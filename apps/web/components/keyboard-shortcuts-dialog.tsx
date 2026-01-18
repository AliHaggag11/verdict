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
                size="sm"
                onClick={() => setOpen(true)}
                className="gap-2"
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

                    <div className="space-y-2">
                        {KEYBOARD_SHORTCUTS.map((shortcut, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between py-2 border-b last:border-0"
                            >
                                <span className="text-sm">{shortcut.description}</span>
                                <kbd className="px-2 py-1 text-xs font-semibold text-muted-foreground bg-muted border border-border rounded">
                                    {isMac ? shortcut.key : shortcut.windows}
                                </kbd>
                            </div>
                        ))}
                    </div>

                    <div className="text-xs text-muted-foreground text-center pt-2">
                        Press <kbd className="px-1 py-0.5 bg-muted border rounded">?</kbd> anytime to see this dialog
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
