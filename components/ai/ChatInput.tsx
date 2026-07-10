interface ChatInputProps {
    message: string;
    setMessage: (value: string) => void;
    sendMessage: () => void;
  }
  
  export default function ChatInput({
    message,
    setMessage,
    sendMessage,
  }: ChatInputProps) {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
  
        <div className="flex items-center gap-3">
  
          {/* File Upload (Coming Soon) */}
          <button
            className="rounded-xl bg-[#132238] p-3 hover:bg-[#1b314d] transition"
            title="Upload File"
          >
            📎
          </button>
  
          {/* Voice (Coming Soon) */}
          <button
            className="rounded-xl bg-[#132238] p-3 hover:bg-[#1b314d] transition"
            title="Voice Input"
          >
            🎤
          </button>
  
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                sendMessage();
              }
            }}
            placeholder="Ask AI anything..."
            className="flex-1 rounded-xl bg-[#132238] px-5 py-4 text-white outline-none"
          />
  
          <button
            onClick={sendMessage}
            className="rounded-xl bg-blue-600 px-6 py-4 font-semibold hover:bg-blue-500 transition"
          >
            Send 🚀
          </button>
  
        </div>
  
      </div>
    );
  }