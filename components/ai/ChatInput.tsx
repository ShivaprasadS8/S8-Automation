"use client";

interface Props {
  message: string;
  setMessage: (value: string) => void;
  sendMessage: () => void;
  disabled?: boolean;
}

export default function ChatInput({
  message,
  setMessage,
  sendMessage,
  disabled = false,
}: Props) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !disabled) sendMessage();
          }}
          disabled={disabled}
          placeholder="Ask AI anything..."
          className="flex-1 rounded-xl bg-[#132238] px-5 py-4 text-white outline-none placeholder:text-slate-400 disabled:opacity-60"
        />
        <button
          onClick={sendMessage}
          disabled={disabled}
          className="rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {disabled ? "Thinking..." : "Send 🚀"}
        </button>
      </div>
    </div>
  );
}
