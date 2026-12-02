import { CURRENT_SEASON_YEAR, type LeagueCode } from "@/domain/entities/football.entity";
import {
  fetchApiFootballClubs,
  fetchApiFootballMatchSummary,
  fetchApiFootballMatches,
  fetchApiFootballStandings,
  resolveApiFootballEnv,
} from "@/infrastructure/api/api-football.api";
import {
  fetchLeagueClubs,
  fetchLeagueMatches,
  fetchLeagueNews,
  fetchLeagueStandings,
  fetchMatchSummary,
} from "@/infrastructure/api/espn-soccer.api";
import { useQuery } from "@tanstack/react-query";

const BACKUP_COOLDOWN_MS = 5 * 60_000;
let backupOnlyUntil = 0;

export function resetApiFootballFallbackState(): void {
  backupOnlyUntil = 0;
}

export async function executeWithFallback<T>(options: {
  hasBackup: boolean;
  primary: () => Promise<T>;
  backup: () => Promise<T>;
  isEmpty?: (val: T) => boolean;
}): Promise<T> {
  if (Date.now() < backupOnlyUntil && options.hasBackup) {
    return options.backup();
  }

  try {
    const result = await options.primary();
    if (options.isEmpty?.(result) && options.hasBackup) {
      return options.backup();
    }
    return result;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    if (!options.hasBackup) {
      throw error;
    }
    backupOnlyUntil = Date.now() + BACKUP_COOLDOWN_MS;
    return options.backup();
  }
}

export function useLeagueMatchesQuery(league: LeagueCode, season: number, monthYm: string) {
  const { apiKey } = resolveApiFootballEnv();
  const hasBackup = apiKey.length > 0 && season >= 2022 && season <= 2024;
  const isCurrent = season === CURRENT_SEASON_YEAR;
  return useQuery({
    queryKey: ["football", "matches", league, season, monthYm],
    queryFn: ({ signal }) =>
      executeWithFallback({
        hasBackup,
        primary: () => fetchLeagueMatches(league, monthYm, signal),
        backup: () => fetchApiFootballMatches(league, season, apiKey, signal),
        isEmpty: (items) => items.length === 0,
      }),
    staleTime: isCurrent ? 30_000 : 15 * 60_000,
    refetchInterval: isCurrent ? 45_000 : false,
  });
}

export function useLeagueStandingsQuery(league: LeagueCode, season: number) {
  const { apiKey } = resolveApiFootballEnv();
  const hasBackup = apiKey.length > 0 && season >= 2022 && season <= 2024;
  const isCurrent = season === CURRENT_SEASON_YEAR;
  return useQuery({
    queryKey: ["football", "standings", league, season],
    queryFn: ({ signal }) =>
      executeWithFallback({
        hasBackup,
        primary: () => fetchLeagueStandings(league, season, signal),
        backup: () => fetchApiFootballStandings(league, season, apiKey, signal),
        isEmpty: (rows) => rows.length === 0,
      }),
    staleTime: isCurrent ? 2 * 60_000 : 30 * 60_000,
  });
}

export function useLeagueClubsQuery(league: LeagueCode, season: number) {
  const { apiKey } = resolveApiFootballEnv();
  const hasBackup = apiKey.length > 0 && season >= 2022 && season <= 2024;
  return useQuery({
    queryKey: ["football", "clubs", league, season],
    queryFn: ({ signal }) =>
      executeWithFallback({
        hasBackup,
        primary: () => fetchLeagueClubs(league, season, signal),
        backup: () => fetchApiFootballClubs(league, season, apiKey, signal),
        isEmpty: (clubs) => clubs.length === 0,
      }),
    staleTime: 30 * 60_000,
  });
}

export function useLeagueNewsQuery(league: LeagueCode) {
  return useQuery({
    queryKey: ["football", "news", league],
    queryFn: ({ signal }) => fetchLeagueNews(league, signal),
    staleTime: 5 * 60_000,
  });
}

export function useMatchSummaryQuery(league: LeagueCode, eventId: string) {
  const { apiKey } = resolveApiFootballEnv();
  const hasBackup = apiKey.length > 0;
  return useQuery({
    queryKey: ["football", "summary", league, eventId],
    queryFn: ({ signal }) =>
      executeWithFallback({
        hasBackup,
        primary: () => fetchMatchSummary(league, eventId, signal),
        backup: () => fetchApiFootballMatchSummary(league, eventId, apiKey, signal),
      }),
    staleTime: 2 * 60_000,
    enabled: eventId.trim().length > 0,
  });
}
