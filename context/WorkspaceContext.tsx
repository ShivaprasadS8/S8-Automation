
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import { supabase } from "@/lib/supabase";

interface Workspace {
  id: string;
  name: string;
  slug: string;
  workspace_type: string;
}

interface WorkspaceMembership {
  workspace_id: string;
  role: string;
  status: string;
  workspaces: Workspace | Workspace[] | null;
}

interface WorkspaceContextType {
  memberships: WorkspaceMembership[];
  activeWorkspace: Workspace | null;
  role: string | null;
  loading: boolean;
  error: string | null;
  refreshWorkspaces: () => Promise<void>;
}

const WorkspaceContext =
  createContext<WorkspaceContextType | undefined>(undefined);

export function WorkspaceProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [memberships, setMemberships] =
    useState<WorkspaceMembership[]>([]);
  const [activeWorkspace, setActiveWorkspace] =
    useState<Workspace | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refreshWorkspaces() {
    setLoading(true);
    setError(null);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session) {
        setMemberships([]);
        setActiveWorkspace(null);
        setRole(null);
        return;
      }

      const response = await fetch("/api/workspace", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to load workspaces"
        );
      }

      const items: WorkspaceMembership[] =
        result.memberships ?? [];

      setMemberships(items);

      // Initially select the user's first active membership.
      const selected = items[0];
      const workspace = selected?.workspaces;

      setActiveWorkspace(
        Array.isArray(workspace)
          ? workspace[0] ?? null
          : workspace ?? null
      );

      setRole(selected?.role ?? null);
    } catch (err) {
      console.error("Workspace loading failed:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load workspaces"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refreshWorkspaces();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void refreshWorkspaces();
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        memberships,
        activeWorkspace,
        role,
        loading,
        error,
        refreshWorkspaces,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error(
      "useWorkspace must be used inside WorkspaceProvider"
    );
  }

  return context;
}
