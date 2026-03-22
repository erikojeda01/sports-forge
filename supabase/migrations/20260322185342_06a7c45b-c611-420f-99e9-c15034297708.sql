
-- Drop overly permissive public read policies on user_bets
DROP POLICY IF EXISTS "Allow public read on user_bets" ON public.user_bets;
DROP POLICY IF EXISTS "Users can read own user_bets" ON public.user_bets;

-- Drop overly permissive public read policies on performance_snapshots
DROP POLICY IF EXISTS "Allow public read on performance_snapshots" ON public.performance_snapshots;
DROP POLICY IF EXISTS "Users can read own performance_snapshots" ON public.performance_snapshots;

-- Create user-scoped read policies
CREATE POLICY "Users can read own bets"
  ON public.user_bets FOR SELECT
  TO authenticated
  USING ((auth.uid())::text = user_id);

CREATE POLICY "Users can read own snapshots"
  ON public.performance_snapshots FOR SELECT
  TO authenticated
  USING ((auth.uid())::text = user_id);

-- Allow authenticated users to insert their own bets
CREATE POLICY "Users can insert own bets"
  ON public.user_bets FOR INSERT
  TO authenticated
  WITH CHECK ((auth.uid())::text = user_id);

-- Allow authenticated users to update their own bets
CREATE POLICY "Users can update own bets"
  ON public.user_bets FOR UPDATE
  TO authenticated
  USING ((auth.uid())::text = user_id)
  WITH CHECK ((auth.uid())::text = user_id);
