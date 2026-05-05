import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { AddBetDialog } from './AddBetDialog';
import { useTrackedBets, type NewBetInput } from '@/hooks/use-tracked-bets';
import { classifyEdge, formatStake } from '@/lib/rules-engine';
import { supabase } from '@/integrations/supabase/client';

export interface OddsGameRaw {
  game_id: string;
  sport_key?: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  best_home_moneyline?: number;
  best_home_moneyline_book?: string;
  best_away_moneyline?: number;
  best_away_moneyline_book?: string;
  best_home_implied_pct?: number;
  best_away_implied_pct?: number;
  model_home_pct?: number;
  model_away_pct?: number;
  home_edge_pct?: number;
  away_edge_pct?: number;
  recommendation?: string;
  confidence?: string | number;
  best_home_spread?: number;
  best_home_spread_book?: string;
  best_away_spread?: number;
  best_away_spread_book?: string;
}

type EdgeFilter = 'all' | 1 | 2 | 3;

const TRACKED_BOOKS = ['fanduel', 'draftkings', 'betmgm'];

const EDGE_FILTERS: { label: string; value: EdgeFilter }[] = [
  { label: 'All', value: 'all' },
  { label: '≥1%', value: 1 },
  { label: '≥2%', value: 2 },
  { label: '≥3%', value: 3 },
];

/* ─── Edge Calculation Utilities ─── */

function americanToImpliedProb(odds: number): number {
  if (odds > 0) return 100 / (odds + 100);
  return Math.abs(odds) / (Math.abs(odds) + 100);
}

function normalizeProbabilities(homeProb: number, awayProb: number): { home: number; away: number } {
  const total = homeProb + awayProb;
  if (total === 0) return { home: 0.5, away: 0.5 };
  return { home: homeProb / total, away: awayProb / total };
}

function getHomeAdvantageBySport(sportKey: string): number {
  const advantages: Record<string, number> = {
    'basketball_nba': 0.015, 'baseball_mlb': 0.010, 'icehockey_nhl': 0.010,
    'americanfootball_nfl': 0.012, 'americanfootball_ncaaf': 0.015,
    'basketball_ncaab': 0.015, 'soccer_epl': 0.012, 'soccer_spain_la_liga': 0.012,
  };
  return advantages[sportKey] ?? 0.010;
}

function betterMoneyline(a: number | null, b: number | null): number | null {
  if (a === null && b === null) return null;
  if (a === null) return b;
  if (b === null) return a;
  const implA = americanToImpliedProb(a);
  const implB = americanToImpliedProb(b);
  return implA <= implB ? a : b;
}

function betterSpread(a: number | null, b: number | null): number | null {
  if (a === null && b === null) return null;
  if (a === null) return b;
  if (b === null) return a;
  return a >= b ? a : b;
}

function classifyEdgePct(edgePct: number): { recommendation: string; confidence: string } {
  if (edgePct >= 5) return { recommendation: 'Strong Edge — Play', confidence: 'High' };
  if (edgePct >= 3) return { recommendation: 'Playable Edge', confidence: 'Medium-High' };
  if (edgePct >= 1.5) return { recommendation: 'Small Edge — Consider', confidence: 'Medium' };
  return { recommendation: 'No Edge', confidence: 'Low' };
}

/** Process raw odds_snapshots rows into OddsGameRaw format with edge calculations */
function processSnapshotsToGames(rows: any[], sportKey: string): OddsGameRaw[] {
  const gameMap = new Map<string, any[]>();
  for (const row of rows) {
    const list = gameMap.get(row.game_id) || [];
    list.push(row);
    gameMap.set(row.game_id, list);
  }

  const games: OddsGameRaw[] = [];

  for (const [gameId, snapshots] of gameMap) {
    const first = snapshots[0];
    let bestHomeML: number | null = null;
    let bestAwayML: number | null = null;
    let bestHomeBook = '';
    let bestAwayBook = '';
    let bestHomeSpread: number | null = null;
    let bestAwaySpread: number | null = null;
    let bestHomeSpreadBook = '';
    let bestAwaySpreadBook = '';

    for (const snap of snapshots) {
      const bookName = snap.bookmaker ?? '';
      const isTracked = TRACKED_BOOKS.some(b => bookName.toLowerCase().includes(b));

      // Best moneylines
      const prevHome = bestHomeML;
      bestHomeML = betterMoneyline(bestHomeML, snap.moneyline_home);
      if (bestHomeML !== prevHome) bestHomeBook = bookName;

      const prevAway = bestAwayML;
      bestAwayML = betterMoneyline(bestAwayML, snap.moneyline_away);
      if (bestAwayML !== prevAway) bestAwayBook = bookName;

      // Best spreads
      const prevHS = bestHomeSpread;
      bestHomeSpread = betterSpread(bestHomeSpread, snap.spread_home);
      if (bestHomeSpread !== prevHS) bestHomeSpreadBook = bookName;

      const prevAS = bestAwaySpread;
      bestAwaySpread = betterSpread(bestAwaySpread, snap.spread_away);
      if (bestAwaySpread !== prevAS) bestAwaySpreadBook = bookName;
    }

    if (bestHomeML === null || bestAwayML === null) continue;

    // Calculate edge
    const rawHomeProb = americanToImpliedProb(bestHomeML);
    const rawAwayProb = americanToImpliedProb(bestAwayML);
    const norm = normalizeProbabilities(rawHomeProb, rawAwayProb);

    const homeAdv = getHomeAdvantageBySport(sportKey);
    const modelHome = Math.min(norm.home + homeAdv, 0.95);
    const modelAway = Math.max(norm.away - homeAdv, 0.05);

    const homeEdge = Math.max((modelHome - norm.home) * 100, (modelHome - rawHomeProb) * 100);
    const awayEdge = Math.max((modelAway - norm.away) * 100, (modelAway - rawAwayProb) * 100);

    const bestEdge = Math.max(homeEdge, awayEdge);
    const edgeClass = classifyEdgePct(bestEdge);

    games.push({
      game_id: gameId,
      sport_key: sportKey,
      commence_time: first.commence_time,
      home_team: first.home_team,
      away_team: first.away_team,
      best_home_moneyline: bestHomeML,
      best_home_moneyline_book: bestHomeBook,
      best_away_moneyline: bestAwayML,
      best_away_moneyline_book: bestAwayBook,
      best_home_implied_pct: Math.round(norm.home * 1000) / 10,
      best_away_implied_pct: Math.round(norm.away * 1000) / 10,
      model_home_pct: Math.round(modelHome * 1000) / 10,
      model_away_pct: Math.round(modelAway * 1000) / 10,
      home_edge_pct: Math.round(homeEdge * 100) / 100,
      away_edge_pct: Math.round(awayEdge * 100) / 100,
      recommendation: edgeClass.recommendation,
      confidence: edgeClass.confidence,
      best_home_spread: bestHomeSpread,
      best_home_spread_book: bestHomeSpreadBook,
      best_away_spread: bestAwaySpread,
      best_away_spread_book: bestAwaySpreadBook,
    });
  }

  return games;
}

function maxEdge(game: OddsGameRaw): number {
  return Math.max(game.home_edge_pct ?? -Infinity, game.away_edge_pct ?? -Infinity);
}

function getEdgeTier(edge: number | undefined) {
  return classifyEdge(edge);
}

function formatOdds(val: number | undefined) {
  if (val == null) return '—';
  return val > 0 ? `+${val}` : `${val}`;
}

function formatPct(val: number | undefined) {
  if (val == null) return '—';
  return `${Number(val).toFixed(1)}%`;
}

interface LiveOddsPanelProps {
  onGamesLoaded?: (games: OddsGameRaw[]) => void;
  /** @deprecated Use sportKey instead */
  webhookUrl?: string;
  sportLabel?: string;
  sportKey?: string;
}

export function LiveOddsPanel({ onGamesLoaded, sportLabel = 'NBA', sportKey = 'basketball_nba' }: LiveOddsPanelProps) {
  const [games, setGames] = useState<OddsGameRaw[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetched, setFetched] = useState(false);
  const [edgeFilter, setEdgeFilter] = useState<EdgeFilter>('all');
  const [betDialogOpen, setBetDialogOpen] = useState(false);
  const [betPrefill, setBetPrefill] = useState<NewBetInput | null>(null);
  const { addBet } = useTrackedBets();

  useEffect(() => {
    console.log('[LiveOddsPanel] rendered game count', games.length);
  }, [games.length]);

  const fetchOdds = async () => {
    setLoading(true);
    setError(null);
    try {
      // Read from Supabase odds_snapshots (populated by pull-odds edge function)
      const { data, error: dbErr } = await (supabase
        .from('odds_snapshots' as any)
        .select('*')
        .eq('sports_key', sportKey)
        .order('commence_time', { ascending: true }) as any);

      if (dbErr) throw new Error(dbErr.message);

      const rows = (data ?? []) as any[];
      console.log(`[LiveOddsPanel] fetched ${rows.length} snapshot rows for ${sportKey}`);

      // Process snapshots into games with edge calculations
      const processed = processSnapshotsToGames(rows, sportKey);
      console.log(`[LiveOddsPanel] processed ${processed.length} games`);

      setGames(processed);
      setFetched(true);
      onGamesLoaded?.(processed);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to fetch odds');
    } finally {
      setLoading(false);
    }
  };

  const sortedFiltered = useMemo(() => {
    const sorted = [...games].sort((a, b) => maxEdge(b) - maxEdge(a));
    if (edgeFilter === 'all') return sorted;
    return sorted.filter((g) => maxEdge(g) >= edgeFilter);
  }, [games, edgeFilter]);

  const handleAddBet = (game: OddsGameRaw, side: 'home' | 'away') => {
    const isHome = side === 'home';
    const edge = isHome ? game.home_edge_pct : game.away_edge_pct;
    const tier = classifyEdge(edge);

    setBetPrefill({
      game: `${game.away_team} @ ${game.home_team}`,
      team: isHome ? game.home_team : game.away_team,
      odds: (isHome ? game.best_home_moneyline : game.best_away_moneyline) ?? 0,
      implied_pct: (isHome ? game.best_home_implied_pct : game.best_away_implied_pct) ?? 0,
      model_pct: (isHome ? game.model_home_pct : game.model_away_pct) ?? 0,
      edge_pct: edge ?? 0,
      tier: tier.tier,
      rec_stake: tier.stake,
      side: isHome ? 'Home ML' : 'Away ML',
      sportsbook: isHome ? game.best_home_moneyline_book : game.best_away_moneyline_book,
    });
    setBetDialogOpen(true);
  };

  const handleConfirmBet = async (bet: NewBetInput) => {
    const ok = await addBet(bet);
    if (ok) {
      toast.success('Bet tracked', { description: `${bet.team} — ${bet.tier}` });
    } else {
      toast.error('Failed to save bet', { description: 'Sign in to track bets.' });
    }
  };

  return (
    <>
      <div className="bg-card border border-border rounded-lg">
        {/* Header */}
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <h3 className="text-xs font-semibold">Live Odds</h3>
          <Button size="sm" variant="outline" onClick={fetchOdds} disabled={loading} className="h-7 text-xs gap-1.5">
            {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
            {fetched ? 'Refresh Odds' : 'Get Odds'}
          </Button>
        </div>

        {/* Edge filter bar */}
        {fetched && games.length > 0 && (
          <div className="px-4 py-2 border-b border-border/50 flex items-center gap-1.5">
            <span className="text-[10px] text-muted-foreground mr-1">Edge:</span>
            {EDGE_FILTERS.map((f) => (
              <button
                key={f.label}
                onClick={() => setEdgeFilter(f.value)}
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold transition-colors ${
                  edgeFilter === f.value
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        <div className="p-3 space-y-3">
          {error && (
            <div className="text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-2">{error}</div>
          )}

          {!fetched && !loading && !error && (
            <p className="text-xs text-muted-foreground text-center py-4">Click "Get Odds" to load live {sportLabel} odds.</p>
          )}

          {fetched && !loading && !error && games.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-4">No live odds were returned from the production feed.</p>
          )}

          {fetched && !loading && sortedFiltered.length === 0 && games.length > 0 && (
            <p className="text-xs text-muted-foreground text-center py-4">No games match the selected edge filter.</p>
          )}

          {sortedFiltered.map((game) => {
            const bestEdge = maxEdge(game);
            const tier = getEdgeTier(bestEdge > -Infinity ? bestEdge : undefined);
            const homePositive = (game.home_edge_pct ?? -1) > 0;
            const awayPositive = (game.away_edge_pct ?? -1) > 0;

            let timeLabel = '';
            try {
              timeLabel = format(new Date(game.commence_time), 'MMM d · h:mm a');
            } catch {
              timeLabel = game.commence_time;
            }

            return (
              <div key={game.game_id} className="border border-border/50 rounded-md p-3 space-y-2.5">
                {/* Matchup + time + tier + stake */}
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-sm font-semibold">
                      {game.away_team} <span className="text-muted-foreground font-normal">@</span> {game.home_team}
                    </h4>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{timeLabel}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${tier.className}`}>{tier.tier}</span>
                    {tier.stake > 0 && (
                      <p className="text-[9px] text-muted-foreground mt-0.5">{formatStake(tier.stake)} rec</p>
                    )}
                  </div>
                </div>

                {/* Odds grid — 6 cols with Edge + Bet */}
                <div className="grid grid-cols-6 gap-1.5 text-xs items-center">
                  <span />
                  <span className="text-muted-foreground text-center font-medium">ML</span>
                  <span className="text-muted-foreground text-center font-medium">Implied</span>
                  <span className="text-muted-foreground text-center font-medium">Model</span>
                  <span className="text-muted-foreground text-center font-medium">Edge</span>
                  <span />

                  {/* Away row */}
                  <span className={`font-medium truncate ${awayPositive ? 'text-foreground' : 'text-muted-foreground/60'}`}>
                    {game.away_team}
                  </span>
                  <div className="text-center">
                    <span className={`font-semibold tabular-nums ${awayPositive ? ((game.best_away_moneyline ?? 0) > 0 ? 'text-positive' : 'text-foreground') : 'text-muted-foreground/60'}`}>
                      {formatOdds(game.best_away_moneyline)}
                    </span>
                    <span className="block text-[9px] text-muted-foreground">{game.best_away_moneyline_book || '—'}</span>
                  </div>
                  <span className={`text-center tabular-nums ${awayPositive ? 'text-muted-foreground' : 'text-muted-foreground/60'}`}>
                    {formatPct(game.best_away_implied_pct)}
                  </span>
                  <span className={`text-center tabular-nums ${awayPositive ? 'font-medium text-foreground' : 'text-muted-foreground/60'}`}>
                    {formatPct(game.model_away_pct)}
                  </span>
                  <span className={`text-center tabular-nums font-semibold ${awayPositive ? 'text-positive' : 'text-muted-foreground/60'}`}>
                    {formatPct(game.away_edge_pct)}
                  </span>
                  <div className="text-center">
                    {awayPositive && (
                      <button
                        onClick={() => handleAddBet(game, 'away')}
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-semibold bg-positive/10 text-positive hover:bg-positive/20 transition-colors border border-positive/20"
                      >
                        <Plus className="h-2.5 w-2.5" />Bet
                      </button>
                    )}
                  </div>

                  {/* Home row */}
                  <span className={`font-medium truncate ${homePositive ? 'text-foreground' : 'text-muted-foreground/60'}`}>
                    {game.home_team}
                  </span>
                  <div className="text-center">
                    <span className={`font-semibold tabular-nums ${homePositive ? ((game.best_home_moneyline ?? 0) > 0 ? 'text-positive' : 'text-foreground') : 'text-muted-foreground/60'}`}>
                      {formatOdds(game.best_home_moneyline)}
                    </span>
                    <span className="block text-[9px] text-muted-foreground">{game.best_home_moneyline_book || '—'}</span>
                  </div>
                  <span className={`text-center tabular-nums ${homePositive ? 'text-muted-foreground' : 'text-muted-foreground/60'}`}>
                    {formatPct(game.best_home_implied_pct)}
                  </span>
                  <span className={`text-center tabular-nums ${homePositive ? 'font-medium text-foreground' : 'text-muted-foreground/60'}`}>
                    {formatPct(game.model_home_pct)}
                  </span>
                  <span className={`text-center tabular-nums font-semibold ${homePositive ? 'text-positive' : 'text-muted-foreground/60'}`}>
                    {formatPct(game.home_edge_pct)}
                  </span>
                  <div className="text-center">
                    {homePositive && (
                      <button
                        onClick={() => handleAddBet(game, 'home')}
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-semibold bg-positive/10 text-positive hover:bg-positive/20 transition-colors border border-positive/20"
                      >
                        <Plus className="h-2.5 w-2.5" />Bet
                      </button>
                    )}
                  </div>
                </div>

                {/* Recommendation + confidence */}
                {(game.recommendation || game.confidence != null) && (
                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-border/30 text-[11px]">
                    {game.recommendation && (
                      <span className={`font-semibold uppercase tracking-wide ${tier.className}`}>
                        {game.recommendation}
                      </span>
                    )}
                    {game.confidence != null && (
                      <span className="text-muted-foreground">({game.confidence})</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <AddBetDialog
        open={betDialogOpen}
        onOpenChange={setBetDialogOpen}
        prefill={betPrefill}
        onConfirm={handleConfirmBet}
      />
    </>
  );
}
