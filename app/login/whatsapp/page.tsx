
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Customer } from "@/types/database";
import { supabase } from "@/lib/supabase";
import { useWorkspace } from "@/context/WorkspaceContext";

const FOLLOW_UP_STATUSES = [
  "Not Contacted",
  "Contacted",
  "Followed Up",
  "Site Visit Scheduled",
] as const;

export default function WhatsAppPage() {
  const { activeWorkspace, loading: workspaceLoading } = useWorkspace();
  const workspaceId = activeWorkspace?.id;

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const loadCustomers = useCallback(async (isRefresh = false) => {
    if (!workspaceId) {
      setCustomers([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");
    setSuccess("");

    try {
      const { data, error: queryError } = await supabase
        .from("customers")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false });

      if (queryError) {
        throw new Error(queryError.message);
      }

      setCustomers(data ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load customers."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    if (workspaceLoading) return;

    void loadCustomers();

  }, [workspaceLoading, loadCustomers]);

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter((customer) =>
      [
        customer.CustomerName,
        customer.Phone,
        customer.Email,
        customer.InterestedProperty,
      ].some((value) =>
        value?.toLowerCase().includes(query)
      )
    );
  }, [customers, search]);

  const contactedCount = customers.filter(
    (customer) => customer.FollowUpStatus === "Contacted"
  ).length;

  const followedUpCount = customers.filter(
    (customer) =>
      customer.FollowUpStatus === "Followed Up" ||
      customer.FollowUpStatus === "Site Visit Scheduled"
  ).length;

  const pendingCount = customers.filter(
    (customer) =>
      !customer.FollowUpStatus ||
      customer.FollowUpStatus === "Not Contacted"
  ).length;

  async function updateFollowUpStatus(
    customerId: number,
    followUpStatus: string
  ) {
    if (!workspaceId || updatingId !== null) return;

    setUpdatingId(customerId);
    setError("");
    setSuccess("");

    try {
      const { error: updateError } = await supabase
        .from("customers")
        .update({ FollowUpStatus: followUpStatus })
        .eq("id", customerId)
        .eq("workspace_id", workspaceId);

      if (updateError) {
        throw new Error(updateError.message);
      }

      setCustomers((currentCustomers) =>
        currentCustomers.map((customer) =>
          customer.id === customerId
            ? { ...customer, FollowUpStatus: followUpStatus }
            : customer
        )
      );

      setSuccess("Follow-up status updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update follow-up status."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  function getWhatsAppUrl(phone: string | null) {
    const digits = (phone ?? "").replace(/\D/g, "");

    if (digits.length < 7 || digits.length > 15) {
      return null;
    }

    return `https://wa.me/${digits}`;
  }

  return (
    <div className="min-h-screen bg-[#081120] text-white">
      <main className="p-6 md:p-8">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold md:text-4xl">
              WhatsApp CRM
            </h1>

            <p className="mt-2 text-gray-400">
              Manage customer follow-ups and WhatsApp conversations.
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Workspace: {activeWorkspace?.name ?? "Loading workspace..."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadCustomers(true)}
            disabled={loading || refreshing || !workspaceId}
            className="rounded-xl border border-white/10 px-5 py-3 font-semibold transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Notifications */}
        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-6 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300"
          >
            {success}
          </div>
        )}

        {/* Search */}
        <div className="mt-8">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by customer, phone, email or property..."
            aria-label="Search customers"
            className="w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500"
          />
        </div>

        {/* Statistics */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-gray-400">Total Customers</p>
            <h2 className="mt-3 text-3xl font-bold">
              {loading ? "—" : customers.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-gray-400">Contacted</p>
            <h2 className="mt-3 text-3xl font-bold text-green-400">
              {loading ? "—" : contactedCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-gray-400">Pending</p>
            <h2 className="mt-3 text-3xl font-bold text-yellow-400">
              {loading ? "—" : pendingCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-gray-400">
              Followed Up / Site Visits
            </p>
            <h2 className="mt-3 text-3xl font-bold text-cyan-400">
              {loading ? "—" : followedUpCount}
            </h2>
          </div>

        </div>

        {/* Customer Follow-ups */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">
                Customer Follow-Ups
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                Track customer contact activity and next steps.
              </p>
            </div>

            <span className="rounded-lg bg-white/10 px-3 py-2 text-sm text-gray-300">
              {loading ? "Loading..." : `${filteredCustomers.length} customers`}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="border-b border-white/10 text-sm text-gray-400">
                  <th className="p-4 font-medium">Customer</th>
                  <th className="p-4 font-medium">Phone</th>
                  <th className="p-4 font-medium">Property</th>
                  <th className="p-4 font-medium">Follow-Up Status</th>
                  <th className="p-4 font-medium">WhatsApp</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-10 text-center text-gray-400">
                      Loading customer records...
                    </td>
                  </tr>
                ) : !workspaceId ? (
                  <tr>
                    <td colSpan={5} className="p-10 text-center text-gray-400">
                      Select an active workspace to view customers.
                    </td>
                  </tr>
                ) : filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-10 text-center text-gray-400">
                      {search
                        ? "No customers match your search."
                        : "No customer records found in this workspace."}
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((customer) => {
                    const whatsappUrl = getWhatsAppUrl(customer.Phone);

                    return (
                      <tr
                        key={customer.id}
                        className="border-b border-white/10 transition hover:bg-white/[0.03]"
                      >
                        <td className="p-4">
                          <div className="font-medium">
                            {customer.CustomerName || "Unnamed Customer"}
                          </div>
                          <div className="mt-1 text-xs text-gray-500">
                            {customer.Email || "No email"}
                          </div>
                        </td>

                        <td className="p-4 text-gray-300">
                          {customer.Phone || "Not provided"}
                        </td>

                        <td className="p-4 text-gray-300">
                          {customer.InterestedProperty || "—"}
                        </td>

                        <td className="p-4">
                          <select
                            value={customer.FollowUpStatus || "Not Contacted"}
                            disabled={updatingId !== null}
                            onChange={(event) =>
                              void updateFollowUpStatus(
                                customer.id,
                                event.target.value
                              )
                            }
                            aria-label={`Follow-up status for ${customer.CustomerName || "customer"}`}
                            className="max-w-[210px] rounded-lg border border-white/10 bg-[#0d1b2a] p-2 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"
                          >
                            {FOLLOW_UP_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>

                          {updatingId === customer.id && (
                            <p className="mt-1 text-xs text-gray-400">
                              Saving...
                            </p>
                          )}
                        </td>

                        <td className="p-4">
                          {whatsappUrl ? (
                            <a
                              href={whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open WhatsApp for ${customer.CustomerName || "customer"}`}
                              className="inline-flex rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold transition hover:bg-green-500"
                            >
                              Open WhatsApp
                            </a>
                          ) : (
                            <span className="text-sm text-gray-500">
                              No valid phone
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  );
}
