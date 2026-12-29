"use client";

interface ActionSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

const actions = [
  { label: "💬 Send WhatsApp", supported: false },
  { label: "📧 Send Email", supported: false },
  { label: "👨‍💼 Assign Lead", supported: false },
  { label: "🔔 Notify User", supported: false },
  { label: "🤖 Generate AI Message", supported: false },
  { label: "📋 Create Task", supported: true },
  { label: "🔄 Update Status", supported: false },
  { label: "⏰ Create Reminder", supported: false },
  { label: "📱 Push Notification", supported: false },
  { label: "🌐 Webhook", supported: false },
];

export default function ActionSelector({
  value,
  onChange,
}: ActionSelectorProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <h2 className="mb-5 text-xl font-bold">🚀 Action</h2>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl bg-[#132238] p-4 text-white outline-none"
      >
        <option value="">Select Action</option>

        {actions.map((action) => (
          <option
            key={action.label}
            value={action.label}
            disabled={!action.supported}
          >
            {action.label}{action.supported ? " — Available" : " — Coming soon"}
          </option>
        ))}
      </select>

      {value && (
        <div className="mt-6 rounded-xl border border-green-500/20 bg-green-500/10 p-4">
          <p className="text-sm text-gray-400">Selected Action</p>
          <p className="mt-2 text-lg font-semibold text-green-400">
            {value}
          </p>
        </div>
      )}

      <p className="mt-4 text-sm text-gray-400">
        Create Task is currently executable. Other actions remain unavailable
        until their backend handlers are implemented.
      </p>
    </div>
  );
}
