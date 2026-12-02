export type LeagueCode = "eng.1" | "esp.1" | "ita.1" | "ger.1" | "fra.1" | "uefa.champions";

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
