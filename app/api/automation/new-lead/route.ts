
import { NextResponse } from "next/server";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase";
import { createClient } from "@supabase/supabase-js";
import { authorizeWorkspace } from "@/lib/supabase/server";
import { runNewLeadAutomations } from "@/lib/automation/engine";
import { checkApiRateLimit } from "@/lib/security/rate-limit";

const MAX_BODY_BYTES = 4_096;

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

    const contentLengthHeader = request.headers.get("content-length");

    if (contentLengthHeader !== null) {
      if (!/^\d+$/.test(contentLengthHeader)) {
        return NextResponse.json(
          { success: false, error: "Invalid Content-Length header." },
          { status: 400 }
        );
      }

      if (Number(contentLengthHeader) > MAX_BODY_BYTES) {
        return NextResponse.json(
          { success: false, error: "Request is too large." },
          { status: 413 }
        );
      }
    }

    if (!request.body) {
      return NextResponse.json(
        { success: false, error: "Request body is required." },
        { status: 400 }
      );
    }

    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value) continue;

        totalBytes += value.byteLength;

        if (totalBytes > MAX_BODY_BYTES) {
          await reader.cancel();
          return NextResponse.json(
            { success: false, error: "Request is too large." },
            { status: 413 }
          );
        }

        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }

    const combined = new Uint8Array(totalBytes);
    let offset = 0;

    for (const chunk of chunks) {
      combined.set(chunk, offset);
      offset += chunk.byteLength;
    }

    const rawBody = new TextDecoder().decode(combined);

    let body: unknown;

    try {
      body = JSON.parse(rawBody);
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

    // Preliminary lookup uses the authenticated user's JWT and RLS.
    const userScopedClient = createClient(
      supabaseUrl,
      supabaseAnonKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
        global: {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      }
    );

    const { data: leadReference, error: referenceError } =
      await userScopedClient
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

    const allowedRoles = ["company_owner", "company_admin", "manager"];

    if (!allowedRoles.includes(authorizationResult.membership.role)) {
      return NextResponse.json(
        { success: false, error: "You do not have permission to trigger workspace automations." },
        { status: 403 }
      );
    }

    // Enforce a per-user, per-workspace automation API limit.
    const rateLimit = await checkApiRateLimit(
      authorizationResult.adminClient,
      {
        routeKey: "s8_new_lead_automation",
        identifier: `${user.id}:${leadReference.workspace_id}`,
        limit: 30,
        windowSeconds: 60,
      }
    );

    if (!rateLimit) {
      return NextResponse.json(
        { success: false, error: "Automation service temporarily unavailable." },
        {
          status: 503,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many automation requests. Please try again shortly." },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
            "Retry-After": String(rateLimit.retryAfterSeconds),
            "X-RateLimit-Limit": "30",
            "X-RateLimit-Remaining": "0",
          },
        }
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
