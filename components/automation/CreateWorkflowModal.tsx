"use client";

import { useState } from "react";
import { useAutomation } from "@/context/AutomationContext";

interface Props {
  onClose: () => void;
}

export default function CreateWorkflowModal({ onClose }: Props) {
  const { addWorkflow } = useAutomation();

  const [name, setName] = useState("");
  const [taskTitle, setTaskTitle] = useState("Follow up with new lead");
  const [taskDescription, setTaskDescription] = useState(
    "Contact the newly created lead."
  );
  const [priority, setPriority] = useState<
    "low" | "medium" | "high" | "urgent"
  >("medium");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!name.trim() || !taskTitle.trim()) {
      alert("Please enter a workflow name and task title.");
      return;
    }

    try {
      setSaving(true);

      await addWorkflow({
        title: name.trim(),
        description: "Automatically creates a task when a new lead arrives.",
        active: true,
        triggerType: "🆕 New Lead",
        actionType: "📋 Create Task",
        actionConfig: {
          taskTitle: taskTitle.trim(),
          taskDescription: taskDescription.trim(),
          taskPriority: priority,
          dueInHours: 24,
        },
      });

      onClose();
    } catch (err) {
      console.error("Workflow creation failed:", err);
      alert("Could not create workflow. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
      <div className="my-8 w-full max-w-xl rounded-3xl border border-white/10 bg-[#0b1623] p-6 sm:p-8">
        <div className="mb-7 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">
              ⚡ Create Workflow
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Configure a supported lead automation.
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={saving}
            className="text-2xl text-gray-400 hover:text-red-400"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Workflow Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Example: New Lead Follow-up"
              className="w-full rounded-xl border border-white/10 bg-[#132238] p-4 text-white outline-none focus:border-emerald-500"
            />
          </div>

          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
            <p className="font-semibold text-emerald-300">Trigger</p>
            <p className="mt-1 text-sm text-gray-300">
              🆕 New Lead
            </p>
            <div className="my-3 h-px bg-white/10" />
            <p className="font-semibold text-emerald-300">Action</p>
            <p className="mt-1 text-sm text-gray-300">
              📋 Create Task
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Task Title
            </label>
            <input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#132238] p-4 text-white outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Task Description
            </label>
            <textarea
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-white/10 bg-[#132238] p-4 text-white outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) =>
                setPriority(
                  e.target.value as "low" | "medium" | "high" | "urgent"
                )
              }
              className="w-full rounded-xl border border-white/10 bg-[#132238] p-4 text-white"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={saving}
            className="rounded-xl bg-gray-700 px-5 py-3 text-white disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Workflow"}
          </button>
        </div>
      </div>
    </div>
  );
}
