"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { WorkspaceProvider } from "@/contexts/workspace-context";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { api, getToken, clearTokens } from "@/lib/api";
import { SearchModal } from "@/components/custom/search-modal";
import { WorkspaceSwitcher } from "@/components/workspace/workspace-switcher";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { LogOut, ChevronDown, Search, Command } from "lucide-react";

interface UserData {
    id: string;
    email: string;
    name: string;
    role: string;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [user, setUser] = useState<UserData | null>(null);
    const [searchOpen, setSearchOpen] = useState(false);

    useKeyboardShortcuts({
        onOpenSearch: () => setSearchOpen(true),
    });

    useEffect(() => {
        const token = getToken();
        if (!token) {
            router.push('/login');
            return;
        }

        console.log('[Layout] Fetching user data...');
        api<{ user: UserData }>('/auth/me', { token })
            .then(res => {
                console.log('[Layout] User response:', res);
                if (res.success && res.data?.user) {
                    console.log('[Layout] Setting user:', res.data.user);
                    setUser(res.data.user);
                } else {
                    console.error('[Layout] Failed to get user, redirecting to login');
                    clearTokens();
                    router.push('/login');
                }
            })
            .catch(err => {
                console.error('[Layout] Error fetching user:', err);
                clearTokens();
                router.push('/login');
            });
    }, [router]);

    const handleLogout = () => {
        clearTokens();
        router.push('/login');
    };

    // Primary navigation
    const primaryNav = [
        { href: '/dashboard', label: 'Projects' },
        { href: '/projects/new', label: 'New' },
    ];

    // Secondary navigation
    const secondaryNav = [
        { href: '/showcase', label: 'Showcase' },
        { href: '/community', label: 'Community' },
        { href: '/expert', label: 'Expert' },
    ];

    // Admin nav
    const adminNav = user?.role === 'ADMIN' ? [
        { href: '/admin/experts', label: 'Admin' },
    ] : [];

    const isActive = (href: string) => {
        if (href === '/dashboard') {
            return pathname === '/dashboard' || pathname?.startsWith('/projects/');
        }
        return pathname === href || pathname?.startsWith(href + '/');
    };

    return (
        <WorkspaceProvider>
            <div className="min-h-screen bg-background">
                {/* Header - Brutalist Design */}
                <header className="fixed top-0 left-0 right-0 z-50 bg-background border-b border-border">
                    <div className="max-w-[1800px] mx-auto px-8 md:px-16">
                        <div className="flex items-center justify-between h-16">
                            {/* Logo */}
                            <Link
                                href="/dashboard"
                                className="text-foreground text-xl font-black tracking-tighter uppercase hover:text-destructive transition-colors"
                            >
                                VERDICT
                            </Link>

                            {/* Center Navigation */}
                            <nav className="hidden lg:flex items-center gap-1">
                                {primaryNav.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-colors border-r border-border last:border-r-0 ${isActive(item.href)
                                            ? 'text-foreground bg-muted'
                                            : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                                            }`}
                                    >
                                        {item.label}
                                    </Link>
                                ))}

                                <div className="w-px h-4 bg-border mx-2" />

                                {secondaryNav.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-colors border-r border-border last:border-r-0 ${isActive(item.href)
                                            ? 'text-foreground bg-muted'
                                            : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                                            }`}
                                    >
                                        {item.label}
                                    </Link>
                                ))}

                                {adminNav.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-colors border-l border-border ${isActive(item.href)
                                            ? 'text-destructive bg-muted'
                                            : 'text-muted-foreground hover:text-destructive hover:bg-muted'
                                            }`}
                                    >
                                        {item.label}
                                    </Link>
                                ))}
                            </nav>

                            {/* Right: Actions */}
                            <div className="flex items-center gap-3">
                                {/* Search */}
                                <button
                                    onClick={() => setSearchOpen(true)}
                                    className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-2 border border-border hover:border-foreground font-mono uppercase tracking-wider"
                                >
                                    <Search className="h-3.5 w-3.5" />
                                    <span className="hidden sm:inline">Search</span>
                                    <kbd className="hidden sm:inline-flex items-center gap-0.5 text-2xs">
                                        <Command className="h-2.5 w-2.5" />K
                                    </kbd>
                                </button>

                                {/* Workspace */}
                                <WorkspaceSwitcher />

                                {/* User Menu */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger suppressHydrationWarning className="flex items-center justify-center h-10 w-10 border border-border hover:border-foreground hover:bg-foreground hover:text-background transition-colors font-mono font-black text-sm uppercase">
                                        {user?.name?.charAt(0) || '?'}
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-64 bg-background border-border rounded-none p-0">
                                        {/* Header */}
                                        <div className="p-4 border-b border-border">
                                            <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">User</p>
                                            <p className="text-sm font-black uppercase text-foreground truncate">{user?.name || "User"}</p>
                                            <p className="text-xs text-muted-foreground font-mono truncate mt-1">{user?.email}</p>
                                        </div>

                                        {/* Sign Out */}
                                        <DropdownMenuItem
                                            onClick={handleLogout}
                                            className="rounded-none p-4 text-destructive hover:bg-destructive hover:text-destructive-foreground focus:bg-destructive focus:text-destructive-foreground font-mono uppercase tracking-widest text-xs cursor-pointer"
                                        >
                                            <LogOut className="mr-3 h-4 w-4" />
                                            Sign out
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main content */}
                <main className="pt-16 min-h-screen">
                    <div className="max-w-[1800px] mx-auto px-8 md:px-16 py-12">
                        {children}
                    </div>
                </main>

                <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
            </div>
        </WorkspaceProvider>
    );
}
