
"use client";

import { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatWindow({
  messages,
  onSelectPrompt,
}: {
  messages: Message[];
  onSelectPrompt: (prompt: string) => void;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);

  return (
    <section className="mb-6 flex h-[550px] flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-[#091525] shadow-2xl shadow-black/20 sm:h-[620px]">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10">
            <span className="text-xl">✳</span>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">
              S8 Intelligence
            </h2>
            <p className="text-xs text-slate-500">
              Your business AI assistant
            </p>
          </div>
        </div>

        <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs text-slate-400">
          AI conversation
        </span>
      </div>

      <div
        className="flex-1 overflow-y-auto p-4 sm:p-6"
        aria-live="polite"
        aria-relevant="additions"
      >
        {messages.length === 0 ? (
          <div className="flex min-h-full flex-col items-center justify-center px-4 py-10 text-center">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-blue-400/20 bg-gradient-to-br from-blue-500/20 to-indigo-500/10 shadow-lg shadow-blue-950/30">
              <span className="text-4xl">✳</span>
            </div>

            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-blue-400">
              S8 Intelligence
            </p>

            <h2 className="mb-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Your business. Smarter.
            </h2>

            <p className="max-w-md text-sm leading-7 text-slate-400">
              Welcome to S8 AI. Ask questions, explore ideas, create
              professional business content and get help with your
              daily workflow.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {[
                "Help me understand my CRM",
                "Show me sales insights",
                "Create professional business content",
              ].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => onSelectPrompt(item)}
                  className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs text-slate-300 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto flex max-w-4xl flex-col gap-7">
            {messages.map((msg, index) => {
              const isUser = msg.role === "user";

              return (
                <div
                  key={`${msg.role}-${index}`}
                  className={`flex gap-3 sm:gap-4 ${
                    isUser ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm ${
                      isUser
                        ? "bg-blue-600 text-white"
                        : "border border-blue-400/20 bg-blue-500/10 text-blue-300"
                    }`}
                  >
                    {isUser ? "Y" : "✳"}
                  </div>

                  <div
                    className={`min-w-0 max-w-[88%] rounded-2xl px-4 py-4 sm:max-w-[85%] sm:px-5 ${
                      isUser
                        ? "rounded-tr-sm bg-blue-600 text-white"
                        : "rounded-tl-sm border border-white/[0.07] bg-[#132238] text-slate-100"
                    }`}
                  >
                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.15em] opacity-60">
                      {isUser ? "You" : "S8 AI"}
                    </p>

                    <article
                      className={`prose prose-sm max-w-none break-words ${
                        isUser
                          ? "prose-invert"
                          : "prose-invert prose-headings:text-white prose-p:text-slate-200 prose-strong:text-white prose-li:text-slate-200 prose-a:text-blue-400 prose-blockquote:border-blue-400 prose-th:text-slate-200 prose-td:text-slate-300"
                      }`}
                    >
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.content}
                      </ReactMarkdown>
                    </article>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="border-t border-white/[0.07] px-5 py-3">
        <p className="text-center text-[11px] text-slate-600">
          S8 AI can make mistakes. Verify important business information.
        </p>
      </div>
    </section>
  );
}
