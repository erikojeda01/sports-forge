import { useState, useCallback } from 'react';

export interface SportConfig {
  id: string;
  label: string;
  path: string;
  season: string;        // e.g. "Active", "Aug 2026", "Oct 2026"
  isInSeason: boolean;
  enabled: boolean;
}

/** All sports with their season windows. Adjust dates each year as needed. */
function getSportsWithSeasons(): Omit<SportConfig, 'enabled'>[] {
  const now = new Date();
  const month = now.getMonth(); // 0-indexed

  return [
    {
      id: 'mlb', label: 'MLB', path: '/mlb',
      season: (month >= 2 && month <= 9) ? 'Active' : 'Mar–Oct',
      isInSeason: month >= 2 && month <= 9,
    },
    {
      id: 'nba', label: 'NBA', path: '/nba',
      season: (month >= 9 || month <= 5) ? 'Active' : 'Oct–Jun',
      isInSeason: month >= 9 || month <= 5,
    },
    {
      id: 'nfl', label: 'NFL', path: '/nfl',
      season: (month >= 8 && month <= 1) ? 'Active' : 'Sep–Feb',
      isInSeason: month >= 8 || month <= 1,
    },
    {
      id: 'nhl', label: 'NHL', path: '/nhl',
      season: (month >= 9 || month <= 5) ? 'Active' : 'Oct–Jun',
      isInSeason: month >= 9 || month <= 5,
    },
    {
      id: 'soccer', label: 'Soccer', path: '/soccer',
      season: 'Year-round',
      isInSeason: true,
    },
    {
      id: 'pga', label: 'PGA', path: '/pga',
      season: (month >= 0 && month <= 7) ? 'Active' : 'Jan–Aug',
      isInSeason: month >= 0 && month <= 7,
    },
    {
      id: 'ncaaf', label: 'College Football', path: '/college/football',
      season: (month >= 7 && month <= 0) ? 'Active' : 'Aug–Jan',
      isInSeason: month >= 7 || month <= 0,
    },
    {
      id: 'ncaab', label: 'College Basketball', path: '/college/basketball',
      season: (month >= 10 || month <= 3) ? 'Active' : 'Nov–Apr',
      isInSeason: month >= 10 || month <= 3,
    },
    {
      id: 'college-baseball', label: 'College Baseball', path: '/college/baseball',
      season: (month >= 1 && month <= 5) ? 'Active' : 'Feb–Jun',
      isInSeason: month >= 1 && month <= 5,
    },
  ];
}

const STORAGE_KEY = 'se24-sports-visibility';

function loadSavedVisibility(): Record<string, boolean> {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function saveVisibility(map: Record<string, boolean>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch { /* silently fail */ }
}

export function useSportsVisibility() {
  const allSports = getSportsWithSeasons();
  const saved = loadSavedVisibility();

  // Merge: if user has a saved preference use it, otherwise default to isInSeason
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const sport of allSports) {
      map[sport.id] = saved[sport.id] !== undefined ? saved[sport.id] : sport.isInSeason;
    }
    return map;
  });

  const sports: SportConfig[] = allSports.map(s => ({
    ...s,
    enabled: enabledMap[s.id] ?? s.isInSeason,
  }));

  const toggleSport = useCallback((id: string) => {
    setEnabledMap(prev => {
      const next = { ...prev, [id]: !prev[id] };
      saveVisibility(next);
      return next;
    });
  }, []);

  const enabledSports = sports.filter(s => s.enabled);

  return { sports, enabledSports, toggleSport };
}
