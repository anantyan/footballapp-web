import type { LeagueCode } from "@/domain/entities/football.entity";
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

const FALLBACK_COOLDOWN_MS = 5 * 60_000;
let fallbackCooldownUntil = 0;

export function resetApiFootballFallbackState(): void {
  fallbackCooldownUntil = 0;
}

export async function executeWithFallback<T>(options: {
  hasKey: boolean;
  primary: () => Promise<T>;
  fallback: () => Promise<T>;
  isEmpty?: (val: T) => boolean;
}): Promise<T> {
  if (!options.hasKey || Date.now() < fallbackCooldownUntil) {
    return options.fallback();
  }

  try {
    const result = await options.primary();
    if (options.isEmpty?.(result)) {
      return options.fallback();
    }
    return result;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    fallbackCooldownUntil = Date.now() + FALLBACK_COOLDOWN_MS;
    return options.fallback();
  }
}

export function useLeagueMatchesQuery(league: LeagueCode) {
  const { apiKey, season } = resolveApiFootballEnv();
  const hasKey = apiKey.length > 0;
  return useQuery({
    queryKey: ["football", "matches", league, hasKey ? `af-${season}` : "espn"],
    queryFn: ({ signal }) =>
      executeWithFallback({
        hasKey,
        primary: () => fetchApiFootballMatches(league, season, apiKey, signal),
        fallback: () => fetchLeagueMatches(league, signal),
        isEmpty: (items) => items.length === 0,
      }),
    staleTime: hasKey ? 5 * 60_000 : 45_000,
    refetchInterval: hasKey ? false : 60_000,
  });
}

export function useLeagueStandingsQuery(league: LeagueCode) {
  const { apiKey, season } = resolveApiFootballEnv();
  const hasKey = apiKey.length > 0;
  return useQuery({
    queryKey: ["football", "standings", league, hasKey ? `af-${season}` : "espn"],
    queryFn: ({ signal }) =>
      executeWithFallback({
        hasKey,
        primary: () => fetchApiFootballStandings(league, season, apiKey, signal),
        fallback: () => fetchLeagueStandings(league, signal),
        isEmpty: (rows) => rows.length === 0,
      }),
    staleTime: hasKey ? 15 * 60_000 : 5 * 60_000,
  });
}

export function useLeagueClubsQuery(league: LeagueCode) {
  const { apiKey, season } = resolveApiFootballEnv();
  const hasKey = apiKey.length > 0;
  return useQuery({
    queryKey: ["football", "clubs", league, hasKey ? `af-${season}` : "espn"],
    queryFn: ({ signal }) =>
      executeWithFallback({
        hasKey,
        primary: () => fetchApiFootballClubs(league, season, apiKey, signal),
        fallback: () => fetchLeagueClubs(league, signal),
        isEmpty: (clubs) => clubs.length === 0,
      }),
    staleTime: 30 * 60_000,
  });
}

export function useLeagueNewsQuery(league: LeagueCode) {
  return useQuery({
    queryKey: ["football", "news", league],
    queryFn: ({ signal }) => fetchLeagueNews(league, signal),
    staleTime: 10 * 60_000,
  });
}

export function useMatchSummaryQuery(league: LeagueCode, eventId: string) {
  const { apiKey } = resolveApiFootballEnv();
  const hasKey = apiKey.length > 0;
  return useQuery({
    queryKey: ["football", "summary", league, eventId, hasKey ? "af" : "espn"],
    queryFn: ({ signal }) =>
      executeWithFallback({
        hasKey,
        primary: () => fetchApiFootballMatchSummary(league, eventId, apiKey, signal),
        fallback: () => fetchMatchSummary(league, eventId, signal),
      }),
    staleTime: 10 * 60_000,
    enabled: eventId.trim().length > 0,
  });
}
