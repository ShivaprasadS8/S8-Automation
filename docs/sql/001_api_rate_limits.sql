-- S8 AUTOMATION
-- Migration: Shared API rate limiting
-- Access: service_role only
-- Counters use atomic PostgreSQL UPSERT operations.

CREATE TABLE IF NOT EXISTS public.api_rate_limits (
    route_key text NOT NULL,
    identifier_hash text NOT NULL,
    window_start timestamptz NOT NULL,
    request_count integer NOT NULL DEFAULT 0,
    CONSTRAINT api_rate_limits_pkey
        PRIMARY KEY (route_key, identifier_hash, window_start),
    CONSTRAINT api_rate_limits_count_positive
        CHECK (request_count > 0)
);

CREATE INDEX IF NOT EXISTS api_rate_limits_window_idx
    ON public.api_rate_limits (window_start);

ALTER TABLE public.api_rate_limits ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.api_rate_limits
    FROM PUBLIC, anon, authenticated;

GRANT ALL ON TABLE public.api_rate_limits TO service_role;

CREATE OR REPLACE FUNCTION public.check_api_rate_limit(
    p_route_key text,
    p_identifier_hash text,
    p_limit integer,
    p_window_seconds integer
)
RETURNS TABLE (
    allowed boolean,
    request_count integer,
    remaining integer,
    reset_at timestamptz,
    retry_after_seconds integer
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
    v_now timestamptz;
    v_window_start timestamptz;
    v_reset_at timestamptz;
    v_count integer;
BEGIN
    IF p_route_key IS NULL
       OR length(p_route_key) < 1
       OR length(p_route_key) > 64
       OR p_identifier_hash IS NULL
       OR p_identifier_hash !~ '^[0-9a-f]{64}$'
       OR p_limit IS NULL
       OR p_limit < 1
       OR p_limit > 10000
       OR p_window_seconds IS NULL
       OR p_window_seconds < 1
       OR p_window_seconds > 86400
    THEN
        RAISE EXCEPTION 'Invalid rate limit parameters';
    END IF;

    v_now := pg_catalog.clock_timestamp();

    v_window_start :=
        pg_catalog.to_timestamp(
            floor(extract(epoch FROM v_now) / p_window_seconds)
            * p_window_seconds
        );

    v_reset_at :=
        v_window_start + (p_window_seconds * interval '1 second');

    INSERT INTO public.api_rate_limits AS current_limit (
        route_key,
        identifier_hash,
        window_start,
        request_count
    )
    VALUES (
        p_route_key,
        p_identifier_hash,
        v_window_start,
        1
    )
    ON CONFLICT (route_key, identifier_hash, window_start)
    DO UPDATE SET
        request_count = current_limit.request_count + 1
    RETURNING current_limit.request_count INTO v_count;

    -- Opportunistic cleanup: at most one transaction every five minutes.
    IF mod(floor(extract(epoch FROM v_now))::bigint, 300) = 0
       AND pg_catalog.pg_try_advisory_xact_lock(8312042026)
    THEN
        DELETE FROM public.api_rate_limits
        WHERE window_start < v_now - interval '48 hours';
    END IF;

    RETURN QUERY
    SELECT
        v_count <= p_limit,
        v_count,
        greatest(p_limit - v_count, 0),
        v_reset_at,
        greatest(
            0,
            ceil(extract(epoch FROM (v_reset_at - v_now)))::integer
        );
END;
$function$;

REVOKE ALL ON FUNCTION public.check_api_rate_limit(
    text, text, integer, integer
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.check_api_rate_limit(
    text, text, integer, integer
) TO service_role;
