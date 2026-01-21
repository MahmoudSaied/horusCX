"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { sendMessage, getSessions } from "@/lib/api"; // You might need `getSessionMessages` too if we want to load history
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Send } from "lucide-react";
import ReactMarkdown from "react-markdown";

// Hardcoded for demo
const DEMO_USER_ID = "00000000-0000-0000-0000-000000000001";
const DEMO_TENANT_ID = "00000000-0000-0000-0000-000000000001";

// We need a way to fetch history for a session. I missed adding `get_session_history` to the API export.
// I will assume `getSessions` loads list, but for messages I need a new endpoint or update logic.
// For now, I'll update API in next step or assume `sendMessage` response includes history? No, wait.
// The `POST /chat` endpoint returns the reply. History loading is missing in my backend/frontend plan!
// I need `GET /chat/{session_id}` in backend!
// I'll stick to basic chat for now and assume reloading page loses history unless I fix it.
// Actually, `sidebar` loads sessions. I should implement history fetching.

export default function ChatPage() {
    const searchParams = useSearchParams();
    const sessionIdParam = searchParams.get("session_id");

    const [messages, setMessages] = useState<any[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Load history when sessionIdParam changes
    useEffect(() => {
        if (!sessionIdParam) {
            setMessages([]);
            return;
        }

        const loadHistory = async () => {
            setLoading(true);
            try {
                const { getSessionHistory } = await import("@/lib/api");
                const history = await getSessionHistory(sessionIdParam);
                setMessages(history); // Backend returns array of {role, content, ...}
            } catch (e) {
                console.error("Failed to load history", e);
            } finally {
                setLoading(false);
            }
        };

        loadHistory();
    }, [sessionIdParam]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = { role: "user", content: input };
        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setLoading(true);

        try {
            const res = await sendMessage(userMsg.content, DEMO_TENANT_ID, DEMO_USER_ID, sessionIdParam || undefined);

            const aiMsg = { role: "assistant", content: res.message };
            setMessages((prev) => [...prev, aiMsg]);

            // If new session, URL should update? The user will have to click new chat or sidebar to refresh for now.
        } catch (e) {
            console.error(e);
            setMessages((prev) => [...prev, { role: "assistant", content: "Error: Failed to process message." }]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    return (
        <div className="flex flex-col h-full">
            <div className="p-4 border-b flex justify-between items-center bg-white shadow-sm">
                <h1 className="font-semibold text-lg">{sessionIdParam ? "Chat Session" : "New Chat"}</h1>
            </div>

            <ScrollArea className="flex-1 p-4 bg-gray-50/50">
                <div className="max-w-3xl mx-auto space-y-6">
                    {messages.length === 0 && (
                        <div className="text-center text-gray-400 mt-20">
                            <p>Start a conversation with your knowledge base.</p>
                        </div>
                    )}
                    {messages.map((msg, i) => (
                        <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.role === 'assistant' && (
                                <Avatar className="h-8 w-8">
                                    <AvatarFallback className="bg-blue-600 text-white">AI</AvatarFallback>
                                </Avatar>
                            )}
                            <div className={`p-4 rounded-lg text-sm max-w-[80%] ${msg.role === 'user'
                                ? 'bg-black text-white'
                                : 'bg-white border text-gray-800 shadow-sm'
                                }`}>
                                <ReactMarkdown>{msg.content}</ReactMarkdown>
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex gap-4 justify-start">
                            <Avatar className="h-8 w-8">
                                <AvatarFallback>AI</AvatarFallback>
                            </Avatar>
                            <div className="bg-white border p-4 rounded-lg shadow-sm">
                                <Loader2 className="animate-spin h-4 w-4 text-gray-400" />
                            </div>
                        </div>
                    )}
                    <div ref={scrollRef} />
                </div>
            </ScrollArea>

            <div className="p-4 bg-white border-t">
                <div className="max-w-3xl mx-auto flex gap-2">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Ask something..."
                        className="flex-1" // Use flex-1 to take available space
                    />
                    <Button onClick={handleSend} disabled={loading}>
                        {loading ? <Loader2 className="animate-spin" /> : <Send size={16} />}
                    </Button>
                </div>
            </div>
        </div>
    );
}
