"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
            name: "Name",
            idea: "Idea",
            customer: "Customer",
            industry: "Industry",
            tag: "Tag",
        };
        return labels[type] || type;
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl p-0">
                <DialogTitle className="sr-only">Search Projects</DialogTitle>
                <div className="flex items-center border-b px-4 py-3">
                    <Search className="h-5 w-5 text-muted-foreground mr-2" />
                    <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Search projects..."
                        className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-base"
                        autoFocus
                    />
                    {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                </div>

                <div className="max-h-[400px] overflow-y-auto">
                    {results.length === 0 && query.trim().length >= 2 && !loading && (
                        <div className="py-12 text-center text-muted-foreground">
                            <FileText className="h-12 w-12 mx-auto mb-3 opacity-20" />
                            <p>No projects found</p>
                        </div>
                    )}

                    {results.length === 0 && query.trim().length < 2 && (
                        <div className="py-12 text-center text-muted-foreground">
                            <Search className="h-12 w-12 mx-auto mb-3 opacity-20" />
                            <p>Type to search projects...</p>
                        </div>
                    )}

                    {results.map((result, index) => (
                        <button
                            key={result.id}
                            onClick={() => handleSelect(result.id)}
                            className={`w-full text-left px-4 py-3 transition-colors border-b last:border-0 ${index === selectedIndex ? 'bg-muted' : 'hover:bg-muted/50'
                                }`}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-medium truncate">{result.name}</h3>
                                        <Badge variant="outline" className="text-xs">
                                            {getMatchTypeLabel(result.matchType)}
                                        </Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground line-clamp-2">
                                        {result.matchContext}
                                    </p>
                                    {result.tags.length > 0 && (
                                        <div className="flex gap-1 mt-2">
                                            {result.tags.slice(0, 3).map(tag => (
                                                <Badge key={tag} variant="secondary" className="text-xs">
                                                    {tag}
                                                </Badge>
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

                <div className="border-t px-4 py-2 text-xs text-muted-foreground">
                    <kbd className="px-1.5 py-0.5 bg-muted border rounded">↑↓</kbd> Navigate
                    <kbd className="ml-2 px-1.5 py-0.5 bg-muted border rounded">Enter</kbd> Select
                    <kbd className="ml-2 px-1.5 py-0.5 bg-muted border rounded">Esc</kbd> Close
                </div>
            </DialogContent>
        </Dialog>
    );
}
