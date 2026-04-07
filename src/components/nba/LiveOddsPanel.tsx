import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';

interface OddsGameRaw {
  id?: string;
  game_id: string;
  sport_key?: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  bookmaker?: string;
  moneyline_home?: number;
  moneyline_away?: number;
  spread_home?: number;
  spread_away?: number;
  best_home_moneyline?: number;
  best_home_moneyline_book?: string;
  best_away_moneyline?: number;
  best_away_moneyline_book?: string;
  best_home_spread?: number;
  best_home_spread_book?: string;
  best_away_spread?: number;
  best_away_spread_book?: string;
}

interface OddsGame {
  game_id: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  home_moneyline: number;
  home_moneyline_book: string;
  away_moneyline: number;
  away_moneyline_book: string;
  home_spread: number;
  home_spread_book: string;
  away_spread: number;
  away_spread_book: string;
}

const TRACKED_BOOKS = ['FanDuel', 'DraftKings', 'BetMGM'];

function isTrackedBook(book: string | undefined): boolean {
  if (!book) return false;
  return TRACKED_BOOKS.some(tb => book.toLowerCase().includes(tb.toLowerCase()));
}

function hasTrackedOdds(raw: OddsGameRaw): boolean {
  return (
    isTrackedBook(raw.best_home_moneyline_book) ||
    isTrackedBook(raw.best_away_moneyline_book) ||
    isTrackedBook(raw.best_home_spread_book) ||
    isTrackedBook(raw.best_away_spread_book)
  );
}

function normalizeGame(raw: OddsGameRaw): OddsGame {
  return {
    game_id: raw.game_id,
    commence_time: raw.commence_time,
    home_team: raw.home_team,
    away_team: raw.away_team,
    home_moneyline: raw.best_home_moneyline ?? raw.moneyline_home ?? 0,
    home_moneyline_book: raw.best_home_moneyline_book ?? raw.bookmaker ?? '',
    away_moneyline: raw.best_away_moneyline ?? raw.moneyline_away ?? 0,
    away_moneyline_book: raw.best_away_moneyline_book ?? raw.bookmaker ?? '',
    home_spread: raw.best_home_spread ?? raw.spread_home ?? 0,
    home_spread_book: raw.best_home_spread_book ?? raw.bookmaker ?? '',
    away_spread: raw.best_away_spread ?? raw.spread_away ?? 0,
    away_spread_book: raw.best_away_spread_book ?? raw.bookmaker ?? '',
  };
}

function formatOdds(val: number) {
  return val > 0 ? `+${val}` : `${val}`;
}

export function LiveOddsPanel() {
  const [games, setGames] = useState<OddsGame[]>([]);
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
      setGames(rawList.filter(hasTrackedOdds).map(normalizeGame));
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
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">
                  {game.away_team} <span className="text-muted-foreground font-normal">@</span> {game.home_team}
                </h4>
              </div>

              <p className="text-[10px] text-muted-foreground">{timeLabel}</p>

              {/* Odds grid */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                <span className="text-muted-foreground" />
                <span className="text-muted-foreground text-center font-medium">Moneyline</span>
                <span className="text-muted-foreground text-center font-medium">Spread</span>

                {/* Away row */}
                <span className="font-medium truncate">{game.away_team}</span>
                <div className="text-center">
                  <span className={`font-semibold tabular-nums ${game.away_moneyline > 0 ? 'text-positive' : 'text-negative'}`}>
                    {formatOdds(game.away_moneyline)}
                  </span>
                  <span className="block text-[9px] text-muted-foreground">{game.away_moneyline_book}</span>
                </div>
                <div className="text-center">
                  <span className="tabular-nums text-muted-foreground">{game.away_spread}</span>
                  <span className="block text-[9px] text-muted-foreground">{game.away_spread_book}</span>
                </div>

                {/* Home row */}
                <span className="font-medium truncate">{game.home_team}</span>
                <div className="text-center">
                  <span className={`font-semibold tabular-nums ${game.home_moneyline > 0 ? 'text-positive' : 'text-negative'}`}>
                    {formatOdds(game.home_moneyline)}
                  </span>
                  <span className="block text-[9px] text-muted-foreground">{game.home_moneyline_book}</span>
                </div>
                <div className="text-center">
                  <span className="tabular-nums text-muted-foreground">{game.home_spread}</span>
                  <span className="block text-[9px] text-muted-foreground">{game.home_spread_book}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
