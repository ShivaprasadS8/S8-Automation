
import type { SupabaseClient } from "@supabase/supabase-js";

type Lead = {
  id: number;
  workspace_id: string;
  Name?: string | null;
  Phone?: string | null;
  Source?: string | null;
  Status?: string | null;
  Location?: string | null;
  Budget?: string | null;
  Assigned_agent?: string | null;
  assigned_agent?: string | null;
};

type Workflow = {
  id: string;
  user_id: string;
  workspace_id: string;
  trigger_type: string;
  condition_field: string | null;
  condition_operator: string | null;
  condition_value: string | null;
  action_type: string;
  action_config?: unknown;
  active: boolean;
};

type ExecutionStatus = "success" | "skipped" | "failed";

type ExecutionRecord = {
  executionId?: string;
  status: ExecutionStatus;
  result: Record<string, unknown>;
};

type RpcResponse = {
  duplicate?: boolean;
  executionId?: string;
  status?: ExecutionStatus;
  result?: Record<string, unknown>;
};

function matchesCondition(workflow: Workflow, lead: Lead) {
  const {
    condition_field,
    condition_operator,
    condition_value,
  } = workflow;

  if (!condition_field || !condition_operator || !condition_value) {
    return true;
  }

  const fields: Record<string, unknown> = {
    "Lead Budget": lead.Budget,
    "Lead Source": lead.Source,
    City: lead.Location,
    "Assigned Agent": lead.assigned_agent || lead.Assigned_agent,
    "Customer Status": lead.Status,
  };

  const actual = String(fields[condition_field] ?? "");
  const expected = condition_value;

  const a = Number(actual);
  const b = Number(expected);

  switch (condition_operator) {
    case "=":
      return actual.toLowerCase() === expected.toLowerCase();

    case "≠":
      return actual.toLowerCase() !== expected.toLowerCase();

    case ">":
      return actual !== "" && expected !== "" &&
        Number.isFinite(a) && Number.isFinite(b) && a > b;

    case "<":
      return actual !== "" && expected !== "" &&
        Number.isFinite(a) && Number.isFinite(b) && a < b;

    case ">=":
      return actual !== "" && expected !== "" &&
        Number.isFinite(a) && Number.isFinite(b) && a >= b;

    case "<=":
      return actual !== "" && expected !== "" &&
        Number.isFinite(a) && Number.isFinite(b) && a <= b;

    case "Contains":
      return actual.toLowerCase().includes(expected.toLowerCase());

    case "Starts With":
      return actual.toLowerCase().startsWith(expected.toLowerCase());

    case "Ends With":
      return actual.toLowerCase().endsWith(expected.toLowerCase());

    default:
      return false;
  }
}

async function findExistingExecution(
  supabase: SupabaseClient,
  workflowId: string,
  leadId: number,
  workspaceId: string
): Promise<ExecutionRecord | null> {
  const { data, error } = await supabase
    .from("workflow_executions")
    .select("id, status, result")
    .eq("workflow_id", workflowId)
    .eq("workspace_id", workspaceId)
    .eq("trigger_data->>event", "new_lead")
    .eq("trigger_data->>lead_id", String(leadId))
    .maybeSingle();

  if (error) {
    throw new Error(
      `Could not retrieve existing execution: ${error.message}`
    );
  }

  if (!data) return null;

  return {
    executionId: data.id,
    status: data.status as ExecutionStatus,
    result: (data.result || {}) as Record<string, unknown>,
  };
}

async function saveOrGetExecution(
  supabase: SupabaseClient,
  workflow: Workflow,
  lead: Lead,
  userId: string,
  workspaceId: string,
  status: ExecutionStatus,
  result: Record<string, unknown>,
  executionError: string | null = null
): Promise<ExecutionRecord> {
  const { data, error } = await supabase
    .from("workflow_executions")
    .insert({
      workflow_id: workflow.id,
      user_id: userId,
      workspace_id: workspaceId,
      status,
      trigger_data: {
        event: "new_lead",
        lead_id: lead.id,
      },
      result,
      error: executionError,
    })
    .select("id")
    .single();

  if (!error) {
    return { executionId: data.id, status, result };
  }

  if (error.code === "23505") {
    const existing = await findExistingExecution(
      supabase,
      workflow.id,
      lead.id,
      workspaceId
    );

    if (existing) return existing;
  }

  throw new Error(
    `Could not save workflow execution: ${error.message}`
  );
}

async function executeCreateTask(
  supabase: SupabaseClient,
  workflow: Workflow,
  lead: Lead,
  userId: string,
  workspaceId: string
): Promise<ExecutionRecord> {
  const { data, error } = await supabase.rpc(
    "execute_new_lead_create_task",
    {
      p_workflow_id: workflow.id,
      p_lead_id: lead.id,
      p_user_id: userId,
      p_workspace_id: workspaceId,
    }
  );

  if (error) {
    throw new Error(`Task automation failed: ${error.message}`);
  }

  const response = data as unknown as RpcResponse | null;

  if (
    !response ||
    !response.status ||
    !response.result ||
    !["success", "failed", "skipped"].includes(response.status)
  ) {
    throw new Error(
      "The automation function returned an invalid response."
    );
  }

  return {
    executionId: response.executionId,
    status: response.status,
    result: response.result,
  };
}

export async function runNewLeadAutomations(
  supabase: SupabaseClient,
  lead: Lead,
  userId: string,
  workspaceId: string
) {
  if (!workspaceId || lead.workspace_id !== workspaceId) {
    throw new Error("Lead workspace authorization failed.");
  }

  const { data: workflows, error } = await supabase
    .from("workflows")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("active", true)
    .eq("trigger_type", "🆕 New Lead");

  if (error) {
    throw new Error(`Could not load workflows: ${error.message}`);
  }

  const results: Array<{
    workflowId: string;
    executionId?: string;
    status: ExecutionStatus;
    result: Record<string, unknown>;
  }> = [];

  for (const workflow of (workflows || []) as Workflow[]) {
    if (workflow.workspace_id !== workspaceId) {
      throw new Error("Workflow workspace authorization failed.");
    }

    // Check existing execution before running this workflow.
    const existing = await findExistingExecution(
      supabase,
      workflow.id,
      lead.id,
      workspaceId
    );

    // Preserve completed executions. Only failed Create Task
    // executions are eligible for database-backed recovery.
    if (
      existing &&
      !(
        existing.status === "failed" &&
        workflow.action_type === "📋 Create Task"
      )
    ) {
      results.push({
        workflowId: workflow.id,
        executionId: existing.executionId,
        status: existing.status,
        result: existing.result,
      });

      continue;
    }

    const matched = matchesCondition(workflow, lead);

    let execution: ExecutionRecord;

    if (!matched) {
      execution = await saveOrGetExecution(
        supabase,
        workflow,
        lead,
        userId,
        workspaceId,
        "skipped",
        {
          matched: false,
          action: workflow.action_type,
          message: "Workflow condition did not match.",
        }
      );
    } else if (workflow.action_type === "📋 Create Task") {
      try {
        execution = await executeCreateTask(
          supabase,
          workflow,
          lead,
          userId,
          workspaceId
        );
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Unknown task execution error.";

        execution = await saveOrGetExecution(
          supabase,
          workflow,
          lead,
          userId,
          workspaceId,
          "failed",
          {
            matched: true,
            action: workflow.action_type,
            message,
          },
          message
        );
      }
    } else {
      const message =
        `Action "${workflow.action_type}" is not implemented yet.`;

      execution = await saveOrGetExecution(
        supabase,
        workflow,
        lead,
        userId,
        workspaceId,
        "failed",
        {
          matched: true,
          action: workflow.action_type,
          message,
        },
        message
      );
    }

    results.push({
      workflowId: workflow.id,
      executionId: execution.executionId,
      status: execution.status,
      result: execution.result,
    });
  }

  return results;
}
