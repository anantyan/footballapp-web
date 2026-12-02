import type { LeagueCode } from "@/domain/entities/football.entity";
import {
  fetchLeagueClubs,
  fetchLeagueMatches,
  fetchLeagueNews,
  fetchLeagueStandings,
  fetchMatchSummary,
} from "@/infrastructure/api/espn-soccer.api";
import { useQuery } from "@tanstack/react-query";

export function useLeagueMatchesQuery(league: LeagueCode) {
  return useQuery({
    queryKey: ["football", "matches", league],
    queryFn: ({ signal }) => fetchLeagueMatches(league, signal),
    refetchInterval: 60_000,
  });
}

export function useLeagueStandingsQuery(league: LeagueCode) {
  return useQuery({
    queryKey: ["football", "standings", league],
    queryFn: ({ signal }) => fetchLeagueStandings(league, signal),
  });
}

export function useLeagueClubsQuery(league: LeagueCode) {
  return useQuery({
    queryKey: ["football", "clubs", league],
    queryFn: ({ signal }) => fetchLeagueClubs(league, signal),
  });
}

export function useLeagueNewsQuery(league: LeagueCode) {
  return useQuery({
    queryKey: ["football", "news", league],
    queryFn: ({ signal }) => fetchLeagueNews(league, signal),
  });
}

export function useMatchSummaryQuery(league: LeagueCode, eventId: string) {
  return useQuery({
    queryKey: ["football", "summary", league, eventId],
    queryFn: ({ signal }) => fetchMatchSummary(league, eventId, signal),
    enabled: eventId.trim().length > 0,
  });
}
