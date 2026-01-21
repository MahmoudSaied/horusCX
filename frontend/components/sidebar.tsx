"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, MessageSquare, Trash2, Edit2, FileText, Settings } from "lucide-react";
import { getSessions, deleteSession, renameSession } from "@/lib/api";
import { cn } from "@/lib/utils";

interface SidebarProps {
    userId: string;
    tenantId: string;
    currentSessionId?: string;
    onSelectSession: (sessionId: string) => void;
    onNewChat: () => void;
}

export default function Sidebar({ userId, tenantId, currentSessionId, onSelectSession, onNewChat }: SidebarProps) {
    const [sessions, setSessions] = useState<any[]>([]);

    useEffect(() => {
        loadSessions();
    }, [userId, tenantId, currentSessionId]); // Reload when current session changes (title might change)

    const loadSessions = async () => {
        try {
            const data = await getSessions(userId, tenantId);
            setSessions(data);
        } catch (e) {
            console.error(e);
        }
    };

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (confirm("Delete this chat?")) {
            await deleteSession(id);
            loadSessions();
            if (currentSessionId === id) onNewChat();
        }
    };

    return (
        <div className="w-64 border-r h-screen bg-gray-50 flex flex-col">
            <div className="p-4 border-b">
                <Button onClick={onNewChat} className="w-full gap-2">
                    <Plus size={16} /> New Chat
                </Button>
            </div>
            <ScrollArea className="flex-1 p-2">
                <div className="space-y-1">
                    {sessions.map((session) => (
                        <div
                            key={session.id}
                            onClick={() => onSelectSession(session.id)}
                            className={cn(
                                "group flex items-center justify-between p-2 rounded-md cursor-pointer hover:bg-gray-100 text-sm",
                                currentSessionId === session.id && "bg-gray-200 font-medium"
                            )}
                        >
                            <div className="flex items-center gap-2 truncate">
                                <MessageSquare size={14} className="text-gray-500" />
                                <span className="truncate max-w-[140px]">{session.title || "New Chat"}</span>
                            </div>
                            <div className="hidden group-hover:flex gap-1">
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => handleDelete(e, session.id)}>
                                    <Trash2 size={12} className="text-red-500" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>
            <div className="p-4 border-t space-y-2">
                <Button variant="outline" className="w-full justify-start gap-2" asChild>
                    <a href="/dashboard/files">
                        <FileText className="w-4 h-4" /> Knowledge Base
                    </a>
                </Button>
                <Button variant="outline" className="w-full justify-start gap-2" asChild>
                    <a href="/dashboard/admin">
                        <Settings className="w-4 h-4" /> Admin / Setup
                    </a>
                </Button>
                <div className="text-xs text-center text-gray-500 pt-2">horusCX v1.0</div>
            </div>
        </div>
    );
}
