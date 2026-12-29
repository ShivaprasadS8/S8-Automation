import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl, supabaseAnonKey } from "@/lib/supabase";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function authorizeWorkspace(
  authorization: string | null,
  workspaceId: string
) {
  if (!authorization?.startsWith("Bearer ")) {
    throw new Error("AUTH_REQUIRED");
  }

  const token = authorization.slice(7).trim();

  if (!token || !UUID_REGEX.test(workspaceId)) {
    throw new Error("INVALID_REQUEST");
  }

  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!secretKey) {
    throw new Error("SERVER_CONFIGURATION_ERROR");
  }

  const authClient = createClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }
  );

  const {
    data: { user },
    error: authError,
  } = await authClient.auth.getUser(token);

  if (authError || !user) {
    throw new Error("INVALID_SESSION");
  }

  const adminClient = createClient(
    supabaseUrl,
    secretKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }
  );

  const {
    data: membership,
    error: membershipError,
  } = await adminClient
    .from("workspace_members")
    .select("workspace_id, role, status")
    .eq("user_id", user.id)
    .eq("workspace_id", workspaceId)
    .eq("status", "active")
    .maybeSingle();

  if (membershipError) {
    throw new Error("MEMBERSHIP_LOOKUP_FAILED");
  }

  if (!membership) {
    throw new Error("WORKSPACE_ACCESS_DENIED");
  }

  return {
    user,
    membership,
    adminClient,
  };
}