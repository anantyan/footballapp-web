import {
  CURRENT_SEASON_YEAR,
  type ClubItem,
  type FootballNewsItem,
  type LeagueCode,
  type MatchItem,
  type MatchKeyEvent,
  type MatchStatComparison,
  type MatchState,
  type MatchSummaryDetail,
  type MatchTeamSide,
  type StandingRow,
  sortMatchesByLivePriority,
} from "@/domain/entities/football.entity";

const ESPN_SITE_API = "https://site.web.api.espn.com/apis";

async function espnGet<T>(url: string, signal?: AbortSignal): Promise<T> {
  const resp = await fetch(url, { signal });
  if (!resp.ok) {
    throw new Error(`ESPN Soccer API returned HTTP ${resp.status}`);
  }
  return (await resp.json()) as T;
}

interface RawCompetitor {
  homeAway?: string;
  score?: string;
  winner?: boolean;
  form?: string;
  team?: {
    id?: string;
    displayName?: string;
    shortDisplayName?: string;
    abbreviation?: string;
    logo?: string;
    logos?: Array<{ href?: string }>;
  };
}

function mapSide(comp?: RawCompetitor): MatchTeamSide {
  const team = comp?.team;
  return {
    id: team?.id ?? "0",
    name: team?.displayName ?? "TBA",
    shortName: team?.shortDisplayName ?? team?.displayName ?? "TBA",
    abbreviation: team?.abbreviation ?? "---",
    logoUrl: team?.logo ?? team?.logos?.[0]?.href ?? null,
    score: comp?.score ?? "-",
    winner: Boolean(comp?.winner),
    form: comp?.form ?? "",
  };
}

function mapMatchState(raw?: string): MatchState {
  if (raw === "in") return "in";
  if (raw === "post") return "post";
  return "pre";
}

interface RawScoreboardResp {
  events?: Array<{
    id: string;
    name: string;
    date: string;
    status?: {
      type?: { state?: string; shortDetail?: string };
    };
    competitions?: Array<{
      venue?: { fullName?: string };
      competitors?: RawCompetitor[];
      status?: { type?: { state?: string; shortDetail?: string } };
    }>;
  }>;
}

export function mapScoreboardResponse(raw: RawScoreboardResp, league: LeagueCode): MatchItem[] {
  return (raw.events ?? []).map((ev) => {
    const comp = ev.competitions?.[0];
    const competitors = comp?.competitors ?? [];
    const homeRaw = competitors.find((c) => c.homeAway === "home") ?? competitors[0];
    const awayRaw = competitors.find((c) => c.homeAway === "away") ?? competitors[1];
    const statusType = ev.status?.type ?? comp?.status?.type;

    return {
      id: ev.id,
      league,
      name: ev.name,
      dateIso: ev.date,
      state: mapMatchState(statusType?.state),
      statusDetail: statusType?.shortDetail ?? "Scheduled",
      venue: comp?.venue?.fullName ?? null,
      home: mapSide(homeRaw),
      away: mapSide(awayRaw),
    };
  });
}

export async function fetchLeagueMatches(
  league: LeagueCode,
  monthYm?: string,
  signal?: AbortSignal,
): Promise<MatchItem[]> {
  const cleanYm = monthYm?.trim();
  const query = cleanYm ? `?dates=${encodeURIComponent(cleanYm)}` : "";
  const raw = await espnGet<RawScoreboardResp>(
    `${ESPN_SITE_API}/site/v2/sports/soccer/${league}/scoreboard${query}`,
    signal,
  );
  const mapped = sortMatchesByLivePriority(mapScoreboardResponse(raw, league));
  if (mapped.length === 0 && cleanYm) {
    const liveRaw = await espnGet<RawScoreboardResp>(
      `${ESPN_SITE_API}/site/v2/sports/soccer/${league}/scoreboard`,
      signal,
    );
    return sortMatchesByLivePriority(mapScoreboardResponse(liveRaw, league));
  }
  return mapped;
}

interface RawStandingEntry {
  team?: {
    id?: string;
    displayName?: string;
    shortDisplayName?: string;
    abbreviation?: string;
    logos?: Array<{ href?: string }>;
  };
  note?: { description?: string };
  stats?: Array<{ name?: string; value?: number; displayValue?: string }>;
}

interface RawStandingsResp {
  children?: Array<{
    standings?: {
      entries?: RawStandingEntry[];
    };
  }>;
}

export function mapStandingsResponse(raw: RawStandingsResp): StandingRow[] {
  const entries = raw.children?.[0]?.standings?.entries ?? [];
  return entries
    .map((entry, idx) => {
      const statMap = new Map<string, { value: number; display: string }>();
      for (const s of entry.stats ?? []) {
        if (s.name) {
          statMap.set(s.name, {
            value: Number(s.value ?? 0),
            display: s.displayValue ?? String(s.value ?? 0),
          });
        }
      }

      const num = (k: string, fallback = 0) => Math.round(statMap.get(k)?.value ?? fallback);
      return {
        rank: num("rank", idx + 1) || idx + 1,
        teamId: entry.team?.id ?? String(idx),
        teamName: entry.team?.displayName ?? "Unknown Club",
        shortName: entry.team?.shortDisplayName ?? entry.team?.displayName ?? "Club",
        abbreviation: entry.team?.abbreviation ?? "---",
        logoUrl: entry.team?.logos?.[0]?.href ?? null,
        played: num("gamesPlayed"),
        wins: num("wins"),
        draws: num("ties"),
        losses: num("losses"),
        goalsFor: num("pointsFor"),
        goalsAgainst: num("pointsAgainst"),
        goalDiff: statMap.get("pointDifferential")?.display ?? "0",
        points: num("points"),
        noteDescription: entry.note?.description ?? null,
      };
    })
    .sort((a, b) => a.rank - b.rank);
}

export async function fetchLeagueStandings(
  league: LeagueCode,
  season: number = CURRENT_SEASON_YEAR,
  signal?: AbortSignal,
): Promise<StandingRow[]> {
  const raw = await espnGet<RawStandingsResp>(
    `${ESPN_SITE_API}/v2/sports/soccer/${league}/standings?season=${encodeURIComponent(String(season))}`,
    signal,
  );
  return mapStandingsResponse(raw);
}

export function mapStandingsToClubs(rows: StandingRow[]): ClubItem[] {
  return rows
    .map((r) => ({
      id: r.teamId,
      name: r.teamName,
      shortName: r.shortName,
      abbreviation: r.abbreviation,
      colorHex: null,
      logoUrl: r.logoUrl,
    }))
    .filter((c) => c.id.length > 0)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function fetchLeagueClubs(
  league: LeagueCode,
  season: number = CURRENT_SEASON_YEAR,
  signal?: AbortSignal,
): Promise<ClubItem[]> {
  const rows = await fetchLeagueStandings(league, season, signal);
  return mapStandingsToClubs(rows);
}

interface RawNewsResp {
  articles?: Array<{
    id?: number;
    headline?: string;
    description?: string;
    published?: string;
    images?: Array<{ url?: string }>;
    links?: { web?: { href?: string } };
  }>;
}

export async function fetchLeagueNews(
  league: LeagueCode,
  signal?: AbortSignal,
): Promise<FootballNewsItem[]> {
  const raw = await espnGet<RawNewsResp>(
    `${ESPN_SITE_API}/site/v2/sports/soccer/${league}/news?limit=12`,
    signal,
  );
  return (raw.articles ?? []).map((a, idx) => ({
    id: String(a.id ?? idx),
    headline: a.headline ?? "Matchday Update",
    description: a.description ?? "",
    publishedIso: a.published ?? "",
    imageUrl: a.images?.[0]?.url ?? null,
    articleUrl: a.links?.web?.href ?? null,
  }));
}

interface RawSummaryResp {
  header?: {
    competitions?: Array<{
      competitors?: RawCompetitor[];
      status?: { type?: { state?: string; shortDetail?: string } };
    }>;
  };
  gameInfo?: {
    venue?: { fullName?: string };
    attendance?: number;
  };
  boxscore?: {
    teams?: Array<{
      team?: { id?: string };
      statistics?: Array<{ name?: string; label?: string; displayValue?: string }>;
    }>;
  };
  keyEvents?: Array<{
    clock?: { displayValue?: string };
    type?: { text?: string };
    text?: string;
    team?: { id?: string };
    scoringPlay?: boolean;
  }>;
  rosters?: Array<{
    team?: { displayName?: string };
    roster?: Array<{
      starter?: boolean;
      jersey?: string;
      position?: { abbreviation?: string };
      athlete?: { displayName?: string };
    }>;
  }>;
}

export async function fetchMatchSummary(
  league: LeagueCode,
  eventId: string,
  signal?: AbortSignal,
): Promise<MatchSummaryDetail> {
  const raw = await espnGet<RawSummaryResp>(
    `${ESPN_SITE_API}/site/v2/sports/soccer/${league}/summary?event=${encodeURIComponent(eventId)}`,
    signal,
  );
  const comp = raw.header?.competitions?.[0];
  const competitors = comp?.competitors ?? [];
  const homeRaw = competitors.find((c) => c.homeAway === "home") ?? competitors[0];
  const awayRaw = competitors.find((c) => c.homeAway === "away") ?? competitors[1];
  const home = mapSide(homeRaw);
  const away = mapSide(awayRaw);

  const boxTeams = raw.boxscore?.teams ?? [];
  const homeBox = boxTeams.find((b) => b.team?.id === home.id) ?? boxTeams[0];
  const awayBox = boxTeams.find((b) => b.team?.id === away.id) ?? boxTeams[1];

  const stats: MatchStatComparison[] = [];
  for (const s of homeBox?.statistics ?? []) {
    if (!s.name || !s.label) continue;
    const awayStat = awayBox?.statistics?.find((a) => a.name === s.name);
    const hv = s.displayValue ?? "0";
    const av = awayStat?.displayValue ?? "0";
    const hNum = Number.parseFloat(hv) || 0;
    const aNum = Number.parseFloat(av) || 0;
    const total = hNum + aNum;
    stats.push({
      name: s.name,
      label: s.label,
      homeValue: hv,
      awayValue: av,
      homePct: total > 0 ? Math.round((hNum / total) * 100) : 50,
    });
  }

  const events: MatchKeyEvent[] = (raw.keyEvents ?? []).map((ev) => ({
    clock: ev.clock?.displayValue ?? "",
    typeText: ev.type?.text ?? "",
    text: ev.text ?? "",
    teamId: ev.team?.id ?? null,
    scoringPlay: Boolean(ev.scoringPlay),
  }));

  const rosters = (raw.rosters ?? []).map((r) => ({
    teamName: r.team?.displayName ?? "Squad",
    players: (r.roster ?? []).map((p) => ({
      name: p.athlete?.displayName ?? "Player",
      jersey: p.jersey ?? "-",
      position: p.position?.abbreviation ?? "-",
      starter: Boolean(p.starter),
    })),
  }));

  return {
    id: eventId,
    league,
    venue: raw.gameInfo?.venue?.fullName ?? null,
    attendance: raw.gameInfo?.attendance ?? null,
    state: mapMatchState(comp?.status?.type?.state),
    statusDetail: comp?.status?.type?.shortDetail ?? "Scheduled",
    home,
    away,
    stats,
    events,
    rosters,
  };
}
