"use client";

interface TriggerSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

const triggers = [
  "🆕 New Lead",
  "✏️ Lead Updated",
  "👤 Customer Created",
  "🤝 Deal Created",
  "🏆 Deal Won",
  "🏡 Property Added",
  "🔄 Property Updated",
  "⏰ Follow-up Due",
  "📅 Schedule",
  "🖱️ Manual Trigger",
];

export default function TriggerSelector({
  value,
  onChange,
}: TriggerSelectorProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">

      <h2 className="mb-5 text-xl font-bold">
        ⚡ Trigger
      </h2>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl bg-[#132238] p-4 text-white outline-none"
      >
        <option value="">
          Select Trigger
        </option>

        {triggers.map((trigger) => (
          <option
            key={trigger}
            value={trigger}
          >
            {trigger}
          </option>
        ))}

      </select>

      {value && (
        <div className="mt-6 rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-4">

          <p className="text-sm text-gray-400">
            Selected Trigger
          </p>

          <p className="mt-2 text-lg font-semibold text-yellow-400">
            {value}
          </p>

        </div>
      )}

    </div>
  );
}