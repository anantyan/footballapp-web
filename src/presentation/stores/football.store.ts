import {
  AVAILABLE_SEASONS,
  CURRENT_SEASON_YEAR,
  type ClubItem,
  type LeagueCode,
  getDefaultMonthForSeason,
} from "@/domain/entities/football.entity";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface FootballStoreState {
  activeLeague: LeagueCode;
  activeSeason: number;
  activeMonth: string;
  favoriteClubs: ClubItem[];
  theme: "dark" | "light";
  setActiveLeague: (league: LeagueCode) => void;
  setActiveSeason: (season: number) => void;
  setActiveMonth: (monthYm: string) => void;
  toggleFavoriteClub: (club: ClubItem) => void;
  setTheme: (theme: "dark" | "light") => void;
}

function normalizeSeason(season: number): number {
  return AVAILABLE_SEASONS.some((s) => s.year === season) ? season : CURRENT_SEASON_YEAR;
}

export const useFootballStore = create<FootballStoreState>()(
  persist(
    (set) => ({
      activeLeague: "eng.1",
      activeSeason: CURRENT_SEASON_YEAR,
      activeMonth: getDefaultMonthForSeason(CURRENT_SEASON_YEAR),
      favoriteClubs: [],
      theme: "dark",
      setActiveLeague: (activeLeague) => set({ activeLeague }),
      setActiveSeason: (season) => {
        const validSeason = normalizeSeason(season);
        set({
          activeSeason: validSeason,
          activeMonth: getDefaultMonthForSeason(validSeason),
        });
      },
      setActiveMonth: (activeMonth) => set({ activeMonth }),
      toggleFavoriteClub: (club) =>
        set((state) => {
          const exists = state.favoriteClubs.some((c) => c.id === club.id);
          return {
            favoriteClubs: exists
              ? state.favoriteClubs.filter((c) => c.id !== club.id)
              : [club, ...state.favoriteClubs],
          };
        }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: "matchdaydesk-football-v1",
      partialize: (state) => ({
        activeLeague: state.activeLeague,
        activeSeason: state.activeSeason,
        favoriteClubs: state.favoriteClubs,
        theme: state.theme,
      }),
    },
  ),
);
