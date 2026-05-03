import { useState, useMemo } from 'react';
import { ChevronDown, Zap, ArrowRight } from 'lucide-react';
import { EVGauge } from '@/components/EVGauge';
import { usePlays } from '@/hooks/use-supabase-data';
import { useAuth } from '@/hooks/use-auth';
import { SignedOutState, NoDataState } from '@/components/AuthStates';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import type { PropOpportunity, Recommendation, RiskTier } from '@/lib/types';

/* ─── Sport config ─── */
const SPORTS = [
  { value: 'all', label: 'All Sports' },
  { value: 'baseball_mlb', label: 'MLB' },
  { value: 'basketball_nba', label: 'NBA' },
  { value: 'americanfootball_nfl', label: 'NFL' },
  { value: 'icehockey_nhl', label: 'NHL' },
  { value: 'soccer', label: 'Soccer' },
  { value: 'golf', label: 'PGA' },
];

function mapPlayToEdge(p: any) {
  const edge = p.edge_percent ?? 0;
  const confidence = p.confidence_score ?? 50;
  const rec: Recommendation = edge >= 7 && confidence >= 70 ? 'strong' : edge >= 4 ? 'lean' : 'pass';
  const sport = p.sport ?? 'mlb';
  const sportLabel = sport.includes('mlb') || sport.includes('baseball') ? 'MLB'
    : sport.includes('nba') || sport.includes('basketball') ? 'NBA'
    : sport.includes('nfl') || sport.includes('football') ? 'NFL'
    : sport.includes('nhl') || sport.includes('hockey') ? 'NHL'
    : sport.includes('soccer') ? 'Soccer'
    : sport.includes('golf') || sport.includes('pga') ? 'PGA'
    : sport.toUpperCase();

  return {
    id: String(p.id),
    sport,
    sportLabel,
    matchup: `${p.away_team ?? '???'} @ ${p.home_team ?? '???'}`,
    awayTeam: p.away_team ?? '???',
    homeTeam: p.home_team ?? '???',
    betType: p.market ?? 'Spread',
    line: p.pick_label ?? '—',
    edge,
    evPercent: edge,
    confidence,
    recommendation: rec,
    gameTime: p.commence_time ? new Date(p.commence_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '',
    gameDate: p.commence_time ? new Date(p.commence_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Today',
    sportsbook: p.best_book ?? 'Best Book',
    se24Score: p.se24_score,
  };
}

/* ─── Edge Card ─── */
function EdgeCard({ edge }: { edge: ReturnType<typeof mapPlayToEdge> }) {
  const isBestBet = edge.recommendation === 'strong';

  return (
    <div className="bg-card border border-border/60 rounded-xl p-4 hover:border-primary/30 transition-all">
      {/* Header: sport + time + badge */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
            {edge.sportLabel}
          </span>
          <span className="text-[10px] text-muted-foreground/60">
            {edge.gameDate} {edge.gameTime}
          </span>
        </div>
        {isBestBet && (
          <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-primary/15 text-primary border border-primary/30">
            Best Bet
          </span>
        )}
      </div>

      {/* Main row: matchup + gauge */}
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          {/* Matchup */}
          <h3 className="text-lg font-black tracking-tight truncate">
            {edge.awayTeam} <span className="text-muted-foreground/50 font-normal">@</span> {edge.homeTeam}
          </h3>

          {/* Bet details */}
          <div className="flex items-center gap-4 mt-1.5">
            <div>
              <span className="text-[10px] text-muted-foreground/60 uppercase tracking-wider block">
                {edge.betType}
              </span>
              <span className="text-sm font-semibold">{edge.line}</span>
            </div>
            <div>
              <span className="text-[10px] text-muted-foreground/60 uppercase tracking-wider block">Edge</span>
              <span className="text-sm font-bold text-primary">+{edge.edge.toFixed(1)}%</span>
            </div>
            {edge.se24Score && (
              <div>
                <span className="text-[10px] text-muted-foreground/60 uppercase tracking-wider block">SE24</span>
                <span className="text-sm font-semibold">{edge.se24Score}</span>
              </div>
            )}
          </div>
        </div>

        {/* EV Gauge */}
        <EVGauge value={edge.evPercent} size={68} strokeWidth={4} />
      </div>

      {/* Footer: sportsbook */}
      <div className="mt-3 pt-2.5 border-t border-border/40 flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground/60">
          Best at <span className="text-muted-foreground font-medium">{edge.sportsbook}</span>
        </span>
        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/40" />
      </div>
    </div>
  );
}

/* ─── Main Page ─── */
export default function Edges() {
  const { user } = useAuth();
  const { data: playsRaw, isLoading } = usePlays();
  const [sportFilter, setSportFilter] = useState('all');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const edges = useMemo(() => {
    if (!playsRaw) return [];
    return playsRaw
      .map(mapPlayToEdge)
      .filter(e => sportFilter === 'all' || e.sport.includes(sportFilter.replace('_', '').replace('baseball', '').replace('basketball', '').replace('americanfootball', '').replace('icehockey', '')))
      .sort((a, b) => b.edge - a.edge);
  }, [playsRaw, sportFilter]);

  if (!user) return <SignedOutState />;

  const selectedSport = SPORTS.find(s => s.value === sportFilter) ?? SPORTS[0];

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-black tracking-tight">Edge Finder</h1>
          <p className="text-[11px] text-muted-foreground">Today's detected edges across all sports</p>
        </div>

        {/* Sport dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-border bg-card hover:border-primary/30 transition-colors"
          >
            {selectedSport.label}
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          {dropdownOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
              <div className="absolute right-0 top-full mt-1 z-50 bg-card border border-border rounded-lg shadow-xl py-1 min-w-[140px]">
                {SPORTS.map(s => (
                  <button
                    key={s.value}
                    onClick={() => { setSportFilter(s.value); setDropdownOpen(false); }}
                    className={`w-full text-left px-3 py-2 text-xs hover:bg-muted/50 transition-colors ${
                      sportFilter === s.value ? 'text-primary font-semibold' : 'text-muted-foreground'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Summary bar */}
      <div className="flex items-center gap-2 text-[10px] text-muted-foreground/60">
        <Zap className="h-3 w-3 text-primary" />
        <span>{edges.length} edges detected</span>
        <span className="text-muted-foreground/30">|</span>
        <span>Updated just now</span>
      </div>

      {/* Edge cards */}
      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <Skeleton key={i} className="h-36 w-full rounded-xl" />)}
        </div>
      ) : edges.length === 0 ? (
        <NoDataState
          icon={<Zap className="h-8 w-8 text-muted-foreground/30" />}
          title="No edges detected"
          subtitle="Check back when games are closer to start time."
        />
      ) : (
        <div className="space-y-3">
          {edges.map(edge => (
            <EdgeCard key={edge.id} edge={edge} />
          ))}
        </div>
      )}
    </div>
  );
}
