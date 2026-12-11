
import { NextResponse } from "next/server";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase";
import { createClient } from "@supabase/supabase-js";
import { authorizeWorkspace } from "@/lib/supabase/server";
import { runNewLeadAutomations } from "@/lib/automation/engine";

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    const accessToken = authorization.slice(7).trim();

    if (!accessToken) {
      return NextResponse.json(
        { success: false, error: "Invalid access token." },
        { status: 401 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON body." },
        { status: 400 }
      );
    }

    const leadId =
      typeof body === "object" && body !== null
        ? (body as { leadId?: unknown }).leadId
        : undefined;

    if (
      typeof leadId !== "number" ||
      !Number.isSafeInteger(leadId) ||
      leadId <= 0
    ) {
      return NextResponse.json(
        { success: false, error: "A valid lead ID is required." },
        { status: 400 }
      );
    }

    // Verify the user's session first.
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
    } = await authClient.auth.getUser(accessToken);

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: "Your session is invalid or expired." },
        { status: 401 }
      );
    }

    // Server-only client for the preliminary workspace lookup.
    const secretKey = process.env.SUPABASE_SECRET_KEY;

    if (!secretKey) {
      throw new Error("Server configuration is incomplete.");
    }

    const lookupClient = createClient(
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

    // Only obtain the workspace ID before membership verification.
    const { data: leadReference, error: referenceError } =
      await lookupClient
        .from("leads")
        .select("id, workspace_id")
        .eq("id", leadId)
        .maybeSingle();

    if (
      referenceError ||
      !leadReference ||
      !leadReference.workspace_id
    ) {
      return NextResponse.json(
        { success: false, error: "Lead not found." },
        { status: 404 }
      );
    }

    // Verify active membership before retrieving lead details.
    const authorizationResult = await authorizeWorkspace(
      authorization,
      leadReference.workspace_id
    );

    if (authorizationResult.user.id !== user.id) {
      return NextResponse.json(
        { success: false, error: "Workspace authorization failed." },
        { status: 403 }
      );
    }

    // Retrieve the lead through the authorized server-side client.
    const { data: lead, error: leadError } =
      await authorizationResult.adminClient
        .from("leads")
        .select(
          "id, workspace_id, Name, Phone, Source, Status, Location, Budget, Assigned_agent, assigned_agent"
        )
        .eq("id", leadId)
        .eq("workspace_id", leadReference.workspace_id)
        .maybeSingle();

    if (leadError || !lead) {
      return NextResponse.json(
        { success: false, error: "Lead not found." },
        { status: 404 }
      );
    }

    const results = await runNewLeadAutomations(
      authorizationResult.adminClient,
      lead,
      user.id,
      lead.workspace_id
    );

    return NextResponse.json({
      success: true,
      message: "Lead automation trigger processed.",
      results,
    });
  } catch (error) {
    console.error(
      "New lead automation API error:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return NextResponse.json(
      { success: false, error: "Automation processing failed." },
      { status: 500 }
    );
  }
}
