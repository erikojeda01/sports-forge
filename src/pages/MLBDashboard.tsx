import { useState } from 'react';
import { Cloud, Wind, Thermometer, ChevronRight } from 'lucide-react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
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

type Tab = 'games' | 'pitchers' | 'batters' | 'edges' | 'context';

export default function MLBDashboard() {
  const [tab, setTab] = useState<Tab>('games');

  const tabs: { key: Tab; label: string }[] = [
    { key: 'games', label: "Today's Games" },
    { key: 'pitchers', label: 'Pitcher Board' },
    { key: 'batters', label: 'Batter Props' },
    { key: 'edges', label: 'Best Edges' },
    { key: 'context', label: 'Park & Weather' },
  ];

  return (
    <div className="space-y-6 max-w-[1400px]">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">MLB Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Baseball prop research terminal — {mlbGames.length} games today</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 border-b border-border">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Today's Games */}
      {tab === 'games' && (
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-3">
            {mlbGames.map((g) => (
              <div key={g.id} className="bg-card border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-muted-foreground">{g.time}</span>
                  <span className="text-xs text-primary tabular-nums">{g.propCount} props</span>
                </div>
                <p className="font-semibold">{g.awayTeam} @ {g.homeTeam}</p>
                {g.probablePitchers && (
                  <p className="text-sm text-muted-foreground mt-1">{g.probablePitchers.away} vs {g.probablePitchers.home}</p>
                )}
                <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                  {g.venue && <span>{g.venue}</span>}
                  {g.weather && <span className="flex items-center gap-1"><Cloud className="h-3 w-3" />{g.weather}</span>}
                </div>
                {g.injuries && g.injuries.length > 0 && (
                  <div className="mt-2">
                    {g.injuries.map((inj, i) => (
                      <span key={i} className="text-xs text-negative">{inj}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pitcher Matchup Board */}
      {tab === 'pitchers' && (
        <div className="bg-card border border-border rounded-lg">
          <div className="p-4 border-b border-border">
            <h2 className="text-sm font-semibold">Pitching Matchup Board</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="text-left p-3 font-medium">Pitcher</th>
                  <th className="text-left p-3 font-medium">Team</th>
                  <th className="text-center p-3 font-medium">Hand</th>
                  <th className="text-left p-3 font-medium">vs</th>
                  <th className="text-right p-3 font-medium">K Line</th>
                  <th className="text-right p-3 font-medium">Model K</th>
                  <th className="text-right p-3 font-medium">Outs Line</th>
                  <th className="text-right p-3 font-medium">Model Outs</th>
                  <th className="text-right p-3 font-medium">ER Line</th>
                  <th className="text-right p-3 font-medium">Model ER</th>
                  <th className="text-left p-3 font-medium">Confidence</th>
                  <th className="text-right p-3 font-medium">Opp K%</th>
                  <th className="text-left p-3 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody>
                {mlbPitcherMatchups.map((pm) => (
                  <tr key={pm.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium">{pm.pitcher}</td>
                    <td className="p-3 text-muted-foreground">{pm.team}</td>
                    <td className="p-3 text-center"><span className={pm.hand === 'L' ? 'text-caution' : 'text-foreground'}>{pm.hand}</span></td>
                    <td className="p-3 text-muted-foreground">{pm.opponent}</td>
                    <td className="p-3 text-right tabular-nums">{pm.kLine}</td>
                    <td className="p-3 text-right tabular-nums font-medium">{pm.modelK.toFixed(1)}</td>
                    <td className="p-3 text-right tabular-nums">{pm.outsLine}</td>
                    <td className="p-3 text-right tabular-nums font-medium">{pm.modelOuts.toFixed(1)}</td>
                    <td className="p-3 text-right tabular-nums">{pm.erLine}</td>
                    <td className="p-3 text-right tabular-nums font-medium">{pm.modelER.toFixed(1)}</td>
                    <td className="p-3"><ConfidenceBar value={pm.confidence} /></td>
                    <td className="p-3 text-right tabular-nums text-muted-foreground">{pm.oppKRate}%</td>
                    <td className="p-3 text-xs text-muted-foreground max-w-[200px] truncate">{pm.pitchCountNotes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Batter Prop Board */}
      {tab === 'batters' && (
        <div className="bg-card border border-border rounded-lg">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="text-sm font-semibold">Batter Prop Board</h2>
            <div className="flex gap-2">
              {['All', 'Total Bases', 'Hits', 'H+R+RBI'].map(f => (
                <button key={f} className="px-3 py-1 text-xs rounded-md bg-secondary text-secondary-foreground hover:bg-muted transition-colors">{f}</button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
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
                {mlbBatterProps.map((bp) => (
                  <tr key={bp.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium">{bp.player}</td>
                    <td className="p-3 text-muted-foreground">{bp.team}</td>
                    <td className="p-3 text-center tabular-nums text-muted-foreground">{bp.battingOrder}</td>
                    <td className="p-3 text-muted-foreground">{bp.oppPitcher}</td>
                    <td className="p-3 text-center text-xs">
                      <span className={bp.hand !== bp.pitcherHand ? 'text-positive' : 'text-caution'}>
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Best Edges */}
      {tab === 'edges' && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-lg">
            <div className="p-4 border-b border-border">
              <h2 className="text-sm font-semibold">Best MLB Edges Today</h2>
            </div>
            <div className="divide-y divide-border/50">
              {mlbProps.sort((a, b) => b.edge - a.edge).map((p) => (
                <div key={p.id} className="p-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold">{p.player}</span>
                        <span className="text-xs text-muted-foreground">{p.game}</span>
                        <StatusBadge type={p.recommendation} />
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {p.propType} {p.side.toUpperCase()} {p.line} — Model: {p.modelProjection.toFixed(1)}
                      </p>
                    </div>
                    <div className="text-right">
                      <EdgeDisplay value={p.edge} />
                      <div className="mt-1"><ConfidenceBar value={p.confidence} /></div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">{p.rationale}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Park & Weather Context */}
      {tab === 'context' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {parkFactors.map((pf, i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-4">
              <h3 className="font-semibold text-sm">{pf.venue}</h3>
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Park Factor</span>
                  <span className={`tabular-nums font-medium ${pf.parkFactor > 1.03 ? 'text-positive' : pf.parkFactor < 0.97 ? 'text-negative' : 'text-foreground'}`}>
                    {pf.parkFactor.toFixed(2)}
                  </span>
                </div>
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
              <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border">{pf.impact}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
