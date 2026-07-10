interface QuickActionsProps {
  onSelect: (prompt: string) => void;
}

const actions = [
  {
    icon: "💬",
    title: "Generate WhatsApp",
    description: "Create a professional WhatsApp message for a lead.",
    prompt:
      "Generate a professional WhatsApp follow-up message for a real estate lead.",
  },
  {
    icon: "📧",
    title: "Write Email",
    description: "Generate a follow-up or marketing email instantly.",
    prompt:
      "Write a professional follow-up email for a real estate customer.",
  },
  {
    icon: "📊",
    title: "CRM Summary",
    description: "Summarize today's leads, deals and business performance.",
    prompt:
      "Summarize today's CRM activity, leads, deals and revenue.",
  },
  {
    icon: "🏡",
    title: "Recommend Property",
    description: "Suggest the best property based on customer needs.",
    prompt:
      "Recommend the best property for a customer looking for a 3 BHK villa.",
  },
  {
    icon: "📈",
    title: "Sales Analysis",
    description: "Analyze pipeline, revenue and conversion trends.",
    prompt:
      "Analyze today's sales performance and suggest improvements.",
  },
  {
    icon: "📞",
    title: "Follow-up Script",
    description: "Generate a professional call script for your sales team.",
    prompt:
      "Generate a professional sales follow-up call script.",
  },
];

export default function QuickActions({
  onSelect,
}: QuickActionsProps) {
  return (
    <div className="mb-8">
      <h2 className="mb-5 text-2xl font-bold">
        AI Quick Actions
      </h2>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {actions.map((action) => (
          <button
            key={action.title}
            onClick={() => onSelect(action.prompt)}
            className="rounded-2xl border border-white/10 bg-white/5 p-6 text-left transition hover:border-blue-500 hover:bg-white/10"
          >
            <div className="mb-4 text-4xl">
              {action.icon}
            </div>

            <h3 className="mb-2 text-xl font-bold">
              {action.title}
            </h3>

            <p className="text-sm text-gray-400">
              {action.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}