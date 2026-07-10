"use client";

import { useAutomation } from "@/context/AutomationContext";

interface SaveWorkflowButtonProps {
  trigger: string;
  field: string;
  operator: string;
  value: string;
  action: string;
}

export default function SaveWorkflowButton({
  trigger,
  field,
  operator,
  value,
  action,
}: SaveWorkflowButtonProps) {
  const { addWorkflow } = useAutomation();

  function saveWorkflow() {
    if (!trigger || !action) {
      alert("⚠️ Please select a Trigger and an Action.");
      return;
    }

    const title = `${trigger} → ${action}`;

    const description =
      field && operator && value
        ? `${field} ${operator} ${value}`
        : "No Condition";

    addWorkflow({
      title,
      description,
      active: true,
    });

    alert("✅ Workflow created successfully.");
  }

  return (
    <div className="mt-8">

      <button
        onClick={saveWorkflow}
        className="w-full rounded-2xl bg-blue-600 px-8 py-4 text-lg font-bold transition hover:bg-blue-500"
      >
        💾 Save Workflow
      </button>

    </div>
  );
}