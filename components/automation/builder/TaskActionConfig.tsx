
"use client";

export interface TaskActionConfigValue {
  taskTitle: string;
  taskDescription: string;
  taskPriority: "low" | "medium" | "high" | "urgent";
  dueInHours: number;
}

interface TaskActionConfigProps {
  value: TaskActionConfigValue;
  onChange: (value: TaskActionConfigValue) => void;
}

export default function TaskActionConfig({
  value,
  onChange,
}: TaskActionConfigProps) {
  function update<K extends keyof TaskActionConfigValue>(
    field: K,
    nextValue: TaskActionConfigValue[K]
  ) {
    onChange({ ...value, [field]: nextValue });
  }

  return (
    <div className="mt-6 space-y-5 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-6">
      <div>
        <h3 className="text-lg font-bold text-white">
          📋 Task Configuration
        </h3>
        <p className="mt-1 text-sm text-gray-400">
          Define the task created automatically when this workflow runs.
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Task Title
        </label>
        <input
          value={value.taskTitle}
          onChange={(e) => update("taskTitle", e.target.value)}
          maxLength={150}
          placeholder="e.g. Follow up with new lead"
          className="w-full rounded-xl border border-white/10 bg-[#132238] p-3 text-white outline-none"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Description
        </label>
        <textarea
          value={value.taskDescription}
          onChange={(e) => update("taskDescription", e.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="Describe what needs to be done..."
          className="w-full rounded-xl border border-white/10 bg-[#132238] p-3 text-white outline-none"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Priority
        </label>
        <select
          value={value.taskPriority}
          onChange={(e) =>
            update(
              "taskPriority",
              e.target.value as TaskActionConfigValue["taskPriority"]
            )
          }
          className="w-full rounded-xl border border-white/10 bg-[#132238] p-3 text-white outline-none"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Due After
        </label>
        <select
          value={value.dueInHours}
          onChange={(e) => update("dueInHours", Number(e.target.value))}
          className="w-full rounded-xl border border-white/10 bg-[#132238] p-3 text-white outline-none"
        >
          <option value={1}>1 hour</option>
          <option value={4}>4 hours</option>
          <option value={12}>12 hours</option>
          <option value={24}>24 hours</option>
          <option value={48}>48 hours</option>
          <option value={72}>3 days</option>
          <option value={168}>7 days</option>
        </select>
      </div>
    </div>
  );
}
