
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { Customer } from "@/types/database";

export default function CustomersPage() {
  const { activeWorkspace } = useWorkspace();
  const workspaceId = activeWorkspace?.id;

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [interestedProperty, setInterestedProperty] = useState("");
  const [budget, setBudget] = useState("");
  const [status, setStatus] = useState("Active");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadCustomers() {
      if (!workspaceId) {
        setCustomers([]);
        return;
      }

      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false });

      if (cancelled) return;

      if (error) {
        console.error("Failed to fetch customers:", error);
        return;
      }

      if (data) {
        setCustomers(data);
      }
    }

    void loadCustomers();

    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  async function fetchCustomers() {
    if (!workspaceId) return;

    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to fetch customers:", error);
      return;
    }

    if (data) {
      setCustomers(data);
    }
  }

  function resetForm() {
    setCustomerName("");
    setPhone("");
    setEmail("");
    setInterestedProperty("");
    setBudget("");
    setStatus("Active");
    setEditingId(null);
    setIsEditing(false);
  }

  async function saveCustomer() {
    if (!workspaceId) {
      alert("Workspace is not available. Please try again.");
      return;
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      alert("Please login first");
      return;
    }

    if (isEditing && editingId !== null) {
      const { error } = await supabase
        .from("customers")
        .update({
          CustomerName: customerName,
          Phone: phone,
          Email: email,
          InterestedProperty: interestedProperty,
          Budget: budget,
          Status: status,
        })
        .eq("id", editingId)
        .eq("workspace_id", workspaceId);

      if (error) {
        console.error("Customer update failed:", error);
        alert("Failed to update customer");
        return;
      }

      alert("Customer Updated!");

      resetForm();
      setShowForm(false);

      await fetchCustomers();
      return;
    }

    const { error } = await supabase
      .from("customers")
      .insert([
        {
          user_id: user.id,
          workspace_id: workspaceId,
          CustomerName: customerName,
          Phone: phone,
          Email: email,
          InterestedProperty: interestedProperty,
          Budget: budget,
          Status: status,
        },
      ]);

    if (error) {
      alert("Failed to save customer");
      console.error("Customer save error:", error);
      return;
    }

    alert("Customer Saved!");

    resetForm();
    setShowForm(false);

    await fetchCustomers();
  }

  async function deleteCustomer(id: number) {
    if (!workspaceId) {
      alert("Workspace is not available.");
      return;
    }

    const confirmDelete = confirm("Delete this customer?");

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("customers")
      .delete()
      .eq("id", id)
      .eq("workspace_id", workspaceId);

    if (error) {
      alert("Failed to delete customer");
      console.error("Customer deletion error:", error);
      return;
    }

    await fetchCustomers();
  }

  return (
    <div className="min-h-screen bg-[#081120] text-white">
      <main className="p-8">
        {showForm && (
          <div className="mb-6 rounded-xl bg-white/10 p-6">
            <h2 className="mb-4 text-2xl font-bold">
              New Customer
            </h2>

            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="mb-3 w-full rounded-lg bg-white/10 p-3"
            />

            <input
              value={interestedProperty}
              onChange={(e) =>
                setInterestedProperty(e.target.value)
              }
              placeholder="Interested Property"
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
              className="mb-4 w-full rounded-lg bg-white/10 p-3"
            >
              <option value="Active">Active</option>
              <option value="Closed">Closed</option>
            </select>

            <div className="flex gap-3">
              <button
                onClick={saveCustomer}
                className="rounded-lg bg-green-600 px-4 py-2"
              >
                {isEditing ? "Update Customer" : "Save Customer"}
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
            <h1 className="text-4xl font-bold">
              Customers CRM
            </h1>

            <p className="mt-2 text-gray-400">
              Manage your customers and bookings
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="rounded-xl bg-blue-600 px-6 py-3 font-semibold"
          >
            + Add Customer
          </button>
        </div>

        <div className="mt-6 mb-6">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Customers..."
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
            onClick={() => setStatusFilter("Active")}
            className="rounded-lg bg-green-600 px-4 py-2"
          >
            Active
          </button>

          <button
            onClick={() => setStatusFilter("Closed")}
            className="rounded-lg bg-red-600 px-4 py-2"
          >
            Closed
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl bg-white/10 p-6">
            <p className="text-gray-400">Total Customers</p>
            <h2 className="mt-2 text-3xl font-bold">
              {customers.length}
            </h2>
          </div>

          <div className="rounded-2xl bg-white/10 p-6">
            <p className="text-gray-400">Active Deals</p>
            <h2 className="mt-2 text-3xl font-bold text-green-400">
              {
                customers.filter(
                  (customer) =>
                    (customer.Status || "Active") === "Active"
                ).length
              }
            </h2>
          </div>

          <div className="rounded-2xl bg-white/10 p-6">
            <p className="text-gray-400">Closed Deals</p>
            <h2 className="mt-2 text-3xl font-bold text-blue-400">
              {
                customers.filter(
                  (customer) => customer.Status === "Closed"
                ).length
              }
            </h2>
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-white/10 p-6">
          <h2 className="mb-6 text-2xl font-bold">
            Customers List
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="p-4">Customer</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Property</th>
                  <th className="p-4">Budget</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {customers
                  .filter((customer) =>
                    customer.CustomerName
                      ?.toLowerCase()
                      .includes(search.toLowerCase())
                  )
                  .filter((customer) =>
                    statusFilter === "All"
                      ? true
                      : (customer.Status || "Active") === statusFilter
                  )
                  .map((customer) => (
                    <tr
                      key={customer.id}
                      className="border-b border-white/10"
                    >
                      <td className="p-4">
                        {customer.CustomerName}
                      </td>

                      <td className="p-4">
                        {customer.Phone || "-"}
                      </td>

                      <td className="p-4">
                        {customer.InterestedProperty || "-"}
                      </td>

                      <td className="p-4">
                        {customer.Budget || "-"}
                      </td>

                      <td className="p-4">
                        {customer.Status || "Active"}
                      </td>

                      <td className="p-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setIsEditing(true);
                              setEditingId(customer.id);

                              setCustomerName(
                                customer.CustomerName || ""
                              );
                              setPhone(customer.Phone || "");
                              setEmail(customer.Email || "");
                              setInterestedProperty(
                                customer.InterestedProperty || ""
                              );
                              setBudget(customer.Budget || "");
                              setStatus(customer.Status || "Active");

                              setShowForm(true);
                            }}
                            className="rounded bg-yellow-500 px-3 py-1 text-black hover:bg-yellow-400"
                          >
                            ✏️ Edit
                          </button>

                          <button
                            onClick={() => deleteCustomer(customer.id)}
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
