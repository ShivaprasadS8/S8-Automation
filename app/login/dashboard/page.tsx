
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { Lead, Deal } from "@/types/database";

export default function DashboardPage() {
  const { activeWorkspace, loading: workspaceLoading } = useWorkspace();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [pipelineValue, setPipelineValue] = useState(0);
  const [bookedRevenue, setBookedRevenue] = useState(0);

  const [customers, setCustomers] = useState(0);
  const [deals, setDeals] = useState(0);
  const [properties, setProperties] = useState(0);

  useEffect(() => {
    if (!workspaceLoading && activeWorkspace?.id) {
      void fetchDashboard(activeWorkspace.id);
    }
  }, [activeWorkspace?.id, workspaceLoading]);

  async function fetchDashboard(workspaceId: string) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data: leadsData, error: leadsError } = await supabase
      .from("leads")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (leadsError) {
      console.error("Dashboard leads error:", leadsError.message);
      return;
    }

    setLeads((leadsData ?? []) as Lead[]);

    const { data: dealsData, error: dealsError } = await supabase
      .from("deals")
      .select("*")
      .eq("workspace_id", workspaceId);

    if (dealsError) {
      console.error("Dashboard deals error:", dealsError.message);
      return;
    }

    let totalPipeline = 0;
    let totalBooked = 0;

    ((dealsData ?? []) as Deal[]).forEach((deal) => {
      const value = Number(deal.DealValueNumber || 0);
      totalPipeline += value;

      if (deal.Stage === "Booked") {
        totalBooked += value;
      }
    });

    setPipelineValue(totalPipeline);
    setBookedRevenue(totalBooked);

    const { count: customersCount, error: customersError } =
      await supabase
        .from("customers")
        .select("*", { count: "exact", head: true })
        .eq("workspace_id", workspaceId);

    const { count: dealsCount, error: dealsCountError } =
      await supabase
        .from("deals")
        .select("*", { count: "exact", head: true })
        .eq("workspace_id", workspaceId);

    const { count: propertiesCount, error: propertiesError } =
      await supabase
        .from("properties")
        .select("*", { count: "exact", head: true })
        .eq("workspace_id", workspaceId);

    if (customersError || dealsCountError || propertiesError) {
      console.error(
        "Dashboard count error:",
        customersError?.message ||
          dealsCountError?.message ||
          propertiesError?.message
      );
      return;
    }

    setCustomers(customersCount || 0);
    setDeals(dealsCount || 0);
    setProperties(propertiesCount || 0);
  }

  if (workspaceLoading) {
    return (
      <div className="p-8 text-white">
        Loading dashboard...
      </div>
    );
  }

  if (!activeWorkspace) {
    return (
      <div className="p-8 text-white">
        Unable to load your workspace. Please refresh the page.
      </div>
    );
  }

  return (
    <div className="p-8 text-white">
      <h1 className="mb-8 text-4xl font-bold">
        Dashboard
      </h1>

      <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">Total Leads</p>
          <h2 className="mt-2 text-3xl font-bold">{leads.length}</h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">Customers</p>
          <h2 className="mt-2 text-3xl font-bold text-blue-400">
            {customers}
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">Properties</p>
          <h2 className="mt-2 text-3xl font-bold text-purple-400">
            {properties}
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">Deals</p>
          <h2 className="mt-2 text-3xl font-bold text-orange-400">
            {deals}
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">Hot Leads</p>
          <h2 className="mt-2 text-3xl font-bold text-red-400">
            {leads.filter((lead) => (lead.Status || "New") === "Hot").length}
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">Pipeline Value</p>
          <h2 className="mt-2 text-3xl font-bold text-cyan-400">
            ₹{pipelineValue.toLocaleString("en-IN")}
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">Booked Revenue</p>
          <h2 className="mt-2 text-3xl font-bold text-green-400">
            ₹{bookedRevenue.toLocaleString("en-IN")}
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">Conversion Rate</p>
          <h2 className="mt-2 text-3xl font-bold text-yellow-400">
            {pipelineValue > 0
              ? ((bookedRevenue / pipelineValue) * 100).toFixed(1)
              : "0.0"}
            %
          </h2>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-3xl font-bold">Recent Leads</h2>
        </div>

        <div
          className="mb-4 rounded-2xl bg-white/5 p-4 text-gray-400"
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 2fr 1fr 1fr",
            gap: "20px",
          }}
        >
          <div>Name</div>
          <div>Source</div>
          <div>Budget</div>
          <div>Status</div>
        </div>

        {leads.slice(0, 5).map((lead) => (
          <div
            key={lead.id}
            className="mb-3 rounded-2xl border border-white/10 bg-[#132238] p-4"
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 2fr 1fr 1fr",
              gap: "20px",
            }}
          >
            <div className="font-bold">{lead.Name}</div>
            <div>{lead.Source || "-"}</div>
            <div>{lead.Budget || "-"}</div>
            <div>{lead.Status || "New"}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
