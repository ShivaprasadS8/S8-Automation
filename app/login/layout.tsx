
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { WorkspaceProvider } from "@/context/WorkspaceContext";
import Sidebar from "../../components/layout/sidebar";

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/");
        return;
      }

      setLoading(false);
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        router.replace("/");
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#081120] text-white">
        Loading...
      </div>
    );
  }

  return (
    <WorkspaceProvider>
      <div className="flex min-h-screen bg-[#081120]">
        <Sidebar />

        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </WorkspaceProvider>
  );
}
