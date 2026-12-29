
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";

import { supabase } from "@/lib/supabase";
import { useWorkspace } from "@/context/WorkspaceContext";

import {
  Workflow,
  WorkflowActionConfig,
} from "@/lib/automation/workflows";

import type { Json } from "@/types/database";

interface AutomationContextType {
  workflows: Workflow[];
  loading: boolean;
  error: string | null;
  addWorkflow: (workflow: Omit<Workflow, "id">) => Promise<void>;
  updateWorkflow: (
    id: string,
    data: Partial<Workflow>
  ) => Promise<void>;
  deleteWorkflow: (id: string) => Promise<void>;
  toggleWorkflow: (id: string) => Promise<void>;
  refreshWorkflows: () => Promise<void>;
}

const AutomationContext =
  createContext<AutomationContextType | null>(null);

export function AutomationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { activeWorkspace } = useWorkspace();
  const workspaceId = activeWorkspace?.id;
  const workspaceIdRef = useRef(workspaceId);
  workspaceIdRef.current = workspaceId;

  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const requestId = useRef(0);

  const refreshWorkflows = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setError(null);

    if (!workspaceId) {
      setWorkflows([]);
      setLoading(false);
      return;
    }

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        if (currentRequest !== requestId.current) return;

        setWorkflows([]);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from("workflows")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      if (currentRequest !== requestId.current) return;

      setWorkflows(
        (data || []).map((item) => ({
          id: item.id,
          title: item.name,
          description: item.description || "",
          active: item.active,
          triggerType: item.trigger_type || "",
          conditionField: item.condition_field || "",
          conditionOperator: item.condition_operator || "",
          conditionValue: item.condition_value || "",
          actionType: item.action_type || "",
          actionConfig:
            (item.action_config as WorkflowActionConfig | null) || {},
        }))
      );
    } catch (err) {
      if (currentRequest !== requestId.current) return;

      const message =
        err instanceof Error
          ? err.message
          : "Failed to load workflows.";

      setError(message);
      console.error("Workflow loading error:", err);
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, [workspaceId]);

  useEffect(() => {
    setWorkflows([]);
    setLoading(true);
    void refreshWorkflows();

    return () => {
      requestId.current += 1;
    };
  }, [refreshWorkflows]);

  async function addWorkflow(workflow: Omit<Workflow, "id">) {
    const targetWorkspaceId = workspaceId;
    if (!targetWorkspaceId) {
      throw new Error("Please select a workspace first.");
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please sign in first.");
    if (workspaceIdRef.current !== targetWorkspaceId) {
      throw new Error("Workspace changed. Please try again.");
    }

    const now = new Date().toISOString();

    const { error: insertError } = await supabase
      .from("workflows")
      .insert({
        id: crypto.randomUUID(),
        user_id: user.id,
        workspace_id: targetWorkspaceId,
        name: workflow.title,
        description: workflow.description,
        trigger_type: workflow.triggerType || "Not configured",
        condition_field: workflow.conditionField || null,
        condition_operator: workflow.conditionOperator || null,
        condition_value: workflow.conditionValue || null,
        action_type: workflow.actionType || "Not configured",
        action_config: (workflow.actionConfig || {}) as Json,
        active: workflow.active,
        created_at: now,
        updated_at: now,
      });

    if (insertError) throw insertError;

    if (workspaceIdRef.current === targetWorkspaceId) {
      await refreshWorkflows();
    }
  }

  async function updateWorkflow(
    id: string,
    data: Partial<Workflow>
  ) {
    if (!workspaceId) {
      throw new Error("Please select a workspace first.");
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please sign in first.");

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (data.title !== undefined) updates.name = data.title;

    if (data.description !== undefined) {
      updates.description = data.description;
    }

    if (data.active !== undefined) updates.active = data.active;

    if (data.triggerType !== undefined) {
      updates.trigger_type = data.triggerType;
    }

    if (data.conditionField !== undefined) {
      updates.condition_field = data.conditionField || null;
    }

    if (data.conditionOperator !== undefined) {
      updates.condition_operator = data.conditionOperator || null;
    }

    if (data.conditionValue !== undefined) {
      updates.condition_value = data.conditionValue || null;
    }

    if (data.actionType !== undefined) {
      updates.action_type = data.actionType;
    }

    if (data.actionConfig !== undefined) {
      updates.action_config = data.actionConfig as Json;
    }

    const { error: updateError } = await supabase
      .from("workflows")
      .update(updates)
      .eq("id", id)
      .eq("workspace_id", workspaceId);

    if (updateError) throw updateError;

    await refreshWorkflows();
  }

  async function deleteWorkflow(id: string) {
    if (!workspaceId) {
      throw new Error("Please select a workspace first.");
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Please sign in first.");

    const { error: deleteError } = await supabase
      .from("workflows")
      .delete()
      .eq("id", id)
      .eq("workspace_id", workspaceId);

    if (deleteError) throw deleteError;

    setWorkflows((prev) =>
      prev.filter((item) => item.id !== id)
    );
  }

  async function toggleWorkflow(id: string) {
    const workflow = workflows.find(
      (item) => item.id === id
    );

    if (!workflow) return;

    await updateWorkflow(id, {
      active: !workflow.active,
    });
  }

  return (
    <AutomationContext.Provider
      value={{
        workflows,
        loading,
        error,
        addWorkflow,
        updateWorkflow,
        deleteWorkflow,
        toggleWorkflow,
        refreshWorkflows,
      }}
    >
      {children}
    </AutomationContext.Provider>
  );
}

export function useAutomation() {
  const context = useContext(AutomationContext);

  if (!context) {
    throw new Error("Automation Context missing.");
  }

  return context;
}
