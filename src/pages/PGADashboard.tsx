import { useState } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { Cloud, Eye, Flag, Zap, BarChart3, TrendingUp, TrendingDown, Minus } from 'lucide-react';

const tournament = {
  name: 'The Players Championship',
  course: 'TPC Sawgrass (Stadium Course)',
  round: 'Round 2',
  par: 72,
  purse: '$25M',
  fieldSize: 144,
  cutLine: 'E (projected)',
  weather: 'Partly cloudy, 78°F, Wind SW 12mph',
  courseType: 'Parkland — accuracy premium',
  difficulty: 'Hard',
  stimp: '12.5',
  rough: 'Thick',
  keyHoles: '#12 (Par 3), #17 (Island Green)',
};

const leaderboard = [
  { id: '1', player: 'Scottie Scheffler', score: -8, today: -4, thru: 'F', sgTotal: 4.2, sgOTT: 0.8, sgApp: 2.1, sgATG: -0.1, sgPutt: 1.4, form: 'hot' as const, note: 'Dominant ball-striking', r1: 66, r2: 68 },
  { id: '2', player: 'Rory McIlroy', score: -7, today: -3, thru: 'F', sgTotal: 3.8, sgOTT: 1.2, sgApp: 1.6, sgATG: -0.8, sgPutt: 1.8, form: 'hot' as const, note: 'Putting well above average', r1: 67, r2: 68 },
  { id: '3', player: 'Xander Schauffele', score: -6, today: -2, thru: 14, sgTotal: 3.1, sgOTT: 0.6, sgApp: 1.9, sgATG: 0.2, sgPutt: 0.4, form: 'neutral' as const, note: 'Steady — needs putts to fall', r1: 68, r2: null },
  { id: '4', player: 'Collin Morikawa', score: -5, today: -1, thru: 16, sgTotal: 2.8, sgOTT: 0.2, sgApp: 2.4, sgATG: 0.4, sgPutt: -0.2, form: 'neutral' as const, note: 'Elite approach, cold putter', r1: 69, r2: null },
  { id: '5', player: 'Viktor Hovland', score: -4, today: -2, thru: 'F', sgTotal: 2.2, sgOTT: 0.4, sgApp: 1.1, sgATG: 0.1, sgPutt: 0.8, form: 'neutral' as const, note: 'Strong iron play this week', r1: 70, r2: 68 },
  { id: '6', player: 'Jon Rahm', score: -4, today: 0, thru: 13, sgTotal: 2.0, sgOTT: 1.4, sgApp: 1.8, sgATG: 0.2, sgPutt: -1.4, form: 'cold' as const, note: 'Struggling on greens badly', r1: 68, r2: null },
  { id: '7', player: 'Patrick Cantlay', score: -3, today: -1, thru: 'F', sgTotal: 1.6, sgOTT: 0.1, sgApp: 0.9, sgATG: 0.1, sgPutt: 0.5, form: 'neutral' as const, note: 'Consistent but not explosive', r1: 70, r2: 69 },
  { id: '8', player: 'Wyndham Clark', score: -3, today: -3, thru: 12, sgTotal: 1.5, sgOTT: 0.6, sgApp: 0.8, sgATG: -0.3, sgPutt: 0.4, form: 'hot' as const, note: 'Moving day surge', r1: 72, r2: null },
  { id: '9', player: 'Ludvig Åberg', score: -2, today: 0, thru: 'F', sgTotal: 1.2, sgOTT: 0.9, sgApp: 1.5, sgATG: 0.4, sgPutt: -0.6, form: 'neutral' as const, note: 'Approach elite, putter lag', r1: 70, r2: 72 },
  { id: '10', player: 'Max Homa', score: -1, today: 1, thru: 15, sgTotal: 0.6, sgOTT: 0.3, sgApp: 0.3, sgATG: 0.1, sgPutt: -0.1, form: 'cold' as const, note: 'Bogey streak on back 9', r1: 71, r2: null },
];

const matchupProps = [
  { id: 'm1', player1: 'Scheffler', player2: 'McIlroy', market: 'H2H R2', line: 'Scheffler -115', model: 'Scheffler 55%', edge: 3.2, confidence: 62, recommendation: 'lean' as const, book: 'DraftKings' },
  { id: 'm2', player1: 'Hovland', player2: 'Cantlay', market: 'H2H R2', line: 'Hovland -105', model: 'Hovland 54%', edge: 2.8, confidence: 58, recommendation: 'lean' as const, book: 'FanDuel' },
  { id: 'm3', player1: 'Morikawa', player2: 'Rahm', market: 'H2H R2', line: 'Morikawa +100', model: 'Morikawa 56%', edge: 6.4, confidence: 67, recommendation: 'lean' as const, book: 'BetMGM' },
];

const outrightProps = [
  { id: 'o1', player: 'Scottie Scheffler', odds: '+350', impliedPct: 22.2, modelPct: 28.4, edge: 6.2, confidence: 64, recommendation: 'lean' as const, book: 'FanDuel', movement: 'stable' as const },
  { id: 'o2', player: 'Rory McIlroy', odds: '+500', impliedPct: 16.7, modelPct: 19.2, edge: 2.5, confidence: 55, recommendation: 'lean' as const, book: 'DraftKings', movement: 'up' as const },
  { id: 'o3', player: 'Xander Schauffele', odds: '+1000', impliedPct: 9.1, modelPct: 11.8, edge: 2.7, confidence: 52, recommendation: 'lean' as const, book: 'BetMGM', movement: 'stable' as const },
  { id: 'o4', player: 'Collin Morikawa', odds: '+1400', impliedPct: 6.7, modelPct: 8.4, edge: 1.7, confidence: 48, recommendation: 'pass' as const, book: 'Caesars', movement: 'up' as const },
];

const featured = [
  { player: 'Scottie Scheffler', recentFinishes: ['1st', '2nd', 'T5', '1st', 'T8'], cutsMade: '12/12', trend: 'hot' as const, notes: 'World #1 · 4 wins this season · Course history: T3, T12' },
  { player: 'Rory McIlroy', recentFinishes: ['T3', '1st', 'T12', 'T6', 'T2'], cutsMade: '10/11', trend: 'hot' as const, notes: 'Previous champion · 2019 winner · Strong on Stadium Course' },
  { player: 'Jon Rahm', recentFinishes: ['T8', 'T15', 'MC', 'T4', 'T22'], cutsMade: '8/10', trend: 'cold' as const, notes: 'Inconsistent putting stretch · Elite tee-to-green historically' },
];

const formatScore = (s: number) => s === 0 ? 'E' : s > 0 ? `+${s}` : `${s}`;

const MovementIcon = ({ dir }: { dir: string }) => {
  if (dir === 'up') return <TrendingUp className="h-3 w-3 text-positive" />;
  if (dir === 'down') return <TrendingDown className="h-3 w-3 text-negative" />;
  return <Minus className="h-3 w-3 text-muted-foreground" />;
};

export default function PGADashboard() {
  const [watchlist, setWatchlist] = useState<string[]>(['Scottie Scheffler', 'Rory McIlroy']);

  return (
    <div className="space-y-5 max-w-[1400px]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 sm:gap-0">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">PGA Research Terminal</h1>
            <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded bg-positive/15 text-positive">Live</span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{tournament.name} · {tournament.round} · {leaderboard.length} tracked golfers</p>
        </div>
      </div>

      {/* Tournament Overview */}
      <div className="bg-card border border-border rounded-lg p-3 sm:p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4 text-xs">
          <div><span className="text-muted-foreground block text-[10px]">Course</span><span className="font-semibold">{tournament.course}</span></div>
          <div><span className="text-muted-foreground block text-[10px]">Par</span><span className="font-semibold tabular-nums">{tournament.par}</span></div>
          <div><span className="text-muted-foreground block text-[10px]">Purse</span><span className="font-semibold">{tournament.purse}</span></div>
          <div><span className="text-muted-foreground block text-[10px]">Field</span><span className="font-semibold tabular-nums">{tournament.fieldSize}</span></div>
          <div><span className="text-muted-foreground block text-[10px]">Cut Line</span><span className="font-semibold">{tournament.cutLine}</span></div>
          <div><span className="text-muted-foreground block text-[10px]">Difficulty</span><span className="font-semibold text-caution">{tournament.difficulty}</span></div>
          <div><span className="text-muted-foreground block text-[10px]">Type</span><span className="font-semibold">{tournament.courseType}</span></div>
          <div><span className="text-muted-foreground block text-[10px]">Weather</span><span className="font-semibold flex items-center gap-1"><Cloud className="h-3 w-3" />78°F SW 12mph</span></div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <Flag className="h-3.5 w-3.5 text-positive" />
          <h2 className="text-xs sm:text-sm font-semibold">Leaderboard</h2>
          <span className="text-[10px] text-muted-foreground ml-auto">Top {leaderboard.length} of {tournament.fieldSize}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="text-center p-3 font-medium w-10">Pos</th>
                <th className="text-left p-3 font-medium">Player</th>
                <th className="text-right p-3 font-medium">Score</th>
                <th className="text-right p-3 font-medium">Today</th>
                <th className="text-center p-3 font-medium">Thru</th>
                <th className="text-right p-3 font-medium">R1</th>
                <th className="text-right p-3 font-medium">SG Tot</th>
                <th className="text-right p-3 font-medium">SG OTT</th>
                <th className="text-right p-3 font-medium">SG App</th>
                <th className="text-right p-3 font-medium">SG ATG</th>
                <th className="text-right p-3 font-medium">SG Putt</th>
                <th className="text-left p-3 font-medium">Form</th>
                <th className="text-center p-3 font-medium">Watch</th>
                <th className="text-left p-3 font-medium">Note</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((g, i) => (
                <tr key={g.id} className={`border-b border-border/50 hover:bg-muted/30 transition-colors ${i < 3 ? 'bg-positive/5' : ''}`}>
                  <td className="p-3 text-center tabular-nums font-semibold text-muted-foreground">{i + 1}</td>
                  <td className="p-3 font-medium">{g.player}</td>
                  <td className={`p-3 text-right tabular-nums font-semibold ${g.score < 0 ? 'text-positive' : g.score > 0 ? 'text-negative' : ''}`}>{formatScore(g.score)}</td>
                  <td className={`p-3 text-right tabular-nums ${g.today < 0 ? 'text-positive' : g.today > 0 ? 'text-negative' : ''}`}>{formatScore(g.today)}</td>
                  <td className="p-3 text-center text-xs text-muted-foreground">{g.thru}</td>
                  <td className="p-3 text-right tabular-nums text-xs text-muted-foreground">{g.r1}</td>
                  <td className={`p-3 text-right tabular-nums text-xs ${g.sgTotal > 2 ? 'text-positive font-medium' : ''}`}>{g.sgTotal > 0 ? '+' : ''}{g.sgTotal.toFixed(1)}</td>
                  <td className={`p-3 text-right tabular-nums text-xs ${g.sgOTT > 0.8 ? 'text-positive' : g.sgOTT < -0.5 ? 'text-negative' : 'text-muted-foreground'}`}>{g.sgOTT > 0 ? '+' : ''}{g.sgOTT.toFixed(1)}</td>
                  <td className={`p-3 text-right tabular-nums text-xs ${g.sgApp > 1.5 ? 'text-positive' : 'text-muted-foreground'}`}>{g.sgApp > 0 ? '+' : ''}{g.sgApp.toFixed(1)}</td>
                  <td className={`p-3 text-right tabular-nums text-xs ${g.sgATG > 0.3 ? 'text-positive' : g.sgATG < -0.5 ? 'text-negative' : 'text-muted-foreground'}`}>{g.sgATG > 0 ? '+' : ''}{g.sgATG.toFixed(1)}</td>
                  <td className={`p-3 text-right tabular-nums text-xs ${g.sgPutt > 1 ? 'text-positive' : g.sgPutt < -0.5 ? 'text-negative' : 'text-muted-foreground'}`}>{g.sgPutt > 0 ? '+' : ''}{g.sgPutt.toFixed(1)}</td>
                  <td className="p-3"><StatusBadge type={g.form} /></td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => setWatchlist(prev => prev.includes(g.player) ? prev.filter(p => p !== g.player) : [...prev, g.player])}
                      className={`transition-colors ${watchlist.includes(g.player) ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">{g.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Matchup Props + Outright Edges */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <div className="bg-card border border-border rounded-lg">
          <div className="px-3 sm:px-4 py-3 border-b border-border flex items-center gap-2">
            <Zap className="h-3.5 w-3.5 text-positive" />
            <h2 className="text-xs sm:text-sm font-semibold">Head-to-Head Matchups</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left p-3 font-medium">Matchup</th>
                  <th className="text-left p-3 font-medium">Market</th>
                  <th className="text-left p-3 font-medium">Line</th>
                  <th className="text-left p-3 font-medium">Model</th>
                  <th className="text-right p-3 font-medium">Edge</th>
                  <th className="text-left p-3 font-medium">Conf</th>
                  <th className="text-left p-3 font-medium">Signal</th>
                  <th className="text-left p-3 font-medium">Book</th>
                </tr>
              </thead>
              <tbody>
                {matchupProps.map(m => (
                  <tr key={m.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium">{m.player1} vs {m.player2}</td>
                    <td className="p-3 text-xs text-muted-foreground">{m.market}</td>
                    <td className="p-3 text-xs">{m.line}</td>
                    <td className="p-3 text-xs font-medium">{m.model}</td>
                    <td className="p-3 text-right"><EdgeDisplay value={m.edge} /></td>
                    <td className="p-3"><ConfidenceBar value={m.confidence} /></td>
                    <td className="p-3"><StatusBadge type={m.recommendation} /></td>
                    <td className="p-3 text-xs text-muted-foreground">{m.book}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg">
          <div className="px-4 py-3 border-b border-border flex items-center gap-2">
            <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
            <h2 className="text-xs sm:text-sm font-semibold">Outright / Top Finish Edges</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left p-3 font-medium">Player</th>
                  <th className="text-right p-3 font-medium">Odds</th>
                  <th className="text-right p-3 font-medium">Implied</th>
                  <th className="text-right p-3 font-medium">Model</th>
                  <th className="text-right p-3 font-medium">Edge</th>
                  <th className="text-left p-3 font-medium">Conf</th>
                  <th className="text-center p-3 font-medium">Move</th>
                  <th className="text-left p-3 font-medium">Signal</th>
                  <th className="text-left p-3 font-medium">Book</th>
                </tr>
              </thead>
              <tbody>
                {outrightProps.map(o => (
                  <tr key={o.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium">{o.player}</td>
                    <td className="p-3 text-right tabular-nums font-semibold">{o.odds}</td>
                    <td className="p-3 text-right tabular-nums text-xs text-muted-foreground">{o.impliedPct}%</td>
                    <td className="p-3 text-right tabular-nums text-xs font-medium">{o.modelPct}%</td>
                    <td className="p-3 text-right"><EdgeDisplay value={o.edge} /></td>
                    <td className="p-3"><ConfidenceBar value={o.confidence} /></td>
                    <td className="p-3 text-center"><MovementIcon dir={o.movement} /></td>
                    <td className="p-3"><StatusBadge type={o.recommendation} /></td>
                    <td className="p-3 text-xs text-muted-foreground">{o.book}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Featured Golfers + Course + Watchlist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-lg">
          <div className="px-3 sm:px-4 py-3 border-b border-border">
            <h2 className="text-xs sm:text-sm font-semibold">Featured Golfers & Form</h2>
          </div>
          <div className="p-3 space-y-3">
            {featured.map(f => (
              <div key={f.player} className="border border-border/50 rounded-md p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{f.player}</span>
                  <StatusBadge type={f.trend} />
                </div>
                <div className="flex gap-2 text-xs">
                  <span className="text-muted-foreground">Recent:</span>
                  {f.recentFinishes.map((r, i) => (
                    <span key={i} className={`tabular-nums font-medium ${r === '1st' ? 'text-positive' : r.includes('MC') ? 'text-negative' : 'text-foreground'}`}>{r}</span>
                  ))}
                </div>
                <div className="flex gap-3 sm:gap-4 text-xs text-muted-foreground">
                  <span>Cuts: <span className="text-foreground font-medium">{f.cutsMade}</span></span>
                </div>
                <p className="text-xs text-muted-foreground">{f.notes}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2 sm:space-y-3 md:space-y-4">
          <div className="bg-card border border-border rounded-lg p-3 sm:p-4 space-y-3">
            <h3 className="text-xs font-semibold">Course Context</h3>
            <div className="space-y-2 text-xs text-muted-foreground">
              <div className="flex justify-between"><span>Course</span><span className="font-medium text-foreground">TPC Sawgrass</span></div>
              <div className="flex justify-between"><span>Difficulty</span><span className="font-medium text-caution">{tournament.difficulty}</span></div>
              <div className="flex justify-between"><span>Rough</span><span className="font-medium text-foreground">{tournament.rough}</span></div>
              <div className="flex justify-between"><span>Greens</span><span className="font-medium text-foreground">{tournament.stimp} Stimp</span></div>
              <div className="flex justify-between"><span>Wind</span><span className="font-medium text-caution">SW 12mph</span></div>
              <div className="flex justify-between"><span>Key holes</span><span className="font-medium text-foreground">{tournament.keyHoles}</span></div>
            </div>
            <p className="text-[10px] text-muted-foreground">Favors accuracy over distance. Premium on approach play and scrambling.</p>
          </div>

          <div className="bg-card border border-border rounded-lg p-3 sm:p-4 space-y-3">
            <h3 className="text-xs font-semibold">Watchlist ({watchlist.length})</h3>
            <div className="space-y-2">
              {watchlist.map(name => {
                const entry = leaderboard.find(l => l.player === name);
                return (
                  <div key={name} className="flex items-center justify-between text-xs border border-border/50 rounded p-2">
                    <span className="font-medium">{name}</span>
                    <div className="flex items-center gap-2">
                      {entry && <StatusBadge type={entry.form} />}
                      {entry && <span className={`tabular-nums font-semibold ${entry.score < 0 ? 'text-positive' : ''}`}>{formatScore(entry.score)}</span>}
                    </div>
                  </div>
                );
              })}
              {watchlist.length === 0 && <p className="text-xs text-muted-foreground">No golfers watched</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
