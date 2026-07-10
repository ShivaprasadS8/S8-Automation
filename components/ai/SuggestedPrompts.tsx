const prompts = [
    "📊 Summarize today's CRM activity",
    "🔥 Show all hot leads",
    "💬 Generate WhatsApp follow-up",
    "📧 Write a professional email",
    "🏡 Recommend a property",
    "📈 Analyze sales performance",
    "📞 Generate a follow-up call script",
    "📋 Show pending deals",
  ];
  
  interface SuggestedPromptsProps {
    onSelect: (prompt: string) => void;
  }
  
  export default function SuggestedPrompts({
    onSelect,
  }: SuggestedPromptsProps) {
    return (
      <div className="mb-8">
  
        <h2 className="mb-5 text-2xl font-bold">
          Suggested Prompts
        </h2>
  
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
  
          {prompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => onSelect(prompt)}
              className="rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition hover:border-blue-500 hover:bg-white/10"
            >
              {prompt}
            </button>
          ))}
  
        </div>
  
      </div>
    );
  }