import { useState } from 'react';
import { filmNotes } from '@/lib/mock-data';
import type { Sport } from '@/lib/types';
import { StatusBadge, ConfidenceBar } from '@/components/StatusBadge';
import {
  Search, Upload, Video, Camera, Link2, FileText, User, Users, Clock,
  TrendingUp, TrendingDown, Minus, Film, Brain, Play, Scissors,
  Star, Eye, Shield, Zap, AlertTriangle, CheckCircle, XCircle,
  BarChart3, ArrowUpRight, ArrowDownRight, Bookmark, Hash, Calendar,
  Monitor, Globe, ChevronRight, Layers, Activity, Target, Settings2
} from 'lucide-react';

// ── Tags ──
const allTags = [
  'batting-order', 'platoon-advantage', 'pitcher-leash', 'groundball', 'lineup-weakness',
  'pace-mismatch', 'defensive-mismatch', 'rotation-risk', 'weather-concern', 'blowout-risk',
  'scheme-advantage', 'injury-limitation', 'role-change', 'barrel-quality', 'chase-rate',
  'pitch-tipping', 'bullpen-fatigue', 'usage-spike', 'foul-trouble', 'garbage-time',
];

type ActiveTab = 'overview' | 'queue' | 'analysis' | 'clips' | 'players' | 'teams' | 'insights' | 'saved';

// ── Video Queue ──
const videoQueue = [
  { id: 'vq1', title: 'NYY @ BOS — Full Game 3/20', status: 'analyzing' as const, sport: 'mlb', game: 'NYY @ BOS', team: 'NYY', duration: '3:12:44', created: '2026-03-20 11:30 PM', progress: 72, clipCount: 0 },
  { id: 'vq2', title: 'Aaron Judge — AB Highlights vs LHP (Mar)', status: 'reviewed' as const, sport: 'mlb', game: 'NYY @ BOS', team: 'NYY', player: 'Aaron Judge', duration: '8:24', created: '2026-03-20 11:45 PM', progress: 100, clipCount: 6 },
  { id: 'vq3', title: 'Framber Valdez — Pitch Mix vs TEX', status: 'ready' as const, sport: 'mlb', game: 'HOU @ TEX', team: 'HOU', player: 'Framber Valdez', duration: '14:38', created: '2026-03-19 10:20 PM', progress: 100, clipCount: 4 },
  { id: 'vq4', title: 'BOS @ MIA — Q4 Highlights', status: 'queued' as const, sport: 'nba', game: 'BOS @ MIA', team: 'BOS', duration: '6:12', created: '2026-03-21 12:15 AM', progress: 0, clipCount: 0 },
  { id: 'vq5', title: 'LAD @ SF — Ohtani at-bats vs Webb', status: 'ready' as const, sport: 'mlb', game: 'LAD @ SF', team: 'LAD', player: 'Shohei Ohtani', duration: '11:02', created: '2026-03-20 10:00 PM', progress: 100, clipCount: 5 },
  { id: 'vq6', title: 'Chris Sale — Full Start vs NYM', status: 'failed' as const, sport: 'mlb', game: 'ATL @ NYM', team: 'ATL', player: 'Chris Sale', duration: '22:18', created: '2026-03-19 8:00 PM', progress: 0, clipCount: 0, error: 'Video codec unsupported — re-upload in MP4' },
];

// ── AI Analysis Results ──
const analysisResults = [
  {
    id: 'ar1', videoId: 'vq2', title: 'Aaron Judge vs LHP — March Film Study',
    sport: 'mlb', player: 'Aaron Judge', team: 'NYY', date: '2026-03-20',
    overallSummary: 'Judge is locked in vs left-handed pitching. Timing is elite — sitting on breaking balls and ambushing fastballs up in the zone. Barrel rate 18.4% in sample. Paxton tipped his slider grip twice in the 2nd inning, and Judge capitalized immediately.',
    teamTendencies: 'NYY patient early in counts vs LHP. Aggressive with 2 strikes when pitcher falls behind. Lineup protection from Soto/Stanton amplifies Judge\'s pitch quality.',
    playerObservations: [
      { label: 'Swing Mechanics', note: 'Compact swing with elite bat speed. No length issues vs breaking balls away.' },
      { label: 'Approach', note: 'Sitting breaking ball, adjusting to fastball. Excellent pitch recognition.' },
      { label: 'Physical', note: 'No visible movement concerns. Full range of motion on swings. Weight transfer clean.' },
      { label: 'Count Leverage', note: 'Aggressive 2-0, 3-1 counts. Patient with 2 strikes — low chase rate.' },
    ],
    matchupNotes: 'Paxton showed a tell on his slider — glove position shifts slightly. Judge appeared to pick up on this in the 2nd AB. Vulnerability exploitable if Paxton starts again.',
    visibleRisks: ['None significant — Judge in elite form', 'Minor: late-inning bullpen matchup vs elite RHP closer could suppress TB'],
    bettingImplications: [
      { prop: 'Total Bases O1.5', direction: 'bullish' as const, confidence: 88, reasoning: 'Film confirms elite barrel quality vs LHP. Grip tell adds edge.' },
      { prop: 'Hits O1.5', direction: 'bullish' as const, confidence: 74, reasoning: 'Multi-hit upside clear from approach quality. Lined out once — unlucky.' },
      { prop: 'Home Run', direction: 'neutral' as const, confidence: 52, reasoning: 'Power is real but single-game HR is always volatile. Lean skip.' },
    ],
    sentimentOverall: 'bullish' as const,
    keySequences: [
      { time: '2:14:33', description: 'Judge barrels Paxton slider to RF gap — double', significance: 'high' as const },
      { time: '3:41:08', description: 'Judge takes 3-1 fastball, lines single to CF', significance: 'medium' as const },
      { time: '4:58:22', description: 'Judge strikes out on elevated fastball — only miss in 4 ABs', significance: 'low' as const },
    ],
  },
  {
    id: 'ar2', videoId: 'vq3', title: 'Framber Valdez Pitch Mix — TEX Matchup',
    sport: 'mlb', player: 'Framber Valdez', team: 'HOU', date: '2026-03-19',
    overallSummary: 'Valdez sinker is elite right now — 94.2 avg with 18 inches of horizontal movement. TEX lineup chasing sinkers out of the zone at 34% rate. Groundball rate 62% in this start. Control is sharp with only 1 walk.',
    teamTendencies: 'HOU defense playing shifts behind Valdez effectively. Double play opportunities created by sinker approach.',
    playerObservations: [
      { label: 'Pitch Arsenal', note: 'Sinker (62%), Curveball (24%), Changeup (14%). Sinker velocity up 0.8 mph from April.' },
      { label: 'Command', note: 'Living on glove side. Curveball 11-5 shape getting swings above zone.' },
      { label: 'Stamina', note: '97 pitches through 7 IP. Could easily go 100+. Workhorse conditioning.' },
      { label: 'Weakness', note: 'Changeup occasionally backs up — 2 hard-hit balls on hanging changes.' },
    ],
    matchupNotes: 'TEX hitters swing over top of sinker consistently. Seager only real threat — sat on sinker and lined single. Rest of lineup overmatched.',
    visibleRisks: ['Changeup command inconsistent — 2 hard-hit balls on mistakes', 'If sinker loses movement, damage risk rises quickly'],
    bettingImplications: [
      { prop: 'Strikeouts O5.5', direction: 'bullish' as const, confidence: 81, reasoning: 'TEX chasing at 34%. Curveball generating whiffs above zone. K upside clear.' },
      { prop: 'Outs Recorded O18.5', direction: 'bullish' as const, confidence: 76, reasoning: 'Workhorse getting 100+ pitches. Deep starts are the norm.' },
      { prop: 'Earned Runs U2.5', direction: 'bullish' as const, confidence: 72, reasoning: 'Groundball approach limits damage. TEX lineup overmatched.' },
    ],
    sentimentOverall: 'bullish' as const,
    keySequences: [
      { time: '0:42:15', description: 'Valdez induces 3 consecutive groundballs — sinker dominant', significance: 'high' as const },
      { time: '1:28:33', description: 'Curveball above zone gets 2 swinging strikes — elite shape', significance: 'high' as const },
      { time: '2:05:41', description: 'Hanging changeup lined to gap — only damage allowed', significance: 'medium' as const },
    ],
  },
];

// ── Clip Library ──
const clipLibrary = [
  { id: 'c1', title: 'Judge crushes Paxton slider — 2nd AB', player: 'Aaron Judge', team: 'NYY', sport: 'mlb', game: 'NYY @ BOS', timestamp: '2:14:33', duration: '0:18', date: '2026-03-20', tags: ['platoon-advantage', 'barrel-quality', 'pitch-tipping'], impact: 'bullish' as const, summary: 'Judge sat on breaking ball and drove it to RF gap. Paxton tipped slider grip — glove shifted left before delivery.', linkedProp: 'Total Bases O1.5', linkedBetId: 'b8', significance: 'high' as const, viewCount: 4 },
  { id: 'c2', title: 'Valdez sinker sequence — 4th inning', player: 'Framber Valdez', team: 'HOU', sport: 'mlb', game: 'HOU @ TEX', timestamp: '1:28:15', duration: '0:42', date: '2026-03-19', tags: ['groundball', 'pitcher-leash'], impact: 'bullish' as const, summary: '3 consecutive ground balls induced. Sinker 94.2 with 18" horizontal run. TEX hitters swinging over top consistently.', linkedProp: 'Strikeouts O5.5', significance: 'high' as const, viewCount: 3 },
  { id: 'c3', title: 'Soto chase rate expanding — ABs 3 & 5', player: 'Juan Soto', team: 'NYY', sport: 'mlb', game: 'NYY @ BOS', timestamp: '3:02:41', duration: '0:34', date: '2026-03-20', tags: ['chase-rate', 'plate-discipline'], impact: 'bearish' as const, summary: 'Soto expanded zone on breaking balls away. 2 whiffs on sliders — unusual for his discipline profile. Possible fatigue or mechanical issue.', linkedProp: 'Hits O1.5', significance: 'medium' as const, viewCount: 2 },
  { id: 'c4', title: 'LAD bottom-order collapse — 7-8-9', team: 'LAD', sport: 'mlb', game: 'LAD @ SF', timestamp: '0:45:12', duration: '1:08', date: '2026-03-20', tags: ['lineup-weakness'], impact: 'bearish' as const, summary: 'Bottom third went 0-for-9 with 5Ks. Rojas/Barnes/pitcher spot a black hole. Limits rally potential and team total upside.', linkedProp: 'Team Total O4.5', significance: 'medium' as const, viewCount: 1 },
  { id: 'c5', title: 'Tatum post-up iso sequence vs Herro', player: 'Jayson Tatum', team: 'BOS', sport: 'nba', game: 'BOS @ MIA', timestamp: '0:22:08', duration: '0:52', date: '2026-03-20', tags: ['defensive-mismatch', 'usage-spike'], impact: 'bullish' as const, summary: 'Tatum hunted Herro switch 4 times in Q3. Scored 3 of 4. BOS iso sets create massive usage spike when they target specific defenders.', linkedProp: 'Points O27.5', significance: 'high' as const, viewCount: 5 },
  { id: 'c6', title: 'Ohtani timing vs Webb sinker', player: 'Shohei Ohtani', team: 'LAD', sport: 'mlb', game: 'LAD @ SF', timestamp: '1:12:04', duration: '0:26', date: '2026-03-20', tags: ['barrel-quality', 'platoon-advantage'], impact: 'bullish' as const, summary: 'Ohtani slightly late on Webb sinker in AB1, adjusted timing by AB3. Barreled 2 of last 3 pitches seen. Adjustment speed is elite.', linkedProp: 'Total Bases O1.5', significance: 'high' as const, viewCount: 3 },
  { id: 'c7', title: 'BOS bullpen fatigue — 8th inning', team: 'NYY', sport: 'mlb', game: 'NYY @ BOS', timestamp: '2:48:19', duration: '0:38', date: '2026-03-20', tags: ['bullpen-fatigue', 'rotation-risk'], impact: 'bullish' as const, summary: 'BOS reliever Brennan visibly laboring — velocity down 2 mph from first batter to third. Manager left him in too long. Exploitable if BOS bullpen taxed again.', significance: 'medium' as const, viewCount: 2 },
];

// ── Player Film Profiles ──
const playerProfiles = [
  {
    name: 'Aaron Judge', team: 'NYY', sport: 'mlb' as Sport, noteCount: 14, clipCount: 8, analysisCount: 2,
    tags: ['platoon-advantage', 'barrel-quality', 'batting-order', 'pitch-tipping'],
    sentiment: 'bullish' as const, sentimentStrength: 88,
    keyInsight: 'Crushing LHP — .648 SLG this month. Paxton grip tell identified. Barrel rate 18.4% in film sample.',
    roleStability: 'Locked' as const,
    strengths: ['Elite bat speed vs breaking balls', 'Pitch recognition top-tier', 'Patient 2-strike approach'],
    weaknesses: ['Elevated fastball 97+ can beat him', 'Slight pull tendency limits oppo TB'],
    recentClips: ['Judge crushes Paxton slider', 'Judge lines single to CF', 'Judge K on elevated FB'],
    matchupNotes: 'Dominates LHP. Exploits grip tells. Late-inning RHP closers are the only real threat.',
    relatedProps: [
      { prop: 'Total Bases O1.5', filmConf: 88, betsLinked: 3, record: '2-1' },
      { prop: 'Hits O1.5', filmConf: 74, betsLinked: 1, record: '1-0' },
    ],
  },
  {
    name: 'Framber Valdez', team: 'HOU', sport: 'mlb' as Sport, noteCount: 9, clipCount: 4, analysisCount: 1,
    tags: ['pitcher-leash', 'groundball'],
    sentiment: 'bullish' as const, sentimentStrength: 81,
    keyInsight: 'Sinker dominant — 94.2 with 18" run. TEX chasing at 34%. Workhorse getting 100+ pitches.',
    roleStability: 'Locked' as const,
    strengths: ['Elite sinker movement', 'Workhorse stamina', 'GB rate 58-62%'],
    weaknesses: ['Changeup backs up occasionally', 'Damage risk if sinker loses movement'],
    recentClips: ['Valdez sinker sequence', 'Curveball whiff above zone'],
    matchupNotes: 'TEX overmatched. Seager only real threat — sits on sinker.',
    relatedProps: [
      { prop: 'Strikeouts O5.5', filmConf: 81, betsLinked: 2, record: '2-0' },
      { prop: 'Outs O18.5', filmConf: 76, betsLinked: 1, record: '1-0' },
    ],
  },
  {
    name: 'Shohei Ohtani', team: 'LAD', sport: 'mlb' as Sport, noteCount: 11, clipCount: 6, analysisCount: 1,
    tags: ['platoon-advantage', 'barrel-quality'],
    sentiment: 'bullish' as const, sentimentStrength: 84,
    keyInsight: '.341 ISO this month. Adjustment speed vs different pitch types is elite. Barreled 2 of last 3 pitches in Webb start.',
    roleStability: 'Locked' as const,
    strengths: ['In-game adjustments — elite', 'Power to all fields', 'Aggressive early in counts'],
    weaknesses: ['Bottom of order behind him soft — limits RBI', 'Occasionally chases high fastball'],
    recentClips: ['Ohtani timing vs Webb sinker', 'Ohtani barrel to RF'],
    matchupNotes: 'Webb gave him trouble early but Ohtani adjusted by AB3. Expects to see more sinkers.',
    relatedProps: [
      { prop: 'Total Bases O1.5', filmConf: 84, betsLinked: 2, record: '2-0' },
    ],
  },
  {
    name: 'Jayson Tatum', team: 'BOS', sport: 'nba' as Sport, noteCount: 6, clipCount: 3, analysisCount: 0,
    tags: ['defensive-mismatch', 'usage-spike'],
    sentiment: 'bullish' as const, sentimentStrength: 72,
    keyInsight: 'Usage 34% when Brown sits. Hunts switches on smaller guards. Iso sets create massive scoring spike.',
    roleStability: 'Stable' as const,
    strengths: ['Elite iso scorer', 'Hunts mismatches', 'Clutch usage spike'],
    weaknesses: ['Inconsistent 3PT shooting', 'Passive stretches in blowouts'],
    recentClips: ['Tatum post-up vs Herro'],
    matchupNotes: 'MIA wing defense vulnerable. Herro switch is exploitable.',
    relatedProps: [
      { prop: 'Points O27.5', filmConf: 72, betsLinked: 1, record: '1-0' },
    ],
  },
];

// ── Team Film Profiles ──
const teamProfiles = [
  {
    team: 'NYY', sport: 'mlb' as Sport, noteCount: 18, clipCount: 14, analysisCount: 3,
    keyTendency: 'Power-heavy lineup crushes LHP. Top 3 in HR rate vs lefties. Patient approach early, aggressive with RISP.',
    offensiveTrends: 'Launch angle elevated vs LHP. Pull-heavy approach generates XBH. Soto/Judge 1-2 punch creates pitch quality for both.',
    defensiveBreakdown: 'IF defense solid. RF arm strong. Catcher framing slightly below average — could impact K props.',
    lineupEffects: '1-5 elite vs LHP. 6-9 drops off significantly. Watch for Rizzo return from IL — impacts lineup depth.',
    schemeNotes: 'Run on first movement vs LHP. Aggressive SB attempts when ahead in count. Hit-and-run with runners on 1st.',
    exploitableTrends: ['BOS bullpen fatigued — exploitable in late innings', 'LHP starters give up elevated contact to this lineup'],
    strength: 'Judge/Soto/Stanton core vs LHP is elite. Film confirms barrel quality across all three.',
    weakness: 'Bullpen depth thinning. 7th/8th inning matchups concerning if starters exit early.',
  },
  {
    team: 'LAD', sport: 'mlb' as Sport, noteCount: 14, clipCount: 10, analysisCount: 2,
    keyTendency: 'Deep 1-6 lineup but bottom third is a black hole. Aggressive baserunning creates SB opportunities.',
    offensiveTrends: 'Ohtani/Betts leadoff combo creates multi-hit upside. High SB attempts. Launch angle neutral.',
    defensiveBreakdown: 'Premium OF defense. IF range slightly above average. Catcher framing excellent.',
    lineupEffects: '7-8-9 hitters went 0-for-9 in last game. If Rojas sits, bottom drops off further.',
    schemeNotes: 'Aggressive SB even vs good catchers. Will bunt with speed guys. Run-and-hit common.',
    exploitableTrends: ['Bottom of order liability caps team total upside', 'Aggressive baserunning creates CS risk'],
    strength: 'Ohtani/Betts create elite top-of-order production.',
    weakness: 'Bottom of order is a scoring void. Catcher/pitcher spot automatic outs.',
  },
  {
    team: 'BOS', sport: 'nba' as Sport, noteCount: 8, clipCount: 5, analysisCount: 1,
    keyTendency: 'Pace up 3% in last 10 games. Tatum iso-heavy in clutch. Switch everything on defense.',
    offensiveTrends: 'Tatum/Brown wing scoring dominant. 3PT volume high but efficiency streaky.',
    defensiveBreakdown: 'Switch-heavy D. Vulnerable to bigs in post. Rim protection inconsistent.',
    lineupEffects: 'Brown out = Tatum usage spikes to 34%. Bench scoring unreliable.',
    schemeNotes: 'Iso sets for Tatum vs smaller guards. PnR with Porzingis when bigs sag.',
    exploitableTrends: ['Herro switch is exploitable', 'Bench scoring creates blowout variance'],
    strength: 'Tatum/Brown wing duo is top-3 in NBA.',
    weakness: 'Bench scoring inconsistent. Blowout risk creates garbage time variance.',
  },
];

// ── Film-to-Bet Insights ──
const filmInsights = [
  { player: 'Aaron Judge', prop: 'Total Bases O1.5', filmConfidence: 88, stat: 'strong' as const, note: 'Film confirms elite barrel quality vs LHP. Paxton grip tell identified. Timing is locked in.', betsLinked: 3, winRate: '66.7%', avgEdge: '+8.2%', roi: '+14.3%' },
  { player: 'Framber Valdez', prop: 'Strikeouts O5.5', filmConfidence: 81, stat: 'strong' as const, note: 'Sinker dominant with 18" run. TEX chasing at 34%. Curveball generating whiffs above zone.', betsLinked: 2, winRate: '100%', avgEdge: '+7.1%', roi: '+18.6%' },
  { player: 'Shohei Ohtani', prop: 'Total Bases O1.5', filmConfidence: 84, stat: 'strong' as const, note: 'In-game adjustment speed elite. Barreled 2 of last 3 pitches vs Webb. Power to all fields.', betsLinked: 2, winRate: '100%', avgEdge: '+9.1%', roi: '+22.4%' },
  { player: 'Jayson Tatum', prop: 'Points O27.5', filmConfidence: 72, stat: 'lean' as const, note: 'Tatum hunts mismatches effectively. Usage spike when Brown limited. MIA defense vulnerable.', betsLinked: 1, winRate: '100%', avgEdge: '+5.2%', roi: '+11.8%' },
  { player: 'Juan Soto', prop: 'Hits O1.5', filmConfidence: 48, stat: 'pass' as const, note: 'Chase rate expanding on breaking balls. Possible fatigue. Monitor before betting.', betsLinked: 0, winRate: '—', avgEdge: '—', roi: '—' },
];

// ── Saved High-Value Insights ──
const savedInsights = [
  { id: 'si1', date: '2026-03-20', title: 'Paxton slider grip tell — Judge edge', player: 'Aaron Judge', sport: 'mlb', impact: 'bullish' as const, confidence: 92, detail: 'Paxton shifts glove left before slider delivery. Judge picked up on it in AB2. Exploitable if Paxton starts again.', linkedProps: ['Total Bases O1.5'], status: 'active' as const },
  { id: 'si2', date: '2026-03-19', title: 'TEX lineup chases Valdez sinker at 34%', player: 'Framber Valdez', sport: 'mlb', impact: 'bullish' as const, confidence: 85, detail: 'TEX hitters swing over top of sinker consistently. Only Seager adjusts. Rest of lineup overmatched. K upside and low ER.', linkedProps: ['Strikeouts O5.5', 'Outs O18.5'], status: 'active' as const },
  { id: 'si3', date: '2026-03-20', title: 'Soto discipline declining — monitor', player: 'Juan Soto', sport: 'mlb', impact: 'bearish' as const, confidence: 62, detail: 'Chase rate expanded on breaking balls away. 2 uncharacteristic whiffs. Could be fatigue or mechanical. Do not bet hits until confirmed.', linkedProps: ['Hits O1.5'], status: 'monitoring' as const },
  { id: 'si4', date: '2026-03-20', title: 'BOS bullpen fatigued — late-inning exploit', team: 'NYY', sport: 'mlb', impact: 'bullish' as const, confidence: 78, detail: 'Brennan velocity dropped 2 mph. Manager left him in too long. If BOS bullpen taxed again tomorrow, late-inning value exists.', linkedProps: [], status: 'active' as const },
];

// ── Helpers ──
const impactBadge = (impact: 'bullish' | 'bearish' | 'neutral') => {
  if (impact === 'bullish') return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold bg-positive/10 text-positive border-positive/20"><TrendingUp className="w-3 h-3" />Bullish</span>;
  if (impact === 'bearish') return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold bg-negative/10 text-negative border-negative/20"><TrendingDown className="w-3 h-3" />Bearish</span>;
  return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold bg-muted text-muted-foreground border-border"><Minus className="w-3 h-3" />Neutral</span>;
};

const significanceDot = (s: 'high' | 'medium' | 'low') => {
  const cls = s === 'high' ? 'bg-positive' : s === 'medium' ? 'bg-caution' : 'bg-muted-foreground';
  return <span className={`inline-block w-2 h-2 rounded-full ${cls}`} />;
};

const queueStatusBadge = (status: string) => {
  const map: Record<string, { label: string; cls: string }> = {
    queued: { label: 'Queued', cls: 'bg-muted text-muted-foreground border-border' },
    analyzing: { label: 'Analyzing', cls: 'bg-primary/10 text-primary border-primary/20 animate-pulse' },
    ready: { label: 'Ready', cls: 'bg-positive/10 text-positive border-positive/20' },
    reviewed: { label: 'Reviewed', cls: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    failed: { label: 'Failed', cls: 'bg-negative/10 text-negative border-negative/20' },
  };
  const s = map[status] || map.queued;
  return <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-semibold rounded border ${s.cls}`}>{s.label}</span>;
};

// ── Component ──
export default function FilmRoom() {
  const [sportFilter, setSportFilter] = useState<'all' | Sport>('all');
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [selectedAnalysis, setSelectedAnalysis] = useState<string | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [impactFilter, setImpactFilter] = useState<'all' | 'bullish' | 'bearish' | 'neutral'>('all');

  const filteredClips = clipLibrary
    .filter(c => sportFilter === 'all' || c.sport === sportFilter)
    .filter(c => !tagFilter || c.tags.includes(tagFilter))
    .filter(c => impactFilter === 'all' || c.impact === impactFilter)
    .filter(c => !searchQuery || c.title.toLowerCase().includes(searchQuery.toLowerCase()) || c.player?.toLowerCase().includes(searchQuery.toLowerCase()) || c.team?.toLowerCase().includes(searchQuery.toLowerCase()));

  const filteredNotes = filmNotes
    .filter(n => sportFilter === 'all' || n.sport === sportFilter)
    .filter(n => !tagFilter || n.tags.includes(tagFilter))
    .filter(n => !searchQuery || n.content.toLowerCase().includes(searchQuery.toLowerCase()) || n.player?.toLowerCase().includes(searchQuery.toLowerCase()));

  const selectedAnalysisData = analysisResults.find(a => a.id === selectedAnalysis);
  const selectedPlayerData = playerProfiles.find(p => p.name === selectedPlayer);
  const selectedTeamData = teamProfiles.find(t => t.team === selectedTeam);

  const tabs: { key: ActiveTab; label: string; icon: any; count?: number }[] = [
    { key: 'overview', label: 'Intelligence Hub', icon: Brain },
    { key: 'queue', label: 'Video Queue', icon: Video, count: videoQueue.length },
    { key: 'analysis', label: 'AI Analysis', icon: Zap, count: analysisResults.length },
    { key: 'clips', label: 'Clip Library', icon: Scissors, count: clipLibrary.length },
    { key: 'players', label: 'Player Profiles', icon: User, count: playerProfiles.length },
    { key: 'teams', label: 'Team Profiles', icon: Users, count: teamProfiles.length },
    { key: 'insights', label: 'Film → Bet', icon: Target, count: filmInsights.length },
    { key: 'saved', label: 'Saved Intel', icon: Star, count: savedInsights.length },
  ];

  return (
    <div className="space-y-5 max-w-[1800px]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center"><Film className="w-4.5 h-4.5 text-primary" /></div>
            Film Intelligence System
          </h1>
          <p className="text-sm text-muted-foreground mt-1">AI-assisted video analysis · scouting intelligence · context engine</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 text-sm font-medium rounded-md bg-secondary text-secondary-foreground hover:bg-muted transition-colors flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" /> Import
          </button>
          <button className="px-4 py-2 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" /> New Analysis
          </button>
        </div>
      </div>

      {/* Upload Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { icon: Video, label: 'Full Game', desc: 'Upload complete game video', accent: 'group-hover:text-primary' },
          { icon: Play, label: 'Highlight Clip', desc: 'Upload player/team highlight', accent: 'group-hover:text-positive' },
          { icon: Globe, label: 'YouTube / URL', desc: 'Paste any video link', accent: 'group-hover:text-blue-400' },
          { icon: Camera, label: 'Screenshot', desc: 'Still frame or screenshot', accent: 'group-hover:text-caution' },
          { icon: FileText, label: 'Scouting Note', desc: 'Text-only intelligence', accent: 'group-hover:text-purple-400' },
        ].map((a, i) => (
          <button key={i} className="bg-card border border-border rounded-lg p-3 hover:border-primary/30 transition-all text-left group cursor-pointer">
            <a.icon className={`w-4 h-4 text-muted-foreground transition-colors mb-1.5 ${a.accent}`} />
            <p className="text-xs font-medium">{a.label}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">{a.desc}</p>
          </button>
        ))}
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-0.5 border-b border-border">
        {tabs.map(t => (
          <button key={t.key} onClick={() => { setActiveTab(t.key); setSelectedAnalysis(null); setSelectedPlayer(null); setSelectedTeam(null); }}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium transition-colors border-b-2 -mb-px ${activeTab === t.key ? 'text-primary border-primary' : 'text-muted-foreground border-transparent hover:text-foreground'}`}>
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
            {t.count != null && <span className="text-[9px] tabular-nums opacity-50 ml-0.5">{t.count}</span>}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1">
          {(['all', 'mlb', 'nba', 'nfl', 'nhl', 'soccer'] as const).map(s => (
            <button key={s} onClick={() => setSportFilter(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${sportFilter === s ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-muted'}`}>
              {s === 'all' ? 'All Sports' : s.toUpperCase()}
            </button>
          ))}
        </div>
        {(activeTab === 'clips' || activeTab === 'overview') && (
          <div className="flex gap-1">
            {(['all', 'bullish', 'bearish', 'neutral'] as const).map(f => (
              <button key={f} onClick={() => setImpactFilter(f)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${impactFilter === f ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-secondary text-secondary-foreground hover:bg-muted'}`}>
                {f === 'all' ? 'All Impact' : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        )}
        <div className="relative ml-auto">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search players, teams, tags, notes..."
            className="pl-8 pr-3 py-1.5 text-xs bg-secondary border border-border rounded-md w-72 focus:outline-none focus:ring-1 focus:ring-primary text-foreground placeholder:text-muted-foreground" />
        </div>
      </div>

      {/* Tag Cloud */}
      {(activeTab === 'overview' || activeTab === 'clips') && (
        <div className="flex flex-wrap gap-1.5">
          {allTags.map(tag => (
            <button key={tag} onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
              className={`px-2.5 py-1 text-[10px] rounded-md border transition-colors ${tagFilter === tag ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-muted-foreground hover:text-foreground hover:border-border'}`}>
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* ═══════════ OVERVIEW TAB ═══════════ */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          {/* Film Impact Hero */}
          <div className="bg-gradient-to-r from-primary/5 via-card to-card border border-primary/20 rounded-lg p-5">
            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-5 h-5 text-primary" />
              <h2 className="text-sm font-semibold">Film Intelligence Impact</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                { label: 'Film-Backed Win Rate', value: '68.4%', sub: '38 bets', cls: 'text-positive' },
                { label: 'Non-Film Win Rate', value: '51.2%', sub: '109 bets', cls: 'text-muted-foreground' },
                { label: 'Film Edge', value: '+17.2%', sub: 'differential', cls: 'text-positive' },
                { label: 'Active Insights', value: savedInsights.filter(s => s.status === 'active').length.toString(), sub: 'actionable', cls: 'text-primary' },
                { label: 'Videos Analyzed', value: analysisResults.length.toString(), sub: `${clipLibrary.length} clips extracted`, cls: '' },
              ].map(({ label, value, sub, cls }) => (
                <div key={label} className="text-center">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
                  <p className={`text-2xl font-bold tabular-nums mt-1 ${cls}`}>{value}</p>
                  <p className="text-[10px] text-muted-foreground">{sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Notes + Active Saved Intel side by side */}
          <div className="grid lg:grid-cols-2 gap-4">
            {/* Recent Scouting Notes */}
            <div className="bg-card border border-border rounded-lg">
              <div className="p-3 border-b border-border flex items-center justify-between">
                <h2 className="text-sm font-semibold">Recent Scouting Notes</h2>
                <span className="text-[10px] text-muted-foreground">{filteredNotes.length} notes</span>
              </div>
              <div className="divide-y divide-border/50 max-h-[400px] overflow-y-auto">
                {filteredNotes.map(note => (
                  <div key={note.id} className="p-3 hover:bg-muted/20 transition-colors cursor-pointer">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">{note.sport.toUpperCase()}</span>
                      <span className="text-[10px] text-muted-foreground">{note.date}</span>
                      {note.noteType && <span className="text-[10px] text-primary font-medium">{note.noteType}</span>}
                    </div>
                    {(note.player || note.team) && (
                      <p className="text-xs font-semibold mb-0.5">{note.player}{note.player && note.team ? ' — ' : ''}{note.team}</p>
                    )}
                    <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">{note.content}</p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {note.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="px-1.5 py-0.5 text-[9px] rounded border border-border bg-muted/50 text-muted-foreground">{tag}</span>
                      ))}
                      {note.tags.length > 3 && <span className="text-[9px] text-muted-foreground">+{note.tags.length - 3}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Saved Intelligence */}
            <div className="bg-card border border-border rounded-lg">
              <div className="p-3 border-b border-border flex items-center justify-between">
                <h2 className="text-sm font-semibold flex items-center gap-1.5"><Star className="w-3.5 h-3.5 text-caution" /> Active Intelligence</h2>
                <span className="text-[10px] text-muted-foreground">{savedInsights.filter(s => s.status === 'active').length} active</span>
              </div>
              <div className="divide-y divide-border/50 max-h-[400px] overflow-y-auto">
                {savedInsights.map(si => (
                  <div key={si.id} className="p-3 hover:bg-muted/20 transition-colors cursor-pointer">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        {impactBadge(si.impact)}
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${si.status === 'active' ? 'bg-positive/10 text-positive' : 'bg-caution/10 text-caution'}`}>
                          {si.status === 'active' ? 'Active' : 'Monitoring'}
                        </span>
                      </div>
                      <span className="text-[10px] text-muted-foreground tabular-nums">{si.date}</span>
                    </div>
                    <p className="text-xs font-semibold mb-0.5">{si.title}</p>
                    <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">{si.detail}</p>
                    {si.linkedProps.length > 0 && (
                      <div className="flex gap-1.5 mt-1.5">
                        {si.linkedProps.map(p => (
                          <span key={p} className="text-[9px] px-1.5 py-0.5 rounded border border-primary/20 bg-primary/5 text-primary">{p}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════ VIDEO QUEUE TAB ═══════════ */}
      {activeTab === 'queue' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { label: 'Total Videos', value: videoQueue.length.toString() },
              { label: 'Analyzing', value: videoQueue.filter(v => v.status === 'analyzing').length.toString(), cls: 'text-primary' },
              { label: 'Ready for Review', value: videoQueue.filter(v => v.status === 'ready').length.toString(), cls: 'text-positive' },
              { label: 'Reviewed', value: videoQueue.filter(v => v.status === 'reviewed').length.toString(), cls: 'text-blue-400' },
              { label: 'Failed', value: videoQueue.filter(v => v.status === 'failed').length.toString(), cls: 'text-negative' },
            ].map(({ label, value, cls }) => (
              <div key={label} className="bg-card border border-border rounded-lg p-3">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
                <p className={`text-lg font-semibold tabular-nums mt-1 ${cls || ''}`}>{value}</p>
              </div>
            ))}
          </div>

          {videoQueue.map(v => (
            <div key={v.id} className={`bg-card border rounded-lg p-4 transition-colors ${v.status === 'failed' ? 'border-negative/30' : 'border-border hover:border-primary/20'}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${v.status === 'reviewed' ? 'bg-blue-500/10' : v.status === 'ready' ? 'bg-positive/10' : v.status === 'analyzing' ? 'bg-primary/10' : v.status === 'failed' ? 'bg-negative/10' : 'bg-muted'}`}>
                    <Video className={`w-5 h-5 ${v.status === 'reviewed' ? 'text-blue-400' : v.status === 'ready' ? 'text-positive' : v.status === 'analyzing' ? 'text-primary' : v.status === 'failed' ? 'text-negative' : 'text-muted-foreground'}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{v.title}</p>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                      <span className="uppercase font-semibold tracking-wider">{v.sport.toUpperCase()}</span>
                      <span>·</span>
                      <span>{v.game}</span>
                      {v.player && <><span>·</span><span>{v.player}</span></>}
                      <span>·</span>
                      <Clock className="w-3 h-3" />
                      <span>{v.duration}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {v.clipCount > 0 && <span className="text-[10px] text-muted-foreground">{v.clipCount} clips</span>}
                  {queueStatusBadge(v.status)}
                </div>
              </div>

              {v.status === 'analyzing' && (
                <div className="mt-2">
                  <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                    <span>AI Processing</span>
                    <span className="tabular-nums">{v.progress}%</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${v.progress}%` }} />
                  </div>
                </div>
              )}

              {v.status === 'failed' && v.error && (
                <div className="mt-2 flex items-center gap-2 px-3 py-1.5 bg-negative/5 rounded text-xs text-negative">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  {v.error}
                </div>
              )}

              {(v.status === 'ready' || v.status === 'reviewed') && (
                <div className="mt-2 flex gap-2">
                  <button className="text-[10px] px-3 py-1.5 rounded border border-border text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors flex items-center gap-1">
                    <Brain className="w-3 h-3" /> {v.status === 'reviewed' ? 'View Analysis' : 'Review Analysis'}
                  </button>
                  <button className="text-[10px] px-3 py-1.5 rounded border border-border text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors flex items-center gap-1">
                    <Scissors className="w-3 h-3" /> {v.clipCount > 0 ? `View ${v.clipCount} Clips` : 'Extract Clips'}
                  </button>
                  <button className="text-[10px] px-3 py-1.5 rounded border border-border text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors flex items-center gap-1">
                    <Target className="w-3 h-3" /> Link to Props
                  </button>
                </div>
              )}

              <p className="text-[10px] text-muted-foreground mt-2">Uploaded: {v.created}</p>
            </div>
          ))}
        </div>
      )}

      {/* ═══════════ AI ANALYSIS TAB ═══════════ */}
      {activeTab === 'analysis' && !selectedAnalysis && (
        <div className="space-y-3">
          {analysisResults.map(a => (
            <div key={a.id} onClick={() => setSelectedAnalysis(a.id)}
              className="bg-card border border-border rounded-lg p-4 hover:border-primary/20 transition-colors cursor-pointer">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center"><Zap className="w-4 h-4 text-primary" /></div>
                  <div>
                    <p className="text-sm font-semibold">{a.title}</p>
                    <p className="text-[10px] text-muted-foreground">{a.sport.toUpperCase()} · {a.player} · {a.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {impactBadge(a.sentimentOverall)}
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{a.overallSummary}</p>
              <div className="flex gap-2 mt-2">
                <span className="text-[10px] text-muted-foreground">{a.keySequences.length} key sequences</span>
                <span className="text-[10px] text-muted-foreground">·</span>
                <span className="text-[10px] text-muted-foreground">{a.bettingImplications.length} betting implications</span>
                <span className="text-[10px] text-muted-foreground">·</span>
                <span className="text-[10px] text-muted-foreground">{a.visibleRisks.length} risks identified</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AI Analysis Detail View */}
      {activeTab === 'analysis' && selectedAnalysisData && (
        <div className="space-y-4">
          <button onClick={() => setSelectedAnalysis(null)} className="text-xs text-primary hover:underline flex items-center gap-1">← Back to analyses</button>

          {/* Header */}
          <div className="bg-card border border-border rounded-lg p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><Zap className="w-5 h-5 text-primary" /></div>
                <div>
                  <h2 className="text-lg font-semibold">{selectedAnalysisData.title}</h2>
                  <p className="text-xs text-muted-foreground">{selectedAnalysisData.sport.toUpperCase()} · {selectedAnalysisData.player} · {selectedAnalysisData.team} · {selectedAnalysisData.date}</p>
                </div>
              </div>
              {impactBadge(selectedAnalysisData.sentimentOverall)}
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{selectedAnalysisData.overallSummary}</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            {/* Player Observations */}
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5"><Eye className="w-3.5 h-3.5 text-primary" /> Player Observations</h3>
              <div className="space-y-3">
                {selectedAnalysisData.playerObservations.map((obs, i) => (
                  <div key={i}>
                    <p className="text-[10px] uppercase tracking-wider text-primary font-semibold">{obs.label}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{obs.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Team Tendencies + Matchup */}
            <div className="space-y-4">
              <div className="bg-card border border-border rounded-lg p-4">
                <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-primary" /> Team Tendencies</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{selectedAnalysisData.teamTendencies}</p>
              </div>
              <div className="bg-card border border-border rounded-lg p-4">
                <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-primary" /> Matchup Notes</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{selectedAnalysisData.matchupNotes}</p>
              </div>
            </div>
          </div>

          {/* Key Sequences */}
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5"><Play className="w-3.5 h-3.5 text-primary" /> Key Sequences</h3>
            <div className="space-y-2">
              {selectedAnalysisData.keySequences.map((seq, i) => (
                <div key={i} className="flex items-center gap-3 px-3 py-2 bg-muted/20 rounded-lg hover:bg-muted/40 transition-colors cursor-pointer">
                  {significanceDot(seq.significance)}
                  <span className="text-xs tabular-nums text-primary font-mono w-16">{seq.time}</span>
                  <span className="text-xs text-muted-foreground flex-1">{seq.description}</span>
                  <span className="text-[9px] uppercase tracking-wider text-muted-foreground">{seq.significance}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Betting Implications */}
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5"><Target className="w-3.5 h-3.5 text-primary" /> Betting Implications</h3>
            <div className="space-y-3">
              {selectedAnalysisData.bettingImplications.map((bi, i) => (
                <div key={i} className="flex items-center gap-4 px-3 py-2.5 bg-muted/20 rounded-lg">
                  {impactBadge(bi.direction)}
                  <div className="flex-1">
                    <p className="text-xs font-semibold">{bi.prop}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{bi.reasoning}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Film Conf</p>
                    <ConfidenceBar value={bi.confidence} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Visible Risks */}
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5 text-caution" /> Visible Risks</h3>
            <div className="space-y-1.5">
              {selectedAnalysisData.visibleRisks.map((risk, i) => (
                <div key={i} className="flex items-start gap-2 px-3 py-1.5 bg-caution/5 border border-caution/10 rounded text-xs text-muted-foreground">
                  <AlertTriangle className="w-3 h-3 text-caution shrink-0 mt-0.5" />
                  {risk}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════ CLIP LIBRARY TAB ═══════════ */}
      {activeTab === 'clips' && (
        <div className="space-y-3">
          {filteredClips.map(clip => (
            <div key={clip.id} className="bg-card border border-border rounded-lg p-4 hover:border-primary/20 transition-colors cursor-pointer">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-start gap-3">
                  <div className="w-16 h-10 rounded bg-muted flex items-center justify-center shrink-0 group cursor-pointer hover:bg-muted/80 transition-colors">
                    <Play className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{clip.title}</p>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                      <span className="uppercase font-semibold tracking-wider">{clip.sport.toUpperCase()}</span>
                      {clip.player && <><span>·</span><span>{clip.player}</span></>}
                      <span>·</span><span>{clip.team}</span>
                      <span>·</span><Clock className="w-3 h-3" /><span>{clip.timestamp}</span>
                      <span>·</span><span>{clip.duration}</span>
                      {clip.viewCount && <><span>·</span><Eye className="w-3 h-3" /><span>{clip.viewCount}</span></>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {significanceDot(clip.significance)}
                  {impactBadge(clip.impact)}
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed mt-1">{clip.summary}</p>
              <div className="flex items-center justify-between mt-2.5">
                <div className="flex flex-wrap gap-1">
                  {clip.tags.map(tag => (
                    <span key={tag} className="px-1.5 py-0.5 text-[9px] rounded border border-border bg-muted/50 text-muted-foreground">{tag}</span>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  {clip.linkedProp && (
                    <span className="text-[10px] px-2 py-0.5 rounded border border-primary/20 bg-primary/5 text-primary flex items-center gap-1">
                      <Target className="w-3 h-3" /> {clip.linkedProp}
                    </span>
                  )}
                  {clip.linkedBetId && (
                    <span className="text-[10px] px-2 py-0.5 rounded border border-blue-500/20 bg-blue-500/5 text-blue-400 flex items-center gap-1">
                      <BarChart3 className="w-3 h-3" /> Linked Bet
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ═══════════ PLAYER PROFILES TAB ═══════════ */}
      {activeTab === 'players' && !selectedPlayer && (
        <div className="grid md:grid-cols-2 gap-4">
          {playerProfiles.map(p => (
            <div key={p.name} onClick={() => setSelectedPlayer(p.name)}
              className="bg-card border border-border rounded-lg p-4 hover:border-primary/20 transition-colors cursor-pointer">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground">
                    {p.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{p.name}</p>
                    <p className="text-[10px] text-muted-foreground">{p.team} · {p.sport.toUpperCase()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {impactBadge(p.sentiment)}
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed mb-3">{p.keyInsight}</p>
              <div className="grid grid-cols-4 gap-2 mb-3">
                {[
                  { label: 'Notes', value: p.noteCount },
                  { label: 'Clips', value: p.clipCount },
                  { label: 'Analyses', value: p.analysisCount },
                  { label: 'Conf', value: p.sentimentStrength, cls: p.sentimentStrength >= 80 ? 'text-positive' : p.sentimentStrength >= 60 ? 'text-caution' : 'text-muted-foreground' },
                ].map(({ label, value, cls }) => (
                  <div key={label} className="bg-muted/20 rounded px-2 py-1.5 text-center">
                    <p className="text-[9px] text-muted-foreground">{label}</p>
                    <p className={`text-sm font-semibold tabular-nums ${cls || ''}`}>{value}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-1">
                {p.tags.slice(0, 4).map(tag => (
                  <span key={tag} className="px-1.5 py-0.5 text-[9px] rounded border border-border bg-muted/50 text-muted-foreground">{tag}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Player Profile Detail */}
      {activeTab === 'players' && selectedPlayerData && (
        <div className="space-y-4">
          <button onClick={() => setSelectedPlayer(null)} className="text-xs text-primary hover:underline flex items-center gap-1">← Back to profiles</button>

          <div className="bg-card border border-border rounded-lg p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-lg font-bold text-muted-foreground">
                  {selectedPlayerData.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{selectedPlayerData.name}</h2>
                  <p className="text-xs text-muted-foreground">{selectedPlayerData.team} · {selectedPlayerData.sport.toUpperCase()} · Role: <span className={selectedPlayerData.roleStability === 'Locked' ? 'text-positive' : 'text-caution'}>{selectedPlayerData.roleStability}</span></p>
                </div>
              </div>
              <div className="text-right">
                {impactBadge(selectedPlayerData.sentiment)}
                <p className="text-[10px] text-muted-foreground mt-1">Film Confidence: <span className="text-foreground font-semibold">{selectedPlayerData.sentimentStrength}</span></p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{selectedPlayerData.keyInsight}</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-sm font-semibold text-positive mb-2 flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5" /> Strengths</h3>
              {selectedPlayerData.strengths.map((s, i) => (
                <p key={i} className="text-xs text-muted-foreground py-0.5 pl-3">• {s}</p>
              ))}
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-sm font-semibold text-negative mb-2 flex items-center gap-1.5"><XCircle className="w-3.5 h-3.5" /> Weaknesses</h3>
              {selectedPlayerData.weaknesses.map((w, i) => (
                <p key={i} className="text-xs text-muted-foreground py-0.5 pl-3">• {w}</p>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-primary" /> Matchup Notes</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">{selectedPlayerData.matchupNotes}</p>
          </div>

          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5"><Target className="w-3.5 h-3.5 text-primary" /> Related Props & Betting History</h3>
            <div className="space-y-2">
              {selectedPlayerData.relatedProps.map((rp, i) => (
                <div key={i} className="flex items-center justify-between px-3 py-2 bg-muted/20 rounded-lg">
                  <div>
                    <span className="text-xs font-medium">{rp.prop}</span>
                    <span className="text-[10px] text-muted-foreground ml-2">Record: <span className="text-foreground">{rp.record}</span></span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-muted-foreground">{rp.betsLinked} bets linked</span>
                    <ConfidenceBar value={rp.filmConf} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-sm font-semibold mb-2">Recent Clips</h3>
            <div className="space-y-1.5">
              {selectedPlayerData.recentClips.map((c, i) => (
                <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-muted/20 rounded hover:bg-muted/40 transition-colors cursor-pointer">
                  <Play className="w-3 h-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{c}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════ TEAM PROFILES TAB ═══════════ */}
      {activeTab === 'teams' && !selectedTeam && (
        <div className="space-y-4">
          {teamProfiles.map(t => (
            <div key={t.team} onClick={() => setSelectedTeam(t.team)}
              className="bg-card border border-border rounded-lg p-4 hover:border-primary/20 transition-colors cursor-pointer">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground">{t.team}</div>
                  <div>
                    <p className="text-lg font-bold">{t.team}</p>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                      <span className="uppercase font-semibold tracking-wider">{t.sport.toUpperCase()}</span>
                      <span>·</span>
                      <FileText className="w-3 h-3" /> <span>{t.noteCount} notes</span>
                      <span>·</span>
                      <Scissors className="w-3 h-3" /> <span>{t.clipCount} clips</span>
                      <span>·</span>
                      <Zap className="w-3 h-3" /> <span>{t.analysisCount} analyses</span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{t.keyTendency}</p>
            </div>
          ))}
        </div>
      )}

      {/* Team Profile Detail */}
      {activeTab === 'teams' && selectedTeamData && (
        <div className="space-y-4">
          <button onClick={() => setSelectedTeam(null)} className="text-xs text-primary hover:underline flex items-center gap-1">← Back to teams</button>

          <div className="bg-card border border-border rounded-lg p-5">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-14 h-14 rounded-lg bg-muted flex items-center justify-center text-xl font-bold text-muted-foreground">{selectedTeamData.team}</div>
              <div>
                <h2 className="text-xl font-bold">{selectedTeamData.team}</h2>
                <p className="text-xs text-muted-foreground">{selectedTeamData.sport.toUpperCase()} · {selectedTeamData.noteCount} notes · {selectedTeamData.clipCount} clips</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{selectedTeamData.keyTendency}</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5"><ArrowUpRight className="w-3.5 h-3.5 text-positive" /> Offensive Trends</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{selectedTeamData.offensiveTrends}</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-primary" /> Defensive Breakdown</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{selectedTeamData.defensiveBreakdown}</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-primary" /> Lineup Effects</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{selectedTeamData.lineupEffects}</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5"><Settings2 className="w-3.5 h-3.5 text-primary" /> Scheme Notes</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{selectedTeamData.schemeNotes}</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <div className="bg-positive/5 border border-positive/20 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-positive mb-2">Strength</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{selectedTeamData.strength}</p>
            </div>
            <div className="bg-negative/5 border border-negative/20 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-negative mb-2">Weakness</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{selectedTeamData.weakness}</p>
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-caution" /> Exploitable Trends</h3>
            <div className="space-y-1.5">
              {selectedTeamData.exploitableTrends.map((trend, i) => (
                <div key={i} className="flex items-start gap-2 px-3 py-1.5 bg-caution/5 border border-caution/10 rounded text-xs text-muted-foreground">
                  <Zap className="w-3 h-3 text-caution shrink-0 mt-0.5" />
                  {trend}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════ FILM-TO-BET INSIGHTS TAB ═══════════ */}
      {activeTab === 'insights' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-primary/5 via-card to-card border border-primary/20 rounded-lg p-5">
            <h3 className="text-sm font-semibold flex items-center gap-1.5 mb-3"><Brain className="w-4 h-4 text-primary" /> Film-Supported Edge Performance</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Film-Backed Win Rate', value: '68.4%', sub: '38 bets', cls: 'text-positive' },
                { label: 'Non-Film Win Rate', value: '51.2%', sub: '109 bets', cls: 'text-muted-foreground' },
                { label: 'Film ROI Premium', value: '+9.7%', sub: 'over baseline', cls: 'text-positive' },
                { label: 'Strong Signals', value: filmInsights.filter(f => f.stat === 'strong').length.toString(), sub: 'actionable now', cls: 'text-primary' },
              ].map(({ label, value, sub, cls }) => (
                <div key={label} className="text-center">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
                  <p className={`text-2xl font-bold tabular-nums mt-1 ${cls}`}>{value}</p>
                  <p className="text-[10px] text-muted-foreground">{sub}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg">
            <div className="p-3 border-b border-border">
              <h3 className="text-sm font-semibold">Film-Linked Prop Insights</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                    <th className="text-left p-3 font-medium">Player</th>
                    <th className="text-left p-3 font-medium">Prop</th>
                    <th className="text-left p-3 font-medium">Signal</th>
                    <th className="text-left p-3 font-medium">Film Conf</th>
                    <th className="text-left p-3 font-medium">Insight</th>
                    <th className="text-right p-3 font-medium">Bets</th>
                    <th className="text-right p-3 font-medium">Win Rate</th>
                    <th className="text-right p-3 font-medium">Avg Edge</th>
                    <th className="text-right p-3 font-medium">ROI</th>
                  </tr>
                </thead>
                <tbody>
                  {filmInsights.map((fi, i) => (
                    <tr key={i} className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer">
                      <td className="p-3 font-medium">{fi.player}</td>
                      <td className="p-3 text-xs text-muted-foreground">{fi.prop}</td>
                      <td className="p-3"><StatusBadge type={fi.stat} /></td>
                      <td className="p-3"><ConfidenceBar value={fi.filmConfidence} /></td>
                      <td className="p-3 text-xs text-muted-foreground max-w-xs truncate">{fi.note}</td>
                      <td className="p-3 text-right tabular-nums">{fi.betsLinked}</td>
                      <td className="p-3 text-right tabular-nums text-positive font-medium">{fi.winRate}</td>
                      <td className="p-3 text-right tabular-nums text-positive">{fi.avgEdge}</td>
                      <td className="p-3 text-right tabular-nums text-positive font-medium">{fi.roi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════ SAVED INTELLIGENCE TAB ═══════════ */}
      {activeTab === 'saved' && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-card border border-border rounded-lg p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Active Insights</p>
              <p className="text-lg font-semibold tabular-nums mt-1 text-positive">{savedInsights.filter(s => s.status === 'active').length}</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Monitoring</p>
              <p className="text-lg font-semibold tabular-nums mt-1 text-caution">{savedInsights.filter(s => s.status === 'monitoring').length}</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Total Saved</p>
              <p className="text-lg font-semibold tabular-nums mt-1">{savedInsights.length}</p>
            </div>
          </div>

          {savedInsights.map(si => (
            <div key={si.id} className={`bg-card border rounded-lg p-4 transition-colors hover:border-primary/20 ${si.status === 'active' ? 'border-positive/20' : 'border-border'}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Star className={`w-4 h-4 ${si.status === 'active' ? 'text-caution fill-caution' : 'text-muted-foreground'}`} />
                  {impactBadge(si.impact)}
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${si.status === 'active' ? 'bg-positive/10 text-positive' : 'bg-caution/10 text-caution'}`}>
                    {si.status === 'active' ? 'Active' : 'Monitoring'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">Conf: </span>
                  <ConfidenceBar value={si.confidence} />
                  <span className="text-[10px] text-muted-foreground tabular-nums ml-2">{si.date}</span>
                </div>
              </div>
              <p className="text-sm font-semibold mb-1">{si.title}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{si.detail}</p>
              {si.linkedProps.length > 0 && (
                <div className="flex items-center gap-2 mt-2.5">
                  <span className="text-[10px] text-muted-foreground">Linked:</span>
                  {si.linkedProps.map(p => (
                    <span key={p} className="text-[10px] px-2 py-0.5 rounded border border-primary/20 bg-primary/5 text-primary">{p}</span>
                  ))}
                </div>
              )}
              <div className="flex gap-2 mt-3">
                <button className="text-[10px] px-3 py-1.5 rounded border border-border text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors flex items-center gap-1">
                  <Target className="w-3 h-3" /> Link to Prop
                </button>
                <button className="text-[10px] px-3 py-1.5 rounded border border-border text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors flex items-center gap-1">
                  <BarChart3 className="w-3 h-3" /> Link to Bet
                </button>
                <button className="text-[10px] px-3 py-1.5 rounded border border-border text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors flex items-center gap-1">
                  <Eye className="w-3 h-3" /> View Source
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
