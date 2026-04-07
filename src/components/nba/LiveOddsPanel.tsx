import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';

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

const TRACKED_BOOKS = ['FanDuel', 'DraftKings', 'BetMGM'];

function isTrackedBook(book: string | undefined): boolean {
  if (!book) return false;
  return TRACKED_BOOKS.some(tb => book.toLowerCase().includes(tb.toLowerCase()));
}

function hasTrackedOdds(raw: OddsGameRaw): boolean {
  return (
    isTrackedBook(raw.best_home_moneyline_book) ||
    isTrackedBook(raw.best_away_moneyline_book)
  );
}

function formatOdds(val: number | undefined) {
  if (val == null) return '—';
  return val > 0 ? `+${val}` : `${val}`;
}

function formatPct(val: number | undefined) {
  if (val == null) return '—';
  return `${val.toFixed(1)}%`;
}

function edgeColor(val: number | undefined) {
  if (val == null) return 'text-muted-foreground';
  if (val > 0) return 'text-positive';
  if (val < 0) return 'text-negative';
  return 'text-muted-foreground';
}

function recColor(rec: string | undefined) {
  if (!rec) return 'text-muted-foreground';
  const r = rec.toLowerCase();
  if (r.includes('strong') || r.includes('bet')) return 'text-positive';
  if (r.includes('lean')) return 'text-amber-400';
  if (r.includes('pass') || r.includes('avoid')) return 'text-negative';
  return 'text-muted-foreground';
}

export function LiveOddsPanel() {
  const [games, setGames] = useState<OddsGameRaw[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetched, setFetched] = useState(false);

  const fetchOdds = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('https://erikojeda1.app.n8n.cloud/webhook/nba-odds-db');
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const data = await res.json();
      const rawList: OddsGameRaw[] = Array.isArray(data) ? data : [data];
      setGames(rawList.filter(hasTrackedOdds));
      setFetched(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to fetch odds');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <h3 className="text-xs font-semibold">Live Odds</h3>
        <Button
          size="sm"
          variant="outline"
          onClick={fetchOdds}
          disabled={loading}
          className="h-7 text-xs gap-1.5"
        >
          {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
          {fetched ? 'Refresh Odds' : 'Get Odds'}
        </Button>
      </div>

      <div className="p-3 space-y-3">
        {error && (
          <div className="text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-2">
            {error}
          </div>
        )}

        {!fetched && !loading && !error && (
          <p className="text-xs text-muted-foreground text-center py-4">
            Click "Get Odds" to load live NBA odds.
          </p>
        )}

        {games.map((game) => {
          let timeLabel = '';
          try {
            timeLabel = format(new Date(game.commence_time), 'MMM d · h:mm a');
          } catch {
            timeLabel = game.commence_time;
          }

          return (
            <div key={game.game_id} className="border border-border/50 rounded-md p-3 space-y-2.5">
              {/* Matchup + time */}
              <div>
                <h4 className="text-sm font-semibold">
                  {game.away_team} <span className="text-muted-foreground font-normal">@</span> {game.home_team}
                </h4>
                <p className="text-[10px] text-muted-foreground mt-0.5">{timeLabel}</p>
              </div>

              {/* Odds grid */}
              <div className="grid grid-cols-4 gap-1.5 text-xs">
                <span />
                <span className="text-muted-foreground text-center font-medium">ML</span>
                <span className="text-muted-foreground text-center font-medium">Implied</span>
                <span className="text-muted-foreground text-center font-medium">Model</span>

                {/* Away row */}
                <span className="font-medium truncate">{game.away_team}</span>
                <div className="text-center">
                  <span className={`font-semibold tabular-nums ${(game.best_away_moneyline ?? 0) > 0 ? 'text-positive' : 'text-negative'}`}>
                    {formatOdds(game.best_away_moneyline)}
                  </span>
                  <span className="block text-[9px] text-muted-foreground">{game.best_away_moneyline_book || '—'}</span>
                </div>
                <span className="text-center tabular-nums text-muted-foreground">{formatPct(game.best_away_implied_pct)}</span>
                <span className="text-center tabular-nums font-medium">{formatPct(game.model_away_pct)}</span>

                {/* Home row */}
                <span className="font-medium truncate">{game.home_team}</span>
                <div className="text-center">
                  <span className={`font-semibold tabular-nums ${(game.best_home_moneyline ?? 0) > 0 ? 'text-positive' : 'text-negative'}`}>
                    {formatOdds(game.best_home_moneyline)}
                  </span>
                  <span className="block text-[9px] text-muted-foreground">{game.best_home_moneyline_book || '—'}</span>
                </div>
                <span className="text-center tabular-nums text-muted-foreground">{formatPct(game.best_home_implied_pct)}</span>
                <span className="text-center tabular-nums font-medium">{formatPct(game.model_home_pct)}</span>
              </div>

              {/* Edge + Recommendation */}
              <div className="flex items-center gap-3 pt-1 border-t border-border/30 text-[11px]">
                <div className="flex gap-2">
                  <span className="text-muted-foreground">Edge:</span>
                  <span className={`tabular-nums font-semibold ${edgeColor(game.away_edge_pct)}`}>
                    {game.away_team?.split(' ').pop()} {formatPct(game.away_edge_pct)}
                  </span>
                  <span className="text-muted-foreground">/</span>
                  <span className={`tabular-nums font-semibold ${edgeColor(game.home_edge_pct)}`}>
                    {game.home_team?.split(' ').pop()} {formatPct(game.home_edge_pct)}
                  </span>
                </div>
                <div className="ml-auto flex items-center gap-2">
                  {game.recommendation && (
                    <span className={`font-semibold uppercase tracking-wide ${recColor(game.recommendation)}`}>
                      {game.recommendation}
                    </span>
                  )}
                  {game.confidence != null && (
                    <span className="text-muted-foreground">({game.confidence})</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
