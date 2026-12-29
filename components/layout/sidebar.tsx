"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWorkspace } from "@/context/WorkspaceContext";

export default function Sidebar() {
  const pathname = usePathname();
  const {
    memberships,
    activeWorkspace,
    activeWorkspaceId,
    role,
    loading: workspaceLoading,
    switchWorkspace,
    error: workspaceError,
  } = useWorkspace();

  const menuItems = [
    { name: "📊 Dashboard", path: "/login/dashboard" },
    { name: "👥 Leads", path: "/login/leads" },
    { name: "✅ Tasks", path: "/login/tasks" },
    { name: "🏡 Properties", path: "/login/properties" },
    { name: "👨‍💼 Customers", path: "/login/customers" },
    { name: "💬 WhatsApp", path: "/login/whatsapp" },
    { name: "💼 Deals", path: "/login/deals" },
    { name: "🤖 AI Assistant", path: "/login/ai-assistant" },
    { name: "⚡ Automation", path: "/login/automation" },
    { name: "📈 Reports", path: "/login/reports" },
    { name: "⚙️ Settings", path: "/login/settings" },
  ];

  return (
    <aside className="w-72 border-r border-white/10 bg-[#0b1623] p-6 text-white">
      <h1 className="mb-6 text-3xl font-bold">
        S8 <span className="text-blue-400">Automation</span>
      </h1>

      <section className="mb-8 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <label
          htmlFor="s8-workspace-selector"
          className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          Workspace
        </label>

        <select
          id="s8-workspace-selector"
          value={activeWorkspaceId ?? ""}
          disabled={workspaceLoading || memberships.length === 0}
          onChange={(event) => {
            switchWorkspace(event.target.value);
          }}
          className="w-full rounded-xl border border-white/10 bg-[#132337] px-3 py-3 text-sm font-semibold text-white outline-none transition focus:border-blue-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {memberships.length === 0 && (
            <option value="">
              {workspaceLoading ? "Loading workspaces..." : "No workspace available"}
            </option>
          )}

          {memberships.map((membership) => (
            <option
              key={membership.workspace_id}
              value={membership.workspace_id}
              className="bg-[#132337] text-white"
            >
              {membership.workspaces?.name ?? "Workspace"}
            </option>
          ))}
        </select>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-xs text-slate-400">
            {activeWorkspace?.workspace_type ?? "Workspace"}
          </span>

          {role && (
            <span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium capitalize text-blue-300">
              {role.replace(/_/g, " ")}
            </span>
          )}
        </div>

        {workspaceError && (
          <p className="mt-2 text-xs text-red-300" role="alert">
            Unable to refresh workspace information.
          </p>
        )}
      </section>

      <nav className="space-y-3">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            href={item.path}
            className={`block rounded-2xl p-4 transition ${
              pathname === item.path
                ? "bg-blue-600"
                : "hover:bg-white/10"
            }`}
          >
            {item.name}
          </Link>
        ))}
      </nav>
    </aside>
  );
}