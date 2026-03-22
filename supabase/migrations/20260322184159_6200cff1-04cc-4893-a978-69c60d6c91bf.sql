-- Allow anonymous/public read access to reference data tables
CREATE POLICY "Allow public read on games"
  ON public.games FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public read on plays"
  ON public.plays FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public read on user_bets"
  ON public.user_bets FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public read on line_discrepancies"
  ON public.line_discrepancies FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public read on performance_snapshots"
  ON public.performance_snapshots FOR SELECT
  TO anon, authenticated
  USING (true);