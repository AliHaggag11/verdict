"use client";

import { useState, useEffect, useRef } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useWebSocket } from "@/hooks/use-websocket";
import { MentionDropdown } from "./mention-dropdown";

interface CommentInputProps {
    projectId: string;
    section?: string;
    parentId?: string;
    onCommentAdded?: () => void;
    placeholder?: string;
    disabled?: boolean;
}

export function CommentInput({ projectId, section = "GENERAL", parentId, onCommentAdded, placeholder, disabled }: CommentInputProps) {
    const [content, setContent] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [showMentions, setShowMentions] = useState(false);
    const [mentionSearch, setMentionSearch] = useState("");
    const [mentionPosition, setMentionPosition] = useState({ top: 0, left: 0 });
    const [cursorPosition, setCursorPosition] = useState(0);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const { emitTypingStart, emitTypingStop, emitCommentAdded } = useWebSocket({ projectId });

    // Typing indicator with debounce
    useEffect(() => {
        if (content.length > 0) {
            if (!isTyping) {
                setIsTyping(true);
                emitTypingStart(section);
            }

            const timer = setTimeout(() => {
                setIsTyping(false);
                emitTypingStop();
            }, 3000); // Stop after 3 seconds of no typing

            return () => clearTimeout(timer);
        } else {
            if (isTyping) {
                setIsTyping(false);
                emitTypingStop();
            }
        }
    }, [content]);

    // Detect @ mentions
    useEffect(() => {
        console.log('Mention detection:', { content, cursorPosition, showMentions });
        const textBeforeCursor = content.slice(0, cursorPosition);
        const lastAtIndex = textBeforeCursor.lastIndexOf('@');

        if (lastAtIndex !== -1) {
            const textAfterAt = textBeforeCursor.slice(lastAtIndex + 1);
            console.log('Found @ at index:', lastAtIndex, 'text after:', textAfterAt);
            if (!textAfterAt.includes(' ') && !textAfterAt.includes('\n')) {
                setMentionSearch(textAfterAt);
                setShowMentions(true);

                if (textareaRef.current) {
                    const rect = textareaRef.current.getBoundingClientRect();
                    setMentionPosition({ top: rect.bottom + 5, left: rect.left });
                }
                console.log('Showing mentions dropdown');
                return;
            }
        }
        setShowMentions(false);
    }, [content, cursorPosition]);

    const handleMentionSelect = (user: { id: string; name: string }) => {
        const textBeforeCursor = content.slice(0, cursorPosition);
        const textAfterCursor = content.slice(cursorPosition);
        const lastAtIndex = textBeforeCursor.lastIndexOf('@');

        if (lastAtIndex !== -1) {
            const beforeAt = content.slice(0, lastAtIndex);
            const mention = `@${user.name} `;
            const newContent = beforeAt + mention + textAfterCursor;
            const newCursorPos = (beforeAt + mention).length;

            setContent(newContent);
            setCursorPosition(newCursorPos);
            setShowMentions(false);

            setTimeout(() => {
                if (textareaRef.current) {
                    textareaRef.current.focus();
                    textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
                }
            }, 0);
        }
    };

    const handleSubmit = async () => {
        if (!content.trim() || isSubmitting) return;

        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`http://localhost:3001/api/v1/projects/${projectId}/comments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    content: content.trim(),
                    section,
                    parentId,
                }),
            });

            if (response.ok) {
                const data = await response.json();
                emitCommentAdded(data.data);
                setContent("");
                setCursorPosition(0);
                emitTypingStop();
                onCommentAdded?.();
            }
        } catch (error) {
            console.error('Failed to add comment:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="relative">
            <div className="flex gap-2">
                <Textarea
                    ref={textareaRef}
                    value={content}
                    onChange={(e) => {
                        setContent(e.target.value);
                        setCursorPosition(e.target.selectionStart);
                    }}
                    onSelect={(e) => {
                        const target = e.target as HTMLTextAreaElement;
                        setCursorPosition(target.selectionStart);
                    }}
                    placeholder={placeholder || (disabled ? "Commenting is disabled for this project" : "Add a comment... (use @name to mention)")}
                    className="min-h-[80px]"
                    disabled={disabled}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !disabled) {
                            handleSubmit();
                        }
                        if (e.key === 'Escape' && showMentions) {
                            setShowMentions(false);
                        }
                    }}
                />
                <Button
                    onClick={handleSubmit}
                    disabled={!content.trim() || isSubmitting || disabled}
                    size="icon"
                >
                    <Send className="h-4 w-4" />
                </Button>
            </div>

            {showMentions && (
                <MentionDropdown
                    projectId={projectId}
                    searchQuery={mentionSearch}
                    onSelect={handleMentionSelect}
                    position={mentionPosition}
                />
            )}
        </div>
    );
}
