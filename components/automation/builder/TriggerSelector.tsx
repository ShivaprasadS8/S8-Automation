"use client";

interface TriggerSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

const supportedTrigger = "🆕 New Lead";

const triggers = [
  { label: "🆕 New Lead", supported: true },
  { label: "✏️ Lead Updated", supported: false },
  { label: "👤 Customer Created", supported: false },
  { label: "🤝 Deal Created", supported: false },
  { label: "🏆 Deal Won", supported: false },
  { label: "🏡 Property Added", supported: false },
  { label: "🔄 Property Updated", supported: false },
  { label: "⏰ Follow-up Due", supported: false },
  { label: "📅 Schedule", supported: false },
  { label: "🖱️ Manual Trigger", supported: false },
];

export default function TriggerSelector({
  value,
  onChange,
}: TriggerSelectorProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <h2 className="mb-5 text-xl font-bold">⚡ Trigger</h2>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl bg-[#132238] p-4 text-white outline-none"
      >
        <option value="">Select Trigger</option>

        {triggers.map((trigger) => (
          <option
            key={trigger.label}
            value={trigger.label}
            disabled={!trigger.supported}
          >
            {trigger.label}{trigger.supported ? " — Available" : " — Coming soon"}
          </option>
        ))}
      </select>

      {value && (
        <div className="mt-6 rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-4">
          <p className="text-sm text-gray-400">Selected Trigger</p>
          <p className="mt-2 text-lg font-semibold text-yellow-400">
            {value}
          </p>
        </div>
      )}

      <p className="mt-4 text-sm text-gray-400">
        Currently executable: {supportedTrigger}. More triggers will be
        enabled after their backend handlers are implemented.
      </p>
    </div>
  );
}
