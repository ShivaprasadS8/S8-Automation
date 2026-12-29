"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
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
  workspaces: Workspace | null;
}

interface WorkspaceContextType {
  memberships: WorkspaceMembership[];
  activeWorkspace: Workspace | null;
  activeWorkspaceId: string | null;
  role: string | null;
  loading: boolean;
  error: string | null;
  switchWorkspace: (workspaceId: string) => boolean;
  refreshWorkspaces: () => Promise<void>;
}

const STORAGE_KEY = "s8_active_workspace_id";

const WorkspaceContext =
  createContext<WorkspaceContextType | undefined>(undefined);

function normalizeWorkspace(
  value: Workspace | Workspace[] | null | undefined
): Workspace | null {
  const workspace = Array.isArray(value) ? value[0] : value;

  if (
    !workspace ||
    typeof workspace.id !== "string" ||
    typeof workspace.name !== "string" ||
    typeof workspace.slug !== "string" ||
    typeof workspace.workspace_type !== "string"
  ) {
    return null;
  }

  return workspace;
}

export function WorkspaceProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [memberships, setMemberships] =
    useState<WorkspaceMembership[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceId] =
    useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeWorkspaceIdRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);

  const updateActiveWorkspaceId = useCallback(
    (workspaceId: string | null) => {
      activeWorkspaceIdRef.current = workspaceId;
      setActiveWorkspaceId(workspaceId);
    },
    []
  );

  const clearWorkspaceState = useCallback(() => {
    requestIdRef.current += 1;
    setMemberships([]);
    updateActiveWorkspaceId(null);
    setError(null);

    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage may be unavailable; authorization never depends on it.
    }
  }, [updateActiveWorkspaceId]);

  const loadWorkspaces = useCallback(async (accessToken?: string) => {
    const requestId = ++requestIdRef.current;

    setLoading(true);
    setError(null);

    try {
      let token = accessToken;

      if (!token) {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (requestId !== requestIdRef.current) return;

        if (sessionError || !session) {
          clearWorkspaceState();
          setLoading(false);
          return;
        }

        token = session.access_token;
      }

      const response = await fetch("/api/workspace", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (requestId !== requestIdRef.current) return;

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to load workspaces"
        );
      }

      if (!Array.isArray(result.memberships)) {
        throw new Error("Invalid workspace response");
      }

      const items: WorkspaceMembership[] =
        result.memberships
          .map((item: WorkspaceMembership) => ({
            workspace_id: item.workspace_id,
            role: item.role,
            status: item.status,
            workspaces: normalizeWorkspace(item.workspaces),
          }))
          .filter(
            (item: WorkspaceMembership) =>
              item.status === "active" &&
              typeof item.workspace_id === "string" &&
              typeof item.role === "string" &&
              item.workspaces?.id === item.workspace_id
          );

      if (requestId !== requestIdRef.current) return;

      const currentId = activeWorkspaceIdRef.current;
      let storedId: string | null = null;

      try {
        storedId = window.localStorage.getItem(STORAGE_KEY);
      } catch {
        // Continue with in-memory selection.
      }

      const selectedId =
        items.find((item) => item.workspace_id === currentId)
          ?.workspace_id ??
        items.find((item) => item.workspace_id === storedId)
          ?.workspace_id ??
        items[0]?.workspace_id ??
        null;

      setMemberships(items);
      updateActiveWorkspaceId(selectedId);

      try {
        if (selectedId) {
          window.localStorage.setItem(STORAGE_KEY, selectedId);
        } else {
          window.localStorage.removeItem(STORAGE_KEY);
        }
      } catch {
        // Storage is only a preference, never an authorization source.
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      console.error("Workspace loading failed:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load workspaces"
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [clearWorkspaceState, updateActiveWorkspaceId]);

  const refreshWorkspaces = useCallback(async () => {
    await loadWorkspaces();
  }, [loadWorkspaces]);

  function switchWorkspace(workspaceId: string): boolean {
    const membership = memberships.find(
      (item) =>
        item.workspace_id === workspaceId &&
        item.status === "active" &&
        item.workspaces?.id === workspaceId
    );

    if (!membership) {
      return false;
    }

    updateActiveWorkspaceId(workspaceId);
    setError(null);

    try {
      window.localStorage.setItem(STORAGE_KEY, workspaceId);
    } catch {
      // Switching still works for the current session.
    }

    return true;
  }

  const activeMembership =
    memberships.find(
      (item) => item.workspace_id === activeWorkspaceId
    ) ?? null;

  const activeWorkspace = activeMembership?.workspaces ?? null;
  const role = activeMembership?.role ?? null;

  useEffect(() => {
    void refreshWorkspaces();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        clearWorkspaceState();
        setLoading(false);
        return;
      }

      void loadWorkspaces(session.access_token);
    });

    return () => {
      requestIdRef.current += 1;
      subscription.unsubscribe();
    };
  }, [clearWorkspaceState, loadWorkspaces, refreshWorkspaces]);

  return (
    <WorkspaceContext.Provider
      value={{
        memberships,
        activeWorkspace,
        activeWorkspaceId,
        role,
        loading,
        error,
        switchWorkspace,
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
