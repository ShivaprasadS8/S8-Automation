"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

export default function WhatsAppPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchCustomers();
  }, []);

  async function fetchCustomers() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setCustomers(data);
    }
  }

  async function updateFollowUpStatus(
    id: number,
    followUpStatus: string
  ) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
      .from("customers")
      .update({
        FollowUpStatus: followUpStatus,
      })
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      alert("Failed to update status");
      return;
    }

    fetchCustomers();
  }

  return (
    <div className="min-h-screen bg-[#081120] text-white">
      <main className="p-8">

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">
              WhatsApp CRM
            </h1>

            <p className="mt-2 text-gray-400">
              Manage customer follow-ups and WhatsApp conversations
            </p>
          </div>
        </div>

        <div className="mt-6">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Customers..."
            className="w-full rounded-xl bg-white/10 p-3"
          />
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">

          <div className="rounded-2xl bg-white/10 p-6">
            <p className="text-gray-400">
              Total Customers
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              {customers.length}
            </h2>
          </div>

          <div className="rounded-2xl bg-white/10 p-6">
            <p className="text-gray-400">
              Contacted
            </p>

            <h2 className="mt-2 text-3xl font-bold text-green-400">
              {
                customers.filter(
                  (c) => c.FollowUpStatus === "Contacted"
                ).length
              }
            </h2>
          </div>

          <div className="rounded-2xl bg-white/10 p-6">
            <p className="text-gray-400">
              Pending
            </p>

            <h2 className="mt-2 text-3xl font-bold text-yellow-400">
              {
                customers.filter(
                  (c) =>
                    !c.FollowUpStatus ||
                    c.FollowUpStatus === "Not Contacted"
                ).length
              }
            </h2>
          </div>

        </div>

        <div className="mt-8 rounded-2xl bg-white/10 p-6">

          <h2 className="mb-6 text-2xl font-bold">
            Customer Follow-Ups
          </h2>

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead>
                <tr className="border-b border-white/10">
                  <th className="p-4">Customer</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Property</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">WhatsApp</th>
                </tr>
              </thead>

              <tbody>

                {customers
                  .filter((customer) =>
                    customer.CustomerName
                      ?.toLowerCase()
                      .includes(search.toLowerCase())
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
                        {customer.Phone}
                      </td>

                      <td className="p-4">
                        {customer.InterestedProperty || "-"}
                      </td>

                      <td className="p-4">

                        <select
                          value={
                            customer.FollowUpStatus ||
                            "Not Contacted"
                          }
                          onChange={(e) =>
                            updateFollowUpStatus(
                              customer.id,
                              e.target.value
                            )
                          }
                          className="rounded bg-[#0d1b2a] p-2"
                        >
                          <option>Not Contacted</option>
                          <option>Contacted</option>
                          <option>Followed Up</option>
                          <option>Site Visit Scheduled</option>
                        </select>

                      </td>

                      <td className="p-4">

                        <a
                          href={`https://wa.me/${customer.Phone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-green-600 px-4 py-2 hover:bg-green-500"
                        >
                          WhatsApp
                        </a>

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