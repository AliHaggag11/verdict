"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { api, getToken } from "@/lib/api";
import { Search, Loader2, FileText } from "lucide-react";
import { VerdictScoreBadge } from "./verdict-score-badge";
import { RecommendationBadge } from "./recommendation-badge";

interface SearchResult {
    id: string;
    name: string;
    status: string;
    recommendation: string | null;
    verdictScore: number | null;
    tags: string[];
    matchType: string;
    matchContext: string;
    updatedAt: string;
}

interface SearchModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function SearchModal({ open, onOpenChange }: SearchModalProps) {
    const router = useRouter();
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(0);

    const performSearch = useCallback(async (searchQuery: string) => {
        if (searchQuery.trim().length < 2) {
            setResults([]);
            setSelectedIndex(0);
            return;
        }

        setLoading(true);
        const token = getToken();
        if (!token) return;

        const response = await api<SearchResult[]>(`/search?q=${encodeURIComponent(searchQuery)}`, { token });
        if (response.success && response.data) {
            setResults(response.data);
            setSelectedIndex(0);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        const debounce = setTimeout(() => {
            performSearch(query);
        }, 300);

        return () => clearTimeout(debounce);
    }, [query, performSearch]);

    const handleSelect = (projectId: string) => {
        router.push(`/projects/${projectId}`);
        onOpenChange(false);
        setQuery("");
        setResults([]);
        setSelectedIndex(0);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (results.length === 0) return;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelectedIndex((prev) => (prev + 1) % results.length);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
        } else if (e.key === "Enter" && selectedIndex >= 0) {
            e.preventDefault();
            handleSelect(results[selectedIndex].id);
        }
    };

    const getMatchTypeLabel = (type: string) => {
        const labels: Record<string, string> = {
            name: "NAME",
            idea: "IDEA",
            customer: "CUSTOMER",
            industry: "INDUSTRY",
            tag: "TAG",
        };
        return labels[type] || type.toUpperCase();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl p-0">
                <DialogTitle className="sr-only">Search Projects</DialogTitle>

                {/* Search Header */}
                <div className="flex items-center border-b border-border px-6 py-4">
                    <Search className="h-5 w-5 text-muted-foreground mr-3" />
                    <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="SEARCH PROJECTS..."
                        className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-base font-mono uppercase tracking-wider bg-transparent placeholder:text-muted-foreground"
                        autoFocus
                    />
                    {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                </div>

                {/* Results */}
                <div className="max-h-[400px] overflow-y-auto">
                    {results.length === 0 && query.trim().length >= 2 && !loading && (
                        <div className="py-16 text-center">
                            <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                            <p className="font-mono uppercase tracking-widest text-sm text-muted-foreground">No projects found</p>
                        </div>
                    )}

                    {results.length === 0 && query.trim().length < 2 && (
                        <div className="py-16 text-center">
                            <Search className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                            <p className="font-mono uppercase tracking-widest text-sm text-muted-foreground">Type to search projects...</p>
                        </div>
                    )}

                    {results.map((result, index) => (
                        <button
                            key={result.id}
                            onClick={() => handleSelect(result.id)}
                            className={`w-full text-left px-6 py-4 transition-colors border-b border-border last:border-0 ${index === selectedIndex
                                    ? 'bg-foreground text-background'
                                    : 'hover:bg-muted'
                                }`}
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="font-black uppercase truncate">{result.name}</h3>
                                        <span className={`px-2 py-0.5 text-xs font-mono uppercase tracking-wider border ${index === selectedIndex
                                                ? 'border-background text-background'
                                                : 'border-border text-muted-foreground'
                                            }`}>
                                            {getMatchTypeLabel(result.matchType)}
                                        </span>
                                    </div>
                                    <p className={`text-sm font-mono line-clamp-2 ${index === selectedIndex ? 'text-background/70' : 'text-muted-foreground'
                                        }`}>
                                        {result.matchContext}
                                    </p>
                                    {result.tags.length > 0 && (
                                        <div className="flex gap-2 mt-3">
                                            {result.tags.slice(0, 3).map(tag => (
                                                <span
                                                    key={tag}
                                                    className={`px-2 py-0.5 text-xs font-mono uppercase ${index === selectedIndex
                                                            ? 'bg-background/20 text-background'
                                                            : 'bg-muted text-muted-foreground'
                                                        }`}
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    {result.verdictScore && (
                                        <VerdictScoreBadge score={result.verdictScore} size="sm" />
                                    )}
                                    {result.recommendation && (
                                        <RecommendationBadge recommendation={result.recommendation as any} size="sm" />
                                    )}
                                </div>
                            </div>
                        </button>
                    ))}
                </div>

                {/* Footer */}
                <div className="border-t border-border px-6 py-3 flex gap-6 text-xs font-mono uppercase tracking-wider text-muted-foreground">
                    <span>
                        <kbd className="px-2 py-1 bg-muted border border-border mr-2">↑↓</kbd>
                        Navigate
                    </span>
                    <span>
                        <kbd className="px-2 py-1 bg-muted border border-border mr-2">Enter</kbd>
                        Select
                    </span>
                    <span>
                        <kbd className="px-2 py-1 bg-muted border border-border mr-2">Esc</kbd>
                        Close
                    </span>
                </div>
            </DialogContent>
        </Dialog>
    );
}
