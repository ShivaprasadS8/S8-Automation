import "server-only";

import { createHmac } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

interface RateLimitOptions {
  routeKey: string;
  identifier: string;
  limit: number;
  windowSeconds: number;
}

interface RateLimitResult {
  allowed: boolean;
  requestCount: number;
  remaining: number;
  resetAt: string;
  retryAfterSeconds: number;
}

export async function checkApiRateLimit(
  adminClient: SupabaseClient,
  options: RateLimitOptions
): Promise<RateLimitResult | null> {
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (
    !secretKey ||
    !options.identifier ||
    !options.routeKey ||
    !Number.isInteger(options.limit) ||
    !Number.isInteger(options.windowSeconds)
  ) {
    console.error("[S8 Rate Limit] Invalid configuration.");
    return null;
  }

  try {
    const identifierHash = createHmac("sha256", secretKey)
      .update(options.identifier)
      .digest("hex");

    const { data, error } = await adminClient.rpc(
      "check_api_rate_limit",
      {
        p_route_key: options.routeKey,
        p_identifier_hash: identifierHash,
        p_limit: options.limit,
        p_window_seconds: options.windowSeconds,
      }
    );

    if (error || !data || data.length !== 1) {
      console.error("[S8 Rate Limit] Database check failed.", {
        code: error?.code ?? "INVALID_RESPONSE",
      });
      return null;
    }

    const result = data[0];

    return {
      allowed: result.allowed,
      requestCount: result.request_count,
      remaining: result.remaining,
      resetAt: result.reset_at,
      retryAfterSeconds: result.retry_after_seconds,
    };
  } catch {
    console.error("[S8 Rate Limit] Unexpected check failure.");
    return null;
  }
}
