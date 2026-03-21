import { useState } from 'react';
import { Cloud, Wind, Thermometer, ChevronDown, ChevronRight, Search, Filter } from 'lucide-react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { PlayerDetailPanel } from '@/components/mlb/PlayerDetailPanel';
import { PitcherDetailPanel } from '@/components/mlb/PitcherDetailPanel';
import { BullpenPanel } from '@/components/mlb/BullpenPanel';
import { LineupPanel } from '@/components/mlb/LineupPanel';
import { todaysGames, mlbPitcherMatchups, mlbBatterProps, topProps } from '@/lib/mock-data';

const mlbGames = todaysGames.filter(g => g.sport === 'mlb');
const mlbProps = topProps.filter(p => p.sport === 'mlb');

const parkFactors = [
  { venue: 'Fenway Park', parkFactor: 1.08, weather: '68°F', wind: '12mph Out to RF', temp: 68, condition: 'Partly Cloudy', impact: 'Hitter friendly — wind boosts HR to RF' },
  { venue: 'Oracle Park', parkFactor: 0.91, weather: '61°F', wind: '8mph In from CF', temp: 61, condition: 'Fog Likely', impact: 'Pitcher friendly — cool marine air suppresses fly balls' },
  { venue: 'Globe Life Field', parkFactor: 1.02, weather: 'Dome 72°F', wind: 'N/A', temp: 72, condition: 'Retractable Roof Closed', impact: 'Neutral — controlled environment' },
  { venue: 'Citi Field', parkFactor: 0.96, weather: '65°F', wind: '6mph Calm', temp: 65, condition: 'Partly Cloudy', impact: 'Slight pitcher lean — suppresses HR' },
  { venue: 'American Family Field', parkFactor: 1.04, weather: 'Dome 70°F', wind: 'N/A', temp: 70, condition: 'Roof Closed', impact: 'Slight hitter lean' },
];

type Tab = 'games' | 'pitchers' | 'batters' | 'edges' | 'context' | 'bullpen' | 'lineups';

export default function MLBDashboard() {
  const [tab, setTab] = useState<Tab>('games');
  const [expandedPitcher, setExpandedPitcher] = useState<string | null>(null);
  const [expandedBatter, setExpandedBatter] = useState<string | null>(null);
  const [expandedEdge, setExpandedEdge] = useState<string | null>(null);
  const [batterFilter, setBatterFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: 'games', label: "Today's Slate", count: mlbGames.length },
    { key: 'pitchers', label: 'Pitching Board' },
    { key: 'batters', label: 'Batter Props', count: mlbBatterProps.length },
    { key: 'edges', label: 'Best Edges', count: mlbProps.length },
    { key: 'lineups', label: 'Lineups' },
    { key: 'bullpen', label: 'Bullpen' },
    { key: 'context', label: 'Park & Weather' },
  ];

  const filteredBatters = mlbBatterProps
    .filter(bp => batterFilter === 'All' || bp.propType === batterFilter)
    .filter(bp => !searchQuery || bp.player.toLowerCase().includes(searchQuery.toLowerCase()) || bp.team.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-5 max-w-[1440px]">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">MLB Research Terminal</h1>
            <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest bg-positive/10 text-positive border border-positive/20 rounded">
              In Season
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">{mlbGames.length} games today · {mlbBatterProps.length} batter props · {mlbPitcherMatchups.length} pitcher matchups</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search players..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="h-8 pl-8 pr-3 text-xs bg-secondary border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 w-48"
            />
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-0.5 border-b border-border">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
              tab === t.key
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {t.label}
            {t.count !== undefined && (
              <span className={`tabular-nums px-1.5 py-0.5 rounded text-[10px] ${tab === t.key ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Today's Games */}
      {tab === 'games' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {mlbGames.map((g) => (
            <div key={g.id} className="bg-card border border-border rounded-lg p-4 hover:border-primary/20 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground tabular-nums">{g.time}</span>
                <span className="text-[10px] text-primary font-medium tabular-nums">{g.propCount} props</span>
              </div>
              <p className="font-semibold text-sm">{g.awayTeam} <span className="text-muted-foreground font-normal">@</span> {g.homeTeam}</p>
              {g.probablePitchers && (
                <p className="text-xs text-muted-foreground mt-1.5">
                  <span className="text-foreground/80">{g.probablePitchers.away}</span>
                  <span className="mx-1.5 text-border">vs</span>
                  <span className="text-foreground/80">{g.probablePitchers.home}</span>
                </p>
              )}
              <div className="flex items-center gap-3 mt-3 text-[11px] text-muted-foreground">
                {g.venue && <span>{g.venue}</span>}
                {g.weather && <span className="flex items-center gap-1"><Cloud className="h-3 w-3" />{g.weather}</span>}
              </div>
              {g.injuries && g.injuries.length > 0 && (
                <div className="mt-2 pt-2 border-t border-border/40">
                  {g.injuries.map((inj, i) => (
                    <span key={i} className="text-[11px] text-negative flex items-center gap-1">⚠ {inj}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pitcher Matchup Board */}
      {tab === 'pitchers' && (
        <div className="bg-card border border-border rounded-lg">
          <div className="p-4 border-b border-border">
            <h2 className="text-sm font-semibold">Pitching Matchup Board</h2>
            <p className="text-[11px] text-muted-foreground mt-0.5">Click any row to expand pitcher detail, recent starts, and season stats</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[10px] text-muted-foreground uppercase tracking-wider">
                  <th className="text-left p-3 font-medium w-5"></th>
                  <th className="text-left p-3 font-medium">Pitcher</th>
                  <th className="text-left p-3 font-medium">Team</th>
                  <th className="text-center p-3 font-medium">H</th>
                  <th className="text-left p-3 font-medium">vs</th>
                  <th className="text-right p-3 font-medium">K Line</th>
                  <th className="text-right p-3 font-medium">Model K</th>
                  <th className="text-right p-3 font-medium">Outs</th>
                  <th className="text-right p-3 font-medium">M. Outs</th>
                  <th className="text-right p-3 font-medium">ER</th>
                  <th className="text-right p-3 font-medium">M. ER</th>
                  <th className="text-left p-3 font-medium">Conf</th>
                  <th className="text-right p-3 font-medium">Opp K%</th>
                  <th className="text-left p-3 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody>
                {mlbPitcherMatchups.map((pm) => {
                  const isExpanded = expandedPitcher === pm.id;
                  const kEdge = pm.modelK - pm.kLine;
                  return (
                    <Fragment key={pm.id}>
                      <tr
                        onClick={() => setExpandedPitcher(isExpanded ? null : pm.id)}
                        className={`border-b border-border/50 cursor-pointer transition-colors ${isExpanded ? 'bg-muted/40' : 'hover:bg-muted/20'}`}
                      >
                        <td className="p-3">
                          {isExpanded ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />}
                        </td>
                        <td className="p-3 font-medium">{pm.pitcher}</td>
                        <td className="p-3 text-muted-foreground">{pm.team}</td>
                        <td className="p-3 text-center"><span className={pm.hand === 'L' ? 'text-caution font-medium' : ''}>{pm.hand}</span></td>
                        <td className="p-3 text-muted-foreground">{pm.opponent}</td>
                        <td className="p-3 text-right tabular-nums">{pm.kLine}</td>
                        <td className="p-3 text-right tabular-nums font-medium">
                          <span className={kEdge >= 0.5 ? 'text-positive' : ''}>{pm.modelK.toFixed(1)}</span>
                        </td>
                        <td className="p-3 text-right tabular-nums">{pm.outsLine}</td>
                        <td className="p-3 text-right tabular-nums font-medium">{pm.modelOuts.toFixed(1)}</td>
                        <td className="p-3 text-right tabular-nums">{pm.erLine}</td>
                        <td className="p-3 text-right tabular-nums font-medium">
                          <span className={pm.modelER < pm.erLine ? 'text-positive' : pm.modelER > pm.erLine ? 'text-negative' : ''}>{pm.modelER.toFixed(1)}</span>
                        </td>
                        <td className="p-3"><ConfidenceBar value={pm.confidence} /></td>
                        <td className="p-3 text-right tabular-nums text-muted-foreground">{pm.oppKRate}%</td>
                        <td className="p-3 text-xs text-muted-foreground max-w-[180px] truncate">{pm.pitchCountNotes}</td>
                      </tr>
                      {isExpanded && (
                        <tr>
                          <td colSpan={14} className="p-0">
                            <PitcherDetailPanel pitcher={pm.pitcher} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Batter Prop Board */}
      {tab === 'batters' && (
        <div className="bg-card border border-border rounded-lg">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div>
              <h2 className="text-sm font-semibold">Batter Prop Board</h2>
              <p className="text-[11px] text-muted-foreground mt-0.5">Click any row to expand season stats, splits, and recent games</p>
            </div>
            <div className="flex gap-1.5">
              {['All', 'Total Bases', 'Hits', 'H+R+RBI'].map(f => (
                <button
                  key={f}
                  onClick={() => setBatterFilter(f)}
                  className={`px-3 py-1 text-[11px] rounded-md transition-colors font-medium ${
                    batterFilter === f
                      ? 'bg-primary/10 text-primary border border-primary/20'
                      : 'bg-secondary text-secondary-foreground hover:bg-muted border border-transparent'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[10px] text-muted-foreground uppercase tracking-wider">
                  <th className="text-left p-3 font-medium w-5"></th>
                  <th className="text-left p-3 font-medium">Player</th>
                  <th className="text-left p-3 font-medium">Team</th>
                  <th className="text-center p-3 font-medium">#</th>
                  <th className="text-left p-3 font-medium">vs Pitcher</th>
                  <th className="text-center p-3 font-medium">Split</th>
                  <th className="text-left p-3 font-medium">Prop</th>
                  <th className="text-right p-3 font-medium">Line</th>
                  <th className="text-right p-3 font-medium">Model</th>
                  <th className="text-right p-3 font-medium">Edge</th>
                  <th className="text-left p-3 font-medium">Conf</th>
                  <th className="text-left p-3 font-medium">Trend</th>
                  <th className="text-left p-3 font-medium">Book</th>
                </tr>
              </thead>
              <tbody>
                {filteredBatters.map((bp) => {
                  const isExpanded = expandedBatter === bp.id;
                  return (
                    <Fragment key={bp.id}>
                      <tr
                        onClick={() => setExpandedBatter(isExpanded ? null : bp.id)}
                        className={`border-b border-border/50 cursor-pointer transition-colors ${isExpanded ? 'bg-muted/40' : 'hover:bg-muted/20'}`}
                      >
                        <td className="p-3">
                          {isExpanded ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />}
                        </td>
                        <td className="p-3 font-medium">{bp.player}</td>
                        <td className="p-3 text-muted-foreground">{bp.team}</td>
                        <td className="p-3 text-center tabular-nums text-muted-foreground font-medium">{bp.battingOrder}</td>
                        <td className="p-3 text-muted-foreground">{bp.oppPitcher}</td>
                        <td className="p-3 text-center text-xs">
                          <span className={bp.hand !== bp.pitcherHand ? 'text-positive font-medium' : 'text-caution font-medium'}>
                            {bp.hand}v{bp.pitcherHand}
                          </span>
                        </td>
                        <td className="p-3">{bp.propType}</td>
                        <td className="p-3 text-right tabular-nums">{bp.line}</td>
                        <td className="p-3 text-right tabular-nums font-medium">{bp.modelProjection.toFixed(1)}</td>
                        <td className="p-3 text-right"><EdgeDisplay value={bp.edge} /></td>
                        <td className="p-3"><ConfidenceBar value={bp.confidence} /></td>
                        <td className="p-3"><StatusBadge type={bp.recentTrend} /></td>
                        <td className="p-3 text-xs text-muted-foreground">{bp.sportsbook}</td>
                      </tr>
                      {isExpanded && (
                        <tr>
                          <td colSpan={13} className="p-0">
                            <PlayerDetailPanel player={bp.player} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Best Edges */}
      {tab === 'edges' && (
        <div className="bg-card border border-border rounded-lg">
          <div className="p-4 border-b border-border">
            <h2 className="text-sm font-semibold">Best MLB Edges Today</h2>
            <p className="text-[11px] text-muted-foreground mt-0.5">Click to expand player detail and stats breakdown</p>
          </div>
          <div className="divide-y divide-border/50">
            {mlbProps.sort((a, b) => b.edge - a.edge).map((p) => {
              const isExpanded = expandedEdge === p.id;
              return (
                <div key={p.id}>
                  <div
                    onClick={() => setExpandedEdge(isExpanded ? null : p.id)}
                    className={`p-4 cursor-pointer transition-colors ${isExpanded ? 'bg-muted/30' : 'hover:bg-muted/20'}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {isExpanded ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm">{p.player}</span>
                            <span className="text-xs text-muted-foreground">{p.game}</span>
                            <StatusBadge type={p.recommendation} />
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {p.propType} <span className={p.side === 'over' ? 'text-positive' : 'text-negative'}>{p.side.toUpperCase()}</span> {p.line} — Model: <span className="text-foreground font-medium tabular-nums">{p.modelProjection.toFixed(1)}</span>
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <EdgeDisplay value={p.edge} />
                        <div className="mt-1"><ConfidenceBar value={p.confidence} /></div>
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-2 ml-6">{p.rationale}</p>
                  </div>
                  {isExpanded && <PlayerDetailPanel player={p.player} />}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Lineups */}
      {tab === 'lineups' && <LineupPanel />}

      {/* Bullpen */}
      {tab === 'bullpen' && <BullpenPanel />}

      {/* Park & Weather Context */}
      {tab === 'context' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {parkFactors.map((pf, i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm">{pf.venue}</h3>
                <span className={`text-xs tabular-nums font-semibold px-1.5 py-0.5 rounded ${pf.parkFactor > 1.03 ? 'bg-positive/10 text-positive' : pf.parkFactor < 0.97 ? 'bg-negative/10 text-negative' : 'bg-muted text-muted-foreground'}`}>
                  PF {pf.parkFactor.toFixed(2)}
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground flex items-center gap-1"><Thermometer className="h-3 w-3" />Temp</span>
                  <span className="tabular-nums">{pf.temp}°F</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground flex items-center gap-1"><Wind className="h-3 w-3" />Wind</span>
                  <span>{pf.wind}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground flex items-center gap-1"><Cloud className="h-3 w-3" />Conditions</span>
                  <span>{pf.condition}</span>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground mt-3 pt-3 border-t border-border/40 leading-relaxed">{pf.impact}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Need Fragment for expandable rows
import { Fragment } from 'react';
