"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle, SendHorizontal } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import styles from "./DashboardLayout.module.css";

interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at?: string | null;
  effective_context_type?: "global" | "collection";
  effective_context_id?: string | null;
  source_page?: string | null;
}

interface UnifiedAssistantPanelProps {
  pathname: string;
  open: boolean;
}

const QUICK_ACTIONS = [
  "Summarize my recent bookmarks",
  "Find posts about productivity",
  "Give me key takeaways from recent saves",
  "Suggest a new collection from my recent bookmarks",
] as const;

function extractCollectionId(pathname: string): string | null {
  const match = pathname.match(/^\/collections\/([^\/]+)/);
  return match?.[1] ?? null;
}

function extractBookmarkTweetId(pathname: string): string | null {
  const collectionBookmarkMatch = pathname.match(/^\/collections\/[^\/]+\/bookmarks\/([^\/]+)/);
  if (collectionBookmarkMatch?.[1]) return collectionBookmarkMatch[1];

  const bookmarkMatch = pathname.match(/^\/bookmarks\/([^\/]+)/);
  return bookmarkMatch?.[1] ?? null;
}

export default function UnifiedAssistantPanel({ pathname, open }: UnifiedAssistantPanelProps) {
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryLoaded, setIsHistoryLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

  const collectionId = useMemo(() => extractCollectionId(pathname), [pathname]);
  const bookmarkTweetId = useMemo(() => extractBookmarkTweetId(pathname), [pathname]);

  useEffect(() => {
    if (!open || isHistoryLoaded) return;

    const loadHistory = async () => {
      try {
        const response = await fetch("/api/chat?limit=50");
        if (!response.ok) throw new Error("Failed to load chat history");
        const data = await response.json();
        setMessages(Array.isArray(data) ? data : []);
        setError(null);
      } catch (loadError: any) {
        setError(loadError?.message || "Unable to load chat history.");
      } finally {
        setIsHistoryLoaded(true);
      }
    };

    loadHistory();
  }, [open, isHistoryLoaded]);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => {
      endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    });
  }, [open, messages, isLoading]);

  const sendMessage = async (content: string) => {
    const trimmed = content.trim();
    if (!trimmed || isLoading) return;

    const optimisticMessage: AssistantMessage = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: trimmed,
      created_at: new Date().toISOString(),
      effective_context_type: collectionId ? "collection" : "global",
      effective_context_id: collectionId,
      source_page: pathname,
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    setInput("");
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          pageContext: {
            pathname,
            collectionId,
            bookmarkTweetId,
          },
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Failed to send message");
      }

      const assistantMessage = await response.json();
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (sendError: any) {
      setError(sendError?.message || "Failed to send message.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className={styles.aiContent}>
        <div className={styles.aiWelcome}>
          <div className={styles.aiIcon}>
            <MessageCircle size={48} strokeWidth={1.5} />
          </div>
          <h4>Hi! How can I help you today?</h4>
          <p>{collectionId ? "Using current collection context." : "Using all bookmarks context."}</p>
        </div>

        <div className={styles.aiSuggestions}>
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action}
              className={styles.aiSuggestion}
              type="button"
              onClick={() => sendMessage(action)}
              disabled={isLoading}
            >
              {action}
            </button>
          ))}
        </div>

        <div className={styles.assistantMessages}>
          {messages.map((message) => (
            <div
              key={message.id}
              className={`${styles.assistantMessageRow} ${message.role === "user" ? styles.assistantMessageRowUser : styles.assistantMessageRowAssistant}`}
            >
              <div className={`${styles.assistantBubble} ${message.role === "user" ? styles.assistantBubbleUser : styles.assistantBubbleAssistant}`}>
                {message.role === "assistant" ? (
                  <div className={styles.assistantMarkdown}>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <p>{message.content}</p>
                )}
              </div>

              {message.role === "assistant" && message.effective_context_type === "collection" && (
                <span className={styles.assistantContextChip}>Collection context</span>
              )}
            </div>
          ))}

          {messages.length === 0 && (
            <div className={styles.aiChatPlaceholder}>
              <p className={styles.aiPlaceholderText}>
                Ask about summaries, patterns, takeaways, or what to read next.
              </p>
            </div>
          )}

          {error && <div className={styles.assistantError}>{error}</div>}
          <div ref={endOfMessagesRef} />
        </div>
      </div>

      <div className={styles.aiInputContainer}>
        <input
          type="text"
          placeholder="Ask anything..."
          className={styles.aiInput}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              sendMessage(input);
            }
          }}
          disabled={isLoading}
        />
        <button
          className={styles.aiSendButton}
          type="button"
          onClick={() => sendMessage(input)}
          disabled={isLoading || !input.trim()}
        >
          <SendHorizontal size={18} />
        </button>
      </div>
    </>
  );
}
