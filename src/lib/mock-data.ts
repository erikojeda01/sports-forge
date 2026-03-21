import type {
  PropOpportunity, GameEvent, LineDiscrepancy, BetRecord, FilmNote,
  MLBPitcherMatchup, MLBBatterProp, SimulationResult,
} from './types';

export const topProps: PropOpportunity[] = [
  {
    id: '1', sport: 'mlb', game: 'NYY @ BOS', player: 'Aaron Judge', team: 'NYY',
    propType: 'Total Bases', side: 'over', sportsbook: 'FanDuel', line: 1.5, odds: -130,
    consensus: 1.5, modelProjection: 2.1, edge: 8.2, confidence: 78,
    riskTier: 'low', recommendation: 'strong',
    rationale: 'Judge vs LHP Paxton. Career .312/.410/.648 vs lefties. Wind out to RF at Fenway.',
  },
  {
    id: '2', sport: 'mlb', game: 'LAD @ SF', player: 'Mookie Betts', team: 'LAD',
    propType: 'Hits', side: 'over', sportsbook: 'DraftKings', line: 1.5, odds: +140,
    consensus: 1.5, modelProjection: 1.8, edge: 6.4, confidence: 71,
    riskTier: 'medium', recommendation: 'lean',
    rationale: 'Betts 8-for-18 last 5 games. Facing Webb who allows high contact.',
  },
  {
    id: '3', sport: 'mlb', game: 'HOU @ TEX', player: 'Framber Valdez', team: 'HOU',
    propType: 'Strikeouts', side: 'over', sportsbook: 'BetMGM', line: 5.5, odds: -115,
    consensus: 5.5, modelProjection: 6.3, edge: 7.1, confidence: 74,
    riskTier: 'low', recommendation: 'strong',
    rationale: 'TEX ranks 27th in K% vs LHP. Valdez averaging 6.8 K/9 this season.',
  },
  {
    id: '4', sport: 'mlb', game: 'ATL @ NYM', player: 'Ronald Acuña Jr.', team: 'ATL',
    propType: 'Hits+Runs+RBI', side: 'over', sportsbook: 'Caesars', line: 2.5, odds: -105,
    consensus: 2.5, modelProjection: 3.1, edge: 5.8, confidence: 68,
    riskTier: 'medium', recommendation: 'lean',
    rationale: 'Acuña batting 2nd, faces Megill who has 4.52 ERA. Multi-hit upside.',
  },
  {
    id: '5', sport: 'mlb', game: 'CHC @ MIL', player: 'Shota Imanaga', team: 'CHC',
    propType: 'Strikeouts', side: 'over', sportsbook: 'FanDuel', line: 6.5, odds: +105,
    consensus: 6.5, modelProjection: 7.2, edge: 6.9, confidence: 72,
    riskTier: 'low', recommendation: 'strong',
    rationale: 'MIL 5th highest K% in MLB. Imanaga has 28% K rate last 4 starts.',
  },
  {
    id: '6', sport: 'nba', game: 'BOS @ MIA', player: 'Jayson Tatum', team: 'BOS',
    propType: 'Points', side: 'over', sportsbook: 'DraftKings', line: 27.5, odds: -115,
    consensus: 27.5, modelProjection: 29.8, edge: 5.2, confidence: 65,
    riskTier: 'medium', recommendation: 'lean',
    rationale: 'Tatum averaging 31.2 in last 6. MIA allows 4th most points to SFs.',
  },
  {
    id: '7', sport: 'mlb', game: 'NYY @ BOS', player: 'Gerrit Cole', team: 'NYY',
    propType: 'Outs Recorded', side: 'over', sportsbook: 'ESPN BET', line: 17.5, odds: -110,
    consensus: 17.5, modelProjection: 18.6, edge: 4.8, confidence: 66,
    riskTier: 'low', recommendation: 'lean',
    rationale: 'Cole has 6+ IP in 8 of last 10 starts. BOS mid-pack in ABs per game.',
  },
  {
    id: '8', sport: 'mlb', game: 'LAD @ SF', player: 'Shohei Ohtani', team: 'LAD',
    propType: 'Total Bases', side: 'over', sportsbook: 'Fanatics', line: 1.5, odds: -140,
    consensus: 1.5, modelProjection: 2.3, edge: 9.1, confidence: 82,
    riskTier: 'low', recommendation: 'strong',
    rationale: 'Ohtani .341 ISO this month. Oracle Park wind neutral tonight. Webb hittable.',
  },
];

export const todaysGames: GameEvent[] = [
  {
    id: 'g1', sport: 'mlb', awayTeam: 'NYY', homeTeam: 'BOS', time: '7:05 PM ET',
    date: '2026-03-21', probablePitchers: { away: 'Gerrit Cole (RHP)', home: 'James Paxton (LHP)' },
    injuries: ['Anthony Rizzo (IL - wrist)'], propCount: 34, venue: 'Fenway Park',
    weather: '68°F, Wind 12mph Out to RF',
  },
  {
    id: 'g2', sport: 'mlb', awayTeam: 'LAD', homeTeam: 'SF', time: '9:45 PM ET',
    date: '2026-03-21', probablePitchers: { away: 'Yoshinobu Yamamoto (RHP)', home: 'Logan Webb (RHP)' },
    propCount: 28, venue: 'Oracle Park', weather: '61°F, Wind 8mph In from CF',
  },
  {
    id: 'g3', sport: 'mlb', awayTeam: 'HOU', homeTeam: 'TEX', time: '8:10 PM ET',
    date: '2026-03-21', probablePitchers: { away: 'Framber Valdez (LHP)', home: 'Nathan Eovaldi (RHP)' },
    propCount: 26, venue: 'Globe Life Field', weather: 'Dome — 72°F',
  },
  {
    id: 'g4', sport: 'mlb', awayTeam: 'ATL', homeTeam: 'NYM', time: '7:10 PM ET',
    date: '2026-03-21', probablePitchers: { away: 'Chris Sale (LHP)', home: 'Tylor Megill (RHP)' },
    injuries: ['Ozzie Albies (DTD - hamstring)'], propCount: 31, venue: 'Citi Field',
    weather: '65°F, Partly Cloudy',
  },
  {
    id: 'g5', sport: 'mlb', awayTeam: 'CHC', homeTeam: 'MIL', time: '7:40 PM ET',
    date: '2026-03-21', probablePitchers: { away: 'Shota Imanaga (LHP)', home: 'Freddy Peralta (RHP)' },
    propCount: 24, venue: 'American Family Field', weather: 'Dome — 70°F',
  },
  {
    id: 'g6', sport: 'nba', awayTeam: 'BOS', homeTeam: 'MIA', time: '7:30 PM ET',
    date: '2026-03-21', propCount: 42,
  },
  {
    id: 'g7', sport: 'nba', awayTeam: 'DEN', homeTeam: 'LAL', time: '10:00 PM ET',
    date: '2026-03-21', propCount: 38,
  },
];

export const lineDiscrepancies: LineDiscrepancy[] = [
  {
    id: 'ld1', sport: 'mlb', game: 'NYY @ BOS', player: 'Aaron Judge',
    market: 'Total Bases O/U', bestOver: { line: 1.5, book: 'FanDuel' },
    bestUnder: { line: 2.5, book: 'Caesars' }, consensus: 1.5,
    diffFromConsensus: 0.5, movement: 'up',
  },
  {
    id: 'ld2', sport: 'mlb', game: 'LAD @ SF', player: 'Shohei Ohtani',
    market: 'Hits O/U', bestOver: { line: 0.5, book: 'Fanatics' },
    bestUnder: { line: 1.5, book: 'DraftKings' }, consensus: 1.5,
    diffFromConsensus: 0, movement: 'stable',
  },
  {
    id: 'ld3', sport: 'mlb', game: 'HOU @ TEX', player: 'Framber Valdez',
    market: 'Strikeouts O/U', bestOver: { line: 5.5, book: 'BetMGM' },
    bestUnder: { line: 6.5, book: 'FanDuel' }, consensus: 5.5,
    diffFromConsensus: 0.5, movement: 'up',
  },
];

export const betHistory: BetRecord[] = [
  {
    id: 'b1', date: '2026-03-20', sport: 'mlb', game: 'NYY @ TOR', player: 'Juan Soto',
    propType: 'Total Bases', side: 'over', line: 1.5, odds: -120, sportsbook: 'FanDuel',
    stake: 100, impliedProb: 54.5, modelProb: 62.1, edge: 7.6, confidence: 76,
    status: 'win', closingLine: 1.5, clv: 3.2, pnl: 83.33, rationale: 'Strong matchup vs RHP',
    tags: ['mlb', 'total-bases', 'value'],
  },
  {
    id: 'b2', date: '2026-03-20', sport: 'mlb', game: 'LAD @ ARI', player: 'Freddie Freeman',
    propType: 'Hits', side: 'over', line: 1.5, odds: +130, sportsbook: 'DraftKings',
    stake: 75, impliedProb: 43.5, modelProb: 51.2, edge: 7.7, confidence: 69,
    status: 'loss', closingLine: 1.5, clv: 1.1, pnl: -75, rationale: 'Freeman hot streak vs RHP',
    tags: ['mlb', 'hits'],
  },
  {
    id: 'b3', date: '2026-03-19', sport: 'mlb', game: 'ATL @ PHI', player: 'Spencer Strider',
    propType: 'Strikeouts', side: 'over', line: 7.5, odds: -105, sportsbook: 'BetMGM',
    stake: 110, impliedProb: 51.2, modelProb: 58.9, edge: 7.7, confidence: 77,
    status: 'win', closingLine: 8.5, clv: 8.1, pnl: 104.76, rationale: 'PHI K% top 5 in MLB',
    tags: ['mlb', 'strikeouts', 'high-clv'],
  },
  {
    id: 'b4', date: '2026-03-19', sport: 'nba', game: 'BOS @ CLE', player: 'Jaylen Brown',
    propType: 'Points', side: 'over', line: 23.5, odds: -110, sportsbook: 'Caesars',
    stake: 100, impliedProb: 52.4, modelProb: 56.8, edge: 4.4, confidence: 62,
    status: 'win', closingLine: 24.5, clv: 4.2, pnl: 90.91, rationale: 'CLE allows 3rd most pts to SGs',
    tags: ['nba', 'points'],
  },
  {
    id: 'b5', date: '2026-03-18', sport: 'mlb', game: 'HOU @ SEA', player: 'Yordan Alvarez',
    propType: 'Hits+Runs+RBI', side: 'over', line: 2.5, odds: +100, sportsbook: 'ESPN BET',
    stake: 100, impliedProb: 50.0, modelProb: 55.3, edge: 5.3, confidence: 64,
    status: 'loss', closingLine: 2.5, clv: 0, pnl: -100, rationale: 'Alvarez multi-stat upside',
    tags: ['mlb', 'combo'],
  },
  {
    id: 'b6', date: '2026-03-18', sport: 'mlb', game: 'CHC @ STL', player: 'Justin Steele',
    propType: 'Strikeouts', side: 'over', line: 5.5, odds: -115, sportsbook: 'FanDuel',
    stake: 90, impliedProb: 53.5, modelProb: 60.1, edge: 6.6, confidence: 71,
    status: 'win', closingLine: 6.5, clv: 6.8, pnl: 78.26, rationale: 'STL high K% lineup',
    tags: ['mlb', 'strikeouts', 'high-clv'],
  },
  {
    id: 'b7', date: '2026-03-17', sport: 'mlb', game: 'NYM @ WAS', player: 'Pete Alonso',
    propType: 'Total Bases', side: 'over', line: 1.5, odds: -110, sportsbook: 'DraftKings',
    stake: 100, impliedProb: 52.4, modelProb: 57.6, edge: 5.2, confidence: 67,
    status: 'push', closingLine: 1.5, clv: 0, pnl: 0, rationale: 'Alonso vs soft RHP',
    tags: ['mlb', 'total-bases'],
  },
  {
    id: 'b8', date: '2026-03-21', sport: 'mlb', game: 'NYY @ BOS', player: 'Aaron Judge',
    propType: 'Total Bases', side: 'over', line: 1.5, odds: -130, sportsbook: 'FanDuel',
    stake: 120, impliedProb: 56.5, modelProb: 64.7, edge: 8.2, confidence: 78,
    status: 'open', rationale: 'Judge vs LHP, Fenway wind out to RF',
    tags: ['mlb', 'total-bases', 'top-play'],
  },
  {
    id: 'b9', date: '2026-03-21', sport: 'mlb', game: 'LAD @ SF', player: 'Shohei Ohtani',
    propType: 'Total Bases', side: 'over', line: 1.5, odds: -140, sportsbook: 'Fanatics',
    stake: 130, impliedProb: 58.3, modelProb: 67.4, edge: 9.1, confidence: 82,
    status: 'open', rationale: 'Ohtani mashing, .341 ISO this month',
    tags: ['mlb', 'total-bases', 'top-play'],
  },
];

export const mlbPitcherMatchups: MLBPitcherMatchup[] = [
  {
    id: 'pm1', team: 'NYY', pitcher: 'Gerrit Cole', opponent: 'BOS', hand: 'R',
    kLine: 6.5, outsLine: 17.5, erLine: 2.5, modelK: 7.1, modelOuts: 18.6, modelER: 2.2,
    confidence: 72, oppKRate: 23.8, pitchCountNotes: 'Averaging 97 pitches, long leash',
    matchupSummary: 'BOS mid-pack K%. Cole dominant in recent starts.',
  },
  {
    id: 'pm2', team: 'BOS', pitcher: 'James Paxton', opponent: 'NYY', hand: 'L',
    kLine: 4.5, outsLine: 15.5, erLine: 3.5, modelK: 4.8, modelOuts: 15.1, modelER: 3.8,
    confidence: 55, oppKRate: 21.4, pitchCountNotes: 'Short leash, 80-85 pitches',
    matchupSummary: 'NYY crushes LHP. High ER risk.',
  },
  {
    id: 'pm3', team: 'HOU', pitcher: 'Framber Valdez', opponent: 'TEX', hand: 'L',
    kLine: 5.5, outsLine: 18.5, erLine: 2.5, modelK: 6.3, modelOuts: 19.2, modelER: 2.4,
    confidence: 74, oppKRate: 26.1, pitchCountNotes: 'Workhorse, 100+ pitches regularly',
    matchupSummary: 'TEX has highest K% vs LHP. Valdez groundball machine.',
  },
  {
    id: 'pm4', team: 'CHC', pitcher: 'Shota Imanaga', opponent: 'MIL', hand: 'L',
    kLine: 6.5, outsLine: 17.5, erLine: 2.5, modelK: 7.2, modelOuts: 17.8, modelER: 2.6,
    confidence: 72, oppKRate: 25.4, pitchCountNotes: '90-95 pitch range, efficient',
    matchupSummary: 'MIL swings and misses. Imanaga elite whiff rate.',
  },
  {
    id: 'pm5', team: 'ATL', pitcher: 'Chris Sale', opponent: 'NYM', hand: 'L',
    kLine: 7.5, outsLine: 18.5, erLine: 2.5, modelK: 8.1, modelOuts: 18.9, modelER: 2.3,
    confidence: 79, oppKRate: 24.7, pitchCountNotes: 'Cy Young form, deep into games',
    matchupSummary: 'Sale dominant. NYM lineup vulnerable to elite LHP.',
  },
];

export const mlbBatterProps: MLBBatterProp[] = [
  { id: 'bp1', player: 'Aaron Judge', team: 'NYY', battingOrder: 2, oppPitcher: 'J. Paxton', hand: 'R', pitcherHand: 'L', propType: 'Total Bases', line: 1.5, sportsbook: 'FanDuel', modelProjection: 2.1, edge: 8.2, confidence: 78, recentTrend: 'hot' },
  { id: 'bp2', player: 'Juan Soto', team: 'NYY', battingOrder: 1, oppPitcher: 'J. Paxton', hand: 'L', pitcherHand: 'L', propType: 'Hits', line: 1.5, sportsbook: 'DraftKings', modelProjection: 1.4, edge: -2.1, confidence: 42, recentTrend: 'neutral', notes: 'L vs L — pass' },
  { id: 'bp3', player: 'Shohei Ohtani', team: 'LAD', battingOrder: 1, oppPitcher: 'L. Webb', hand: 'L', pitcherHand: 'R', propType: 'Total Bases', line: 1.5, sportsbook: 'Fanatics', modelProjection: 2.3, edge: 9.1, confidence: 82, recentTrend: 'hot' },
  { id: 'bp4', player: 'Mookie Betts', team: 'LAD', battingOrder: 2, oppPitcher: 'L. Webb', hand: 'R', pitcherHand: 'R', propType: 'Hits', line: 1.5, sportsbook: 'DraftKings', modelProjection: 1.8, edge: 6.4, confidence: 71, recentTrend: 'hot' },
  { id: 'bp5', player: 'Ronald Acuña Jr.', team: 'ATL', battingOrder: 2, oppPitcher: 'T. Megill', hand: 'R', pitcherHand: 'R', propType: 'H+R+RBI', line: 2.5, sportsbook: 'Caesars', modelProjection: 3.1, edge: 5.8, confidence: 68, recentTrend: 'hot' },
  { id: 'bp6', player: 'Yordan Alvarez', team: 'HOU', battingOrder: 3, oppPitcher: 'N. Eovaldi', hand: 'L', pitcherHand: 'R', propType: 'Total Bases', line: 1.5, sportsbook: 'BetMGM', modelProjection: 1.9, edge: 4.6, confidence: 63, recentTrend: 'neutral' },
  { id: 'bp7', player: 'Corey Seager', team: 'TEX', battingOrder: 3, oppPitcher: 'F. Valdez', hand: 'L', pitcherHand: 'L', propType: 'Hits', line: 0.5, sportsbook: 'FanDuel', modelProjection: 0.7, edge: 2.1, confidence: 48, recentTrend: 'cold', notes: 'L vs L — tough matchup' },
  { id: 'bp8', player: 'Francisco Lindor', team: 'NYM', battingOrder: 1, oppPitcher: 'C. Sale', hand: 'S', pitcherHand: 'L', propType: 'H+R+RBI', line: 1.5, sportsbook: 'ESPN BET', modelProjection: 1.8, edge: 3.2, confidence: 55, recentTrend: 'neutral' },
];

export const filmNotes: FilmNote[] = [
  { id: 'fn1', date: '2026-03-20', sport: 'mlb', player: 'Aaron Judge', team: 'NYY', tags: ['batting-order', 'platoon-advantage'], content: 'Judge locked into 2-hole. Crushing LHP this month — .380 ISO. Barrel rate 18%. Watch for Fenway wind.', noteType: 'matchup' },
  { id: 'fn2', date: '2026-03-19', sport: 'mlb', player: 'Framber Valdez', team: 'HOU', tags: ['pitcher-leash', 'groundball'], content: 'Valdez getting 100+ pitches consistently. Groundball rate 58% — limits damage. TEX lineup strikes out a lot vs LHP.', noteType: 'scouting' },
  { id: 'fn3', date: '2026-03-18', sport: 'mlb', team: 'LAD', tags: ['lineup-weakness', 'pace-mismatch'], content: 'LAD lineup deep 1-6 but 7-9 are soft. Watch for lineup card — if Rojas sits, bottom drops off.', noteType: 'lineup' },
  { id: 'fn4', date: '2026-03-17', sport: 'nba', player: 'Jayson Tatum', team: 'BOS', tags: ['defensive-mismatch', 'usage'], content: 'Tatum usage jumps to 34% when Brown sits. Monitor Brown status for MIA game. Tatum hunts switches vs smaller guards.', noteType: 'matchup' },
];

export const sampleSimulation: SimulationResult = {
  mean: 2.14, median: 2.0, overRate: 64.7, underRate: 35.3,
  p10: 0, p25: 1, p75: 3, p90: 4,
  distribution: [
    { value: 0, count: 87 }, { value: 1, count: 198 }, { value: 2, count: 268 },
    { value: 3, count: 241 }, { value: 4, count: 132 }, { value: 5, count: 52 },
    { value: 6, count: 16 }, { value: 7, count: 6 },
  ],
};

// Analytics summary data
export const analyticsData = {
  totalBets: 147,
  winRate: 57.8,
  roi: 8.4,
  totalPnl: 2847.50,
  avgEdge: 5.9,
  avgCLV: 3.1,
  bankrollHistory: [
    { date: 'Jan', value: 5000 }, { date: 'Feb', value: 5420 },
    { date: 'Mar 1', value: 5280 }, { date: 'Mar 8', value: 5640 },
    { date: 'Mar 15', value: 5890 }, { date: 'Mar 21', value: 6180 },
  ],
  bySport: [
    { sport: 'MLB', bets: 89, winRate: 61.2, roi: 11.3, pnl: 2140 },
    { sport: 'NBA', bets: 38, winRate: 52.6, roi: 4.2, pnl: 485 },
    { sport: 'NFL', bets: 12, winRate: 58.3, roi: 6.8, pnl: 164 },
    { sport: 'NHL', bets: 8, winRate: 50.0, roi: 2.1, pnl: 58.50 },
  ],
  byPropType: [
    { type: 'Strikeouts', bets: 32, winRate: 65.6, roi: 14.2 },
    { type: 'Total Bases', bets: 28, winRate: 60.7, roi: 10.8 },
    { type: 'Hits', bets: 24, winRate: 54.2, roi: 5.1 },
    { type: 'H+R+RBI', bets: 18, winRate: 55.6, roi: 7.3 },
    { type: 'Points', bets: 22, winRate: 50.0, roi: 2.8 },
    { type: 'Rebounds', bets: 12, winRate: 58.3, roi: 6.4 },
  ],
  byConfidence: [
    { tier: '75-100', bets: 31, winRate: 71.0, roi: 16.8 },
    { tier: '60-74', bets: 58, winRate: 58.6, roi: 8.2 },
    { tier: '50-59', bets: 42, winRate: 50.0, roi: 1.4 },
    { tier: '<50', bets: 16, winRate: 37.5, roi: -8.6 },
  ],
  clvHistory: [
    { date: 'Jan', clv: 2.1 }, { date: 'Feb', clv: 3.4 },
    { date: 'Mar 1', clv: 2.8 }, { date: 'Mar 8', clv: 3.6 },
    { date: 'Mar 15', clv: 3.2 }, { date: 'Mar 21', clv: 4.1 },
  ],
};
