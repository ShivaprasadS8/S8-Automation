"use client";

import { useState } from "react";
import { useAutomation } from "@/context/AutomationContext";
import type { TaskActionConfigValue } from "./TaskActionConfig";

interface SaveWorkflowButtonProps {
  trigger: string;
  field: string;
  operator: string;
  value: string;
  action: string;
  actionConfig: TaskActionConfigValue;
}

const SUPPORTED_TRIGGER = "🆕 New Lead";
const SUPPORTED_ACTION = "📋 Create Task";

export default function SaveWorkflowButton({
  trigger,
  field,
  operator,
  value,
  action,
  actionConfig,
}: SaveWorkflowButtonProps) {
  const { addWorkflow } = useAutomation();
  const [saving, setSaving] = useState(false);

  async function saveWorkflow() {
    if (!trigger || !action) {
      alert("Please select a Trigger and an Action.");
      return;
    }

    if (trigger !== SUPPORTED_TRIGGER || action !== SUPPORTED_ACTION) {
      alert(
        "This trigger/action combination is not implemented yet. Currently supported: New Lead → Create Task."
      );
      return;
    }

    const hasCondition = Boolean(field || operator || value);
    const completeCondition = Boolean(field && operator && value);

    if (hasCondition && !completeCondition) {
      alert("Please complete all condition fields or clear the condition.");
      return;
    }

    if (!actionConfig.taskTitle.trim()) {
      alert("Please enter a Task Title.");
      return;
    }

    try {
      setSaving(true);

      const title = `${trigger} → ${action}`;

      const description = completeCondition
        ? `${field} ${operator} ${value}`
        : "No Condition";

      await addWorkflow({
        title,
        description,
        active: true,
        triggerType: trigger,
        conditionField: completeCondition ? field : "",
        conditionOperator: completeCondition ? operator : "",
        conditionValue: completeCondition ? value : "",
        actionType: action,
        actionConfig,
      });

      alert("Workflow saved successfully!");
    } catch (error) {
      console.error("Workflow save failed:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Could not save workflow. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8">
      <button
        type="button"
        onClick={saveWorkflow}
        disabled={saving}
        className="w-full rounded-2xl bg-blue-600 px-8 py-4 text-lg font-bold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? "Saving..." : "💾 Save Workflow"}
      </button>

      <p className="mt-3 text-center text-sm text-gray-400">
        Currently supported: New Lead → Create Task
      </p>
    </div>
  );
}
