export type Sport = 'mlb' | 'nba' | 'nfl' | 'nhl' | 'soccer';

export type BetStatus = 'open' | 'win' | 'loss' | 'push';
export type Recommendation = 'strong' | 'lean' | 'pass';
export type RiskTier = 'low' | 'medium' | 'high';
export type Side = 'over' | 'under';

export const SPORT_LABELS: Record<Sport, string> = {
  mlb: 'MLB', nba: 'NBA', nfl: 'NFL', nhl: 'NHL', soccer: 'Soccer',
};

export const SPORTSBOOKS = [
  'FanDuel', 'DraftKings', 'BetMGM', 'Caesars', 'ESPN BET', 'Fanatics',
] as const;

export type Sportsbook = (typeof SPORTSBOOKS)[number];

export interface PropOpportunity {
  id: string;
  sport: Sport;
  game: string;
  player: string;
  team: string;
  propType: string;
  side: Side;
  sportsbook: Sportsbook;
  line: number;
  odds: number;
  consensus: number;
  modelProjection: number;
  edge: number;
  confidence: number;
  riskTier: RiskTier;
  recommendation: Recommendation;
  rationale: string;
}

export interface GameEvent {
  id: string;
  sport: Sport;
  awayTeam: string;
  homeTeam: string;
  time: string;
  date: string;
  probablePitchers?: { away: string; home: string };
  injuries?: string[];
  propCount: number;
  venue?: string;
  weather?: string;
}

export interface LineDiscrepancy {
  id: string;
  sport: Sport;
  game: string;
  player: string;
  market: string;
  bestOver: { line: number; book: Sportsbook };
  bestUnder: { line: number; book: Sportsbook };
  consensus: number;
  diffFromConsensus: number;
  movement: 'up' | 'down' | 'stable';
}

export interface BetRecord {
  id: string;
  date: string;
  sport: Sport;
  game: string;
  player: string;
  propType: string;
  side: Side;
  line: number;
  odds: number;
  sportsbook: Sportsbook;
  stake: number;
  impliedProb: number;
  modelProb: number;
  edge: number;
  confidence: number;
  status: BetStatus;
  closingLine?: number;
  clv?: number;
  pnl?: number;
  rationale: string;
  tags: string[];
  review?: PostGameReview;
}

export interface PostGameReview {
  whatWentRight: string;
  whatWentWrong: string;
  processGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  resultGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  varianceTag: boolean;
  lesson: string;
  reasoningValid: boolean;
}

export interface FilmNote {
  id: string;
  date: string;
  sport: Sport;
  player?: string;
  team?: string;
  game?: string;
  tags: string[];
  content: string;
  noteType: string;
}

export interface MLBPitcherMatchup {
  id: string;
  team: string;
  pitcher: string;
  opponent: string;
  hand: 'R' | 'L' | 'S';
  kLine: number;
  outsLine: number;
  erLine: number;
  modelK: number;
  modelOuts: number;
  modelER: number;
  confidence: number;
  oppKRate: number;
  pitchCountNotes: string;
  matchupSummary: string;
}

export interface MLBBatterProp {
  id: string;
  player: string;
  team: string;
  battingOrder: number;
  oppPitcher: string;
  hand: 'R' | 'L' | 'S';
  pitcherHand: 'R' | 'L';
  propType: string;
  line: number;
  sportsbook: Sportsbook;
  modelProjection: number;
  edge: number;
  confidence: number;
  recentTrend: 'hot' | 'cold' | 'neutral';
  notes?: string;
}

export interface SimulationResult {
  mean: number;
  median: number;
  overRate: number;
  underRate: number;
  p10: number;
  p25: number;
  p75: number;
  p90: number;
  distribution: { value: number; count: number }[];
}
