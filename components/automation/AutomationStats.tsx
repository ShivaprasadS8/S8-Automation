"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAutomation } from "@/context/AutomationContext";
import { useWorkspace } from "@/context/WorkspaceContext";

export default function AutomationStats() {
  const { workflows } = useAutomation();
  const { activeWorkspace } = useWorkspace();
  const workspaceId = activeWorkspace?.id;

  const [executedToday, setExecutedToday] = useState(0);
  const [pending, setPending] = useState(0);
  const [failed, setFailed] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadStats() {
      if (!workspaceId) {
        setExecutedToday(0);
        setPending(0);
        setFailed(0);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const [executed, pendingResult, failedResult] =
          await Promise.all([
            supabase
              .from("workflow_executions")
              .select("id", { count: "exact", head: true })
              .eq("workspace_id", workspaceId)
              .gte("executed_at", startOfDay.toISOString()),

            supabase
              .from("workflow_executions")
              .select("id", { count: "exact", head: true })
              .eq("workspace_id", workspaceId)
              .eq("status", "pending"),

            supabase
              .from("workflow_executions")
              .select("id", { count: "exact", head: true })
              .eq("workspace_id", workspaceId)
              .eq("status", "failed"),
          ]);

        if (executed.error) throw executed.error;
        if (pendingResult.error) throw pendingResult.error;
        if (failedResult.error) throw failedResult.error;

        if (cancelled) return;

        setExecutedToday(executed.count ?? 0);
        setPending(pendingResult.count ?? 0);
        setFailed(failedResult.count ?? 0);
      } catch (err) {
        console.error("Could not load automation statistics:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadStats();

    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  const stats = [
    { title: "Total Workflows", value: workflows.length, color: "text-white" },
    {
      title: "Active",
      value: workflows.filter((w) => w.active).length,
      color: "text-green-400",
    },
    {
      title: "Executed Today",
      value: loading ? "..." : executedToday,
      color: "text-cyan-400",
    },
    {
      title: "Pending",
      value: loading ? "..." : pending,
      color: "text-yellow-400",
    },
    {
      title: "Failed",
      value: loading ? "..." : failed,
      color: "text-red-400",
    },
  ];

  return (
    <div className="mb-10 grid gap-6 md:grid-cols-2 xl:grid-cols-5">
      {stats.map((item) => (
        <div
          key={item.title}
          className="rounded-3xl border border-white/10 bg-white/5 p-6"
        >
          <p className="text-gray-400">{item.title}</p>
          <h2 className={`mt-2 text-4xl font-bold ${item.color}`}>
            {item.value}
          </h2>
        </div>
      ))}
    </div>
  );
}
