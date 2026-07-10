"use client";

import { useState } from "react";
import { useAutomation } from "@/context/AutomationContext";

interface Props {
  onClose: () => void;
}

export default function CreateWorkflowModal({
  onClose,
}: Props) {
  const { addWorkflow } = useAutomation();

  const [name, setName] = useState("");
  const [trigger, setTrigger] = useState("New Lead");
  const [action, setAction] = useState("Send WhatsApp");

  function handleSave() {
    if (!name.trim()) {
      alert("Please enter a workflow name.");
      return;
    }

    addWorkflow({
      title: name,
      description: `${trigger} → ${action}`,
      active: true,
    });

    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">

      <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-[#0b1623] p-8">

        <div className="mb-8 flex items-center justify-between">

          <h2 className="text-3xl font-bold">
            ⚡ Create Workflow
          </h2>

          <button
            onClick={onClose}
            className="text-2xl hover:text-red-400"
          >
            ✕
          </button>

        </div>

        <div className="space-y-6">

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Workflow Name"
            className="w-full rounded-xl bg-[#132238] p-4 outline-none"
          />

          <select
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            className="w-full rounded-xl bg-[#132238] p-4"
          >
            <option>New Lead</option>
            <option>Deal Closed</option>
            <option>Customer Created</option>
            <option>Site Visit</option>
          </select>

          <select
            value={action}
            onChange={(e) => setAction(e.target.value)}
            className="w-full rounded-xl bg-[#132238] p-4"
          >
            <option>Send WhatsApp</option>
            <option>Send Email</option>
            <option>Assign Executive</option>
            <option>Create Task</option>
          </select>

        </div>

        <div className="mt-8 flex justify-end gap-4">

          <button
            onClick={onClose}
            className="rounded-xl bg-gray-700 px-5 py-3"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="rounded-xl bg-blue-600 px-6 py-3 font-semibold"
          >
            Save Workflow
          </button>

        </div>

      </div>

    </div>
  );
}