"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

export default function ReportsPage() {
  const [leads, setLeads] = useState(0);
  const [customers, setCustomers] = useState(0);
  const [properties, setProperties] = useState(0);
  const [deals, setDeals] = useState(0);

  const [pipelineValue, setPipelineValue] = useState(0);
  const [bookedRevenue, setBookedRevenue] = useState(0);
  const [conversionRate, setConversionRate] = useState(0);

  useEffect(() => {
    fetchReports();
  }, []);

  async function fetchReports() {
    const { count: leadsCount } = await supabase
      .from("leads")
      .select("*", { count: "exact", head: true });

    const { count: customersCount } = await supabase
      .from("customers")
      .select("*", { count: "exact", head: true });

    const { count: propertiesCount } = await supabase
      .from("properties")
      .select("*", { count: "exact", head: true });

    const { count: dealsCount } = await supabase
      .from("deals")
      .select("*", { count: "exact", head: true });

    const { data: dealsData } = await supabase
      .from("deals")
      .select("*");

    let totalPipeline = 0;
    let totalBooked = 0;

    if (dealsData) {
      dealsData.forEach((deal: any) => {
        const value = Number(deal.DealValueNumber || 0);

        totalPipeline += value;

        if (deal.Stage === "Booked") {
          totalBooked += value;
        }
      });
    }

    const rate =
      leadsCount && leadsCount > 0
        ? ((dealsCount || 0) / leadsCount) * 100
        : 0;

    setLeads(leadsCount || 0);
    setCustomers(customersCount || 0);
    setProperties(propertiesCount || 0);
    setDeals(dealsCount || 0);

    setPipelineValue(totalPipeline);
    setBookedRevenue(totalBooked);
    setConversionRate(rate);
  }

  return (
    <div className="min-h-screen bg-[#081120] p-8 text-white">

      <div className="mb-10 flex items-center justify-between">

        <div>
          <h1 className="text-4xl font-bold">
            Reports & Analytics
          </h1>

          <p className="mt-2 text-gray-400">
            Monitor your CRM performance and business insights
          </p>
        </div>

        <button className="rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500">
          Export Report
        </button>

      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">
            Total Leads
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {leads}
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">
            Customers
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {customers}
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">
            Properties
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {properties}
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">
            Deals
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {deals}
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">
            Pipeline Value
          </p>

          <h2 className="mt-2 text-3xl font-bold text-cyan-400">
            ₹{pipelineValue.toLocaleString("en-IN")}
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">
            Booked Revenue
          </p>

          <h2 className="mt-2 text-3xl font-bold text-green-400">
            ₹{bookedRevenue.toLocaleString("en-IN")}
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">
            Conversion Rate
          </p>

          <h2 className="mt-2 text-3xl font-bold text-yellow-400">
            {conversionRate.toFixed(1)}%
          </h2>
        </div>

        <div className="rounded-2xl bg-white/10 p-6">
          <p className="text-gray-400">
            Business Health
          </p>

          <h2 className="mt-2 text-3xl font-bold text-purple-400">
            Excellent
          </h2>
        </div>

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
                ₹{pipelineValue.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="flex justify-between rounded-xl bg-[#132238] p-4">
              <span>Booked Revenue</span>
              <span className="font-bold text-green-400">
                ₹{bookedRevenue.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="flex justify-between rounded-xl bg-[#132238] p-4">
              <span>Conversion Rate</span>
              <span className="font-bold text-yellow-400">
                {conversionRate.toFixed(1)}%
              </span>
            </div>

          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
          <h2 className="mb-4 text-2xl font-bold">
            CRM Summary
          </h2>

          <div className="space-y-4">

            <div className="flex justify-between rounded-xl bg-[#132238] p-4">
              <span>Total Leads</span>
              <span className="font-bold">{leads}</span>
            </div>

            <div className="flex justify-between rounded-xl bg-[#132238] p-4">
              <span>Total Customers</span>
              <span className="font-bold">{customers}</span>
            </div>

            <div className="flex justify-between rounded-xl bg-[#132238] p-4">
              <span>Total Properties</span>
              <span className="font-bold">{properties}</span>
            </div>

            <div className="flex justify-between rounded-xl bg-[#132238] p-4">
              <span>Total Deals</span>
              <span className="font-bold">{deals}</span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}