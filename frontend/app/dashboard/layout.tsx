"use client";

import Sidebar from "@/components/sidebar";
import { useState } from "react";
import { useRouter } from "next/navigation";

// Hardcoded for demo
const DEMO_USER_ID = "00000000-0000-0000-0000-000000000001";
const DEMO_TENANT_ID = "00000000-0000-0000-0000-000000000001";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [currentSessionId, setCurrentSessionId] = useState<string | undefined>(undefined);

    const handleSelectSession = (id: string) => {
        setCurrentSessionId(id);
        router.push(`/dashboard/chat?session_id=${id}`);
    };

    const handleNewChat = () => {
        setCurrentSessionId(undefined);
        router.push(`/dashboard/chat`);
    };

    return (
        <div className="flex h-screen w-full bg-white">
            <Sidebar
                userId={DEMO_USER_ID}
                tenantId={DEMO_TENANT_ID}
                currentSessionId={currentSessionId}
                onSelectSession={handleSelectSession}
                onNewChat={handleNewChat}
            />
            <main className="flex-1 flex flex-col h-full overflow-hidden">
                {children}
            </main>
        </div>
    );
}
