
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { Lead } from "@/types/database";

interface AutomationExecution {
  status?: string;
  result?: unknown;
}

interface AutomationResponse {
  success?: boolean;
  error?: string;
  message?: string;
  results?: AutomationExecution[];
}

export default function LeadsPage() {
  const { activeWorkspace } = useWorkspace();
  const workspaceId = activeWorkspace?.id;

  const [leads, setLeads] = useState<Lead[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [source, setSource] = useState("");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");
  const [status, setStatus] = useState("New");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const [runningLeadId, setRunningLeadId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadLeads() {
      if (!workspaceId) {
        setLeads([]);
        return;
      }

      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false });

      if (cancelled) return;

      if (error) {
        console.error("Failed to fetch leads:", error);
        return;
      }

      if (data) setLeads(data as Lead[]);
    }

    void loadLeads();

    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  async function fetchLeads() {
    if (!workspaceId) {
      setLeads([]);
      return;
    }

    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to fetch leads:", error);
      return;
    }

    if (data) setLeads(data as Lead[]);
  }

  function resetForm() {
    setName("");
    setPhone("");
    setSource("");
    setLocation("");
    setBudget("");
    setStatus("New");
    setEditingId(null);
    setIsEditing(false);
  }

  async function getCurrentUser() {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      alert("Please login first.");
      return null;
    }

    return user;
  }

  // MANUALLY RUN AUTOMATIONS FOR AN EXISTING LEAD
  async function runLeadAutomation(leadId: number) {
    if (runningLeadId !== null || !workspaceId) return;

    setRunningLeadId(leadId);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session?.access_token) {
        throw new Error(
          "Your login session is unavailable. Please log in again."
        );
      }

      const response = await fetch("/api/automation/new-lead", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ leadId }),
      });

      const result = (await response.json()) as AutomationResponse;

      if (!response.ok || !result.success) {
        throw new Error(
          result.error ||
            result.message ||
            "Automation processing failed."
        );
      }

      const executions = Array.isArray(result.results)
        ? result.results
        : [];

      if (executions.length === 0) {
        alert("No active New Lead workflows were found.");
        return;
      }

      const hasFailedExecution = executions.some(
        (execution) => execution.status === "failed"
      );

      const details = executions
        .map(
          (execution, index) =>
            `Workflow ${index + 1}: ${execution.status}\n${JSON.stringify(
              execution.result || {},
              null,
              2
            )}`
        )
        .join("\n\n");

      alert(
        `${
          hasFailedExecution
            ? "Automation completed with errors."
            : "Automation processing completed."
        }\n\n${details}`
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong while running automation."
      );
    } finally {
      setRunningLeadId(null);
    }
  }

  async function saveLead() {
    if (!workspaceId) {
      alert("Workspace is not available. Please try again.");
      return;
    }

    // UPDATE EXISTING LEAD
    if (isEditing && editingId !== null) {
      const { error } = await supabase
        .from("leads")
        .update({
          Name: name,
          Phone: phone,
          Source: source,
          Location: location,
          Budget: budget,
          Status: status,
        })
        .eq("id", editingId)
        .eq("workspace_id", workspaceId);

      if (error) {
        alert("Failed to update lead.");
        console.error("Lead update error:", error);
        return;
      }

      alert("Lead Updated!");

      resetForm();
      setShowForm(false);

      await fetchLeads();
      return;
    }

    const user = await getCurrentUser();

    if (!user) return;

    // SAVE NEW LEAD
    const { data: savedLead, error } = await supabase
      .from("leads")
      .insert([
        {
          user_id: user.id,
          workspace_id: workspaceId,
          Name: name,
          Phone: phone,
          Source: source,
          Location: location,
          Budget: budget,
          Status: status,
        },
      ])
      .select("*")
      .single();

    if (error || !savedLead) {
      alert("Error saving lead.");
      console.error("Lead save error:", error);
      return;
    }

    // AUTOMATICALLY TRIGGER WORKFLOWS FOR NEW LEADS
    let automationFailed = false;

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session?.access_token) {
        throw new Error("Your login session is unavailable.");
      }

      const response = await fetch("/api/automation/new-lead", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          leadId: savedLead.id,
        }),
      });

      const result = (await response.json()) as AutomationResponse;

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Automation processing failed."
        );
      }

      if (
        Array.isArray(result.results) &&
        result.results.some(
          (execution) => execution.status === "failed"
        )
      ) {
        automationFailed = true;
      }
    } catch (automationError) {
      automationFailed = true;
      console.error("New Lead Automation Failed:", automationError);
    }

    resetForm();
    setShowForm(false);

    await fetchLeads();

    if (automationFailed) {
      alert(
        "Lead saved successfully, but automation processing encountered an error."
      );
    } else {
      alert("Lead Saved Successfully!");
    }
  }

  async function convertToDeal(lead: Lead) {
    if (!workspaceId) {
      alert("Workspace is not available.");
      return;
    }

    const user = await getCurrentUser();
    if (!user) return;

    const { error } = await supabase
      .from("deals")
      .insert([
        {
          user_id: user.id,
          workspace_id: workspaceId,
          CustomerName: lead.Name,
          Phone: lead.Phone || "",
          Property: lead.Location || "",
          Stage: "New Lead",
          DealValue: lead.Budget || "",
          DealValueNumber: 0,
        },
      ]);

    if (error) {
      alert("Failed to convert lead.");
      console.error(error);
      return;
    }

    alert("Lead Converted To Deal Successfully!");
  }

  async function convertToCustomer(lead: Lead) {
    if (!workspaceId) {
      alert("Workspace is not available.");
      return;
    }

    const user = await getCurrentUser();
    if (!user) return;

    const { error } = await supabase
      .from("customers")
      .insert([
        {
          user_id: user.id,
          workspace_id: workspaceId,
          CustomerName: lead.Name,
          Phone: lead.Phone || "",
          InterestedProperty: lead.Location || "",
          FollowUpStatus: "Not Contacted",
        },
      ]);

    if (error) {
      alert("Failed to convert lead.");
      console.error(error);
      return;
    }

    alert("Lead Converted To Customer Successfully!");
  }

  // PRESERVED EXISTING LEAD-TO-CUSTOMER CONVERSION
  async function convertLead(lead: Lead) {
    if (!workspaceId) {
      alert("Workspace is not available.");
      return;
    }

    const user = await getCurrentUser();
    if (!user) return;

    const { error: customerError } = await supabase
      .from("customers")
      .insert([
        {
          user_id: user.id,
          workspace_id: workspaceId,
          CustomerName: lead.Name,
          Phone: lead.Phone,
          InterestedProperty: "",
          FollowUpStatus: "Not Contacted",
        },
      ]);

    if (customerError) {
      alert("Failed to create customer.");
      console.error(customerError);
      return;
    }

    const { error: deleteError } = await supabase
      .from("leads")
      .delete()
      .eq("id", lead.id)
      .eq("workspace_id", workspaceId);

    if (deleteError) {
      alert("Customer created but lead not deleted.");
      console.error(deleteError);
      return;
    }

    alert("Lead Converted Successfully!");

    await fetchLeads();
  }

  async function deleteLead(id: number) {
    if (!workspaceId) {
      alert("Workspace is not available.");
      return;
    }

    const confirmDelete = confirm(
      "Are you sure you want to delete this lead?"
    );

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("leads")
      .delete()
      .eq("id", id)
      .eq("workspace_id", workspaceId);

    if (error) {
      alert("Failed to delete lead.");
      console.error(error);
      return;
    }

    await fetchLeads();
  }

  return (
    <div className="min-h-screen bg-[#081120] text-white">
      <main className="p-8">
        {showForm && (
          <div className="mb-6 rounded-xl bg-white/10 p-6">
            <h2 className="mb-4 text-2xl font-bold">
              {isEditing ? "Edit Lead" : "New Lead"}
            </h2>

            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Customer Name"
              className="mb-3 w-full rounded-lg bg-white/10 p-3"
            />

            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone"
              className="mb-3 w-full rounded-lg bg-white/10 p-3"
            />

            <input
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="Source"
              className="mb-3 w-full rounded-lg bg-white/10 p-3"
            />

            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location"
              className="mb-3 w-full rounded-lg bg-white/10 p-3"
            />

            <input
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Budget"
              className="mb-3 w-full rounded-lg bg-white/10 p-3"
            />

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mb-3 w-full rounded-lg bg-white/10 p-3"
            >
              <option value="New">New</option>
              <option value="Hot">Hot</option>
              <option value="Booked">Booked</option>
            </select>

            <div className="flex gap-3">
              <button
                onClick={saveLead}
                className="rounded-lg bg-green-600 px-4 py-2"
              >
                {isEditing ? "Update Lead" : "Save Lead"}
              </button>

              <button
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="rounded-lg bg-red-600 px-4 py-2"
              >
                Close
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Leads CRM</h1>

            <p className="mt-2 text-gray-400">
              Manage and track all your leads in one place
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500"
          >
            + New Lead
          </button>
        </div>

        <div className="mt-6 mb-6">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Leads..."
            className="w-full rounded-xl bg-white/10 p-3"
          />
        </div>

        <div className="mb-6 flex flex-wrap gap-3">
          <button
            onClick={() => setStatusFilter("All")}
            className="rounded-lg bg-blue-600 px-4 py-2"
          >
            All
          </button>

          <button
            onClick={() => setStatusFilter("New")}
            className="rounded-lg bg-green-600 px-4 py-2"
          >
            New
          </button>

          <button
            onClick={() => setStatusFilter("Hot")}
            className="rounded-lg bg-red-600 px-4 py-2"
          >
            Hot
          </button>

          <button
            onClick={() => setStatusFilter("Booked")}
            className="rounded-lg bg-purple-600 px-4 py-2"
          >
            Booked
          </button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-white/10 p-6">
            <p className="text-gray-400">Total Leads</p>
            <h2 className="mt-2 text-3xl font-bold">
              {leads.length}
            </h2>
          </div>

          <div className="rounded-2xl bg-white/10 p-6">
            <p className="text-gray-400">Hot Leads</p>
            <h2 className="mt-2 text-3xl font-bold text-red-400">
              {
                leads.filter(
                  (lead) => (lead.Status || "New") === "Hot"
                ).length
              }
            </h2>
          </div>

          <div className="rounded-2xl bg-white/10 p-6">
            <p className="text-gray-400">Site Visits</p>
            <h2 className="mt-2 text-3xl font-bold text-green-400">
              0
            </h2>
          </div>

          <div className="rounded-2xl bg-white/10 p-6">
            <p className="text-gray-400">Bookings</p>
            <h2 className="mt-2 text-3xl font-bold text-blue-400">
              {
                leads.filter(
                  (lead) => (lead.Status || "New") === "Booked"
                ).length
              }
            </h2>
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-white/10 p-6">
          <h2 className="mb-6 text-2xl font-bold">
            Recent Leads
          </h2>

          <p className="mb-6 text-green-400">
            Leads Loaded: {leads.length}
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="p-4">Name</th>
                  <th className="p-4">Source</th>
                  <th className="p-4">Budget</th>
                  <th className="p-4">Status / Actions</th>
                </tr>
              </thead>

              <tbody>
                {leads
                  .filter((lead) =>
                    lead.Name?.toLowerCase().includes(
                      search.toLowerCase()
                    )
                  )
                  .filter((lead) =>
                    statusFilter === "All"
                      ? true
                      : (lead.Status || "New") === statusFilter
                  )
                  .map((lead) => (
                    <tr
                      key={lead.id}
                      className="border-b border-white/10"
                    >
                      <td className="p-4">{lead.Name}</td>

                      <td className="p-4">
                        {lead.Source || "-"}
                      </td>

                      <td className="p-4">
                        {lead.Budget || "-"}
                      </td>

                      <td className="p-4">
                        <span className="mr-3">
                          {lead.Status || "New"}
                        </span>

                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => {
                              setIsEditing(true);
                              setEditingId(lead.id);

                              setName(lead.Name || "");
                              setPhone(lead.Phone || "");
                              setSource(lead.Source || "");
                              setLocation(lead.Location || "");
                              setBudget(lead.Budget || "");
                              setStatus(lead.Status || "New");

                              setShowForm(true);
                            }}
                            className="rounded bg-yellow-500 px-3 py-1 text-black hover:bg-yellow-400"
                          >
                            ✏️ Edit
                          </button>

                          <button
                            onClick={() => convertToDeal(lead)}
                            className="rounded bg-blue-600 px-3 py-1 hover:bg-blue-500"
                          >
                            💼 Convert
                          </button>

                          <button
                            onClick={() => convertToCustomer(lead)}
                            className="rounded bg-green-600 px-3 py-1 hover:bg-green-500"
                          >
                            👨‍💼 Customer
                          </button>

                          <button
                            onClick={() => runLeadAutomation(lead.id)}
                            disabled={runningLeadId !== null}
                            className="rounded bg-purple-600 px-3 py-1 hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {runningLeadId === lead.id
                              ? "⏳ Running..."
                              : "⚡ Run Automation"}
                          </button>

                          <button
                            onClick={() => deleteLead(lead.id)}
                            className="rounded bg-red-600 px-3 py-1 hover:bg-red-500"
                          >
                            🗑 Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
