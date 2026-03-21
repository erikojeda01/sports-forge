// Rich MLB-specific mock data for expandable detail panels

export interface PlayerSeasonStats {
  avg: string;
  obp: string;
  slg: string;
  ops: string;
  hr: number;
  rbi: number;
  sb: number;
  kRate: string;
  bbRate: string;
  hardHitRate: string;
  barrelRate: string;
  wRCPlus: number;
  pa: number;
}

export interface PlayerSplitStats {
  vsR: { avg: string; ops: string; kRate: string; sample: number };
  vsL: { avg: string; ops: string; kRate: string; sample: number };
}

export interface RecentGame {
  date: string;
  opp: string;
  result: string;
  ab: number;
  h: number;
  hr: number;
  rbi: number;
  bb: number;
  k: number;
  tb: number;
}

export interface PitcherSeasonStats {
  era: string;
  whip: string;
  kPer9: string;
  bbPer9: string;
  k: number;
  ip: string;
  hr: number;
  fip: string;
  groundballRate: string;
  avgPitchCount: number;
  qualityStartPct: string;
}

export interface PitcherRecentStart {
  date: string;
  opp: string;
  ip: string;
  h: number;
  er: number;
  k: number;
  bb: number;
  pitches: number;
  decision: string;
}

export interface BullpenInfo {
  team: string;
  closer: string;
  closerERA: string;
  setupArm: string;
  setupERA: string;
  bullpenERA: string;
  bullpenRank: number;
  highLeverage: string;
  restStatus: string;
  notes: string;
}

export interface LineupSlot {
  order: number;
  player: string;
  pos: string;
  hand: 'R' | 'L' | 'S';
  avg: string;
  ops: string;
  lastGame: string;
  status: 'confirmed' | 'projected' | 'unknown';
}

export interface TeamLineup {
  team: string;
  opponent: string;
  confirmed: boolean;
  slots: LineupSlot[];
  notes: string;
}

// Player detail data keyed by player name
export const playerDetails: Record<string, {
  season: PlayerSeasonStats;
  splits: PlayerSplitStats;
  last5: RecentGame[];
  notes: string[];
}> = {
  'Aaron Judge': {
    season: { avg: '.298', obp: '.398', slg: '.612', ops: '1.010', hr: 4, rbi: 14, sb: 1, kRate: '28.1%', bbRate: '14.2%', hardHitRate: '52.1%', barrelRate: '18.4%', wRCPlus: 182, pa: 68 },
    splits: {
      vsR: { avg: '.274', ops: '.928', kRate: '30.2%', sample: 43 },
      vsL: { avg: '.348', ops: '1.148', kRate: '24.0%', sample: 25 },
    },
    last5: [
      { date: '3/20', opp: 'TOR', result: 'W 8-3', ab: 4, h: 2, hr: 1, rbi: 3, bb: 1, k: 1, tb: 5 },
      { date: '3/19', opp: 'TOR', result: 'L 2-4', ab: 4, h: 1, hr: 0, rbi: 0, bb: 0, k: 2, tb: 1 },
      { date: '3/18', opp: 'BAL', result: 'W 6-2', ab: 3, h: 2, hr: 1, rbi: 2, bb: 2, k: 0, tb: 5 },
      { date: '3/17', opp: 'BAL', result: 'W 5-1', ab: 4, h: 1, hr: 0, rbi: 1, bb: 0, k: 1, tb: 2 },
      { date: '3/16', opp: 'BAL', result: 'L 3-7', ab: 5, h: 2, hr: 0, rbi: 0, bb: 0, k: 2, tb: 3 },
    ],
    notes: ['Hitting .348/.440/.648 vs LHP this year', 'Barrel rate 18.4% — elite', 'Fenway RF short porch favors pull power'],
  },
  'Juan Soto': {
    season: { avg: '.312', obp: '.428', slg: '.524', ops: '.952', hr: 2, rbi: 10, sb: 0, kRate: '18.4%', bbRate: '18.9%', hardHitRate: '44.2%', barrelRate: '12.1%', wRCPlus: 168, pa: 74 },
    splits: {
      vsR: { avg: '.338', ops: '1.042', kRate: '16.3%', sample: 49 },
      vsL: { avg: '.261', ops: '.742', kRate: '22.0%', sample: 25 },
    },
    last5: [
      { date: '3/20', opp: 'TOR', result: 'W 8-3', ab: 3, h: 1, hr: 0, rbi: 2, bb: 2, k: 0, tb: 1 },
      { date: '3/19', opp: 'TOR', result: 'L 2-4', ab: 4, h: 2, hr: 0, rbi: 0, bb: 0, k: 1, tb: 2 },
      { date: '3/18', opp: 'BAL', result: 'W 6-2', ab: 3, h: 1, hr: 0, rbi: 1, bb: 1, k: 0, tb: 1 },
      { date: '3/17', opp: 'BAL', result: 'W 5-1', ab: 4, h: 2, hr: 1, rbi: 2, bb: 0, k: 1, tb: 5 },
      { date: '3/16', opp: 'BAL', result: 'L 3-7', ab: 3, h: 0, hr: 0, rbi: 0, bb: 2, k: 1, tb: 0 },
    ],
    notes: ['L vs L splits bad — .261 OPS .742', 'Elite plate discipline — 18.9% BB rate', 'Paxton is LHP — avoid hits prop'],
  },
  'Shohei Ohtani': {
    season: { avg: '.322', obp: '.402', slg: '.678', ops: '1.080', hr: 5, rbi: 16, sb: 3, kRate: '24.8%', bbRate: '11.6%', hardHitRate: '54.8%', barrelRate: '20.1%', wRCPlus: 194, pa: 72 },
    splits: {
      vsR: { avg: '.310', ops: '1.048', kRate: '25.5%', sample: 48 },
      vsL: { avg: '.346', ops: '1.154', kRate: '23.1%', sample: 24 },
    },
    last5: [
      { date: '3/20', opp: 'ARI', result: 'W 7-2', ab: 4, h: 2, hr: 1, rbi: 3, bb: 1, k: 1, tb: 5 },
      { date: '3/19', opp: 'ARI', result: 'W 4-1', ab: 5, h: 3, hr: 0, rbi: 1, bb: 0, k: 0, tb: 4 },
      { date: '3/18', opp: 'SD', result: 'L 2-5', ab: 4, h: 1, hr: 1, rbi: 2, bb: 0, k: 2, tb: 4 },
      { date: '3/17', opp: 'SD', result: 'W 6-3', ab: 4, h: 2, hr: 0, rbi: 0, bb: 0, k: 1, tb: 2 },
      { date: '3/16', opp: 'SD', result: 'W 5-4', ab: 3, h: 1, hr: 1, rbi: 2, bb: 1, k: 1, tb: 4 },
    ],
    notes: ['.341 ISO this month — mashing', 'Barrel rate 20.1% leads NL', 'Webb allows fly balls — watch wind at Oracle'],
  },
  'Mookie Betts': {
    season: { avg: '.288', obp: '.372', slg: '.510', ops: '.882', hr: 3, rbi: 11, sb: 2, kRate: '16.2%', bbRate: '10.8%', hardHitRate: '42.1%', barrelRate: '11.8%', wRCPlus: 152, pa: 65 },
    splits: {
      vsR: { avg: '.278', ops: '.858', kRate: '17.1%', sample: 41 },
      vsL: { avg: '.308', ops: '.932', kRate: '14.6%', sample: 24 },
    },
    last5: [
      { date: '3/20', opp: 'ARI', result: 'W 7-2', ab: 5, h: 2, hr: 0, rbi: 1, bb: 0, k: 0, tb: 2 },
      { date: '3/19', opp: 'ARI', result: 'W 4-1', ab: 4, h: 2, hr: 1, rbi: 2, bb: 0, k: 1, tb: 5 },
      { date: '3/18', opp: 'SD', result: 'L 2-5', ab: 4, h: 1, hr: 0, rbi: 0, bb: 0, k: 1, tb: 1 },
      { date: '3/17', opp: 'SD', result: 'W 6-3', ab: 3, h: 1, hr: 0, rbi: 1, bb: 1, k: 0, tb: 1 },
      { date: '3/16', opp: 'SD', result: 'W 5-4', ab: 4, h: 2, hr: 1, rbi: 3, bb: 0, k: 0, tb: 5 },
    ],
    notes: ['8-for-18 last 5 games', 'Low K rate 16.2% — high contact', 'Webb allows high contact — good matchup'],
  },
  'Ronald Acuña Jr.': {
    season: { avg: '.276', obp: '.358', slg: '.492', ops: '.850', hr: 2, rbi: 8, sb: 4, kRate: '22.4%', bbRate: '10.1%', hardHitRate: '46.3%', barrelRate: '13.2%', wRCPlus: 138, pa: 62 },
    splits: {
      vsR: { avg: '.284', ops: '.872', kRate: '21.8%', sample: 42 },
      vsL: { avg: '.260', ops: '.808', kRate: '24.0%', sample: 20 },
    },
    last5: [
      { date: '3/20', opp: 'PHI', result: 'W 5-3', ab: 4, h: 1, hr: 0, rbi: 1, bb: 1, k: 1, tb: 1 },
      { date: '3/19', opp: 'PHI', result: 'L 1-4', ab: 4, h: 2, hr: 1, rbi: 1, bb: 0, k: 0, tb: 5 },
      { date: '3/18', opp: 'MIA', result: 'W 8-2', ab: 5, h: 3, hr: 0, rbi: 2, bb: 0, k: 1, tb: 4 },
      { date: '3/17', opp: 'MIA', result: 'W 4-0', ab: 3, h: 0, hr: 0, rbi: 0, bb: 1, k: 2, tb: 0 },
      { date: '3/16', opp: 'MIA', result: 'W 6-1', ab: 4, h: 1, hr: 1, rbi: 3, bb: 0, k: 1, tb: 4 },
    ],
    notes: ['Batting 2nd — high RBI spot', 'SB upside — 4 already', 'Megill allows hard contact'],
  },
  'Yordan Alvarez': {
    season: { avg: '.268', obp: '.362', slg: '.488', ops: '.850', hr: 3, rbi: 12, sb: 0, kRate: '20.1%', bbRate: '12.4%', hardHitRate: '48.2%', barrelRate: '14.8%', wRCPlus: 142, pa: 66 },
    splits: {
      vsR: { avg: '.288', ops: '.908', kRate: '18.9%', sample: 45 },
      vsL: { avg: '.222', ops: '.714', kRate: '23.8%', sample: 21 },
    },
    last5: [
      { date: '3/20', opp: 'SEA', result: 'L 3-5', ab: 4, h: 1, hr: 0, rbi: 0, bb: 0, k: 1, tb: 1 },
      { date: '3/19', opp: 'SEA', result: 'W 6-2', ab: 4, h: 2, hr: 1, rbi: 3, bb: 0, k: 0, tb: 5 },
      { date: '3/18', opp: 'OAK', result: 'W 9-1', ab: 3, h: 1, hr: 0, rbi: 1, bb: 2, k: 0, tb: 1 },
      { date: '3/17', opp: 'OAK', result: 'W 4-2', ab: 4, h: 1, hr: 0, rbi: 0, bb: 0, k: 2, tb: 1 },
      { date: '3/16', opp: 'OAK', result: 'W 7-3', ab: 4, h: 2, hr: 1, rbi: 2, bb: 0, k: 1, tb: 5 },
    ],
    notes: ['vs RHP Eovaldi — favorable split', 'Globe Life dome — neutral park', 'Cleanup hitter — RBI opportunity'],
  },
  'Corey Seager': {
    season: { avg: '.242', obp: '.310', slg: '.418', ops: '.728', hr: 2, rbi: 7, sb: 0, kRate: '24.6%', bbRate: '8.2%', hardHitRate: '38.4%', barrelRate: '9.2%', wRCPlus: 108, pa: 58 },
    splits: {
      vsR: { avg: '.268', ops: '.792', kRate: '22.4%', sample: 38 },
      vsL: { avg: '.190', ops: '.588', kRate: '29.0%', sample: 20 },
    },
    last5: [
      { date: '3/20', opp: 'LAA', result: 'W 5-2', ab: 4, h: 1, hr: 0, rbi: 0, bb: 0, k: 2, tb: 1 },
      { date: '3/19', opp: 'LAA', result: 'L 1-3', ab: 4, h: 0, hr: 0, rbi: 0, bb: 0, k: 2, tb: 0 },
      { date: '3/18', opp: 'MIN', result: 'W 4-3', ab: 3, h: 1, hr: 1, rbi: 2, bb: 1, k: 0, tb: 4 },
      { date: '3/17', opp: 'MIN', result: 'L 2-6', ab: 4, h: 1, hr: 0, rbi: 0, bb: 0, k: 1, tb: 1 },
      { date: '3/16', opp: 'MIN', result: 'W 3-1', ab: 4, h: 2, hr: 0, rbi: 1, bb: 0, k: 0, tb: 2 },
    ],
    notes: ['L vs L nightmare — .190 AVG', 'Valdez LHP — big platoon disadvantage', 'Hard-hit rate down from last year'],
  },
  'Francisco Lindor': {
    season: { avg: '.262', obp: '.342', slg: '.448', ops: '.790', hr: 2, rbi: 9, sb: 2, kRate: '19.8%', bbRate: '10.4%', hardHitRate: '40.1%', barrelRate: '10.8%', wRCPlus: 128, pa: 64 },
    splits: {
      vsR: { avg: '.278', ops: '.832', kRate: '18.2%', sample: 44 },
      vsL: { avg: '.230', ops: '.702', kRate: '23.1%', sample: 20 },
    },
    last5: [
      { date: '3/20', opp: 'WAS', result: 'W 6-2', ab: 4, h: 2, hr: 0, rbi: 1, bb: 0, k: 0, tb: 2 },
      { date: '3/19', opp: 'WAS', result: 'W 4-1', ab: 3, h: 1, hr: 1, rbi: 2, bb: 1, k: 0, tb: 4 },
      { date: '3/18', opp: 'PHI', result: 'L 2-7', ab: 4, h: 0, hr: 0, rbi: 0, bb: 0, k: 2, tb: 0 },
      { date: '3/17', opp: 'PHI', result: 'W 5-3', ab: 4, h: 1, hr: 0, rbi: 1, bb: 1, k: 1, tb: 1 },
      { date: '3/16', opp: 'PHI', result: 'L 1-3', ab: 4, h: 1, hr: 0, rbi: 0, bb: 0, k: 1, tb: 1 },
    ],
    notes: ['Switch hitter — bats R vs Sale LHP', 'Sale is dominant — tough matchup', 'Low power upside in this spot'],
  },
};

export const pitcherDetails: Record<string, {
  season: PitcherSeasonStats;
  lastStarts: PitcherRecentStart[];
  notes: string[];
}> = {
  'Gerrit Cole': {
    season: { era: '2.48', whip: '0.98', kPer9: '10.8', bbPer9: '2.1', k: 42, ip: '36.1', hr: 3, fip: '2.72', groundballRate: '38.4%', avgPitchCount: 97, qualityStartPct: '80%' },
    lastStarts: [
      { date: '3/15', opp: 'BAL', ip: '7.0', h: 4, er: 1, k: 9, bb: 1, pitches: 101, decision: 'W' },
      { date: '3/10', opp: 'TOR', ip: '6.2', h: 5, er: 2, k: 8, bb: 2, pitches: 98, decision: 'W' },
      { date: '3/5', opp: 'TB', ip: '6.0', h: 6, er: 3, k: 7, bb: 3, pitches: 95, decision: 'ND' },
      { date: '2/28', opp: 'DET', ip: '7.0', h: 3, er: 0, k: 11, bb: 1, pitches: 102, decision: 'W' },
    ],
    notes: ['Averaging 97 pitches, long leash from manager', 'BOS mid-pack K% — still projects 7+ K', '4 quality starts in last 5'],
  },
  'James Paxton': {
    season: { era: '4.12', whip: '1.32', kPer9: '8.2', bbPer9: '3.4', k: 24, ip: '26.1', hr: 4, fip: '4.38', groundballRate: '42.1%', avgPitchCount: 82, qualityStartPct: '40%' },
    lastStarts: [
      { date: '3/15', opp: 'TB', ip: '5.0', h: 6, er: 3, k: 5, bb: 2, pitches: 84, decision: 'L' },
      { date: '3/10', opp: 'BAL', ip: '5.2', h: 5, er: 2, k: 6, bb: 3, pitches: 88, decision: 'ND' },
      { date: '3/5', opp: 'TOR', ip: '4.1', h: 7, er: 4, k: 4, bb: 2, pitches: 79, decision: 'L' },
      { date: '2/28', opp: 'DET', ip: '6.0', h: 4, er: 1, k: 7, bb: 1, pitches: 85, decision: 'W' },
    ],
    notes: ['Short leash — 80-85 pitches typical', 'NYY crushes LHP historically', 'HR prone — 4 already in 26.1 IP'],
  },
  'Framber Valdez': {
    season: { era: '2.74', whip: '1.08', kPer9: '8.6', bbPer9: '2.4', k: 34, ip: '32.2', hr: 1, fip: '2.88', groundballRate: '58.2%', avgPitchCount: 101, qualityStartPct: '75%' },
    lastStarts: [
      { date: '3/15', opp: 'SEA', ip: '7.0', h: 4, er: 1, k: 8, bb: 2, pitches: 104, decision: 'W' },
      { date: '3/10', opp: 'OAK', ip: '7.1', h: 5, er: 2, k: 7, bb: 1, pitches: 99, decision: 'W' },
      { date: '3/5', opp: 'LAA', ip: '6.0', h: 6, er: 2, k: 6, bb: 3, pitches: 96, decision: 'W' },
      { date: '2/28', opp: 'MIN', ip: '6.2', h: 5, er: 3, k: 5, bb: 2, pitches: 98, decision: 'ND' },
    ],
    notes: ['Workhorse — 100+ pitches regularly', 'Groundball rate 58% — limits damage', 'TEX 27th in K% vs LHP — K prop upside'],
  },
  'Shota Imanaga': {
    season: { era: '2.88', whip: '1.04', kPer9: '10.2', bbPer9: '2.0', k: 36, ip: '31.1', hr: 3, fip: '3.02', groundballRate: '34.8%', avgPitchCount: 92, qualityStartPct: '67%' },
    lastStarts: [
      { date: '3/15', opp: 'STL', ip: '6.0', h: 4, er: 2, k: 9, bb: 1, pitches: 91, decision: 'W' },
      { date: '3/10', opp: 'CIN', ip: '6.1', h: 5, er: 1, k: 8, bb: 1, pitches: 89, decision: 'W' },
      { date: '3/5', opp: 'PIT', ip: '5.2', h: 6, er: 3, k: 7, bb: 2, pitches: 94, decision: 'ND' },
      { date: '2/28', opp: 'MIL', ip: '7.0', h: 3, er: 0, k: 10, bb: 0, pitches: 95, decision: 'W' },
    ],
    notes: ['90-95 pitch range — efficient', 'Elite whiff rate on slider', 'MIL 5th highest K% — prime spot'],
  },
  'Chris Sale': {
    season: { era: '2.12', whip: '0.92', kPer9: '11.4', bbPer9: '1.8', k: 48, ip: '38.0', hr: 2, fip: '2.44', groundballRate: '36.2%', avgPitchCount: 98, qualityStartPct: '83%' },
    lastStarts: [
      { date: '3/15', opp: 'MIA', ip: '7.0', h: 3, er: 0, k: 11, bb: 1, pitches: 99, decision: 'W' },
      { date: '3/10', opp: 'PHI', ip: '6.2', h: 5, er: 2, k: 9, bb: 2, pitches: 97, decision: 'W' },
      { date: '3/5', opp: 'WAS', ip: '7.0', h: 4, er: 1, k: 10, bb: 0, pitches: 94, decision: 'W' },
      { date: '2/28', opp: 'CIN', ip: '6.0', h: 6, er: 3, k: 8, bb: 3, pitches: 101, decision: 'ND' },
    ],
    notes: ['Cy Young form continues', 'NYM lineup vulnerable to elite LHP', 'Deep into games — 7+ IP in 3 of 4'],
  },
};

export const bullpenData: BullpenInfo[] = [
  { team: 'NYY', closer: 'Clay Holmes', closerERA: '2.84', setupArm: 'Luke Weaver', setupERA: '3.12', bullpenERA: '3.22', bullpenRank: 8, highLeverage: 'Holmes/Weaver/King', restStatus: 'Fresh — day off yesterday', notes: 'Holmes available. Weaver threw 22 pitches yesterday. King fresh.' },
  { team: 'BOS', closer: 'Kenley Jansen', closerERA: '3.48', setupArm: 'Chris Martin', setupERA: '2.76', bullpenERA: '3.68', bullpenRank: 18, highLeverage: 'Jansen/Martin/Houck', restStatus: 'Slightly taxed — 3 of last 4 days', notes: 'Jansen threw 28 pitches last night. Martin available. Bullpen middle of pack.' },
  { team: 'HOU', closer: 'Ryan Pressly', closerERA: '2.42', setupArm: 'Bryan Abreu', setupERA: '2.18', bullpenERA: '2.94', bullpenRank: 3, highLeverage: 'Pressly/Abreu/Stanek', restStatus: 'Fully rested', notes: 'Elite pen. All arms fresh. Low ERA risk late in games.' },
  { team: 'TEX', closer: 'Kirby Yates', closerERA: '3.28', setupArm: 'José Leclerc', setupERA: '3.64', bullpenERA: '3.84', bullpenRank: 22, highLeverage: 'Yates/Leclerc/Bradford', restStatus: 'Leclerc used 2 straight days', notes: 'Below average pen. Leclerc may be unavailable. Watch for blowup risk.' },
  { team: 'LAD', closer: 'Evan Phillips', closerERA: '2.14', setupArm: 'Alex Vesia', setupERA: '2.42', bullpenERA: '2.82', bullpenRank: 2, highLeverage: 'Phillips/Vesia/Treinen', restStatus: 'Fresh', notes: 'Elite pen depth. All options available. Low late-game ER risk.' },
  { team: 'SF', closer: 'Camilo Doval', closerERA: '3.92', setupArm: 'Tyler Rogers', setupERA: '3.24', bullpenERA: '3.72', bullpenRank: 19, highLeverage: 'Doval/Rogers/Marte', restStatus: 'Doval threw 30 pitches yesterday', notes: 'Doval inconsistent. May not be available. Bullpen mid-tier.' },
  { team: 'ATL', closer: 'Raisel Iglesias', closerERA: '2.04', setupArm: 'A.J. Minter', setupERA: '2.68', bullpenERA: '3.02', bullpenRank: 5, highLeverage: 'Iglesias/Minter/Jiménez', restStatus: 'All fresh', notes: 'Top 5 pen. Iglesias dominant closer. Supports Sale going deep.' },
  { team: 'NYM', closer: 'Edwin Díaz', closerERA: '3.18', setupArm: 'Adam Ottavino', setupERA: '3.42', bullpenERA: '3.54', bullpenRank: 14, highLeverage: 'Díaz/Ottavino/Robertson', restStatus: 'Díaz used last 2 games', notes: 'Díaz may be on limited duty. Bullpen average. Late ER risk if extended.' },
  { team: 'CHC', closer: 'Adbert Alzolay', closerERA: '2.88', setupArm: 'Mark Leiter Jr.', setupERA: '3.04', bullpenERA: '3.18', bullpenRank: 9, highLeverage: 'Alzolay/Leiter/Wicks', restStatus: 'Fresh — starter went deep last night', notes: 'Solid pen. Well rested. Supports Imanaga who is efficient.' },
  { team: 'MIL', closer: 'Devin Williams', closerERA: '1.82', setupArm: 'Joel Payamps', setupERA: '2.94', bullpenERA: '3.08', bullpenRank: 6, highLeverage: 'Williams/Payamps/Milner', restStatus: 'Williams used last night', notes: 'Williams elite but threw 25 pitches. May be limited. Rest of pen solid.' },
];

export const teamLineups: TeamLineup[] = [
  {
    team: 'NYY', opponent: 'BOS', confirmed: true,
    slots: [
      { order: 1, player: 'Juan Soto', pos: 'RF', hand: 'L', avg: '.312', ops: '.952', lastGame: '1-3, 2 BB', status: 'confirmed' },
      { order: 2, player: 'Aaron Judge', pos: 'CF', hand: 'R', avg: '.298', ops: '1.010', lastGame: '2-4, HR, 3 RBI', status: 'confirmed' },
      { order: 3, player: 'Giancarlo Stanton', pos: 'DH', hand: 'R', avg: '.248', ops: '.812', lastGame: '1-4, K', status: 'confirmed' },
      { order: 4, player: 'Anthony Volpe', pos: 'SS', hand: 'R', avg: '.264', ops: '.742', lastGame: '2-4, 2B', status: 'confirmed' },
      { order: 5, player: 'Jazz Chisholm Jr.', pos: '3B', hand: 'L', avg: '.252', ops: '.768', lastGame: '0-3, BB', status: 'confirmed' },
      { order: 6, player: 'Austin Wells', pos: 'C', hand: 'L', avg: '.271', ops: '.808', lastGame: '1-3, 2B, RBI', status: 'confirmed' },
      { order: 7, player: 'Cody Bellinger', pos: '1B', hand: 'L', avg: '.258', ops: '.748', lastGame: '1-4', status: 'confirmed' },
      { order: 8, player: 'Alex Verdugo', pos: 'LF', hand: 'L', avg: '.234', ops: '.682', lastGame: '0-4, 2K', status: 'confirmed' },
      { order: 9, player: 'Oswaldo Cabrera', pos: '2B', hand: 'S', avg: '.218', ops: '.628', lastGame: '1-3, SB', status: 'confirmed' },
    ],
    notes: 'Lineup confirmed vs LHP Paxton. Heavy R-side stacks: Judge/Stanton/Volpe. 3 L-handed bats at bottom could struggle.',
  },
  {
    team: 'LAD', opponent: 'SF', confirmed: false,
    slots: [
      { order: 1, player: 'Shohei Ohtani', pos: 'DH', hand: 'L', avg: '.322', ops: '1.080', lastGame: '2-4, HR, 3 RBI', status: 'projected' },
      { order: 2, player: 'Mookie Betts', pos: '2B', hand: 'R', avg: '.288', ops: '.882', lastGame: '2-5, RBI', status: 'projected' },
      { order: 3, player: 'Freddie Freeman', pos: '1B', hand: 'L', avg: '.302', ops: '.928', lastGame: '1-3, BB, RBI', status: 'projected' },
      { order: 4, player: 'Teoscar Hernández', pos: 'RF', hand: 'R', avg: '.268', ops: '.818', lastGame: '0-4, 2K', status: 'projected' },
      { order: 5, player: 'Will Smith', pos: 'C', hand: 'R', avg: '.274', ops: '.832', lastGame: '2-4, 2B', status: 'projected' },
      { order: 6, player: 'Max Muncy', pos: '3B', hand: 'L', avg: '.232', ops: '.782', lastGame: '1-3, BB, HR', status: 'projected' },
      { order: 7, player: 'James Outman', pos: 'CF', hand: 'L', avg: '.224', ops: '.692', lastGame: '0-3, K', status: 'projected' },
      { order: 8, player: 'Tommy Edman', pos: 'SS', hand: 'S', avg: '.258', ops: '.724', lastGame: '1-4, SB', status: 'projected' },
      { order: 9, player: 'Chris Taylor', pos: 'LF', hand: 'R', avg: '.212', ops: '.618', lastGame: '0-3', status: 'projected' },
    ],
    notes: 'Projected lineup — not confirmed. Webb is RHP so L-heavy lineup expected. Bottom 3 are weak — 7-9 drop-off.',
  },
];
