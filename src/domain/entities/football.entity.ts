export type LeagueCode = "eng.1" | "esp.1" | "ita.1" | "ger.1" | "fra.1" | "uefa.champions";

export const CURRENT_SEASON_YEAR = 2026;

export interface SeasonOption {
  year: number;
  label: string;
  isCurrent: boolean;
}

export const AVAILABLE_SEASONS: SeasonOption[] = [
  { year: 2026, label: "2026/27 · Live", isCurrent: true },
  { year: 2025, label: "2025/26", isCurrent: false },
  { year: 2024, label: "2024/25", isCurrent: false },
  { year: 2023, label: "2023/24", isCurrent: false },
  { year: 2022, label: "2022/23", isCurrent: false },
  { year: 2021, label: "2021/22", isCurrent: false },
];

export interface SeasonMonthOption {
  value: string;
  label: string;
  shortLabel: string;
}

const SEASON_MONTH_SPEC: Array<{ month: number; name: string; nextYear: boolean }> = [
  { month: 8, name: "Aug", nextYear: false },
  { month: 9, name: "Sep", nextYear: false },
  { month: 10, name: "Oct", nextYear: false },
  { month: 11, name: "Nov", nextYear: false },
  { month: 12, name: "Dec", nextYear: false },
  { month: 1, name: "Jan", nextYear: true },
  { month: 2, name: "Feb", nextYear: true },
  { month: 3, name: "Mar", nextYear: true },
  { month: 4, name: "Apr", nextYear: true },
  { month: 5, name: "May", nextYear: true },
];

export function getSeasonMonths(season: number): SeasonMonthOption[] {
  return SEASON_MONTH_SPEC.map((spec) => {
    const yr = spec.nextYear ? season + 1 : season;
    const mm = String(spec.month).padStart(2, "0");
    return {
      value: `${yr}${mm}`,
      label: `${spec.name} ${yr}`,
      shortLabel: spec.name,
    };
  });
}

export function getDefaultMonthForSeason(season: number, now: Date = new Date()): string {
  const months = getSeasonMonths(season);
  if (season === CURRENT_SEASON_YEAR) {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const ym = `${y}${m}`;
    const exact = months.find((opt) => opt.value === ym);
    if (exact) return exact.value;
    if (ym < (months[0]?.value ?? "")) return months[0]?.value ?? `${season}08`;
    return months[months.length - 1]?.value ?? `${season + 1}05`;
  }
  return months[months.length - 1]?.value ?? `${season + 1}05`;
}

export function sortMatchesByLivePriority<
  T extends { state: "pre" | "in" | "post"; dateIso: string },
>(items: T[]): T[] {
  const rank = (s: "pre" | "in" | "post") => (s === "in" ? 0 : s === "pre" ? 1 : 2);
  return [...items].sort((a, b) => {
    const ra = rank(a.state);
    const rb = rank(b.state);
    if (ra !== rb) return ra - rb;
    const ta = Date.parse(a.dateIso) || 0;
    const tb = Date.parse(b.dateIso) || 0;
    if (a.state === "post") return tb - ta;
    return ta - tb;
  });
}

export interface LeagueConfig {
  code: LeagueCode;
  name: string;
  shortName: string;
  country: string;
}

export const EUROPEAN_LEAGUES: LeagueConfig[] = [
  { code: "eng.1", name: "English Premier League", shortName: "EPL", country: "England" },
  { code: "esp.1", name: "Spanish LALIGA", shortName: "LALIGA", country: "Spain" },
  { code: "ita.1", name: "Italian Serie A", shortName: "Serie A", country: "Italy" },
  { code: "ger.1", name: "German Bundesliga", shortName: "Bundesliga", country: "Germany" },
  { code: "fra.1", name: "French Ligue 1", shortName: "Ligue 1", country: "France" },
  { code: "uefa.champions", name: "UEFA Champions League", shortName: "UCL", country: "Europe" },
];

export type MatchState = "pre" | "in" | "post";

export interface MatchTeamSide {
  id: string;
  name: string;
  shortName: string;
  abbreviation: string;
  logoUrl: string | null;
  score: string;
  winner: boolean;
  form: string;
}

export interface MatchItem {
  id: string;
  league: LeagueCode;
  name: string;
  dateIso: string;
  state: MatchState;
  statusDetail: string;
  venue: string | null;
  home: MatchTeamSide;
  away: MatchTeamSide;
}

export interface StandingRow {
  rank: number;
  teamId: string;
  teamName: string;
  shortName: string;
  abbreviation: string;
  logoUrl: string | null;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: string;
  points: number;
  noteDescription: string | null;
}

export interface ClubItem {
  id: string;
  name: string;
  shortName: string;
  abbreviation: string;
  colorHex: string | null;
  logoUrl: string | null;
}

export interface FootballNewsItem {
  id: string;
  headline: string;
  description: string;
  publishedIso: string;
  imageUrl: string | null;
  articleUrl: string | null;
}

export interface MatchStatComparison {
  name: string;
  label: string;
  homeValue: string;
  awayValue: string;
  homePct: number;
}

export interface MatchKeyEvent {
  clock: string;
  typeText: string;
  text: string;
  teamId: string | null;
  scoringPlay: boolean;
}

export interface MatchSummaryDetail {
  id: string;
  league: LeagueCode;
  venue: string | null;
  attendance: number | null;
  state: MatchState;
  statusDetail: string;
  home: MatchTeamSide;
  away: MatchTeamSide;
  stats: MatchStatComparison[];
  events: MatchKeyEvent[];
  rosters: Array<{
    teamName: string;
    players: Array<{ name: string; jersey: string; position: string; starter: boolean }>;
  }>;
}
