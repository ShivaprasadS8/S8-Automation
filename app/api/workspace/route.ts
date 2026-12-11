
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl, supabaseAnonKey } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");
    const token = authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : null;

    if (!token) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const secretKey = process.env.SUPABASE_SECRET_KEY;

    if (!secretKey) {
      console.error("SUPABASE_SECRET_KEY is not configured");

      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    const authClient = createClient(
      supabaseUrl,
      supabaseAnonKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: "Invalid or expired session" },
        { status: 401 }
      );
    }

    const adminClient = createClient(
      supabaseUrl,
      secretKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    const { data: memberships, error } = await adminClient
      .from("workspace_members")
      .select(`
        workspace_id,
        role,
        status,
        workspaces (
          id,
          name,
          slug,
          workspace_type
        )
      `)
      .eq("user_id", user.id)
      .eq("status", "active");

    if (error) {
      console.error("Workspace lookup failed:", error.message);

      return NextResponse.json(
        { error: "Unable to load workspaces" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { memberships: memberships ?? [] },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("Workspace API error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
