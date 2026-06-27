"use client";

import { useState } from "react";

export default function AIAssistantPage() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<
    { role: string; content: string }[]
  >([]);

  async function sendMessage() {
    if (!message.trim()) return;

    const userMessage = {
      role: "user",
      content: message,
    };

    setMessages((prev) => [...prev, userMessage]);

    const currentMessage = message;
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
          content: data.reply,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Failed to connect AI.",
        }
      ]);
    }
  }

  return (
    <div className="min-h-screen bg-[#081120] p-8 text-white">
      <h1 className="mb-8 text-4xl font-bold">
        AI Assistant
      </h1>

      <div className="mb-6 h-[500px] overflow-y-auto rounded-2xl bg-white/10 p-4">

        {messages.length === 0 && (
          <p className="text-gray-400">
            Ask AI anything...
          </p>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`mb-4 rounded-xl p-4 ${
              msg.role === "user"
                ? "bg-blue-600"
                : "bg-[#0d1b2a]"
            }`}
          >
            <p>{msg.content}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <input
          value={message}
          onChange={(e) =>
            setMessage(e.target.value)
          }
          placeholder="Ask AI anything..."
          className="flex-1 rounded-xl bg-[#0d1b2a] p-4"
        />

        <button
          onClick={sendMessage}
          className="rounded-xl bg-blue-600 px-6"
        >
          Send
        </button>
      </div>
    </div>
  );
}