"use client";

import { useHotkeys } from "react-hotkeys-hook";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";

interface KeyboardShortcutsOptions {
    onOpenSearch?: () => void;
}

export function useKeyboardShortcuts(options?: KeyboardShortcutsOptions) {
    const router = useRouter();
    const { setTheme, theme } = useTheme();

    // Cmd/Ctrl + K: Open search
    useHotkeys("mod+k", (e) => {
        e.preventDefault();
        if (options?.onOpenSearch) {
            options.onOpenSearch();
        }
    }, { enableOnFormTags: false });

    // Cmd/Ctrl + P: New project (changed from Cmd+N to avoid system conflict)
    useHotkeys("mod+p", (e) => {
        e.preventDefault();
        router.push("/projects/new");
    }, { enableOnFormTags: false });

    // Cmd/Ctrl + D: Toggle dark mode
    useHotkeys("mod+d", (e) => {
        e.preventDefault();
        setTheme(theme === "dark" ? "light" : "dark");
    }, { enableOnFormTags: false });

    // Cmd/Ctrl + H: Go to dashboard/home
    useHotkeys("mod+h", (e) => {
        e.preventDefault();
        router.push("/dashboard");
    }, { enableOnFormTags: false });

    // Cmd/Ctrl + Shift + K: Show keyboard shortcuts help
    useHotkeys("mod+shift+k", (e) => {
        e.preventDefault();
        const shortcutsButton = document.querySelector('[data-shortcuts-trigger]') as HTMLElement;
        if (shortcutsButton) {
            shortcutsButton.click();
        }
    }, { enableOnFormTags: false });
}

// Keyboard shortcuts reference
export const KEYBOARD_SHORTCUTS = [
    { key: "⌘ K", description: "Open search", windows: "Ctrl K" },
    { key: "⌘ P", description: "New project", windows: "Ctrl P" },
    { key: "⌘ D", description: "Toggle dark mode", windows: "Ctrl D" },
    { key: "⌘ H", description: "Go to dashboard", windows: "Ctrl H" },
    { key: "⌘ ⇧ K", description: "Show keyboard shortcuts", windows: "Ctrl Shift K" },
] as const;
