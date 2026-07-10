"use client";

import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function SettingsPage() {
  const router = useRouter();

  async function handleLogout() {
    const confirmed = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmed) return;

    await supabase.auth.signOut();

    router.replace("/");
  }

  return (
    <div className="min-h-screen bg-[#081120] text-white">

      <main className="p-8">

        <div className="mb-10">
          <h1 className="text-4xl font-bold">
            ⚙️ Settings
          </h1>

          <p className="mt-2 text-gray-400">
            Manage your CRM preferences and account settings
          </p>
        </div>

        <div className="grid gap-6">

          <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
            <h2 className="mb-6 text-2xl font-bold">
              Company Information
            </h2>

            <div className="space-y-4">
              <input
                type="text"
                placeholder="Company Name"
                className="w-full rounded-xl bg-[#132238] p-4 outline-none"
              />

              <input
                type="email"
                placeholder="Company Email"
                className="w-full rounded-xl bg-[#132238] p-4 outline-none"
              />

              <input
                type="text"
                placeholder="Phone Number"
                className="w-full rounded-xl bg-[#132238] p-4 outline-none"
              />
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
            <h2 className="mb-6 text-2xl font-bold">
              Notification Settings
            </h2>

            <div className="space-y-4">

              <div className="rounded-xl bg-[#132238] p-4">
                ✅ Email Notifications
              </div>

              <div className="rounded-xl bg-[#132238] p-4">
                ✅ WhatsApp Alerts
              </div>

              <div className="rounded-xl bg-[#132238] p-4">
                ✅ Lead Assignment Alerts
              </div>

            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
            <h2 className="mb-6 text-2xl font-bold">
              Security
            </h2>

            <div className="space-y-4">

              <button className="rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500">
                Change Password
              </button>

              <button
                onClick={handleLogout}
                className="rounded-xl bg-red-600 px-6 py-3 font-semibold hover:bg-red-500"
              >
                Logout
              </button>

            </div>
          </div>

        </div>

      </main>

    </div>
  );
}