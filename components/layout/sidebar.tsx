"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    {
      name: "📊 Dashboard",
      path: "/login/dashboard",
    },
    {
      name: "👥 Leads",
      path: "/login/leads",
    },
    {
      name: "🏡 Properties",
      path: "/login/properties",
    },
    {
      name: "👨‍💼 Customers",
      path: "/login/customers",
    },
    {
      name: "💬 WhatsApp",
      path: "/login/whatsapp",
    },
    {
      name: "💼 Deals",
      path: "/login/deals",
    },
    {
      name: "🤖 AI Assistant",
      path: "/login/ai-assistant",
    },
    {
      name: "📈 Reports",
      path: "/login/reports",
    },
    {
      name: "⚙️ Settings",
      path: "/login/settings",
    },
  ];

  return (
    <aside className="w-72 border-r border-white/10 bg-[#0b1623] p-6 text-white">
      <h1 className="mb-10 text-3xl font-bold">
        S8 <span className="text-blue-400">Automation</span>
      </h1>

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