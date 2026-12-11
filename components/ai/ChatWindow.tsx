"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatWindow({ messages }: { messages: Message[] }) {
  return (
    <div className="mb-6 h-[550px] overflow-y-auto rounded-3xl border border-white/10 bg-white/5 p-6">
      {messages.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <div className="mb-6 text-7xl">🤖</div>
          <h2 className="mb-3 text-3xl font-bold">Welcome to S8 AI Assistant</h2>
          <p className="max-w-xl text-gray-400">
            Ask about your CRM, leads, WhatsApp messages, emails and sales.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {messages.map((msg, index) => (
            <div key={index} className={`max-w-[85%] rounded-3xl p-5 ${
              msg.role === "user" ? "ml-auto bg-blue-600 text-white" : "bg-[#132238] text-gray-100"
            }`}>
              <article className="prose prose-invert max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
              </article>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
