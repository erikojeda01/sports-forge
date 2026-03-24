import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw } from 'lucide-react';

interface Outcome {
  name: string;
  price: number;
  point?: number;
}

interface Market {
  key: string;
  outcomes: Outcome[];
}

interface Bookmaker {
  key: string;
  title: string;
  markets: Market[];
}

interface OddsGame {
  home_team: string;
  away_team: string;
  bookmakers: Bookmaker[];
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
      const res = await fetch('https://erikojeda1.app.n8n.cloud/webhook/nba-odds');
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : [data];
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
          {loading ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <RefreshCw className="h-3 w-3" />
          )}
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
          const book = game.bookmakers?.[0];
          const market = book?.markets?.[0];
          const outcomes = market?.outcomes ?? [];

          return (
            <div key={i} className="border border-border/50 rounded-md p-3 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">
                  {game.away_team} <span className="text-muted-foreground font-normal">@</span> {game.home_team}
                </h4>
                {book && (
                  <span className="text-[10px] text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded">
                    {book.title}
                  </span>
                )}
              </div>

              {outcomes.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {outcomes.map((o, j) => (
                    <div
                      key={j}
                      className="bg-muted/30 border border-border/40 rounded p-2 text-xs flex items-center justify-between"
                    >
                      <span className="font-medium">{o.name}</span>
                      <div className="flex items-center gap-2">
                        {o.point !== undefined && (
                          <span className="text-muted-foreground tabular-nums">
                            {o.point > 0 ? `+${o.point}` : o.point}
                          </span>
                        )}
                        <span
                          className={`font-semibold tabular-nums ${
                            o.price > 0 ? 'text-positive' : 'text-negative'
                          }`}
                        >
                          {o.price > 0 ? `+${o.price}` : o.price}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[10px] text-muted-foreground">No market data available</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
