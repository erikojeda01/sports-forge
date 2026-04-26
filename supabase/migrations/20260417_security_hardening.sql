-- ============================================================
-- SECURITY HARDENING MIGRATION
-- Fixes all RLS gaps found in security audit
-- Run in Supabase SQL Editor: Dashboard → SQL Editor → Paste → Run
-- ============================================================

-- ─── 1. Fix line_discrepancies: remove anon access ───

DROP POLICY IF EXISTS "Allow public read on line_discrepancies" ON public.line_discrepancies;

CREATE POLICY "Authenticated users can read line discrepancies"
  ON public.line_discrepancies FOR SELECT
  TO authenticated
  USING (true);

-- ─── 2. Fix games table: remove anon, keep auth-only ───

DROP POLICY IF EXISTS "Allow public read on games" ON public.games;

CREATE POLICY "Authenticated users can read games"
  ON public.games FOR SELECT
  TO authenticated
  USING (true);

-- ─── 3. Fix plays table: remove anon, keep auth-only ───

DROP POLICY IF EXISTS "Allow public read on plays" ON public.plays;

CREATE POLICY "Authenticated users can read plays"
  ON public.plays FOR SELECT
  TO authenticated
  USING (true);

-- ─── 4. Ensure RLS is enabled on ALL tables ───
-- (Some older tables may not have RLS enabled at all)

ALTER TABLE IF EXISTS public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.plays ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.line_discrepancies ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.user_bets ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.performance_snapshots ENABLE ROW LEVEL SECURITY;

-- ─── 5. Add delete policies for user data (users can delete own data) ───

CREATE POLICY "Users can delete own bets"
  ON public.user_bets FOR DELETE
  TO authenticated
  USING ((auth.uid())::text = user_id);

CREATE POLICY "Users can delete own snapshots"
  ON public.performance_snapshots FOR DELETE
  TO authenticated
  USING ((auth.uid())::text = user_id);

-- ─── 6. Add service role full access on key tables ───
-- (Needed for edge functions that write data)

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Service role manages games' AND tablename = 'games') THEN
    CREATE POLICY "Service role manages games"
      ON public.games FOR ALL
      TO service_role
      USING (true) WITH CHECK (true);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Service role manages plays' AND tablename = 'plays') THEN
    CREATE POLICY "Service role manages plays"
      ON public.plays FOR ALL
      TO service_role
      USING (true) WITH CHECK (true);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Service role manages line_discrepancies' AND tablename = 'line_discrepancies') THEN
    CREATE POLICY "Service role manages line_discrepancies"
      ON public.line_discrepancies FOR ALL
      TO service_role
      USING (true) WITH CHECK (true);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Service role manages user_bets' AND tablename = 'user_bets') THEN
    CREATE POLICY "Service role manages user_bets"
      ON public.user_bets FOR ALL
      TO service_role
      USING (true) WITH CHECK (true);
  END IF;
END $$;

-- ─── 7. Create subscriptions table for paywall enforcement ───

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_customer_id    text,
  stripe_subscription_id text,
  plan            text NOT NULL DEFAULT 'free',         -- 'free', 'weekly', 'monthly', 'yearly', 'lifetime'
  status          text NOT NULL DEFAULT 'inactive',     -- 'active', 'trialing', 'past_due', 'canceled', 'inactive'
  current_period_start  timestamptz,
  current_period_end    timestamptz,
  cancel_at       timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT subscriptions_user_unique UNIQUE (user_id)
);

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can only read their own subscription
CREATE POLICY "Users can read own subscription"
  ON public.subscriptions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Only service role (Stripe webhooks) can insert/update/delete
CREATE POLICY "Service role manages subscriptions"
  ON public.subscriptions FOR ALL
  TO service_role
  USING (true) WITH CHECK (true);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON public.subscriptions (user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe ON public.subscriptions (stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON public.subscriptions (status) WHERE status = 'active';

-- ─── 8. Auto-create free subscription on user signup ───

CREATE OR REPLACE FUNCTION public.handle_new_user_subscription()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.subscriptions (user_id, plan, status)
  VALUES (NEW.id, 'free', 'inactive')
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on auth.users insert
DROP TRIGGER IF EXISTS on_auth_user_created_subscription ON auth.users;
CREATE TRIGGER on_auth_user_created_subscription
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_subscription();
