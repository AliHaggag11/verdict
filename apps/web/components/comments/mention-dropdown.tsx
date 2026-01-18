"use client";

import { useState, useEffect } from "react";
import { api, getToken } from "@/lib/api";

interface User {
    id: string;
    name: string;
    email: string;
}

interface MentionDropdownProps {
    projectId: string;
    searchQuery: string;
    onSelect: (user: User) => void;
    position: { top: number; left: number };
}

export function MentionDropdown({ projectId, searchQuery, onSelect, position }: MentionDropdownProps) {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWorkspaceMembers = async () => {
            const token = getToken();
            if (!token) {
                console.error('No token found');
                setLoading(false);
                return;
            }

            try {
                // Get project details first
                const projectResponse = await api<any>(`/projects/${projectId}`, { token });
                console.log('Project response:', projectResponse);

                if (!projectResponse.success || !projectResponse.data?.workspaceId) {
                    console.error('No workspace found for project');
                    setLoading(false);
                    return;
                }

                // Get workspace members
                const workspaceResponse = await api<any>(
                    `/workspaces/${projectResponse.data.workspaceId}`,
                    { token }
                );
                console.log('Workspace response:', workspaceResponse);

                if (workspaceResponse.success && workspaceResponse.data?.members) {
                    const memberUsers = workspaceResponse.data.members.map((m: any) => m.user);
                    console.log('Found users:', memberUsers);
                    setUsers(memberUsers);
                }
            } catch (error) {
                console.error('Failed to fetch workspace members:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchWorkspaceMembers();
    }, [projectId]);

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    console.log('Mention dropdown state:', { loading, users, filteredUsers, searchQuery });

    if (loading) {
        return (
            <div className="mt-1 w-64 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg p-2">
                <p className="text-sm text-gray-500">Loading...</p>
            </div>
        );
    }

    if (filteredUsers.length === 0) {
        return null;
    }

    return (
        <div className="mt-1 w-64 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg overflow-hidden">
            <div className="max-h-[200px] overflow-y-auto p-1">
                {filteredUsers.map((user) => (
                    <div
                        key={user.id}
                        onClick={() => onSelect(user)}
                        className="flex flex-col px-3 py-2 rounded cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                        <span className="font-medium text-sm">{user.name}</span>
                        <span className="text-xs text-gray-500">{user.email}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
