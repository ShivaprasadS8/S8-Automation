
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { Deal } from "@/types/database";

export default function DealsPage() {
  const { activeWorkspace } = useWorkspace();
  const workspaceId = activeWorkspace?.id;

  const [deals, setDeals] = useState<Deal[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadDeals() {
      if (!workspaceId) return;

      const { data, error } = await supabase
        .from("deals")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false });

      if (cancelled) return;

      if (error) {
        console.error("Failed to fetch deals:", error);
        return;
      }

      if (data) {
        setDeals(data as Deal[]);
      }
    }

    void loadDeals();

    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  async function fetchDeals() {
    if (!workspaceId) return;

    const { data, error } = await supabase
      .from("deals")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to fetch deals:", error);
      return;
    }

    if (data) {
      setDeals(data as Deal[]);
    }
  }

  async function updateDealValue(deal: Deal) {
    if (!workspaceId) {
      alert("Workspace is not available.");
      return;
    }

    const raw = window.prompt(
      "Enter actual negotiated deal value in rupees (numbers only):",
      deal.DealValueNumber?.toString() || ""
    );

    if (raw === null) return;

    const amount = raw.trim() === "" ? null : Number(raw.replace(/,/g, ""));

    if (amount !== null && (!Number.isSafeInteger(amount) || amount < 0)) {
      alert("Enter a valid non-negative amount in rupees.");
      return;
    }

    const { error } = await supabase
      .from("deals")
      .update({
        DealValue: amount === null ? null : String(amount),
        DealValueNumber: amount,
      })
      .eq("id", deal.id)
      .eq("workspace_id", workspaceId);

    if (error) {
      console.error("Deal value update failed:", error);
      alert("Failed to update deal value.");
      return;
    }

    await fetchDeals();
  }

  async function updateStage(
    id: number,
    stage: string
  ) {
    if (!workspaceId) {
      alert("Workspace is not available.");
      return;
    }

    const { error } = await supabase
      .from("deals")
      .update({
        Stage: stage,
      })
      .eq("id", id)
      .eq("workspace_id", workspaceId);

    if (error) {
      console.error("Deal stage update failed:", error);
      alert("Failed to update stage");
      return;
    }

    await fetchDeals();
  }

  const pipelineValue = deals.reduce(
    (total, deal) =>
      total + Number(deal.DealValueNumber || 0),
    0
  );

  const bookedRevenue = deals
    .filter((deal) => deal.Stage === "Booked")
    .reduce(
      (total, deal) =>
        total + Number(deal.DealValueNumber || 0),
      0
    );

  return (
    <div className="min-h-screen bg-[#081120] p-8 text-white">

      <h1 className="mb-6 text-4xl font-bold">
        Deals Pipeline
      </h1>

      <div className="mb-8 grid gap-6 md:grid-cols-6">

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">
            Total Deals
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {deals.length}
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">
            Contacted
          </p>

          <h2 className="mt-2 text-3xl font-bold text-blue-400">
            {
              deals.filter(
                (deal) => deal.Stage === "Contacted"
              ).length
            }
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">
            Negotiation
          </p>

          <h2 className="mt-2 text-3xl font-bold text-yellow-400">
            {
              deals.filter(
                (deal) => deal.Stage === "Negotiation"
              ).length
            }
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">
            Booked
          </p>

          <h2 className="mt-2 text-3xl font-bold text-green-400">
            {
              deals.filter(
                (deal) => deal.Stage === "Booked"
              ).length
            }
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">
            Pipeline Value
          </p>

          <h2 className="mt-2 text-2xl font-bold text-cyan-400">
            ₹{pipelineValue.toLocaleString()}
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">
            Booked Revenue
          </p>

          <h2 className="mt-2 text-2xl font-bold text-green-400">
            ₹{bookedRevenue.toLocaleString()}
          </h2>
        </div>

      </div>

      <div className="rounded-2xl bg-white/10 p-6">

        <h2 className="mb-4 text-2xl font-bold">
          All Deals
        </h2>

        <div className="overflow-x-auto">

          <table className="w-full">

            <thead>
              <tr className="border-b border-white/10">

                <th className="p-3 text-left">
                  Customer
                </th>

                <th className="p-3 text-left">
                  Phone
                </th>

                <th className="p-3 text-left">
                  Property
                </th>

                <th className="p-3 text-left">Original Budget</th>
                <th className="p-3 text-left">Actual Deal Value</th>
                <th className="p-3 text-left">Source</th>
                <th className="p-3 text-left">Follow-up</th>
                <th className="p-3 text-left">Notes</th>
                <th className="p-3 text-left">Stage</th>

              </tr>
            </thead>

            <tbody>

              {deals.map((deal) => (

                <tr
                  key={deal.id}
                  className="border-b border-white/10"
                >

                  <td className="p-3">
                    {deal.CustomerName}
                  </td>

                  <td className="p-3">
                    {deal.Phone}
                  </td>

                  <td className="p-3">
                    {deal.Property}
                  </td>

                  <td className="p-3">
                    {deal.Budget || "-"}
                  </td>

                  <td className="p-3">
                    <div>₹{Number(deal.DealValueNumber || 0).toLocaleString("en-IN")}</div>
                    <button
                      type="button"
                      onClick={() => updateDealValue(deal)}
                      className="mt-1 rounded bg-cyan-700 px-3 py-1 text-xs"
                    >
                      Edit value
                    </button>
                  </td>

                  <td className="p-3">{deal.Source || "-"}</td>
                  <td className="p-3">
                    {deal.follow_up_date
                      ? new Date(deal.follow_up_date).toLocaleDateString("en-IN")
                      : "-"}
                  </td>
                  <td className="max-w-xs whitespace-pre-wrap p-3">
                    {deal.Notes || "-"}
                  </td>

                  <td className="p-3">

                    <select
                      value={deal.Stage || "New Lead"}
                      onChange={(e) =>
                        updateStage(
                          deal.id,
                          e.target.value
                        )
                      }
                      className="rounded-lg bg-[#0d1b2a] p-2 text-white"
                    >

                      <option value="New Lead">
                        New Lead
                      </option>

                      <option value="Contacted">
                        Contacted
                      </option>

                      <option value="Site Visit Scheduled">
                        Site Visit Scheduled
                      </option>

                      <option value="Site Visit Done">
                        Site Visit Done
                      </option>

                      <option value="Negotiation">
                        Negotiation
                      </option>

                      <option value="Booked">
                        Booked
                      </option>

                    </select>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}
