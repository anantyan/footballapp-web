import type {
  ClubItem,
  LeagueCode,
  MatchItem,
  MatchKeyEvent,
  MatchStatComparison,
  MatchState,
  MatchSummaryDetail,
  StandingRow,
} from "@/domain/entities/football.entity";

const API_FOOTBALL_BASE = "https://v3.football.api-sports.io";

export function resolveApiFootballEnv(): { apiKey: string; season: number } {
  const apiKey = (import.meta.env.VITE_API_FOOTBALL_KEY ?? "").trim();
  const parsed = Number.parseInt((import.meta.env.VITE_API_FOOTBALL_SEASON ?? "2024").trim(), 10);
  const season = Number.isFinite(parsed) && parsed >= 2010 && parsed <= 2030 ? parsed : 2024;
  return { apiKey, season };
}

export const API_FOOTBALL_LEAGUE_IDS: Record<LeagueCode, number> = {
  "eng.1": 39,
  "esp.1": 140,
  "ita.1": 135,
  "ger.1": 78,
  "fra.1": 61,
  "uefa.champions": 2,
};

export interface ApiFootballStatusInfo {
  plan: string;
  active: boolean;
  current: number;
  limitDay: number;
}

interface RawEnvelope<T> {
  errors?: Record<string, string> | string[];
  response?: T;
}

function hasApiErrors(errors?: Record<string, string> | string[]): string | null {
  if (!errors) return null;
  if (Array.isArray(errors)) {
    return errors.length > 0 ? errors.join(", ") : null;
  }
  const vals = Object.values(errors).filter(Boolean);
  return vals.length > 0 ? vals.join(", ") : null;
}

async function apiFootballGet<T>(path: string, apiKey: string, signal?: AbortSignal): Promise<T> {
  const resp = await fetch(`${API_FOOTBALL_BASE}${path}`, {
    headers: {
      "x-apisports-key": apiKey.trim(),
    },
    signal,
  });
  if (!resp.ok) {
    throw new Error(`API-Football HTTP ${resp.status}`);
  }
  const json = (await resp.json()) as RawEnvelope<T>;
  const errMsg = hasApiErrors(json.errors);
  if (errMsg) {
    throw new Error(errMsg);
  }
  return json.response as T;
}

interface RawStatusResponse {
  account?: { email?: string };
  subscription?: { plan?: string; active?: boolean };
  requests?: { current?: number; limit_day?: number };
}

export async function verifyApiFootballKey(apiKey: string): Promise<ApiFootballStatusInfo> {
  const cleaned = apiKey.trim();
  if (!cleaned) {
    throw new Error("API key tidak boleh kosong.");
  }
  const data = await apiFootballGet<RawStatusResponse | []>("/status", cleaned);
  if (Array.isArray(data)) {
    throw new Error("Invalid API-Football key or empty status response.");
  }
  return {
    plan: data.subscription?.plan ?? "Free",
    active: Boolean(data.subscription?.active ?? true),
    current: Number(data.requests?.current ?? 0),
    limitDay: Number(data.requests?.limit_day ?? 100),
  };
}

interface RawApiFootballStandingEntry {
  rank?: number;
  team?: { id?: number; name?: string; logo?: string };
  points?: number;
  goalsDiff?: number;
  description?: string | null;
  all?: {
    played?: number;
    win?: number;
    draw?: number;
    lose?: number;
    goals?: { for?: number; against?: number };
  };
}

interface RawApiFootballStandingsLeague {
  league?: {
    standings?: RawApiFootballStandingEntry[][];
  };
}

export function mapApiFootballStandings(raw: RawApiFootballStandingsLeague[]): StandingRow[] {
  const rows = raw[0]?.league?.standings?.[0] ?? [];
  return rows
    .map((entry, idx) => {
      const name = entry.team?.name ?? "Club";
      const diff = Number(entry.goalsDiff ?? 0);
      return {
        rank: Number(entry.rank ?? idx + 1),
        teamId: String(entry.team?.id ?? idx),
        teamName: name,
        shortName: name,
        abbreviation: name.slice(0, 3).toUpperCase(),
        logoUrl: entry.team?.logo ?? null,
        played: Number(entry.all?.played ?? 0),
        wins: Number(entry.all?.win ?? 0),
        draws: Number(entry.all?.draw ?? 0),
        losses: Number(entry.all?.lose ?? 0),
        goalsFor: Number(entry.all?.goals?.for ?? 0),
        goalsAgainst: Number(entry.all?.goals?.against ?? 0),
        goalDiff: diff > 0 ? `+${diff}` : String(diff),
        points: Number(entry.points ?? 0),
        noteDescription: entry.description ?? null,
      };
    })
    .sort((a, b) => a.rank - b.rank);
}

export async function fetchApiFootballStandings(
  league: LeagueCode,
  season: number,
  apiKey: string,
  signal?: AbortSignal,
): Promise<StandingRow[]> {
  const leagueId = API_FOOTBALL_LEAGUE_IDS[league];
  const raw = await apiFootballGet<RawApiFootballStandingsLeague[]>(
    `/standings?league=${leagueId}&season=${season}`,
    apiKey,
    signal,
  );
  return mapApiFootballStandings(raw);
}

interface RawApiFootballFixture {
  fixture?: {
    id?: number;
    date?: string;
    timestamp?: number;
    venue?: { name?: string | null };
    status?: { short?: string; long?: string; elapsed?: number | null };
  };
  teams?: {
    home?: { id?: number; name?: string; logo?: string; winner?: boolean | null };
    away?: { id?: number; name?: string; logo?: string; winner?: boolean | null };
  };
  goals?: { home?: number | null; away?: number | null };
}

function mapFixtureState(shortCode?: string): MatchState {
  const liveCodes = new Set(["1H", "HT", "2H", "ET", "BT", "P", "SUSP", "INT", "LIVE"]);
  const postCodes = new Set(["FT", "AET", "PEN"]);
  if (shortCode && liveCodes.has(shortCode)) return "in";
  if (shortCode && postCodes.has(shortCode)) return "post";
  return "pre";
}

export function mapApiFootballMatches(
  raw: RawApiFootballFixture[],
  league: LeagueCode,
): MatchItem[] {
  return [...raw]
    .sort((a, b) => (b.fixture?.timestamp ?? 0) - (a.fixture?.timestamp ?? 0))
    .slice(0, 24)
    .map((item) => {
      const homeName = item.teams?.home?.name ?? "Home";
      const awayName = item.teams?.away?.name ?? "Away";
      const shortStatus = item.fixture?.status?.short ?? "NS";
      const elapsed = item.fixture?.status?.elapsed;
      const statusDetail =
        mapFixtureState(shortStatus) === "in" && elapsed ? `${elapsed}'` : shortStatus;

      return {
        id: String(item.fixture?.id ?? 0),
        league,
        name: `${homeName} vs ${awayName}`,
        dateIso: item.fixture?.date ?? "",
        state: mapFixtureState(shortStatus),
        statusDetail,
        venue: item.fixture?.venue?.name ?? null,
        home: {
          id: String(item.teams?.home?.id ?? 0),
          name: homeName,
          shortName: homeName,
          abbreviation: homeName.slice(0, 3).toUpperCase(),
          logoUrl: item.teams?.home?.logo ?? null,
          score:
            item.goals?.home !== null && item.goals?.home !== undefined
              ? String(item.goals.home)
              : "-",
          winner: Boolean(item.teams?.home?.winner),
          form: "",
        },
        away: {
          id: String(item.teams?.away?.id ?? 0),
          name: awayName,
          shortName: awayName,
          abbreviation: awayName.slice(0, 3).toUpperCase(),
          logoUrl: item.teams?.away?.logo ?? null,
          score:
            item.goals?.away !== null && item.goals?.away !== undefined
              ? String(item.goals.away)
              : "-",
          winner: Boolean(item.teams?.away?.winner),
          form: "",
        },
      };
    });
}

export async function fetchApiFootballMatches(
  league: LeagueCode,
  season: number,
  apiKey: string,
  signal?: AbortSignal,
): Promise<MatchItem[]> {
  const leagueId = API_FOOTBALL_LEAGUE_IDS[league];
  const raw = await apiFootballGet<RawApiFootballFixture[]>(
    `/fixtures?league=${leagueId}&season=${season}`,
    apiKey,
    signal,
  );
  return mapApiFootballMatches(raw, league);
}

interface RawApiFootballTeamItem {
  team?: {
    id?: number;
    name?: string;
    code?: string | null;
    logo?: string | null;
  };
}

export async function fetchApiFootballClubs(
  league: LeagueCode,
  season: number,
  apiKey: string,
  signal?: AbortSignal,
): Promise<ClubItem[]> {
  const leagueId = API_FOOTBALL_LEAGUE_IDS[league];
  const raw = await apiFootballGet<RawApiFootballTeamItem[]>(
    `/teams?league=${leagueId}&season=${season}`,
    apiKey,
    signal,
  );
  return raw
    .map((item) => ({
      id: String(item.team?.id ?? ""),
      name: item.team?.name ?? "Club",
      shortName: item.team?.name ?? "Club",
      abbreviation: item.team?.code ?? item.team?.name?.slice(0, 3).toUpperCase() ?? "---",
      colorHex: null,
      logoUrl: item.team?.logo ?? null,
    }))
    .filter((c) => c.id.length > 0)
    .sort((a, b) => a.name.localeCompare(b.name));
}

interface RawApiFootballFixtureDetail extends RawApiFootballFixture {
  statistics?: Array<{
    team?: { id?: number };
    statistics?: Array<{ type?: string; value?: number | string | null }>;
  }>;
  events?: Array<{
    time?: { elapsed?: number };
    team?: { id?: number };
    player?: { name?: string | null };
    type?: string;
    detail?: string;
  }>;
}

export async function fetchApiFootballMatchSummary(
  league: LeagueCode,
  eventId: string,
  apiKey: string,
  signal?: AbortSignal,
): Promise<MatchSummaryDetail> {
  const raw = await apiFootballGet<RawApiFootballFixtureDetail[]>(
    `/fixtures?id=${encodeURIComponent(eventId)}`,
    apiKey,
    signal,
  );
  const first = raw[0];
  if (!first) {
    throw new Error("Fixture detail not found in API-Football.");
  }
  const mapped = mapApiFootballMatches([first], league)[0];
  if (!mapped) {
    throw new Error("Unable to map fixture summary.");
  }

  const statTeams = first.statistics ?? [];
  const homeStats = statTeams[0]?.statistics ?? [];
  const awayStats = statTeams[1]?.statistics ?? [];
  const stats: MatchStatComparison[] = homeStats.map((s, idx) => {
    const hv = String(s.value ?? "0");
    const av = String(awayStats[idx]?.value ?? "0");
    const hNum = Number.parseFloat(hv) || 0;
    const aNum = Number.parseFloat(av) || 0;
    const total = hNum + aNum;
    return {
      name: s.type ?? `stat-${idx}`,
      label: s.type ?? "Stat",
      homeValue: hv,
      awayValue: av,
      homePct: total > 0 ? Math.round((hNum / total) * 100) : 50,
    };
  });

  const events: MatchKeyEvent[] = (first.events ?? []).map((ev) => ({
    clock: ev.time?.elapsed ? `${ev.time.elapsed}'` : "",
    typeText: ev.type ?? "Event",
    text: [ev.player?.name, ev.detail].filter(Boolean).join(" · "),
    teamId: ev.team?.id ? String(ev.team.id) : null,
    scoringPlay: ev.type === "Goal",
  }));

  return {
    id: eventId,
    league,
    venue: mapped.venue,
    attendance: null,
    state: mapped.state,
    statusDetail: mapped.statusDetail,
    home: mapped.home,
    away: mapped.away,
    stats,
    events,
    rosters: [],
  };
}
