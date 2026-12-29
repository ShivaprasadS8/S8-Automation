
"use client";

const prompts = [
  {
    icon: "📊",
    label: "Summarize today's CRM activity",
  },
  {
    icon: "🔥",
    label: "Show all hot leads",
  },
  {
    icon: "💬",
    label: "Generate WhatsApp follow-up",
  },
  {
    icon: "📧",
    label: "Write a professional email",
  },
  {
    icon: "🏡",
    label: "Recommend a property",
  },
  {
    icon: "📈",
    label: "Analyze sales performance",
  },
  {
    icon: "📞",
    label: "Generate a follow-up call script",
  },
  {
    icon: "📋",
    label: "Show pending deals",
  },
];

interface SuggestedPromptsProps {
  onSelect: (prompt: string) => void;
}

export default function SuggestedPrompts({
  onSelect,
}: SuggestedPromptsProps) {
  return (
    <section className="mb-8">
      <div className="mb-4">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
          Get inspired
        </p>
        <h2 className="text-xl font-semibold text-white">
          Suggested prompts
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Start a conversation with one of these ideas.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {prompts.map((prompt) => (
          <button
            key={prompt.label}
            type="button"
            onClick={() => onSelect(prompt.label)}
            className="group flex min-h-[76px] items-center gap-3 rounded-xl border border-white/[0.08] bg-[#102036]/80 p-4 text-left transition-all duration-200 hover:border-blue-400/40 hover:bg-blue-500/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-xl transition-transform group-hover:scale-110">
              {prompt.icon}
            </span>

            <span className="flex-1 text-sm font-medium leading-5 text-slate-300 transition-colors group-hover:text-white">
              {prompt.label}
            </span>

            <span
              aria-hidden="true"
              className="text-sm text-slate-600 transition-all group-hover:translate-x-1 group-hover:text-blue-400"
            >
              →
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
