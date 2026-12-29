"use client";

interface QuickActionsProps {
  onSelect: (prompt: string) => void;
}

const actions = [
  { icon: "💬", title: "Generate WhatsApp", category: "COMMUNICATION", description: "Create personalized WhatsApp follow-ups for your leads.", prompt: "Generate a professional WhatsApp follow-up message for a real estate lead.", color: "bg-emerald-100", accent: "text-emerald-700", line: "group-hover:border-emerald-300" },
  { icon: "📧", title: "Write Email", category: "COMMUNICATION", description: "Create polished customer emails and marketing campaigns.", prompt: "Write a professional follow-up email for a real estate customer.", color: "bg-sky-100", accent: "text-sky-700", line: "group-hover:border-sky-300" },
  { icon: "📊", title: "CRM Summary", category: "BUSINESS INTELLIGENCE", description: "Get an overview of leads, deals and business performance.", prompt: "Summarize today's CRM activity, leads, deals and revenue.", color: "bg-violet-100", accent: "text-violet-700", line: "group-hover:border-violet-300" },
  { icon: "🏡", title: "Recommend Property", category: "REAL ESTATE", description: "Generate property recommendations based on customer needs.", prompt: "Recommend the best property for a customer looking for a 3 BHK villa.", color: "bg-amber-100", accent: "text-amber-700", line: "group-hover:border-amber-300" },
  { icon: "📈", title: "Sales Analysis", category: "BUSINESS INTELLIGENCE", description: "Explore sales performance, pipeline and conversion trends.", prompt: "Analyze today's sales performance and suggest improvements.", color: "bg-indigo-100", accent: "text-indigo-700", line: "group-hover:border-indigo-300" },
  { icon: "📞", title: "Follow-up Script", category: "SALES ENABLEMENT", description: "Prepare professional sales call scripts for your team.", prompt: "Generate a professional sales follow-up call script.", color: "bg-rose-100", accent: "text-rose-700", line: "group-hover:border-rose-300" },
];

export default function QuickActions({ onSelect }: QuickActionsProps) {
  return (
    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Work smarter with S8</p>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">AI Command Centre</h2>
          <p className="mt-1 text-sm text-slate-500">Powerful tools for your everyday business tasks.</p>
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500">{actions.length} AI tools</span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {actions.map((action, index) => (
          <button key={action.title} type="button" onClick={() => onSelect(action.prompt)} className={`group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${action.line}`}>
            <div className="mb-5 flex items-center justify-between">
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl transition-transform group-hover:scale-110 ${action.color}`}>{action.icon}</span>
              <span className="text-xs font-bold text-slate-300">0{index + 1}</span>
            </div>
            <p className={`mb-2 text-[10px] font-extrabold tracking-[0.14em] ${action.accent}`}>{action.category}</p>
            <h3 className="mb-2 text-lg font-bold text-slate-900">{action.title}</h3>
            <p className="min-h-10 text-sm leading-6 text-slate-500">{action.description}</p>
            <div className={`mt-5 flex items-center gap-2 text-sm font-bold transition-all group-hover:gap-3 ${action.accent}`}>Start task <span>→</span></div>
          </button>
        ))}
      </div>
    </section>
  );
}
