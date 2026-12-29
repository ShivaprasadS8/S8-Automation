"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useWorkspace } from "@/context/WorkspaceContext";
import ExecutionRow from "./ExecutionRow";

interface Execution {
  id: string;
  workflow_id: string | null;
  status: string;
  executed_at: string;
}

interface WorkflowName {
  id: string;
  name: string;
}

export default function ExecutionTable() {
  const { activeWorkspace } = useWorkspace();
  const workspaceId = activeWorkspace?.id;

  const [rows, setRows] = useState<
    { id: string; workflow: string; status: string; time: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadExecutions() {
      setLoading(true);
      setError(null);

      if (!workspaceId) {
        setRows([]);
        setLoading(false);
        return;
      }

      try {
        const { data, error: executionError } = await supabase
          .from("workflow_executions")
          .select("id, workflow_id, status, executed_at")
          .eq("workspace_id", workspaceId)
          .order("executed_at", { ascending: false })
          .limit(10);

        if (executionError) throw executionError;

        const executions = (data ?? []) as Execution[];
        const workflowIds = [
          ...new Set(
            executions
              .map((item) => item.workflow_id)
              .filter((id): id is string => Boolean(id))
          ),
        ];

        let names = new Map<string, string>();

        if (workflowIds.length > 0) {
          const { data: workflows, error: workflowError } = await supabase
            .from("workflows")
            .select("id, name")
            .eq("workspace_id", workspaceId)
            .in("id", workflowIds);

          if (workflowError) throw workflowError;

          names = new Map(
            ((workflows ?? []) as WorkflowName[]).map((item) => [
              item.id,
              item.name,
            ])
          );
        }

        if (cancelled) return;

        setRows(
          executions.map((item) => ({
            id: item.id,
            workflow: item.workflow_id
              ? names.get(item.workflow_id) ?? "Workflow"
              : "Unknown workflow",
            status: item.status,
            time: new Date(item.executed_at).toLocaleString(),
          }))
        );
      } catch (err) {
        console.error("Execution history error:", err);
        if (!cancelled) setError("Could not load execution history.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadExecutions();

    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <h2 className="mb-6 text-2xl font-bold text-white">
        Execution History
      </h2>

      {loading ? (
        <p className="py-8 text-center text-gray-400">
          Loading execution history...
        </p>
      ) : error ? (
        <p className="py-8 text-center text-red-400">{error}</p>
      ) : rows.length === 0 ? (
        <p className="py-8 text-center text-gray-400">
          No workflow executions recorded yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/10 text-gray-400">
                <th className="p-4">Workflow</th>
                <th className="p-4">Status</th>
                <th className="p-4">Executed</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <ExecutionRow key={row.id} {...row} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
