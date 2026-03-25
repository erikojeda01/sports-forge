import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';

interface OddsGame {
  home_team: string;
  away_team: string;
  commence_time: string;
  bookmaker: string;
  moneyline_home: number;
  moneyline_away: number;
  spread_home: number;
  spread_away: number;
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
      const res = await fetch('const res = await fetch('https://erikojeda1.app.n8n.cloud/webhook/nba-odds-db');');
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const data = await res.json();
      const list: OddsGame[] = Array.isArray(data) ? data : [data];
      setGames(list);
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

        {games.map((game, i) => {
          let timeLabel = '';
          try {
            timeLabel = format(new Date(game.commence_time), 'MMM d · h:mm a');
          } catch {
            timeLabel = game.commence_time;
          }

          return (
            <div key={i} className="border border-border/50 rounded-md p-3 space-y-2.5">
              {/* Header */}
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">
                  {game.away_team} <span className="text-muted-foreground font-normal">@</span> {game.home_team}
                </h4>
                <span className="text-[10px] text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded">
                  {game.bookmaker}
                </span>
              </div>

              <p className="text-[10px] text-muted-foreground">{timeLabel}</p>

              {/* Odds grid */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                {/* Column headers */}
                <span className="text-muted-foreground" />
                <span className="text-muted-foreground text-center font-medium">Moneyline</span>
                <span className="text-muted-foreground text-center font-medium">Spread</span>

                {/* Away row */}
                <span className="font-medium truncate">{game.away_team}</span>
                <span className={`text-center font-semibold tabular-nums ${game.moneyline_away > 0 ? 'text-positive' : 'text-negative'}`}>
                  {formatOdds(game.moneyline_away)}
                </span>
                <span className="text-center tabular-nums text-muted-foreground">{game.spread_away}</span>

                {/* Home row */}
                <span className="font-medium truncate">{game.home_team}</span>
                <span className={`text-center font-semibold tabular-nums ${game.moneyline_home > 0 ? 'text-positive' : 'text-negative'}`}>
                  {formatOdds(game.moneyline_home)}
                </span>
                <span className="text-center tabular-nums text-muted-foreground">{game.spread_home}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
