"use client";

import { useAutomation } from "@/context/AutomationContext";

export default function AutomationStats() {
  const { workflows } = useAutomation();

  const total = workflows.length;
  const active = workflows.filter((w) => w.active).length;

  const stats = [
    {
      title: "Total Workflows",
      value: total,
      color: "text-white",
    },
    {
      title: "Active",
      value: active,
      color: "text-green-400",
    },
    {
      title: "Executed Today",
      value: 58,
      color: "text-cyan-400",
    },
    {
      title: "Pending",
      value: 3,
      color: "text-yellow-400",
    },
    {
      title: "Failed",
      value: 0,
      color: "text-red-400",
    },
  ];

  return (
    <div className="mb-10 grid gap-6 md:grid-cols-2 xl:grid-cols-5">
      {stats.map((item) => (
        <div
          key={item.title}
          className="rounded-3xl border border-white/10 bg-white/5 p-6"
        >
          <p className="text-gray-400">
            {item.title}
          </p>

          <h2 className={`mt-2 text-4xl font-bold ${item.color}`}>
            {item.value}
          </h2>
        </div>
      ))}
    </div>
  );
}