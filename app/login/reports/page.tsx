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
        const value = Number(
          deal.DealValueNumber || 0
        );

        totalPipeline += value;

        if (deal.Stage === "Booked") {
          totalBooked += value;
        }
      });
    }

    setLeads(leadsCount || 0);
    setCustomers(customersCount || 0);
    setProperties(propertiesCount || 0);
    setDeals(dealsCount || 0);

    setPipelineValue(totalPipeline);
    setBookedRevenue(totalBooked);
  }

  return (
    <div className="min-h-screen bg-[#081120] p-8 text-white">

      <h1 className="mb-8 text-4xl font-bold">
        Reports Dashboard
      </h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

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

      </div>

    </div>
  );
}