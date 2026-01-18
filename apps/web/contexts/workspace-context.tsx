"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { api, getToken } from "@/lib/api";

interface Workspace {
    id: string;
    name: string;
    _count?: {
        projects: number;
    };
}

interface WorkspaceContextType {
    currentWorkspace: Workspace | null;
    workspaces: Workspace[];
    setCurrentWorkspace: (workspace: Workspace) => void;
    loadWorkspaces: () => Promise<void>;
    isLoading: boolean;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
    const [currentWorkspace, setCurrentWorkspaceState] = useState<Workspace | null>(null);
    const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadWorkspaces = async () => {
        const token = getToken();
        if (!token) return;

        setIsLoading(true);
        const response = await api<Workspace[]>('/workspaces', { token });
        if (response.success && response.data) {
            setWorkspaces(response.data);

            // Load saved workspace or use first one
            const savedWorkspaceId = localStorage.getItem('currentWorkspaceId');
            const savedWorkspace = response.data.find(w => w.id === savedWorkspaceId);

            if (savedWorkspace) {
                setCurrentWorkspaceState(savedWorkspace);
            } else if (response.data.length > 0) {
                setCurrentWorkspaceState(response.data[0]);
                localStorage.setItem('currentWorkspaceId', response.data[0].id);
            }
        }
        setIsLoading(false);
    };

    const setCurrentWorkspace = (workspace: Workspace) => {
        setCurrentWorkspaceState(workspace);
        localStorage.setItem('currentWorkspaceId', workspace.id);
    };

    useEffect(() => {
        loadWorkspaces();
    }, []);

    return (
        <WorkspaceContext.Provider value={{ currentWorkspace, workspaces, setCurrentWorkspace, loadWorkspaces, isLoading }}>
            {children}
        </WorkspaceContext.Provider>
    );
}

export function useWorkspace() {
    const context = useContext(WorkspaceContext);
    if (context === undefined) {
        throw new Error('useWorkspace must be used within a WorkspaceProvider');
    }
    return context;
}
