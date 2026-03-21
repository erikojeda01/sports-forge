import { useState } from 'react';
import { filmNotes } from '@/lib/mock-data';
import type { Sport } from '@/lib/types';
import { StatusBadge, ConfidenceBar } from '@/components/StatusBadge';
import { Search, Upload, Video, Camera, Link2, FileText, User, Users, Clock, Tag, TrendingUp, TrendingDown, Minus, Film, Brain, Bookmark, Filter, ChevronDown, ChevronUp, ExternalLink, Play, Scissors } from 'lucide-react';

const allTags = ['batting-order', 'platoon-advantage', 'pitcher-leash', 'groundball', 'lineup-weakness', 'pace-mismatch', 'defensive-mismatch', 'rotation-risk', 'weather-concern', 'blowout-risk', 'scheme-advantage', 'injury-limitation', 'role-change'];

type ActiveTab = 'notes' | 'clips' | 'players' | 'teams' | 'queue' | 'insights';

const videoQueue = [
  { id: 'vq1', title: 'NYY @ BOS — Full Game 3/20', status: 'processing', sport: 'mlb', progress: 72 },
  { id: 'vq2', title: 'Aaron Judge — AB Highlights vs LHP', status: 'complete', sport: 'mlb', progress: 100 },
  { id: 'vq3', title: 'Framber Valdez — Pitch Mix vs TEX', status: 'complete', sport: 'mlb', progress: 100 },
  { id: 'vq4', title: 'BOS @ MIA — Q4 Highlights', status: 'queued', sport: 'nba', progress: 0 },
];

const clipLibrary = [
  { id: 'c1', title: 'Judge crushes Paxton slider — 2nd AB', player: 'Aaron Judge', team: 'NYY', timestamp: '2:14:33', tags: ['platoon-advantage', 'barrel'], impact: 'bullish' as const, summary: 'Judge sat on breaking ball and drove it to RF. Paxton tipped slider grip.', linkedProp: 'Total Bases O1.5' },
  { id: 'c2', title: 'Valdez groundball sequence — 4th inning', player: 'Framber Valdez', team: 'HOU', timestamp: '1:28:15', tags: ['groundball', 'pitcher-leash'], impact: 'bullish' as const, summary: '3 consecutive ground balls induced. Sinker sitting 94.2 with late run. High contact rate but low damage.', linkedProp: 'Strikeouts O5.5' },
  { id: 'c3', title: 'Soto chase rate — 3rd/5th ABs', player: 'Juan Soto', team: 'NYY', timestamp: '3:02:41', tags: ['plate-discipline'], impact: 'neutral' as const, summary: 'Soto expanded zone slightly vs breaking balls away. Two whiffs on sliders — unusual. Monitor.', linkedProp: 'Hits O1.5' },
  { id: 'c4', title: 'LAD lineup hole — 7-8-9 hitters', team: 'LAD', timestamp: '0:45:12', tags: ['lineup-weakness'], impact: 'bearish' as const, summary: 'Bottom third of LAD order went 0-for-9 with 5Ks. Rojas/Barnes/pitcher spot a black hole. Limits rally potential.', linkedProp: 'Team Total O4.5' },
  { id: 'c5', title: 'Tatum post-up sequence vs Herro', player: 'Jayson Tatum', team: 'BOS', timestamp: '0:22:08', tags: ['defensive-mismatch', 'usage'], impact: 'bullish' as const, summary: 'Tatum hunted Herro switch 4 times in Q3. Scored on 3 of 4. Usage spike when BOS goes to iso sets.', linkedProp: 'Points O27.5' },
];

const playerProfiles = [
  { name: 'Aaron Judge', team: 'NYY', sport: 'mlb', noteCount: 12, clipCount: 8, tags: ['platoon-advantage', 'barrel', 'batting-order'], recentSentiment: 'bullish' as const, keyInsight: 'Crushing LHP — .648 SLG this month. 2-hole locked. Barrel rate 18%.', roleStability: 'Stable' },
  { name: 'Framber Valdez', team: 'HOU', sport: 'mlb', noteCount: 7, clipCount: 4, tags: ['pitcher-leash', 'groundball'], recentSentiment: 'bullish' as const, keyInsight: 'Workhorse getting 100+ pitches. Sinker dominant. GB rate 58%.', roleStability: 'Stable' },
  { name: 'Jayson Tatum', team: 'BOS', sport: 'nba', noteCount: 5, clipCount: 3, tags: ['defensive-mismatch', 'usage'], recentSentiment: 'bullish' as const, keyInsight: 'Usage 34% when Brown sits. Hunts switches effectively.', roleStability: 'Stable' },
  { name: 'Shohei Ohtani', team: 'LAD', sport: 'mlb', noteCount: 9, clipCount: 6, tags: ['platoon-advantage', 'barrel'], recentSentiment: 'bullish' as const, keyInsight: '.341 ISO this month. Power numbers elite. Aggressive early in counts.', roleStability: 'Stable' },
];

const teamProfiles = [
  { team: 'NYY', sport: 'mlb', noteCount: 15, clipCount: 11, keyTendency: 'Power-heavy lineup crushes LHP. Top 3 in HR rate vs lefties.', schemeNote: 'Patient approach early, aggressive with runners on.', weakness: 'Bullpen depth thinning — watch 7th/8th inning matchups.', strength: 'Judge/Soto/Stanton core elite vs LHP.' },
  { team: 'LAD', sport: 'mlb', noteCount: 12, clipCount: 8, keyTendency: 'Deep 1-6 but 7-9 soft. Webb gives them trouble on groundballs.', schemeNote: 'Aggressive baserunning. Stolen base opportunities frequent.', weakness: 'Bottom of order liability. Catcher spot weak.', strength: 'Ohtani/Betts at top create multi-hit upside.' },
  { team: 'BOS', sport: 'nba', noteCount: 6, clipCount: 4, keyTendency: 'Pace up 3% in last 10 games. Tatum iso-heavy in crunch.', schemeNote: 'Switch everything on D. Vulnerable to bigs in post.', weakness: 'Bench scoring inconsistent. Blowout risk in some matchups.', strength: 'Tatum/Brown duo in top 3 for wing scoring.' },
];

const filmInsights = [
  { player: 'Aaron Judge', prop: 'Total Bases O1.5', filmConfidence: 85, note: 'Film confirms platoon advantage thesis. Barrel rate supports over.', betsLinked: 3, winRate: '66.7%' },
  { player: 'Framber Valdez', prop: 'Strikeouts O5.5', filmConfidence: 78, note: 'Sinker dominant in film. TEX lineup chasing. K upside confirmed.', betsLinked: 2, winRate: '100%' },
  { player: 'Jayson Tatum', prop: 'Points O27.5', filmConfidence: 72, note: 'Tatum hunts mismatches. Usage spike when Brown limited.', betsLinked: 1, winRate: '100%' },
];

const impactBadge = (impact: 'bullish' | 'bearish' | 'neutral') => {
  if (impact === 'bullish') return <span className="inline-flex items-center gap-1 text-[10px] font-medium text-positive"><TrendingUp className="w-3 h-3" />Bullish</span>;
  if (impact === 'bearish') return <span className="inline-flex items-center gap-1 text-[10px] font-medium text-negative"><TrendingDown className="w-3 h-3" />Bearish</span>;
  return <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground"><Minus className="w-3 h-3" />Neutral</span>;
};

export default function FilmRoom() {
  const [sportFilter, setSportFilter] = useState<'all' | Sport>('all');
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<ActiveTab>('notes');

  const filtered = filmNotes
    .filter(n => sportFilter === 'all' || n.sport === sportFilter)
    .filter(n => !tagFilter || n.tags.includes(tagFilter))
    .filter(n => !searchQuery || n.content.toLowerCase().includes(searchQuery.toLowerCase()) || n.player?.toLowerCase().includes(searchQuery.toLowerCase()) || n.team?.toLowerCase().includes(searchQuery.toLowerCase()));

  const tabs: { key: ActiveTab; label: string; icon: any; count?: number }[] = [
    { key: 'notes', label: 'Notes', icon: FileText, count: filmNotes.length },
    { key: 'clips', label: 'Clip Library', icon: Scissors, count: clipLibrary.length },
    { key: 'players', label: 'Player Profiles', icon: User, count: playerProfiles.length },
    { key: 'teams', label: 'Team Profiles', icon: Users, count: teamProfiles.length },
    { key: 'queue', label: 'Video Queue', icon: Video, count: videoQueue.length },
    { key: 'insights', label: 'Film → Bet', icon: Brain, count: filmInsights.length },
  ];

  return (
    <div className="space-y-5 max-w-[1800px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Film className="w-6 h-6 text-primary" /> Film Intelligence System
          </h1>
          <p className="text-sm text-muted-foreground mt-1">AI-assisted video analysis, scouting notes, and context intelligence</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 text-sm font-medium rounded-md bg-secondary text-secondary-foreground hover:bg-muted transition-colors flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" /> Upload
          </button>
          <button className="px-4 py-2 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            + Add Note
          </button>
        </div>
      </div>

      {/* Upload/Import Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { icon: Video, label: 'Full Game Video', desc: 'Upload complete game footage' },
          { icon: Play, label: 'Highlight Clip', desc: 'Upload player/team highlight' },
          { icon: Link2, label: 'YouTube Link', desc: 'Paste any video URL' },
          { icon: Camera, label: 'Screenshot', desc: 'Upload screenshots or stills' },
          { icon: FileText, label: 'Quick Note', desc: 'Text-only scouting note' },
        ].map((a, i) => (
          <button key={i} className="bg-card border border-border rounded-lg p-3 hover:border-primary/30 transition-colors text-left group">
            <a.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors mb-1.5" />
            <p className="text-xs font-medium">{a.label}</p>
            <p className="text-[10px] text-muted-foreground">{a.desc}</p>
          </button>
        ))}
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 border-b border-border pb-0">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-medium transition-colors border-b-2 -mb-px ${activeTab === t.key ? 'text-primary border-primary' : 'text-muted-foreground border-transparent hover:text-foreground'}`}>
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
            {t.count != null && <span className="text-[10px] opacity-60 ml-1">{t.count}</span>}
          </button>
        ))}
      </div>

      {/* Filters & Search (shared) */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1">
          {(['all', 'mlb', 'nba', 'nfl', 'nhl', 'soccer'] as const).map(s => (
            <button key={s} onClick={() => setSportFilter(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${sportFilter === s ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-muted'}`}>
              {s === 'all' ? 'All Sports' : s.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="relative ml-auto">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search notes, players, teams..."
            className="pl-8 pr-3 py-1.5 text-xs bg-secondary border border-border rounded-md w-64 focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>
      </div>

      {/* Tag Cloud (for notes/clips) */}
      {(activeTab === 'notes' || activeTab === 'clips') && (
        <div className="flex flex-wrap gap-1.5">
          {allTags.map(tag => (
            <button key={tag} onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
              className={`px-2.5 py-1 text-[11px] rounded-md border transition-colors ${tagFilter === tag ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-muted-foreground hover:text-foreground'}`}>
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* NOTES TAB */}
      {activeTab === 'notes' && (
        <div className="space-y-3">
          {filtered.map((note) => (
            <div key={note.id} className="bg-card border border-border rounded-lg p-4 hover:border-primary/20 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{note.sport.toUpperCase()}</span>
                  <span className="text-xs text-muted-foreground">·</span>
                  <span className="text-xs text-muted-foreground">{note.date}</span>
                  {note.noteType && (
                    <>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="text-xs text-primary">{note.noteType}</span>
                    </>
                  )}
                </div>
                <div className="flex gap-1.5">
                  <button className="text-[10px] px-2 py-0.5 rounded border border-border text-muted-foreground hover:text-foreground transition-colors">Link to Bet</button>
                  <button className="text-[10px] px-2 py-0.5 rounded border border-border text-muted-foreground hover:text-foreground transition-colors">Edit</button>
                </div>
              </div>
              {(note.player || note.team) && (
                <p className="text-sm font-semibold mb-1">{note.player}{note.player && note.team ? ' — ' : ''}{note.team}</p>
              )}
              <p className="text-sm text-muted-foreground leading-relaxed">{note.content}</p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {note.tags.map(tag => (
                  <span key={tag} className="px-2 py-0.5 text-[10px] rounded border border-border bg-muted text-muted-foreground">{tag}</span>
                ))}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-sm">No notes match the current filters.</p>
            </div>
          )}
        </div>
      )}

      {/* CLIPS TAB */}
      {activeTab === 'clips' && (
        <div className="space-y-3">
          {clipLibrary.map(clip => (
            <div key={clip.id} className="bg-card border border-border rounded-lg p-4 hover:border-primary/20 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-muted flex items-center justify-center">
                    <Play className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{clip.title}</p>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                      {clip.player && <span>{clip.player}</span>}
                      {clip.player && clip.team && <span>·</span>}
                      <span>{clip.team}</span>
                      <span>·</span>
                      <Clock className="w-3 h-3" />
                      <span>{clip.timestamp}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {impactBadge(clip.impact)}
                  {clip.linkedProp && (
                    <span className="text-[10px] px-2 py-0.5 rounded border border-primary/20 bg-primary/5 text-primary">{clip.linkedProp}</span>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed mt-2">{clip.summary}</p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {clip.tags.map(tag => (
                  <span key={tag} className="px-2 py-0.5 text-[10px] rounded border border-border bg-muted text-muted-foreground">{tag}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PLAYER PROFILES TAB */}
      {activeTab === 'players' && (
        <div className="grid md:grid-cols-2 gap-4">
          {playerProfiles.map(p => (
            <div key={p.name} className="bg-card border border-border rounded-lg p-4 hover:border-primary/20 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-semibold">{p.name}</p>
                  <p className="text-[10px] text-muted-foreground">{p.team} · {p.sport.toUpperCase()}</p>
                </div>
                {impactBadge(p.recentSentiment)}
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed mb-3">{p.keyInsight}</p>
              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="bg-muted/20 rounded px-2 py-1 text-center">
                  <p className="text-[10px] text-muted-foreground">Notes</p>
                  <p className="text-sm font-semibold tabular-nums">{p.noteCount}</p>
                </div>
                <div className="bg-muted/20 rounded px-2 py-1 text-center">
                  <p className="text-[10px] text-muted-foreground">Clips</p>
                  <p className="text-sm font-semibold tabular-nums">{p.clipCount}</p>
                </div>
                <div className="bg-muted/20 rounded px-2 py-1 text-center">
                  <p className="text-[10px] text-muted-foreground">Role</p>
                  <p className="text-xs font-medium text-positive">{p.roleStability}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                {p.tags.map(tag => (
                  <span key={tag} className="px-2 py-0.5 text-[10px] rounded border border-border bg-muted text-muted-foreground">{tag}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TEAM PROFILES TAB */}
      {activeTab === 'teams' && (
        <div className="space-y-4">
          {teamProfiles.map(t => (
            <div key={t.team} className="bg-card border border-border rounded-lg p-4 hover:border-primary/20 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold">{t.team}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{t.sport.toUpperCase()}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FileText className="w-3 h-3" /> {t.noteCount} notes · <Scissors className="w-3 h-3" /> {t.clipCount} clips
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Key Tendency</p>
                    <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{t.keyTendency}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Scheme Note</p>
                    <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{t.schemeNote}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-positive font-semibold">Strength</p>
                    <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{t.strength}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-negative font-semibold">Weakness</p>
                    <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{t.weakness}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VIDEO QUEUE TAB */}
      {activeTab === 'queue' && (
        <div className="space-y-3">
          {videoQueue.map(v => (
            <div key={v.id} className="bg-card border border-border rounded-lg p-4 hover:border-primary/20 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded flex items-center justify-center ${v.status === 'complete' ? 'bg-positive/10' : v.status === 'processing' ? 'bg-primary/10' : 'bg-muted'}`}>
                    <Video className={`w-4 h-4 ${v.status === 'complete' ? 'text-positive' : v.status === 'processing' ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{v.title}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">{v.sport.toUpperCase()}</p>
                  </div>
                </div>
                <StatusBadge type={v.status === 'complete' ? 'win' : v.status === 'processing' ? 'open' : 'neutral'}
                  label={v.status === 'complete' ? 'Complete' : v.status === 'processing' ? 'Processing' : 'Queued'} />
              </div>
              {v.status === 'processing' && (
                <div className="mt-2">
                  <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                    <span>AI Analysis Progress</span>
                    <span className="tabular-nums">{v.progress}%</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full">
                    <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${v.progress}%` }} />
                  </div>
                </div>
              )}
              {v.status === 'complete' && (
                <div className="mt-2 flex gap-2">
                  <button className="text-[10px] px-2.5 py-1 rounded border border-border text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
                    <Brain className="w-3 h-3" /> View Analysis
                  </button>
                  <button className="text-[10px] px-2.5 py-1 rounded border border-border text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
                    <Scissors className="w-3 h-3" /> View Clips
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* FILM-TO-BET INSIGHTS TAB */}
      {activeTab === 'insights' && (
        <div className="space-y-4">
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <h3 className="text-sm font-semibold flex items-center gap-1.5 mb-2"><Brain className="w-4 h-4 text-primary" /> Film-Supported Edge Performance</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-[10px] text-muted-foreground">Bets with Film Notes</p>
                <p className="text-lg font-bold text-positive tabular-nums">68.4% W</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] text-muted-foreground">Bets without Film Notes</p>
                <p className="text-lg font-bold text-muted-foreground tabular-nums">51.2% W</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] text-muted-foreground">Film Edge</p>
                <p className="text-lg font-bold text-positive tabular-nums">+17.2%</p>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg">
            <div className="p-3 border-b border-border">
              <h3 className="text-sm font-semibold">Film-Linked Insights</h3>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left p-3 font-medium">Player</th>
                  <th className="text-left p-3 font-medium">Prop</th>
                  <th className="text-left p-3 font-medium">Film Conf</th>
                  <th className="text-left p-3 font-medium">Insight</th>
                  <th className="text-right p-3 font-medium">Bets</th>
                  <th className="text-right p-3 font-medium">Win Rate</th>
                </tr>
              </thead>
              <tbody>
                {filmInsights.map((fi, i) => (
                  <tr key={i} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium">{fi.player}</td>
                    <td className="p-3 text-xs text-muted-foreground">{fi.prop}</td>
                    <td className="p-3"><ConfidenceBar value={fi.filmConfidence} /></td>
                    <td className="p-3 text-xs text-muted-foreground max-w-xs truncate">{fi.note}</td>
                    <td className="p-3 text-right tabular-nums">{fi.betsLinked}</td>
                    <td className="p-3 text-right tabular-nums text-positive font-medium">{fi.winRate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
