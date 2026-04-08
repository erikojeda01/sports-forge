ALTER TABLE public.user_bets
  ADD COLUMN IF NOT EXISTS game text,
  ADD COLUMN IF NOT EXISTS team text,
  ADD COLUMN IF NOT EXISTS implied_pct double precision,
  ADD COLUMN IF NOT EXISTS model_pct double precision,
  ADD COLUMN IF NOT EXISTS edge_pct double precision,
  ADD COLUMN IF NOT EXISTS tier text,
  ADD COLUMN IF NOT EXISTS closing_line double precision,
  ADD COLUMN IF NOT EXISTS clv double precision,
  ADD COLUMN IF NOT EXISTS created_at timestamp with time zone DEFAULT now();