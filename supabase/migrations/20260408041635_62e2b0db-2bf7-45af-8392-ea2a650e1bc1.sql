
-- Bankroll settings table
CREATE TABLE public.bankroll_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  starting_bankroll DOUBLE PRECISION NOT NULL DEFAULT 1000,
  current_bankroll DOUBLE PRECISION NOT NULL DEFAULT 1000,
  unit_size DOUBLE PRECISION NOT NULL DEFAULT 10,
  max_units_per_day DOUBLE PRECISION NOT NULL DEFAULT 5,
  max_units_per_bet DOUBLE PRECISION NOT NULL DEFAULT 1,
  risk_override BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.bankroll_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bankroll" ON public.bankroll_settings
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own bankroll" ON public.bankroll_settings
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own bankroll" ON public.bankroll_settings
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Add bankroll columns to user_bets
ALTER TABLE public.user_bets
  ADD COLUMN IF NOT EXISTS unit_amount DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS dollar_amount DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS profit DOUBLE PRECISION;
