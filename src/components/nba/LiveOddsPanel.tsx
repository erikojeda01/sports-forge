import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { AddBetDialog } from './AddBetDialog';
import { useTrackedBets, type NewBetInput } from '@/hooks/use-tracked-bets';
import { classifyEdge, formatStake } from '@/lib/rules-engine';

interface OddsGameRaw {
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

const NBA_WEBHOOK_URL = 'https://erikojeda1.app.n8n.cloud/webhook/nba-odds-read-v1';

const EDGE_FILTERS: { label: string; value: EdgeFilter }[] = [
  { label: 'All', value: 'all' },
  { label: '≥1%', value: 1 },
  { label: '≥2%', value: 2 },
  { label: '≥3%', value: 3 },
];

function parseNum(val: unknown): number | undefined {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const n = Number(val);
    if (Number.isFinite(n)) return n;
  }
  return undefined;
}

function normalizeText(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback;
}

function normalizeConfidence(val: unknown): string | number | undefined {
  return typeof val === 'string' || typeof val === 'number' ? val : undefined;
}

function normalizeGame(raw: unknown, index: number): OddsGameRaw {
  const g = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    game_id:
      normalizeText(g.game_id) ||
      `${normalizeText(g.away_team, 'away')}-${normalizeText(g.home_team, 'home')}-${normalizeText(g.commence_time, String(index))}`,
    sport_key: normalizeText(g.sport_key || g.sports_key) || undefined,
    commence_time: normalizeText(g.commence_time),
    home_team: normalizeText(g.home_team, 'Home team'),
    away_team: normalizeText(g.away_team, 'Away team'),
    best_home_moneyline: parseNum(g.best_home_moneyline),
    best_home_moneyline_book: normalizeText(g.best_home_moneyline_book) || undefined,
    best_away_moneyline: parseNum(g.best_away_moneyline),
    best_away_moneyline_book: normalizeText(g.best_away_moneyline_book) || undefined,
    best_home_implied_pct: parseNum(g.best_home_implied_pct),
    best_away_implied_pct: parseNum(g.best_away_implied_pct),
    model_home_pct: parseNum(g.model_home_pct),
    model_away_pct: parseNum(g.model_away_pct),
    home_edge_pct: parseNum(g.home_edge_pct),
    away_edge_pct: parseNum(g.away_edge_pct),
    recommendation: normalizeText(g.recommendation) || undefined,
    confidence: normalizeConfidence(g.confidence),
    best_home_spread: parseNum(g.best_home_spread),
    best_home_spread_book: normalizeText(g.best_home_spread_book) || undefined,
    best_away_spread: parseNum(g.best_away_spread),
    best_away_spread_book: normalizeText(g.best_away_spread_book) || undefined,
  };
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
  return `${val.toFixed(1)}%`;
}

interface LiveOddsPanelProps {
  onGamesLoaded?: (games: OddsGameRaw[]) => void;
  webhookUrl?: string;
  sportLabel?: string;
}

export function LiveOddsPanel({ onGamesLoaded, webhookUrl = NBA_WEBHOOK_URL, sportLabel = 'NBA' }: LiveOddsPanelProps = {}) {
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
      const res = await fetch(webhookUrl);
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const data = await res.json();
      console.log('[LiveOddsPanel] raw JSON response', data);
      const rawList = Array.isArray(data) ? data : data && typeof data === 'object' ? [data] : [];
      const normalized = rawList.map((game, index) => normalizeGame(game, index));
      normalized.forEach((g, i) => console.log(`[LiveOddsPanel] normalized game[${i}]`, JSON.parse(JSON.stringify(g))));
      setGames(normalized);
      setFetched(true);
      onGamesLoaded?.(normalized);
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
