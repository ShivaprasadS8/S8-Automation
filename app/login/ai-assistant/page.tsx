"use client";

import { useState } from "react";

import AIHeader from "@/components/ai/AIHeader";
import AIStats from "@/components/ai/AIStats";
import QuickActions from "@/components/ai/QuickActions";
import SuggestedPrompts from "@/components/ai/SuggestedPrompts";
import ChatWindow from "@/components/ai/ChatWindow";
import ChatInput from "@/components/ai/ChatInput";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function AIAssistantPage() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  function newChat() {
    setMessages([]);
    setMessage("");
  }

  function openHistory() {
    alert("🚀 AI History will be available in the next update.");
  }

  async function sendMessage(customMessage?: string) {
    const currentMessage = (customMessage ?? message).trim();

    if (!currentMessage) return;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: currentMessage,
      },
    ]);

    setMessage("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: currentMessage,
        }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.reply || "No response received from Gemini.",
        },
      ]);
    } catch (error) {
      console.error(error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "❌ Failed to connect to Gemini AI.",
        },
      ]);
    }
  }

  function handlePrompt(prompt: string) {
    setMessage(prompt);
    sendMessage(prompt);
  }

  function handleQuickAction(prompt: string) {
    setMessage(prompt);
    sendMessage(prompt);
  }

  return (
    <div className="min-h-screen bg-[#081120] p-8 text-white">

      <AIHeader
        onNewChat={newChat}
        onHistory={openHistory}
      />

      <AIStats />

      <QuickActions
        onSelect={handleQuickAction}
      />

      <SuggestedPrompts
        onSelect={handlePrompt}
      />

      <ChatWindow
        messages={messages}
      />

      <ChatInput
        message={message}
        setMessage={setMessage}
        sendMessage={() => sendMessage()}
      />

    </div>
  );
}