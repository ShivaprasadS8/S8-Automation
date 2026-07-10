"use client";

interface ActionSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

const actions = [
  "💬 Send WhatsApp",
  "📧 Send Email",
  "👨‍💼 Assign Lead",
  "🔔 Notify User",
  "🤖 Generate AI Message",
  "📋 Create Task",
  "🔄 Update Status",
  "⏰ Create Reminder",
  "📱 Push Notification",
  "🌐 Webhook",
];

export default function ActionSelector({
  value,
  onChange,
}: ActionSelectorProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">

      <h2 className="mb-5 text-xl font-bold">
        🚀 Action
      </h2>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl bg-[#132238] p-4 text-white outline-none"
      >
        <option value="">
          Select Action
        </option>

        {actions.map((action) => (
          <option
            key={action}
            value={action}
          >
            {action}
          </option>
        ))}

      </select>

      {value && (
        <div className="mt-6 rounded-xl border border-green-500/20 bg-green-500/10 p-4">

          <p className="text-sm text-gray-400">
            Selected Action
          </p>

          <p className="mt-2 text-lg font-semibold text-green-400">
            {value}
          </p>

        </div>
      )}

    </div>
  );
}