
"use client";

import { useState } from "react";
import { useAutomation } from "@/context/AutomationContext";

interface Props {
  id: string;
  title: string;
  description: string;
  active: boolean;
  onDelete: () => void;
  onToggle: () => void;
}

export default function WorkflowCard({
  id,
  title,
  description,
  active,
  onDelete,
  onToggle,
}: Props) {
  const { updateWorkflow } = useAutomation();

  const [editing, setEditing] = useState(false);
  const [workflowTitle, setWorkflowTitle] = useState(title);
  const [workflowDescription, setWorkflowDescription] =
    useState(description);
  const [saving, setSaving] = useState(false);

  async function saveChanges() {
    if (!workflowTitle.trim()) {
      alert("Workflow title cannot be empty.");
      return;
    }

    try {
      setSaving(true);

      await updateWorkflow(id, {
        title: workflowTitle.trim(),
        description: workflowDescription.trim(),
      });

      setEditing(false);
      alert("Workflow updated successfully.");
    } catch (error) {
      console.error("Workflow update failed:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Could not update workflow."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        {editing ? (
          <input
            value={workflowTitle}
            onChange={(e) => setWorkflowTitle(e.target.value)}
            className="w-full rounded-xl bg-[#132238] p-3 text-white outline-none"
            placeholder="Workflow title"
          />
        ) : (
          <h2 className="text-xl font-bold text-white">
            {workflowTitle}
          </h2>
        )}

        <button
          onClick={onToggle}
          className={`shrink-0 rounded-full px-4 py-1 text-sm font-semibold ${
            active
              ? "bg-green-500/20 text-green-400"
              : "bg-red-500/20 text-red-400"
          }`}
        >
          {active ? "🟢 Active" : "🔴 Paused"}
        </button>
      </div>

      {editing ? (
        <textarea
          value={workflowDescription}
          onChange={(e) =>
            setWorkflowDescription(e.target.value)
          }
          className="mb-6 w-full rounded-xl bg-[#132238] p-3 text-white outline-none"
          rows={4}
          placeholder="Workflow description"
        />
      ) : (
        <p className="mb-6 text-gray-400">
          {workflowDescription}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        {editing ? (
          <>
            <button
              onClick={saveChanges}
              disabled={saving}
              className="rounded-xl bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-500 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>

            <button
              onClick={() => {
                setWorkflowTitle(title);
                setWorkflowDescription(description);
                setEditing(false);
              }}
              disabled={saving}
              className="rounded-xl bg-gray-600 px-4 py-2 font-semibold text-white hover:bg-gray-500"
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500"
          >
            Edit
          </button>
        )}

        <button
          onClick={() => {
            if (confirm("Delete this workflow?")) {
              onDelete();
            }
          }}
          className="rounded-xl bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-500"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
