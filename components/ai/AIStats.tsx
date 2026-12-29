const stats = [
  {
    label: "Conversations",
    value: "24",
    detail: "Demo data",
    icon: "◈",
  },
  {
    label: "Messages",
    value: "182",
    detail: "Demo data",
    icon: "✳",
  },
  {
    label: "AI Tasks",
    value: "63",
    detail: "Demo data",
    icon: "⌘",
  },
  {
    label: "Time Saved",
    value: "18 hrs",
    detail: "Demo data",
    icon: "◷",
  },
];

export default function AIStats() {
  return (
    <section className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#13243a] to-[#0b1728] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-400/30 hover:shadow-lg hover:shadow-blue-950/20"
        >
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-slate-400">
              {stat.label}
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/15 bg-blue-500/10 text-lg text-blue-300">
              {stat.icon}
            </span>
          </div>

          <h2 className="mt-5 text-3xl font-semibold tracking-tight text-white">
            {stat.value}
          </h2>

          <p className="mt-2 text-xs text-slate-500">
            {stat.detail}
          </p>
        </div>
      ))}
    </section>
  );
}