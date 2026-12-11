
"use client";

import { useState } from "react";
import { AutomationProvider } from "@/context/AutomationContext";

import AutomationHeader from "@/components/automation/AutomationHeader";
import AutomationStats from "@/components/automation/AutomationStats";
import WorkflowFilters from "@/components/automation/WorkflowFilters";
import WorkflowList from "@/components/automation/WorkflowList";
import TriggerSelector from "@/components/automation/builder/TriggerSelector";
import ConditionBuilder from "@/components/automation/builder/ConditionBuilder";
import ActionSelector from "@/components/automation/builder/ActionSelector";
import TaskActionConfig from "@/components/automation/builder/TaskActionConfig";
import type { TaskActionConfigValue } from "@/components/automation/builder/TaskActionConfig";
import WorkflowToolbar from "@/components/automation/builder/WorkflowToolbar";
import WorkflowCanvas from "@/components/automation/builder/WorkflowCanvas";
import SaveWorkflowButton from "@/components/automation/builder/SaveWorkflowButton";
import TemplateGrid from "@/components/automation/templates/TemplateGrid";
import ExecutionTable from "@/components/automation/history/ExecutionTable";
import CreateWorkflowModal from "@/components/automation/CreateWorkflowModal";

function AutomationContent() {
  const [open, setOpen] = useState(false);
  const [trigger, setTrigger] = useState("");
  const [field, setField] = useState("");
  const [operator, setOperator] = useState("");
  const [conditionValue, setConditionValue] = useState("");
  const [action, setAction] = useState("");

  const [taskConfig, setTaskConfig] = useState<TaskActionConfigValue>({
    taskTitle: "Follow up with new lead",
    taskDescription: "Contact the newly created lead.",
    taskPriority: "medium",
    dueInHours: 24,
  });

  return (
    <div className="min-h-screen bg-[#081120] p-8 text-white">
      <AutomationHeader onCreate={() => setOpen(true)} />

      <AutomationStats />
      <WorkflowFilters />
      <WorkflowList />

      <div className="my-12 rounded-3xl border border-white/10 bg-white/5 p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">🧠 Workflow Builder</h2>
            <p className="mt-2 text-gray-400">
              Design powerful automation workflows visually.
            </p>
          </div>
        </div>

        <WorkflowToolbar />

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            <TriggerSelector value={trigger} onChange={setTrigger} />

            <ConditionBuilder
              field={field}
              operator={operator}
              value={conditionValue}
              onFieldChange={setField}
              onOperatorChange={setOperator}
              onValueChange={setConditionValue}
            />

            <ActionSelector value={action} onChange={setAction} />

            {action === "📋 Create Task" && (
              <TaskActionConfig
                value={taskConfig}
                onChange={setTaskConfig}
              />
            )}

            <SaveWorkflowButton
              trigger={trigger}
              field={field}
              operator={operator}
              value={conditionValue}
              action={action}
              actionConfig={taskConfig}
            />
          </div>

          <WorkflowCanvas
            trigger={trigger}
            field={field}
            operator={operator}
            value={conditionValue}
            action={action}
          />
        </div>
      </div>

      <TemplateGrid />
      <ExecutionTable />

      {open && (
        <CreateWorkflowModal onClose={() => setOpen(false)} />
      )}
    </div>
  );
}

export default function AutomationPage() {
  return (
    <AutomationProvider>
      <AutomationContent />
    </AutomationProvider>
  );
}
