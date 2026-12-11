
"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { useWorkspace } from "../../../context/WorkspaceContext";

interface ReportMetrics {
  leads: number;
  customers: number;
  properties: number;
  deals: number;
  tasks: number;
  automations: number;
  pipelineValue: number;
  bookedRevenue: number;
  conversionRate: number;
}

const initialMetrics: ReportMetrics = {
  leads: 0,
  customers: 0,
  properties: 0,
  deals: 0,
  tasks: 0,
  automations: 0,
  pipelineValue: 0,
  bookedRevenue: 0,
  conversionRate: 0,
};

export default function ReportsPage() {
  const { activeWorkspace, loading: workspaceLoading } = useWorkspace();

  const [metrics, setMetrics] = useState(initialMetrics);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = useCallback(async () => {
    if (!activeWorkspace?.id) return;

    setLoading(true);
    setError("");

    try {
      const workspaceId = activeWorkspace.id;

      const [
        leadsResult,
        customersResult,
        propertiesResult,
        dealsResult,
        tasksResult,
        automationResult,
        dealsDataResult,
      ] = await Promise.all([
        supabase.from("leads")
          .select("id", { count: "exact", head: true })
          .eq("workspace_id", workspaceId),

        supabase.from("customers")
          .select("id", { count: "exact", head: true })
          .eq("workspace_id", workspaceId),

        supabase.from("properties")
          .select("id", { count: "exact", head: true })
          .eq("workspace_id", workspaceId),

        supabase.from("deals")
          .select("id", { count: "exact", head: true })
          .eq("workspace_id", workspaceId),

        supabase.from("tasks")
          .select("id", { count: "exact", head: true })
          .eq("workspace_id", workspaceId),

        supabase.from("workflow_executions")
          .select("id", { count: "exact", head: true })
          .eq("workspace_id", workspaceId),

        supabase.from("deals")
          .select("DealValueNumber, Stage")
          .eq("workspace_id", workspaceId),
      ]);

      const results = [
        leadsResult,
        customersResult,
        propertiesResult,
        dealsResult,
        tasksResult,
        automationResult,
        dealsDataResult,
      ];

      const failedResult = results.find((result) => result.error);

      if (failedResult?.error) {
        throw new Error(failedResult.error.message);
      }

      let pipelineValue = 0;
      let bookedRevenue = 0;

      (dealsDataResult.data ?? []).forEach((deal) => {
        const value = Number(deal.DealValueNumber ?? 0);

        if (Number.isFinite(value)) {
          pipelineValue += value;

          if (deal.Stage === "Booked") {
            bookedRevenue += value;
          }
        }
      });

      const leads = leadsResult.count ?? 0;
      const deals = dealsResult.count ?? 0;

      setMetrics({
        leads,
        customers: customersResult.count ?? 0,
        properties: propertiesResult.count ?? 0,
        deals,
        tasks: tasksResult.count ?? 0,
        automations: automationResult.count ?? 0,
        pipelineValue,
        bookedRevenue,
        conversionRate: leads > 0 ? (deals / leads) * 100 : 0,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load reports."
      );
    } finally {
      setLoading(false);
    }
  }, [activeWorkspace?.id]);

  useEffect(() => {
    if (workspaceLoading) return;

    if (!activeWorkspace?.id) {
      setLoading(false);
      setError("No active workspace is available.");
      return;
    }

    let cancelled = false;

    const load = async () => {
      await fetchReports();

      if (cancelled) return;
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [workspaceLoading, activeWorkspace?.id, fetchReports]);

  function exportReport() {
    const rows = [
      ["Metric", "Value"],
      ["Workspace", activeWorkspace?.name ?? ""],
      ["Total Leads", metrics.leads],
      ["Customers", metrics.customers],
      ["Properties", metrics.properties],
      ["Deals", metrics.deals],
      ["Tasks", metrics.tasks],
      ["Automation Executions", metrics.automations],
      ["Pipeline Value", metrics.pipelineValue],
      ["Booked Revenue", metrics.bookedRevenue],
      ["Lead-to-deal conversion (%)", metrics.conversionRate.toFixed(1)],
      ["Generated At", new Date().toLocaleString("en-IN")],
    ];

    const csv = rows
      .map((row) =>
        row.map((value) =>
          `"${String(value).replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "s8-business-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  const formatCurrency = (value: number) =>
    `₹${value.toLocaleString("en-IN")}`;

  const cards = [
    { label: "Total Leads", value: metrics.leads },
    { label: "Customers", value: metrics.customers },
    { label: "Properties", value: metrics.properties },
    { label: "Deals", value: metrics.deals },
    { label: "Pipeline Value", value: formatCurrency(metrics.pipelineValue), color: "text-cyan-400" },
    { label: "Booked Revenue", value: formatCurrency(metrics.bookedRevenue), color: "text-green-400" },
    { label: "Conversion Rate", value: `${metrics.conversionRate.toFixed(1)}%`, color: "text-yellow-400" },
    { label: "Tasks", value: metrics.tasks },
    { label: "Automation Executions", value: metrics.automations },
  ];

  return (
    <div className="min-h-screen bg-[#081120] p-8 text-white">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold">Reports & Analytics</h1>
          <p className="mt-2 text-gray-400">
            Monitor your CRM performance and business insights
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Workspace: {activeWorkspace?.name ?? "Loading..."}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchReports}
            disabled={loading || !activeWorkspace?.id}
            className="rounded-xl border border-white/10 px-5 py-3 font-semibold hover:bg-white/10 disabled:opacity-50"
          >
            Refresh
          </button>

          <button
            onClick={exportReport}
            disabled={loading || !!error}
            className="rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50"
          >
            Export Report
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl bg-white/5 p-10 text-center text-gray-400">
          Loading workspace reports...
        </div>
      ) : !error && (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => (
              <div
                key={card.label}
                className="rounded-2xl bg-white/10 p-6"
              >
                <p className="text-gray-400">{card.label}</p>
                <h2 className={`mt-2 text-3xl font-bold ${card.color ?? ""}`}>
                  {card.value}
                </h2>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
              <h2 className="mb-4 text-2xl font-bold">
                Revenue Summary
              </h2>

              <div className="space-y-4">
                <div className="flex justify-between rounded-xl bg-[#132238] p-4">
                  <span>Total Pipeline</span>
                  <span className="font-bold text-cyan-400">
                    {formatCurrency(metrics.pipelineValue)}
                  </span>
                </div>

                <div className="flex justify-between rounded-xl bg-[#132238] p-4">
                  <span>Booked Revenue</span>
                  <span className="font-bold text-green-400">
                    {formatCurrency(metrics.bookedRevenue)}
                  </span>
                </div>

                <div className="flex justify-between rounded-xl bg-[#132238] p-4">
                  <span>Lead-to-deal Conversion</span>
                  <span className="font-bold text-yellow-400">
                    {metrics.conversionRate.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
              <h2 className="mb-4 text-2xl font-bold">
                CRM & Operations Summary
              </h2>

              <div className="space-y-4">
                {[
                  ["Total Leads", metrics.leads],
                  ["Total Customers", metrics.customers],
                  ["Total Properties", metrics.properties],
                  ["Total Deals", metrics.deals],
                  ["Total Tasks", metrics.tasks],
                  ["Automation Executions", metrics.automations],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between rounded-xl bg-[#132238] p-4"
                  >
                    <span>{label}</span>
                    <span className="font-bold">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
