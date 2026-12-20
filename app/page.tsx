"use client";

import { useCallback, useMemo, useState } from "react";
import { ChatHeader } from "./components/ChatHeader";
import { ChatInput } from "./components/ChatInput";
import { ChatSidebar } from "./components/ChatSidebar";
import { ChatWindow } from "./components/ChatWindow";
import type {
  ApiErrorResponse,
  ChatApiResponse,
  ChatMessage,
  UploadSuccess,
} from "./components/types";

function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [documents, setDocuments] = useState<UploadSuccess[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const hasDocuments = documents.length > 0;

  const handleUploaded = useCallback((result: UploadSuccess) => {
    setDocuments((prev) => {
      const exists = prev.some((doc) => doc.documentId === result.documentId);
      return exists ? prev : [...prev, result];
    });
  }, []);

  const sendMessage = useCallback(async (rawQuestion?: string) => {
    const question = (rawQuestion ?? input).trim();
    if (!question || isSending) return;

    const userMessage: ChatMessage = {
      id: createId(),
      role: "user",
      content: question,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      const data = (await res.json().catch(() => ({}))) as
        | ChatApiResponse
        | ApiErrorResponse;

      if (!res.ok) {
        const message =
          ("error" in data && data.error) ||
          "Failed to get an answer. Please try again.";
        throw new Error(message);
      }

      const success = data as ChatApiResponse;
      setMessages((prev) => [
        ...prev,
        {
          id: createId(),
          role: "assistant",
          content: success.answer,
          sources: success.sources ?? [],
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: createId(),
          role: "assistant",
          content:
            err instanceof Error
              ? err.message
              : "Failed to get an answer. Please try again.",
          createdAt: new Date().toISOString(),
          status: "error",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }, [input, isSending]);

  const handleNewChat = useCallback(() => {
    setMessages([]);
    setInput("");
  }, []);

  const messageCount = useMemo(() => messages.length, [messages]);

  return (
    <main className="flex h-dvh w-full overflow-hidden bg-white text-slate-900">
      <ChatSidebar
        onUploaded={handleUploaded}
        uploadedFiles={documents}
        messageCount={messageCount}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <ChatHeader
          documents={documents}
          onOpenSidebar={() => setSidebarOpen(true)}
          onNewChat={handleNewChat}
        />

        <ChatWindow
          messages={messages}
          isSending={isSending}
          hasDocuments={hasDocuments}
          onSuggestion={(question) => void sendMessage(question)}
        />

        <ChatInput
          value={input}
          onChange={setInput}
          onSend={() => void sendMessage()}
          disabled={false}
          isSending={isSending}
        />
      </div>
    </main>
  );
}
