"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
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

  useEffect(() => {
    fetchLeads();
  }, []);

  async function fetchLeads() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setLeads(data);
    }
  }

  async function saveLead() {
    if (isEditing && editingId) {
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
        .eq("id", editingId);

      if (error) {
        alert("Failed to update lead");
        return;
      }

      alert("Lead Updated!");

      setIsEditing(false);
      setEditingId(null);

      setName("");
      setPhone("");
      setSource("");
      setLocation("");
      setBudget("");
      setStatus("New");

      setShowForm(false);

      fetchLeads();
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("Please login first");
      return;
    }

    const { error } = await supabase
      .from("leads")
      .insert([
        {
          user_id: user.id,
          Name: name,
          Phone: phone,
          Source: source,
          Location: location,
          Budget: budget,
          Status: status,
        },
      ]);

    if (error) {
      alert("Error saving lead");
      console.log(error);
      return;
    }

    alert("Lead Saved Successfully!");

    setName("");
    setPhone("");
    setSource("");
    setLocation("");
    setBudget("");
    setStatus("New");

    setShowForm(false);

    fetchLeads();
  }

  async function convertToDeal(lead: any) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
      .from("deals")
      .insert([
        {
          user_id: user.id,
          CustomerName: lead.Name,
          Phone: lead.Phone || "",
          Property: lead.Location || "",
          Stage: "New Lead",
          DealValue: lead.Budget || "",
          DealValueNumber: 0,
        },
      ]);

    if (error) {
      alert("Failed to convert lead");
      console.log(error);
      return;
    }

    alert("Lead Converted To Deal Successfully!");
  }

  async function convertToCustomer(lead: any) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
      .from("customers")
      .insert([
        {
          user_id: user.id,
          CustomerName: lead.Name,
          Phone: lead.Phone || "",
          InterestedProperty: lead.Location || "",
          FollowUpStatus: "Not Contacted",
        },
      ]);

    if (error) {
      alert("Failed to convert lead");
      console.log(error);
      return;
    }

    alert("Lead Converted To Customer Successfully!");
  }

  async function convertLead(lead: any) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error: customerError } = await supabase
      .from("customers")
      .insert([
        {
          user_id: user.id,
          CustomerName: lead.Name,
          Phone: lead.Phone,
          InterestedProperty: "",
          FollowUpStatus: "Not Contacted",
        },
      ]);

    if (customerError) {
      alert("Failed to create customer");
      return;
    }

    const { error: deleteError } = await supabase
      .from("leads")
      .delete()
      .eq("id", lead.id);

    if (deleteError) {
      alert("Customer created but lead not deleted");
      return;
    }

    alert("Lead Converted Successfully!");

    fetchLeads();
  }

  async function deleteLead(id: number) {
    const confirmDelete = confirm(
      "Are you sure you want to delete this lead?"
    );
  
    if (!confirmDelete) return;
  
    const { error } = await supabase
      .from("leads")
      .delete()
      .eq("id", id);
  
    if (error) {
      alert("Failed to delete lead");
      return;
    }
  
    fetchLeads();
  }
  
  return (
    <div className="min-h-screen bg-[#081120] text-white">
      <main className="p-8">

        {showForm && (
          <div className="mb-6 rounded-xl bg-white/10 p-6">
            <h2 className="mb-4 text-2xl font-bold">
              New Lead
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
                Save Lead
              </button>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg bg-red-600 px-4 py-2"
              >
                Close
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">
              Leads CRM
            </h1>

            <p className="mt-2 text-gray-400">
              Manage and track all your leads in one place
            </p>
          </div>

          <button
            onClick={() => setShowForm(true)}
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

        <div className="mb-6 flex gap-3">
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
                  <th className="p-4">Status</th>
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
                      <td className="p-4">{lead.Source || "-"}</td>
                      <td className="p-4">{lead.Budget || "-"}</td>

                      <td className="p-4">
                        <span className="mr-3">
                          {lead.Status || "New"}
                        </span>

                        <div className="flex gap-2 flex-wrap">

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