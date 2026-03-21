import { useState, Fragment } from 'react';
import { Cloud, Wind, Thermometer, ChevronDown, ChevronRight, Search, ArrowUp, ArrowDown, Minus, TrendingUp, BarChart3, Zap } from 'lucide-react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { PlayerDetailPanel } from '@/components/mlb/PlayerDetailPanel';
import { PitcherDetailPanel } from '@/components/mlb/PitcherDetailPanel';
import { todaysGames, mlbPitcherMatchups, mlbBatterProps, topProps, lineDiscrepancies } from '@/lib/mock-data';

const mlbGames = todaysGames.filter(g => g.sport === 'mlb');
const mlbProps = topProps.filter(p => p.sport === 'mlb');
const mlbLines = lineDiscrepancies.filter(l => l.sport === 'mlb');

const parkFactors: Record<string, { pf: number; wind: string; temp: number; note: string }> = {
  'Fenway Park': { pf: 1.08, wind: '12mph Out RF', temp: 68, note: 'Hitter+' },
  'Oracle Park': { pf: 0.91, wind: '8mph In CF', temp: 61, note: 'Pitcher+' },
  'Globe Life Field': { pf: 1.02, wind: 'Dome', temp: 72, note: 'Neutral' },
  'Citi Field': { pf: 0.96, wind: '6mph Calm', temp: 65, note: 'Slight P+' },
  'American Family Field': { pf: 1.04, wind: 'Dome', temp: 70, note: 'Slight H+' },
};

const batterFilter = ['All', 'Total Bases', 'Hits', 'H+R+RBI', 'Runs', 'RBI', 'HR', 'SB'] as const;

export default function MLBDashboard() {
  const [expandedPitcher, setExpandedPitcher] = useState<string | null>(null);
  const [expandedBatter, setExpandedBatter] = useState<string | null>(null);
  const [expandedEdge, setExpandedEdge] = useState<string | null>(null);
  const [activeBatterFilter, setActiveBatterFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBatters = mlbBatterProps
    .filter(bp => activeBatterFilter === 'All' || bp.propType === activeBatterFilter)
    .filter(bp => !searchQuery || bp.player.toLowerCase().includes(searchQuery.toLowerCase()) || bp.team.toLowerCase().includes(searchQuery.toLowerCase()));

  const sortedEdges = [...mlbProps].sort((a, b) => b.edge - a.edge);

  return (
    <div className="space-y-4 max-w-[1600px]">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight">MLB Research Terminal</h1>
            <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest bg-positive/10 text-positive border border-positive/20 rounded">
              Live
            </span>
            <span className="text-[11px] text-muted-foreground tabular-nums">
              {mlbGames.length} games · {mlbBatterProps.length} batter props · {mlbPitcherMatchups.length} pitcher matchups · {mlbProps.length} edges
            </span>
          </div>
        </div>
        <div className="relative">
          <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search players, teams..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="h-8 pl-8 pr-3 text-xs bg-secondary border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 w-56"
          />
        </div>
      </div>

      {/* ─── TODAY'S SLATE (compact row) ─── */}
      <div className="grid grid-cols-5 gap-2">
        {mlbGames.map((g) => {
          const pf = g.venue ? parkFactors[g.venue] : null;
          return (
            <div key={g.id} className="bg-card border border-border rounded-lg p-3 hover:border-primary/30 transition-colors group">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] text-muted-foreground tabular-nums">{g.time}</span>
                <span className="text-[10px] text-primary font-semibold tabular-nums">{g.propCount} props</span>
              </div>
              <p className="font-semibold text-[13px] leading-tight">{g.awayTeam} <span className="text-muted-foreground/60 font-normal">@</span> {g.homeTeam}</p>
              {g.probablePitchers && (
                <p className="text-[11px] text-muted-foreground mt-1 truncate">
                  {g.probablePitchers.away} <span className="text-border mx-0.5">v</span> {g.probablePitchers.home}
                </p>
              )}
              <div className="flex items-center gap-2 mt-2 text-[10px] text-muted-foreground">
                {pf && (
                  <>
                    <span className={`font-semibold tabular-nums ${pf.pf > 1.03 ? 'text-positive' : pf.pf < 0.97 ? 'text-negative' : 'text-muted-foreground'}`}>
                      PF {pf.pf.toFixed(2)}
                    </span>
                    <span className="text-border">·</span>
                    <span>{pf.temp}°</span>
                    <span className="text-border">·</span>
                    <span className="truncate">{pf.wind}</span>
                  </>
                )}
              </div>
              {g.injuries && g.injuries.length > 0 && (
                <p className="text-[10px] text-negative mt-1.5 truncate">⚠ {g.injuries[0]}</p>
              )}
            </div>
          );
        })}
      </div>

      {/* ─── PITCHING MATCHUP BOARD ─── */}
      <section className="bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">Pitching Matchup Board</h2>
            <span className="text-[10px] text-muted-foreground tabular-nums bg-muted px-1.5 py-0.5 rounded">{mlbPitcherMatchups.length}</span>
          </div>
          <span className="text-[10px] text-muted-foreground">Click row to expand detail + recent starts</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border text-[10px] text-muted-foreground uppercase tracking-wider">
                <th className="w-5 p-2.5"></th>
                <th className="text-left p-2.5 font-medium">Pitcher</th>
                <th className="text-left p-2.5 font-medium">Matchup</th>
                <th className="text-center p-2.5 font-medium">H</th>
                <th className="text-center p-2.5 font-medium">Opp K%</th>
                <th className="p-2.5 font-medium text-center border-l border-border/40">K Line</th>
                <th className="p-2.5 font-medium text-center">Model K</th>
                <th className="p-2.5 font-medium text-center">K Edge</th>
                <th className="p-2.5 font-medium text-center border-l border-border/40">Outs</th>
                <th className="p-2.5 font-medium text-center">M.Outs</th>
                <th className="p-2.5 font-medium text-center border-l border-border/40">ER</th>
                <th className="p-2.5 font-medium text-center">M.ER</th>
                <th className="p-2.5 font-medium text-center border-l border-border/40">Conf</th>
                <th className="text-left p-2.5 font-medium">Pitch Notes</th>
              </tr>
            </thead>
            <tbody>
              {mlbPitcherMatchups.map((pm) => {
                const isExpanded = expandedPitcher === pm.id;
                const kEdge = pm.modelK - pm.kLine;
                const outsEdge = pm.modelOuts - pm.outsLine;
                const erEdge = pm.erLine - pm.modelER;
                return (
                  <Fragment key={pm.id}>
                    <tr
                      onClick={() => setExpandedPitcher(isExpanded ? null : pm.id)}
                      className={`border-b border-border/40 cursor-pointer transition-colors ${isExpanded ? 'bg-primary/5' : 'hover:bg-muted/30'}`}
                    >
                      <td className="p-2.5 text-center">
                        {isExpanded ? <ChevronDown className="h-3 w-3 text-primary" /> : <ChevronRight className="h-3 w-3 text-muted-foreground" />}
                      </td>
                      <td className="p-2.5 font-semibold whitespace-nowrap">{pm.pitcher}</td>
                      <td className="p-2.5 text-muted-foreground whitespace-nowrap">
                        <span className="text-foreground/80">{pm.team}</span>
                        <span className="mx-1 text-border">vs</span>
                        {pm.opponent}
                      </td>
                      <td className="p-2.5 text-center">
                        <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${pm.hand === 'L' ? 'bg-caution/10 text-caution' : 'bg-muted text-muted-foreground'}`}>
                          {pm.hand}HP
                        </span>
                      </td>
                      <td className="p-2.5 text-center tabular-nums">
                        <span className={`font-semibold ${pm.oppKRate >= 25 ? 'text-positive' : pm.oppKRate >= 22 ? 'text-foreground' : 'text-caution'}`}>
                          {pm.oppKRate}%
                        </span>
                      </td>
                      <td className="p-2.5 text-center tabular-nums border-l border-border/40">{pm.kLine}</td>
                      <td className="p-2.5 text-center tabular-nums font-bold text-foreground">{pm.modelK.toFixed(1)}</td>
                      <td className="p-2.5 text-center">
                        <span className={`tabular-nums text-xs font-bold px-1.5 py-0.5 rounded ${kEdge >= 0.5 ? 'bg-positive/10 text-positive' : kEdge > 0 ? 'text-foreground' : 'text-negative'}`}>
                          {kEdge > 0 ? '+' : ''}{kEdge.toFixed(1)}
                        </span>
                      </td>
                      <td className="p-2.5 text-center tabular-nums border-l border-border/40">{pm.outsLine}</td>
                      <td className="p-2.5 text-center tabular-nums font-medium">
                        <span className={outsEdge >= 0.5 ? 'text-positive' : ''}>{pm.modelOuts.toFixed(1)}</span>
                      </td>
                      <td className="p-2.5 text-center tabular-nums border-l border-border/40">{pm.erLine}</td>
                      <td className="p-2.5 text-center tabular-nums font-medium">
                        <span className={erEdge > 0 ? 'text-positive' : erEdge < 0 ? 'text-negative' : ''}>{pm.modelER.toFixed(1)}</span>
                      </td>
                      <td className="p-2.5 border-l border-border/40">
                        <div className="flex items-center gap-1.5">
                          <div className="h-1.5 w-12 rounded-full bg-muted overflow-hidden">
                            <div
                              className={`h-full rounded-full ${pm.confidence >= 75 ? 'bg-positive' : pm.confidence >= 60 ? 'bg-caution' : 'bg-muted-foreground'}`}
                              style={{ width: `${pm.confidence}%` }}
                            />
                          </div>
                          <span className="text-[11px] tabular-nums font-semibold text-muted-foreground">{pm.confidence}</span>
                        </div>
                      </td>
                      <td className="p-2.5 text-[11px] text-muted-foreground max-w-[200px] truncate">{pm.pitchCountNotes}</td>
                    </tr>
                    {isExpanded && (
                      <tr><td colSpan={14} className="p-0"><PitcherDetailPanel pitcher={pm.pitcher} /></td></tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* ─── BATTER PROP BOARD ─── */}
      <section className="bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-caution" />
            <h2 className="text-sm font-semibold">Batter Prop Board</h2>
            <span className="text-[10px] text-muted-foreground tabular-nums bg-muted px-1.5 py-0.5 rounded">{filteredBatters.length}</span>
          </div>
          <div className="flex gap-1">
            {batterFilter.map(f => (
              <button
                key={f}
                onClick={() => setActiveBatterFilter(f)}
                className={`px-2.5 py-1 text-[10px] rounded transition-colors font-medium ${
                  activeBatterFilter === f
                    ? 'bg-primary/10 text-primary border border-primary/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted border border-transparent'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border text-[10px] text-muted-foreground uppercase tracking-wider">
                <th className="w-5 p-2.5"></th>
                <th className="text-left p-2.5 font-medium">Player</th>
                <th className="text-left p-2.5 font-medium">Team</th>
                <th className="text-center p-2.5 font-medium">Ord</th>
                <th className="text-left p-2.5 font-medium">vs Pitcher</th>
                <th className="text-center p-2.5 font-medium">Split</th>
                <th className="text-left p-2.5 font-medium">Market</th>
                <th className="text-center p-2.5 font-medium border-l border-border/40">Line</th>
                <th className="text-center p-2.5 font-medium">Model</th>
                <th className="text-center p-2.5 font-medium">Edge</th>
                <th className="text-center p-2.5 font-medium border-l border-border/40">Conf</th>
                <th className="text-center p-2.5 font-medium">Trend</th>
                <th className="text-left p-2.5 font-medium">Book</th>
                <th className="text-center p-2.5 font-medium">Signal</th>
              </tr>
            </thead>
            <tbody>
              {filteredBatters.map((bp) => {
                const isExpanded = expandedBatter === bp.id;
                const isFavorableSplit = bp.hand !== bp.pitcherHand;
                const rec: 'strong' | 'lean' | 'pass' = bp.confidence >= 75 ? 'strong' : bp.confidence >= 60 ? 'lean' : 'pass';
                return (
                  <Fragment key={bp.id}>
                    <tr
                      onClick={() => setExpandedBatter(isExpanded ? null : bp.id)}
                      className={`border-b border-border/40 cursor-pointer transition-colors ${isExpanded ? 'bg-primary/5' : 'hover:bg-muted/30'}`}
                    >
                      <td className="p-2.5 text-center">
                        {isExpanded ? <ChevronDown className="h-3 w-3 text-primary" /> : <ChevronRight className="h-3 w-3 text-muted-foreground" />}
                      </td>
                      <td className="p-2.5 font-semibold whitespace-nowrap">{bp.player}</td>
                      <td className="p-2.5 text-muted-foreground">{bp.team}</td>
                      <td className="p-2.5 text-center">
                        <span className={`tabular-nums text-[11px] font-bold px-1.5 py-0.5 rounded ${bp.battingOrder <= 3 ? 'bg-positive/10 text-positive' : bp.battingOrder <= 6 ? 'bg-muted text-foreground' : 'bg-muted text-muted-foreground'}`}>
                          {bp.battingOrder}
                        </span>
                      </td>
                      <td className="p-2.5 text-muted-foreground whitespace-nowrap">{bp.oppPitcher}</td>
                      <td className="p-2.5 text-center">
                        <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${isFavorableSplit ? 'bg-positive/10 text-positive' : 'bg-negative/10 text-negative'}`}>
                          {bp.hand}v{bp.pitcherHand}
                        </span>
                      </td>
                      <td className="p-2.5 text-xs">{bp.propType}</td>
                      <td className="p-2.5 text-center tabular-nums font-medium border-l border-border/40">{bp.line}</td>
                      <td className="p-2.5 text-center tabular-nums font-bold text-foreground">{bp.modelProjection.toFixed(1)}</td>
                      <td className="p-2.5 text-center">
                        <span className={`tabular-nums text-xs font-bold px-1.5 py-0.5 rounded ${bp.edge >= 6 ? 'bg-positive/10 text-positive' : bp.edge >= 3 ? 'text-foreground' : bp.edge > 0 ? 'text-muted-foreground' : 'bg-negative/10 text-negative'}`}>
                          {bp.edge > 0 ? '+' : ''}{bp.edge.toFixed(1)}%
                        </span>
                      </td>
                      <td className="p-2.5 border-l border-border/40">
                        <div className="flex items-center gap-1.5">
                          <div className="h-1.5 w-10 rounded-full bg-muted overflow-hidden">
                            <div
                              className={`h-full rounded-full ${bp.confidence >= 75 ? 'bg-positive' : bp.confidence >= 60 ? 'bg-caution' : 'bg-muted-foreground'}`}
                              style={{ width: `${bp.confidence}%` }}
                            />
                          </div>
                          <span className="text-[11px] tabular-nums font-semibold text-muted-foreground">{bp.confidence}</span>
                        </div>
                      </td>
                      <td className="p-2.5 text-center">
                        <StatusBadge type={bp.recentTrend} className="text-[10px]" />
                      </td>
                      <td className="p-2.5 text-[11px] text-muted-foreground">{bp.sportsbook}</td>
                      <td className="p-2.5 text-center">
                        <StatusBadge type={rec} className="text-[10px]" />
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr><td colSpan={14} className="p-0"><PlayerDetailPanel player={bp.player} /></td></tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* ─── LOWER TRIPLE: BEST EDGES / LINE DISCREPANCIES / SIMULATION ─── */}
      <div className="grid lg:grid-cols-3 gap-3">
        {/* Best Edges */}
        <section className="bg-card border border-border rounded-lg lg:col-span-1">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
            <TrendingUp className="h-4 w-4 text-positive" />
            <h2 className="text-sm font-semibold">Best Edges</h2>
            <span className="text-[10px] text-muted-foreground tabular-nums bg-muted px-1.5 py-0.5 rounded">{sortedEdges.length}</span>
          </div>
          <div className="divide-y divide-border/40">
            {sortedEdges.map((p) => {
              const isExpanded = expandedEdge === p.id;
              return (
                <div key={p.id}>
                  <div
                    onClick={() => setExpandedEdge(isExpanded ? null : p.id)}
                    className={`px-4 py-3 cursor-pointer transition-colors ${isExpanded ? 'bg-primary/5' : 'hover:bg-muted/30'}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        {isExpanded ? <ChevronDown className="h-3 w-3 text-primary shrink-0" /> : <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-[13px]">{p.player}</span>
                            <StatusBadge type={p.recommendation} className="text-[9px]" />
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{p.game} · {p.propType}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0 ml-2">
                        <span className={`tabular-nums text-sm font-bold ${p.edge >= 7 ? 'text-positive' : p.edge >= 4 ? 'text-caution' : 'text-muted-foreground'}`}>
                          +{p.edge.toFixed(1)}%
                        </span>
                        <p className="text-[10px] tabular-nums text-muted-foreground">{p.confidence} conf</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 ml-5 text-[10px]">
                      <span className="text-muted-foreground">
                        <span className={p.side === 'over' ? 'text-positive font-semibold' : 'text-negative font-semibold'}>{p.side.toUpperCase()}</span> {p.line}
                      </span>
                      <span className="text-border">→</span>
                      <span className="tabular-nums font-semibold text-foreground">Model {p.modelProjection.toFixed(1)}</span>
                      <span className="text-border">·</span>
                      <span className="text-muted-foreground">{p.sportsbook}</span>
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="px-4 pb-3">
                      <div className="bg-muted/30 rounded p-3 text-[11px] text-muted-foreground leading-relaxed border border-border/40">
                        {p.rationale}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Line Discrepancies */}
        <section className="bg-card border border-border rounded-lg lg:col-span-1">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
            <ArrowUp className="h-4 w-4 text-caution" />
            <h2 className="text-sm font-semibold">Line Discrepancies</h2>
            <span className="text-[10px] text-muted-foreground tabular-nums bg-muted px-1.5 py-0.5 rounded">{mlbLines.length}</span>
          </div>
          <div className="divide-y divide-border/40">
            {mlbLines.map((ld) => (
              <div key={ld.id} className="px-4 py-3">
                <div className="flex items-center justify-between mb-1.5">
                  <div>
                    <span className="font-semibold text-[13px]">{ld.player}</span>
                    <span className="text-[10px] text-muted-foreground ml-1.5">{ld.game}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {ld.movement === 'up' && <ArrowUp className="h-3 w-3 text-positive" />}
                    {ld.movement === 'down' && <ArrowDown className="h-3 w-3 text-negative" />}
                    {ld.movement === 'stable' && <Minus className="h-3 w-3 text-muted-foreground" />}
                    <span className="text-[10px] text-muted-foreground">{ld.movement}</span>
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground mb-2">{ld.market}</p>
                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <div className="bg-muted/40 rounded p-2 text-center">
                    <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">Best Over</p>
                    <p className="tabular-nums font-bold text-positive">{ld.bestOver.line}</p>
                    <p className="text-[9px] text-muted-foreground">{ld.bestOver.book}</p>
                  </div>
                  <div className="bg-muted/40 rounded p-2 text-center">
                    <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">Consensus</p>
                    <p className="tabular-nums font-bold">{ld.consensus}</p>
                    <p className={`text-[9px] font-semibold ${ld.diffFromConsensus > 0 ? 'text-positive' : 'text-muted-foreground'}`}>
                      {ld.diffFromConsensus > 0 ? `+${ld.diffFromConsensus}` : '—'} diff
                    </p>
                  </div>
                  <div className="bg-muted/40 rounded p-2 text-center">
                    <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">Best Under</p>
                    <p className="tabular-nums font-bold text-negative">{ld.bestUnder.line}</p>
                    <p className="text-[9px] text-muted-foreground">{ld.bestUnder.book}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Simulation Snapshot */}
        <section className="bg-card border border-border rounded-lg lg:col-span-1">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
            <BarChart3 className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">Simulation Snapshot</h2>
          </div>
          <div className="divide-y divide-border/40">
            {sortedEdges.slice(0, 4).map((p) => {
              const overPct = Math.min(95, 50 + p.edge * 2.2);
              const underPct = 100 - overPct;
              return (
                <div key={p.id} className="px-4 py-3">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="font-semibold text-[13px]">{p.player}</span>
                      <span className="text-[10px] text-muted-foreground ml-1.5">{p.propType} {p.side.toUpperCase()} {p.line}</span>
                    </div>
                    <StatusBadge type={p.recommendation} className="text-[9px]" />
                  </div>
                  {/* Mini distribution bar */}
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="flex-1 h-2.5 rounded-full bg-muted overflow-hidden flex">
                      <div className="bg-positive/60 h-full transition-all" style={{ width: `${overPct}%` }} />
                      <div className="bg-negative/40 h-full transition-all" style={{ width: `${underPct}%` }} />
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] tabular-nums">
                    <span className="text-positive font-semibold">Over {overPct.toFixed(1)}%</span>
                    <span className="text-muted-foreground">Model {p.modelProjection.toFixed(1)} · EV +{(p.edge * 0.8).toFixed(1)}%</span>
                    <span className="text-negative font-semibold">Under {underPct.toFixed(1)}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
