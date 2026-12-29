"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useWorkspace } from "@/context/WorkspaceContext";

import AIHeader from "@/components/ai/AIHeader";
import ChatWindow from "@/components/ai/ChatWindow";
import ChatInput from "@/components/ai/ChatInput";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function AIAssistantPage() {
  const { activeWorkspace, loading: workspaceLoading } = useWorkspace();

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);

  function newChat() {
    if (sending) return;
    setMessages([]);
    setMessage("");
  }

  function openHistory() {
    alert("AI conversation history is coming soon.");
  }

  async function sendMessage(customMessage?: string) {
    const currentMessage = (customMessage ?? message).trim();

    if (!currentMessage || sending || workspaceLoading) return;

    if (!activeWorkspace) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Your S8 workspace could not be loaded. Please refresh and try again.",
        },
      ]);
      return;
    }

    setSending(true);
    setMessage("");
    setMessages((prev) => [...prev, { role: "user", content: currentMessage }]);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          message: currentMessage,
          workspaceId: activeWorkspace.id,
        }),
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          typeof data.reply === "string"
            ? data.reply
            : "S8 AI couldn't process your request."
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: typeof data.reply === "string"
            ? data.reply
            : "No response received from S8 AI.",
        },
      ]);
    } catch (error) {
      console.error("S8 AI request failed:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: error instanceof Error
            ? error.message
            : "Unable to connect to S8 AI. Please try again.",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="flex h-[100dvh] min-h-0 w-full flex-col overflow-hidden bg-[#073B2E] text-white">
      <div className="z-20 shrink-0 border-b border-[#278665] bg-[#073B2E] px-3 py-2 sm:px-6">
        <AIHeader onNewChat={newChat} onHistory={openHistory} />
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        <ChatWindow
          messages={messages}
          onSelectPrompt={(prompt) => void sendMessage(prompt)}
        />

        <div className="z-10 shrink-0 border-t border-[#278665] bg-[#073B2E] px-3 py-3 sm:px-6 sm:py-4">
          <ChatInput
            message={message}
            setMessage={setMessage}
            sendMessage={() => void sendMessage()}
            disabled={sending || workspaceLoading}
          />
          <p className="mt-2 text-center text-xs font-medium text-[#9CCFBB]">
            {workspaceLoading
              ? "Connecting to your S8 workspace..."
              : sending
                ? "S8 Intelligence is preparing your response..."
                : "✧ Powered by S8 Intelligence · Enter to send ✧"}
          </p>
        </div>
      </div>
    </main>
  );
}
