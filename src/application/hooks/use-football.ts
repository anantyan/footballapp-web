import type { LeagueCode } from "@/domain/entities/football.entity";
import {
  fetchApiFootballClubs,
  fetchApiFootballMatchSummary,
  fetchApiFootballMatches,
  fetchApiFootballStandings,
} from "@/infrastructure/api/api-football.api";
import {
  fetchLeagueClubs,
  fetchLeagueMatches,
  fetchLeagueNews,
  fetchLeagueStandings,
  fetchMatchSummary,
} from "@/infrastructure/api/espn-soccer.api";
import { useFootballStore } from "@/presentation/stores/football.store";
import { useQuery } from "@tanstack/react-query";

function useActiveProviderConfig() {
  const dataSource = useFootballStore((s) => s.dataSource);
  const customProviderKey = useFootballStore((s) => s.customProviderKey);
  const season = useFootballStore((s) => s.apiFootballSeason);
  const useApiFootball = dataSource === "api-football" && customProviderKey.trim().length > 0;
  return { useApiFootball, customProviderKey, season };
}

export function useLeagueMatchesQuery(league: LeagueCode) {
  const { useApiFootball, customProviderKey, season } = useActiveProviderConfig();
  return useQuery({
    queryKey: ["football", "matches", league, useApiFootball ? "api-football" : "espn", season],
    queryFn: ({ signal }) =>
      useApiFootball
        ? fetchApiFootballMatches(league, season, customProviderKey, signal)
        : fetchLeagueMatches(league, signal),
    refetchInterval: useApiFootball ? false : 60_000,
  });
}

export function useLeagueStandingsQuery(league: LeagueCode) {
  const { useApiFootball, customProviderKey, season } = useActiveProviderConfig();
  return useQuery({
    queryKey: ["football", "standings", league, useApiFootball ? "api-football" : "espn", season],
    queryFn: ({ signal }) =>
      useApiFootball
        ? fetchApiFootballStandings(league, season, customProviderKey, signal)
        : fetchLeagueStandings(league, signal),
  });
}

export function useLeagueClubsQuery(league: LeagueCode) {
  const { useApiFootball, customProviderKey, season } = useActiveProviderConfig();
  return useQuery({
    queryKey: ["football", "clubs", league, useApiFootball ? "api-football" : "espn", season],
    queryFn: ({ signal }) =>
      useApiFootball
        ? fetchApiFootballClubs(league, season, customProviderKey, signal)
        : fetchLeagueClubs(league, signal),
  });
}

export function useLeagueNewsQuery(league: LeagueCode) {
  return useQuery({
    queryKey: ["football", "news", league],
    queryFn: ({ signal }) => fetchLeagueNews(league, signal),
  });
}

export function useMatchSummaryQuery(league: LeagueCode, eventId: string) {
  const { useApiFootball, customProviderKey } = useActiveProviderConfig();
  return useQuery({
    queryKey: ["football", "summary", league, eventId, useApiFootball ? "api-football" : "espn"],
    queryFn: ({ signal }) =>
      useApiFootball
        ? fetchApiFootballMatchSummary(league, eventId, customProviderKey, signal)
        : fetchMatchSummary(league, eventId, signal),
    enabled: eventId.trim().length > 0,
  });
}
