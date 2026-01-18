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
import { ThemeToggle } from "@/components/theme-toggle";
import { KeyboardShortcutsDialog } from "@/components/keyboard-shortcuts-dialog";
import { SearchModal } from "@/components/custom/search-modal";
import { WorkspaceSwitcher } from "@/components/workspace/workspace-switcher";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import {
    LayoutDashboard,
    Plus,
    Users,
    LogOut,
    User,
    Flame,
    MessageSquare,
} from "lucide-react";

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

        api<{ user: UserData }>('/auth/me', { token })
            .then(res => {
                if (res.success && res.data?.user) {
                    setUser(res.data.user);
                } else {
                    clearTokens();
                    router.push('/login');
                }
            });
    }, [router]);

    const handleLogout = () => {
        clearTokens();
        router.push('/login');
    };

    const navItems = [
        { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/projects/new', label: 'New Project', icon: Plus },
        { href: '/showcase', label: 'Showcase', icon: Flame },
        { href: '/community', label: 'Community', icon: MessageSquare },
        { href: '/expert', label: 'Expert Review', icon: Users },
    ];

    if (user?.role === 'ADMIN') {
        navItems.push({ href: '/admin/experts', label: 'Admin', icon: User });
    }

    return (
        <WorkspaceProvider>
            <div className="min-h-screen bg-background">
                <header className="border-b">
                    <div className="container mx-auto px-4 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-6">
                                <Link href="/dashboard" className="text-2xl font-bold">
                                    Verdict
                                </Link>
                                <WorkspaceSwitcher />
                            </div>
                            <nav className="flex items-center gap-4">
                                {navItems.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${pathname === item.href
                                            ? 'bg-primary text-primary-foreground'
                                            : 'hover:bg-accent'
                                            }`}
                                    >
                                        <item.icon className="h-4 w-4" />
                                        {item.label}
                                    </Link>
                                ))}
                                <KeyboardShortcutsDialog />
                                <ThemeToggle />
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild suppressHydrationWarning>
                                        <Button variant="ghost" size="sm" className="gap-2" suppressHydrationWarning>
                                            <User className="h-4 w-4" />
                                            {user?.name || "Profile"}
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>
                                            <div className="flex flex-col space-y-1">
                                                <p className="text-sm font-medium">{user?.name || "User"}</p>
                                                <p className="text-xs text-muted-foreground">{user?.email}</p>
                                            </div>
                                        </DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onClick={handleLogout}>
                                            <LogOut className="mr-2 h-4 w-4" />
                                            Logout
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </nav>
                        </div>
                    </div>
                </header>

                <main className="container mx-auto px-6 py-8">
                    {children}
                </main>

                <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
            </div>
        </WorkspaceProvider>
    );
}
