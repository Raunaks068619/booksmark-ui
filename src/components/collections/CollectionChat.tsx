'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, MessageCircle, Quote as QuoteIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Message {
    id?: string;
    role: 'user' | 'assistant';
    content: string;
    created_at?: string;
}

export default function CollectionChat({ collectionId }: { collectionId: string }) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // 1. Fetch History
    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await fetch(`/api/chat?collectionId=${collectionId}`);
                if (res.ok) {
                    const data = await res.json();
                    setMessages(data);
                }
            } catch (err) {
                console.error('History fetch error:', err);
            }
        };
        fetchHistory();
    }, [collectionId]);

    // 2. Scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    // 3. Send Message
    const handleSendMessage = async (e?: React.FormEvent, manualInput?: string) => {
        e?.preventDefault();
        const text = manualInput || input;
        if (!text || isLoading) return;

        const userMsg: Message = { role: 'user', content: text };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text, collectionId }),
            });

            if (res.ok) {
                const assistantMsg = await res.json();
                setMessages(prev => [...prev, assistantMsg]);
            }
        } catch (err) {
            console.error('Send error:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const quickPrompts = [
        "Explain this simply",
        "Key insight",
        "Why does this matter?",
        "Technical details"
    ];

    // Parser for <quote> tags
    const renderContent = (content: string) => {
        const parts = content.split(/(<quote>[\s\S]*?<\/quote>)/g);
        return parts.map((part, i) => {
            if (part.startsWith('<quote>')) {
                const text = part.replace(/<\/?quote>/g, '');
                return (
                    <div key={i} className="my-4 p-4 bg-white/50 border-l-4 border-blue-500 rounded-r-xl flex gap-4 shadow-sm">
                        <QuoteIcon className="w-5 h-5 text-blue-300 shrink-0 mt-1" />
                        <p className="text-gray-600 italic text-sm leading-relaxed whitespace-pre-wrap">
                            {text}
                        </p>
                    </div>
                );
            }
            // Handle "ANALYSIS" header
            if (part.startsWith('ANALYSIS')) {
                return (
                    <div key={i}>
                        <div className="text-[10px] font-bold text-blue-600 tracking-widest uppercase mb-2">Analysis</div>
                        <div className="whitespace-pre-wrap">{part.replace('ANALYSIS', '').trim()}</div>
                    </div>
                );
            }
            return <div key={i} className="whitespace-pre-wrap">{part}</div>;
        });
    };

    return (
        <div className="flex flex-col h-[75vh] saas-card max-w-4xl mx-auto shadow-2xl border-gray-100 bg-white">
            {/* Messages Area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth"
            >
                {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 px-12">
                        <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                            <Sparkles className="w-6 h-6 text-blue-500" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">Deep Dive Analysis</h3>
                        <p className="text-sm text-gray-500 max-w-xs leading-relaxed">
                            Ask for insights, summaries, or technical breakdowns from your saved bookmarks.
                        </p>
                    </div>
                )}

                {messages.map((m, idx) => (
                    <div
                        key={idx}
                        className={cn(
                            "flex flex-col gap-2 max-w-[90%]",
                            m.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
                        )}
                    >
                        <div className={cn(
                            "px-6 py-4 rounded-3xl text-[15px] leading-relaxed shadow-sm",
                            m.role === 'user'
                                ? "bg-[rgba(79,70,229,1)] text-white rounded-tr-none shadow-blue-100" // Premium Indigo/Blue
                                : "bg-white text-gray-900 border border-gray-100 rounded-tl-none ring-1 ring-black/5"
                        )}>
                            {m.role === 'assistant' ? renderContent(m.content) : m.content}
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="mr-auto items-start max-w-[90%]">
                        <div className="bg-white border border-gray-100 rounded-3xl rounded-tl-none px-6 py-4 shadow-sm flex gap-2 items-center">
                            <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:-0.3s]" />
                            <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:-0.15s]" />
                            <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" />
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="p-6 border-t border-gray-100 bg-white shadow-[0_-4px_30px_-15px_rgba(0,0,0,0.05)]">
                <div className="flex flex-wrap gap-2 mb-6">
                    {quickPrompts.map((p) => (
                        <button
                            key={p}
                            type="button"
                            onClick={() => handleSendMessage(undefined, p)}
                            className="px-4 py-2 rounded-full border border-gray-200 text-xs font-bold text-gray-500 hover:bg-gray-50 hover:text-blue-600 hover:border-blue-100 transition-all active:scale-95"
                        >
                            {p}
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSendMessage} className="relative flex gap-3">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask anything about this..."
                        className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl py-4.5 px-6 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:bg-white transition-all shadow-inner"
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="p-4 bg-[rgba(79,70,229,1)] text-white rounded-2xl hover:brightness-110 transition-all disabled:opacity-30 active:scale-95 shadow-lg shadow-blue-500/20"
                    >
                        <Send className="w-5 h-5 fill-current" />
                    </button>
                </form>
            </div>
        </div>
    );
}
