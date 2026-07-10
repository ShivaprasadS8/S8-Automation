"use client";

import WorkflowCard from "./WorkflowCard";
import { useAutomation } from "@/context/AutomationContext";

export default function WorkflowList() {
  const {
    workflows,
    deleteWorkflow,
    toggleWorkflow,
  } = useAutomation();

  return (
    <div className="mb-10">

      <h2 className="mb-6 text-3xl font-bold">
        Automation Workflows
      </h2>

      <div className="grid gap-6 lg:grid-cols-2">

        {workflows.map((workflow) => (
          <WorkflowCard
            key={workflow.id}
            id={workflow.id}
            title={workflow.title}
            description={workflow.description}
            active={workflow.active}
            onDelete={() => deleteWorkflow(workflow.id)}
            onToggle={() => toggleWorkflow(workflow.id)}
          />
        ))}

      </div>

    </div>
  );
}