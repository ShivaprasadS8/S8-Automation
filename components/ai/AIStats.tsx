const stats = [
  { label: "Conversations", value: "24" },
  { label: "Messages", value: "182" },
  { label: "AI Tasks", value: "63" },
  { label: "Time Saved", value: "18 hrs" },
];

export default function AIStats() {
  return (
    <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="text-sm text-gray-400">{stat.label}</p>
          <h2 className="mt-2 text-2xl font-bold text-white">{stat.value}</h2>
        </div>
      ))}
    </div>
  );
}
