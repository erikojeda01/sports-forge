# Silent Edge — Comprehensive Fix Prompt (All 16 Issues)

**CRITICAL RULES:**
1. DO NOT delete or simplify any existing rich UI — the beautiful edge cards, system badges, detail drawers, stat tables, ML/Model/Implied stats, action buttons etc. must all stay exactly as they are
2. After ALL changes: run `npx tsc --noEmit`, fix any errors, then `git add -A && git commit -m "comprehensive fix: all 16 issues" && git push origin main`
3. Read each file fully before editing — understand what's there so you don't break it

---

## ISSUE 1: Create shared utility `src/lib/format-helpers.ts`

Create a new file `src/lib/format-helpers.ts` with these shared utilities so every page uses the same logic:

```ts
/** Convert string/number confidence to numeric 0-100 */
export function confToNum(c: any): number {
  if (typeof c === 'number') return c > 0 ? c : 50;
  if (typeof c === 'string') {
    const n = parseFloat(c);
    if (!isNaN(n) && n > 0) return n;
    const map: Record<string, number> = {
      'high': 85, 'medium-high': 78, 'medium': 65,
      'low-medium': 52, 'low': 40,
    };
    return map[c.toLowerCase()] ?? 50;
  }
  return 50;
}

/** Format market key to display name */
export function formatMarketName(m: string): string {
  const map: Record<string, string> = {
    'h2h': 'Moneyline', 'spreads': 'Spread', 'totals': 'Totals',
    'draw_no_bet': 'Draw No Bet', 'btts': 'Both Teams to Score',
    'double_chance': 'Double Chance',
    // Player prop markets
    'player_points': 'Points', 'player_rebounds': 'Rebounds',
    'player_assists': 'Assists', 'player_threes': 'Three Pointers',
    'player_blocks': 'Blocks', 'player_steals': 'Steals',
    'player_turnovers': 'Turnovers', 'player_points_rebounds_assists': 'PRA',
    'player_points_rebounds': 'Pts+Reb', 'player_points_assists': 'Pts+Ast',
    'player_rebounds_assists': 'Reb+Ast', 'player_double_double': 'Double-Double',
    'player_triple_double': 'Triple-Double',
    // MLB props
    'batter_hits': 'Hits', 'batter_home_runs': 'Home Runs',
    'batter_rbis': 'RBIs', 'batter_runs_scored': 'Runs Scored',
    'batter_stolen_bases': 'Stolen Bases', 'batter_total_bases': 'Total Bases',
    'batter_walks': 'Walks', 'batter_singles': 'Singles',
    'batter_doubles': 'Doubles', 'batter_strikeouts': 'Batter Ks',
    'pitcher_strikeouts': 'Strikeouts', 'pitcher_hits_allowed': 'Hits Allowed',
    'pitcher_walks': 'Walks Allowed', 'pitcher_earned_runs': 'Earned Runs',
    'pitcher_outs': 'Outs Recorded', 'pitcher_record_a_win': 'Pitcher Win',
    // NHL props
    'player_shots_on_goal': 'Shots on Goal', 'player_goals': 'Goals',
    'player_power_play_points': 'PP Points',
    // NFL props
    'player_pass_tds': 'Pass TDs', 'player_pass_yds': 'Pass Yards',
    'player_rush_yds': 'Rush Yards', 'player_reception_yds': 'Rec Yards',
    'player_receptions': 'Receptions', 'player_rush_attempts': 'Rush Att',
    'player_kicking_points': 'Kicking Pts', 'player_field_goals': 'Field Goals',
    'player_anytime_td': 'Anytime TD',
  };
  return map[m?.toLowerCase()] ?? m?.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).replace(/^Batter /, '').replace(/^Pitcher /, '').replace(/^Player /, '') ?? '—';
}

/** Use real DB confidence instead of synthetic — falls back to edge-based if DB value is missing */
export function resolveConfidence(alert: any): number {
  // 1. Check DB confidence field first
  const dbConf = confToNum(alert.confidence);
  if (dbConf > 0 && dbConf !== 50) return dbConf; // 50 is the "unknown" fallback
  // 2. Fallback to edge-based synthetic
  const edge = Number(alert.edge_pct ?? 0);
  return edge >= 5 ? 85 : edge >= 3 ? 70 : 55;
}
```

Then update ALL files that define their own `confToNum()` or `formatMarketName()` to import from this shared file instead:
- `src/pages/MLBDashboard.tsx` — remove local `confToNum` and `formatMarketName`, import from `@/lib/format-helpers`
- `src/pages/NBADashboard.tsx` — same
- `src/pages/NFLDashboard.tsx` — same
- `src/pages/NHLDashboard.tsx` — same
- `src/pages/SoccerDashboard.tsx` — same
- `src/pages/PGADashboard.tsx` — same
- `src/pages/NCAAFDashboard.tsx` — same
- `src/pages/NCAABDashboard.tsx` — same
- `src/pages/CollegeBaseballDashboard.tsx` — same
- `src/pages/Dashboard.tsx` — replace the inline `const confidence = edge >= 5 ? 85 : ...` with `resolveConfidence(a)`
- `src/pages/Edges.tsx` — replace inline confidence calc (line 632) with `resolveConfidence(a)`
- `src/components/MobileDashboard.tsx` — replace local `formatMarket()` with import of `formatMarketName`

---

## ISSUE 2: Fix props showing raw market names

In ALL 9 sport dashboard files, the Player Props table has this line:
```tsx
<td className="p-3 text-muted-foreground">{p.market}</td>
```
Change it to:
```tsx
<td className="p-3 text-muted-foreground">{formatMarketName(p.market)}</td>
```

Files: MLBDashboard.tsx, NBADashboard.tsx, NFLDashboard.tsx, NHLDashboard.tsx, SoccerDashboard.tsx, PGADashboard.tsx, NCAAFDashboard.tsx, NCAABDashboard.tsx, CollegeBaseballDashboard.tsx

---

## ISSUE 3: Deduplicate props (Over + Under showing for same player+market)

In each sport dashboard, where `filteredProps` is computed from `mlbProps`/`nbaProps`/etc., add dedup logic BEFORE the filter. Group by player+market, keep only the row with best odds:

```ts
const dedupedProps = useMemo(() => {
  const seen = new Map<string, any>();
  for (const p of sportProps) { // sportProps = mlbProps, nbaProps, etc.
    const key = `${p.player}|${p.market}`;
    const existing = seen.get(key);
    if (!existing || Math.abs(Number(p.odds ?? 0)) > Math.abs(Number(existing.odds ?? 0))) {
      seen.set(key, p);
    }
  }
  return Array.from(seen.values());
}, [sportProps]);
```

Then use `dedupedProps` as the source for filtering/display instead of raw `sportProps`.

Apply to all 9 sport dashboards. Also apply to MobileDashboard.tsx "Today's Props" section.

---

## ISSUE 4: Fix "Side" column for moneyline markets

In the edges tables (sport dashboards), when market is "h2h", `alert.side` is "home" or "away" which is confusing. Display the actual team name instead:

```tsx
// In edges table side column:
{a.market === 'h2h'
  ? (a.side === 'home' ? a.home_team : a.away_team) ?? a.side
  : a.side?.toUpperCase()}
```

Apply to all sport dashboard edge tables.

---

## ISSUE 5: Round floating-point system scores

Wherever system scores are displayed (like "65.608.../100"), wrap with `Math.round()`:

Search all files for patterns like `data.score`, `data.baseEdge`, `data.market`, `data.situational`, `data.numerology`, `bestSystemScore` and ensure they use `Math.round()`.

In Edges.tsx `generateWhyExplanation()` — already uses `Math.round()` (good).
In sport dashboards' edge detail sections — check and fix any raw `score.toFixed()` or direct `{score}` displays.

---

## ISSUE 6: Wire "Why?" buttons on sport dashboards

In MLBDashboard.tsx, NBADashboard.tsx, and all other sport dashboards, the "Why?" button exists but doesn't do anything. Wire it to set `whyData` using the same `WhyButton` / `WhyThisBet` components already imported:

Find the Why button in each sport dashboard and replace the non-functional onClick with proper data:
```tsx
<WhyButton onClick={() => setWhyData({
  team: a.team ?? a.home_team ?? '',
  opponent: a.away_team ?? '',
  market: formatMarketName(a.market),
  edge: Number(a.edge_pct ?? 0),
  confidence: confToNum(a.confidence),
  systems: a.systems ?? ['SE24'],
  systemScores: a.system_scores,
  moneyline: a.moneyline,
  modelPct: a.model_pct,
  impliedPct: a.implied_pct,
  recommendation: a.recommendation,
})} />
```

And make sure `<WhyThisBet data={whyData} onClose={() => setWhyData(null)} />` is rendered at the bottom of the component (it may already be there — just make sure the data flows).

---

## ISSUE 7: Add "Why This Pick" to MobileDashboard

In `src/components/MobileDashboard.tsx`, add a simple Why modal/drawer for the edges section. When a user taps an edge card in the "Edges Alert" section, show a brief explanation. Import `WhyThisBet` and `WhyButton` from `@/components/WhyThisBet` and add state + render just like the sport dashboards.

---

## ISSUE 8: Fix stale data cleanup in pull-odds pipeline

In `supabase/functions/pull-odds/index.ts`, the delete/cleanup logic is INSIDE the `if (alerts.length > 0)` block. This means when a sport has 0 new games, its old stale alerts persist forever.

Fix: Add a standalone stale data cleanup that runs EVERY time the function is invoked, regardless of whether new alerts exist:

```ts
// At the START of the main handler, before any alert generation:
// Clean up alerts older than 24 hours for ALL sports
const staleCleanupCutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
const { error: cleanupErr } = await supabase
  .from('alerts')
  .delete()
  .lt('created_at', staleCleanupCutoff);
if (cleanupErr) console.warn('Stale cleanup error:', cleanupErr);
```

Also clean stale player_props:
```ts
const { error: propsCleanupErr } = await supabase
  .from('player_props')
  .delete()
  .lt('captured_at', staleCleanupCutoff);
if (propsCleanupErr) console.warn('Props cleanup error:', propsCleanupErr);
```

---

## ISSUE 9: Deduplicate edges in pipeline (both sides of same game)

In `supabase/functions/pull-odds/index.ts`, the `processOddsToEdges()` function pushes edges for BOTH home and away sides if both exceed the 1.5% threshold. This causes duplicate alerts (e.g., Angels AND White Sox for the same game).

After `processOddsToEdges()` returns, add dedup logic to keep only the higher-edge side per game+market:

```ts
// After edges are computed, before passing to generateAlerts:
const dedupedEdges = new Map<string, typeof edges[0]>();
for (const edge of edges) {
  const key = `${edge.home_team}|${edge.away_team}|${edge.market}`;
  const existing = dedupedEdges.get(key);
  if (!existing || Math.abs(edge.edge_pct) > Math.abs(existing.edge_pct)) {
    dedupedEdges.set(key, edge);
  }
}
const finalEdges = Array.from(dedupedEdges.values());
```

Use `finalEdges` instead of `edges` when calling `generateAlerts()`.

---

## ISSUE 10: Expand useAlerts cutoff from 18h to 24h

In `src/hooks/use-supabase-data.ts`, change the rolling window from 18h to 24h for both `useAlerts()` and `usePlayerProps()`:

```ts
// Change from:
const cutoff = new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString();
// To:
const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
```

This ensures late-night games whose UTC timestamps rolled past local midnight still show up.

---

## ISSUE 11: Sport-specific timing gates for props

Create `src/lib/sport-timing.ts`:

```ts
/** Returns true if it's past the typical prop-release time for a given sport (ET) */
export function isPropsTime(sportKey: string): boolean {
  const now = new Date();
  // Convert to ET (UTC-5 standard, UTC-4 DST)
  const etHour = now.getUTCHours() - 4; // Approximate EDT
  const adjustedHour = etHour < 0 ? etHour + 24 : etHour;

  if (sportKey.includes('mlb') || sportKey.includes('baseball')) return adjustedHour >= 10;
  if (sportKey.includes('nba') || sportKey.includes('basketball')) return adjustedHour >= 11;
  if (sportKey.includes('nhl') || sportKey.includes('hockey')) return adjustedHour >= 11;
  if (sportKey.includes('nfl') || sportKey.includes('football')) return adjustedHour >= 10;
  if (sportKey.includes('soccer')) return adjustedHour >= 8;
  if (sportKey.includes('golf') || sportKey.includes('pga')) return adjustedHour >= 9;
  return adjustedHour >= 10; // Default
}
```

Then in MobileDashboard.tsx, replace the generic `isAfter8amEST` check with `isPropsTime()` filtering per sport. In the sport dashboards, conditionally show the props table based on `isPropsTime(sportKey)`.

---

## ISSUE 12: Use DB confidence instead of synthetic

In Dashboard.tsx line ~125 and Edges.tsx line ~632, both compute:
```ts
const confidence = edge >= 5 ? 85 : edge >= 3 ? 70 : 55;
```

Replace with:
```ts
const confidence = resolveConfidence(a);
```

(imported from `@/lib/format-helpers`). This uses the actual pipeline-generated confidence when available.

---

## REMINDER: Do NOT break existing UI

The following features MUST remain intact after all changes:
- Dashboard "Highest Edge Plays" table with all columns (ML, Model%, Implied%, Edge%, Confidence bar, Systems badges, Rec)
- EdgeDetailDrawer in Edges.tsx with full detail sections (Key Metrics, The Play, System Scores, Model Analysis, Trap Flags, Sportsbook Comparison, Action buttons, Why This Pick)
- EdgeCard design in Edges.tsx with sport badge, system count, matchup, pick team, ML, edge%
- DbAlertsPanel rich card design (ML, Model, Implied, Confidence, recommendation)
- MobileDashboard sections (Bankroll Hero, Stat Grid, Weekly Record, Edges Alert, Recent Activity, Today's Props, Yesterday's Results, Discipline Score)
- All system branding (SE24 green, The King purple, The Magic blue, The Chef orange)

---

## FINAL STEP

After all changes:
```bash
npx tsc --noEmit  # Fix any type errors
git add -A
git commit -m "comprehensive fix: shared utils, prop formatting, dedup, Why buttons, stale cleanup, timing gates"
git push origin main
```

Then deploy the edge function:
```bash
npx supabase functions deploy pull-odds --no-verify-jwt
npx supabase functions invoke pull-odds --body '{"includeProps": true}'
```
