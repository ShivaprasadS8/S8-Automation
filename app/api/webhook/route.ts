import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "@/lib/supabase";
import { runNewLeadAutomations } from "@/lib/automation/engine";
import { checkApiRateLimit } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const INTERNAL_WORKSPACE_ID = "9fb8534e-3f78-421d-a695-bb64e430e18a";
const INTERNAL_OWNER_ID = "72f73a79-307f-4921-9a17-f3c0cce510e8";
const MAX_BODY_BYTES = 8192;

const ALLOWED_HOSTNAMES = [
  "s8automation.com",
  "www.s8automation.com",
];

const ALLOWED_PROJECTS = [
  "Luxury Villa",
  "Premium Apartment",
  "Farm House",
  "Commercial Property",
];

async function readBodyWithLimit(
  req: Request,
  maxBytes: number
): Promise<{ body: string; tooLarge: boolean }> {
  if (!req.body) {
    return { body: "", tooLarge: false };
  }

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;

      totalBytes += value.byteLength;

      if (totalBytes > maxBytes) {
        await reader.cancel();
        return { body: "", tooLarge: true };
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

  return {
    body: new TextDecoder().decode(combined),
    tooLarge: false,
  };
}

function jsonError(message: string, status: number) {
  return NextResponse.json({ success: false, error: message }, { status });
}

async function verifyTurnstile(token: string, secret: string) {
  const formData = new URLSearchParams({
    secret,
    response: token,
  });

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    }
  );

  if (!response.ok) {
    throw new Error("Turnstile verification service unavailable.");
  }

  return response.json() as Promise<{
    success: boolean;
    hostname?: string;
    action?: string;
    "error-codes"?: string[];
  }>;
}

export async function POST(req: Request) {
  try {
    const origin = req.headers.get("origin");
    const host = req.headers.get("host");

    if (!origin || !host) {
      return jsonError("Invalid request origin.", 403);
    }

    let originUrl: URL;

    try {
      originUrl = new URL(origin);
    } catch {
      return jsonError("Invalid request origin.", 403);
    }

    if (
      originUrl.host !== host ||
      !["http:", "https:"].includes(originUrl.protocol) ||
      (process.env.NODE_ENV === "production" && originUrl.protocol !== "https:")
    ) {
      return jsonError("Invalid request origin.", 403);
    }

    if (
      process.env.NODE_ENV === "production" &&
      !ALLOWED_HOSTNAMES.includes(host.toLowerCase())
    ) {
      return jsonError("Invalid request host.", 403);
    }

    if (!req.headers.get("content-type")?.includes("application/json")) {
      return jsonError("Content-Type must be application/json.", 415);
    }

    const contentLengthHeader = req.headers.get("content-length");

    if (contentLengthHeader !== null) {
      if (!/^\d+$/.test(contentLengthHeader)) {
        return jsonError("Invalid Content-Length header.", 400);
      }

      if (Number(contentLengthHeader) > MAX_BODY_BYTES) {
        return jsonError("Request body is too large.", 413);
      }
    }

    const boundedBody = await readBodyWithLimit(req, MAX_BODY_BYTES);

    if (boundedBody.tooLarge) {
      return jsonError("Request body is too large.", 413);
    }

    const rawBody = boundedBody.body;

    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return jsonError("Invalid JSON request.", 400);
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonError("Invalid request data.", 400);
    }

    const input = body as Record<string, unknown>;

    const name = typeof input.name === "string" ? input.name.trim() : "";
    const phone = typeof input.phone === "string" ? input.phone.trim() : "";
    const project =
      typeof input.project === "string" ? input.project.trim() : "";
    const turnstileToken =
      typeof input.turnstileToken === "string"
        ? input.turnstileToken.trim()
        : "";
    const submissionId =
      typeof input.submissionId === "string"
        ? input.submissionId.trim()
        : "";

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(submissionId)
    ) {
      return jsonError("Invalid submission. Please refresh and try again.", 400);
    }

    if (
      name.length < 2 ||
      name.length > 100 ||
      /[\u0000-\u001F\u007F]/.test(name)
    ) {
      return jsonError("Please enter a valid name.", 400);
    }

    const digits = phone.replace(/[\s()+-]/g, "");

    if (!/^\d{8,15}$/.test(digits)) {
      return jsonError("Please enter a valid phone number.", 400);
    }

    if (!ALLOWED_PROJECTS.includes(project)) {
      return jsonError("Please select a valid project.", 400);
    }

    if (!turnstileToken || turnstileToken.length > 2048) {
      return jsonError("Please complete the security verification.", 403);
    }

    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;

    if (!turnstileSecret) {
      console.error("Turnstile server configuration is missing.");
      return jsonError("Service temporarily unavailable.", 503);
    }

    let verification;

    try {
      verification = await verifyTurnstile(
        turnstileToken,
        turnstileSecret
      );
    } catch {
      console.error("Turnstile verification service failed.");
      return jsonError(
        "Security verification temporarily unavailable.",
        503
      );
    }

    // Development-only Cloudflare test credentials.
    const hostname = verification.hostname?.toLowerCase();
    const isDevelopment = process.env.NODE_ENV === "development";

    const isCloudflareTestResponse =
      isDevelopment &&
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ===
        "1x00000000000000000000AA" &&
      turnstileSecret === "1x0000000000000000000000000000000AA" &&
      hostname === "example.com" &&
      verification.action === undefined;

    // Strict production verification.
    const isProductionResponse =
      process.env.NODE_ENV === "production" &&
      ALLOWED_HOSTNAMES.includes(hostname || "") &&
      verification.action === "lead_form";

    if (
      !verification.success ||
      (!isCloudflareTestResponse && !isProductionResponse)
    ) {
      return jsonError(
        "Security verification failed. Please try again.",
        403
      );
    }

    const secretKey = process.env.SUPABASE_SECRET_KEY;

    if (!secretKey) {
      console.error("Webhook server configuration is missing.");
      return jsonError("Service temporarily unavailable.", 503);
    }

    const adminClient = createClient(supabaseUrl, secretKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const rateLimit = await checkApiRateLimit(adminClient, {
      routeKey: "s8_public_lead_webhook",
      identifier: `phone:${digits}`,
      limit: 5,
      windowSeconds: 600,
    });

    if (!rateLimit) {
      return NextResponse.json(
        { success: false, error: "Service temporarily unavailable." },
        {
          status: 503,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many submissions. Please try again later." },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
            "Retry-After": String(rateLimit.retryAfterSeconds),
            "X-RateLimit-Limit": "5",
            "X-RateLimit-Remaining": "0",
          },
        }
      );
    }

    const leadSelect =
      "id, workspace_id, Name, Phone, Source, Status, Location, Budget, Assigned_agent, assigned_agent";

    const { data: insertedLead, error: insertError } = await adminClient
      .from("leads")
      .insert({
        submission_id: submissionId,
        Name: name,
        Phone: phone,
        Location: project,
        Source: "Website",
        Status: "New",
        user_id: INTERNAL_OWNER_ID,
        workspace_id: INTERNAL_WORKSPACE_ID,
      })
      .select(leadSelect)
      .single();

    let data = insertedLead;
    let isDuplicate = false;

    if (insertError?.code === "23505") {
      const { data: existingLead, error: lookupError } = await adminClient
        .from("leads")
        .select(leadSelect)
        .eq("submission_id", submissionId)
        .eq("workspace_id", INTERNAL_WORKSPACE_ID)
        .maybeSingle();

      if (lookupError || !existingLead) {
        console.error(
          "Duplicate lead lookup failed:",
          lookupError?.code
        );
        return jsonError(
          "Unable to verify your previous request. Please try again.",
          500
        );
      }

      data = existingLead;
      isDuplicate = true;
    } else if (insertError || !insertedLead) {
      console.error("Public lead submission failed:", insertError?.code);
      return jsonError(
        "Unable to save your request. Please try again.",
        500
      );
    }

    if (!data) {
      console.error("Public lead submission returned no lead data.");
      return jsonError(
        "Unable to save your request. Please try again.",
        500
      );
    }

    let automationResults = null;
    let automationStatus = "processed";

    if (isDuplicate) {
      automationStatus = "duplicate_skipped";
    } else {
      try {
        automationResults = await runNewLeadAutomations(
          adminClient,
          data,
          INTERNAL_OWNER_ID,
          INTERNAL_WORKSPACE_ID
        );

        if (automationResults.some((item) => item.status === "failed")) {
          automationStatus = "failed";
        }
      } catch (automationError) {
        automationStatus = "failed";
        console.error(
          "Website lead automation failed:",
          automationError instanceof Error
            ? automationError.message
            : "Unknown error"
        );
      }
    }

    return NextResponse.json(
      {
        success: true,
        leadId: data.id,
        automationStatus,
        automationResults,
      },
      { status: isDuplicate ? 200 : 201 }
    );
  } catch {
    console.error("Unexpected public lead submission error.");
    return jsonError("Something went wrong. Please try again.", 500);
  }
}

export async function GET() {
  return NextResponse.json({ message: "Webhook API running" });
}
