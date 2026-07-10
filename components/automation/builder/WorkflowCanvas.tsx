"use client";

import WorkflowNode from "./WorkflowNode";

interface WorkflowCanvasProps {
  trigger: string;
  field: string;
  operator: string;
  value: string;
  action: string;
}

export default function WorkflowCanvas({
  trigger,
  field,
  operator,
  value,
  action,
}: WorkflowCanvasProps) {
  return (
    <div className="rounded-3xl border border-dashed border-blue-500/20 bg-[#0f1d2d] p-8">

      <h2 className="mb-8 text-2xl font-bold">
        🧩 Live Workflow Preview
      </h2>

      <div className="space-y-6">

        <WorkflowNode
          type="trigger"
          title={
            trigger || "Select a Trigger"
          }
        />

        <div className="ml-8 text-3xl text-gray-500">
          ↓
        </div>

        <WorkflowNode
          type="condition"
          title={
            field && operator && value
              ? `${field} ${operator} ${value}`
              : "No Condition"
          }
        />

        <div className="ml-8 text-3xl text-gray-500">
          ↓
        </div>

        <WorkflowNode
          type="action"
          title={
            action || "Select an Action"
          }
        />

      </div>

      <div className="mt-10 rounded-2xl border border-blue-500/20 bg-blue-500/10 p-5">

        <h3 className="mb-3 text-lg font-bold text-blue-400">
          Workflow Summary
        </h3>

        <div className="space-y-2 text-gray-300">

          <p>
            <strong>Trigger:</strong>{" "}
            {trigger || "-"}
          </p>

          <p>
            <strong>Condition:</strong>{" "}
            {field && operator && value
              ? `${field} ${operator} ${value}`
              : "-"}
          </p>

          <p>
            <strong>Action:</strong>{" "}
            {action || "-"}
          </p>

        </div>

      </div>

    </div>
  );
}