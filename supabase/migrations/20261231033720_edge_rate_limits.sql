CREATE TABLE IF NOT EXISTS public.edge_rate_limits (
  bucket text PRIMARY KEY,
  window_started_at timestamptz NOT NULL DEFAULT now(),
  attempts integer NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS edge_rate_limits_window_idx
  ON public.edge_rate_limits (window_started_at);

ALTER TABLE public.edge_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.edge_rate_limits FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.consume_edge_rate_limit(
  p_bucket text,
  p_limit integer,
  p_window_seconds integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_attempts integer;
BEGIN
  IF auth.role() <> 'service_role' THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;

  IF p_limit <= 0 OR p_window_seconds <= 0 THEN
    RETURN false;
  END IF;

  INSERT INTO public.edge_rate_limits(bucket, window_started_at, attempts)
  VALUES (p_bucket, now(), 1)
  ON CONFLICT (bucket) DO UPDATE SET
    attempts = CASE
      WHEN edge_rate_limits.window_started_at < now() - make_interval(secs => p_window_seconds)
      THEN 1
      ELSE edge_rate_limits.attempts + 1
    END,
    window_started_at = CASE
      WHEN edge_rate_limits.window_started_at < now() - make_interval(secs => p_window_seconds)
      THEN now()
      ELSE edge_rate_limits.window_started_at
    END
  RETURNING attempts INTO v_attempts;

  DELETE FROM public.edge_rate_limits
  WHERE window_started_at < now() - interval '24 hours';

  RETURN v_attempts <= p_limit;
END;
$$;

CREATE OR REPLACE FUNCTION public.reset_edge_rate_limit(p_bucket text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF auth.role() <> 'service_role' THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;

  DELETE FROM public.edge_rate_limits WHERE bucket = p_bucket;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_edge_rate_limit(text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_edge_rate_limit(text, integer, integer) TO service_role;

REVOKE ALL ON FUNCTION public.reset_edge_rate_limit(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reset_edge_rate_limit(text) TO service_role;