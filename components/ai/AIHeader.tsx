interface AIHeaderProps {
  onNewChat: () => void;
  onHistory: () => void;
}

export default function AIHeader({
  onNewChat,
  onHistory,
}: AIHeaderProps) {
  return (
    <div className="mb-8 flex items-center justify-between">
      <div>
        <h1 className="text-4xl font-bold">
          🤖 AI Assistant
        </h1>

        <p className="mt-2 text-gray-400">
          Your intelligent CRM assistant for sales, leads, WhatsApp,
          emails and business insights.
        </p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onNewChat}
          className="rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
        >
          New Chat
        </button>

        <button
          onClick={onHistory}
          className="rounded-xl bg-white/10 px-5 py-3 font-semibold hover:bg-white/20"
        >
          AI History
        </button>
      </div>
    </div>
  );
}