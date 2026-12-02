import type { ClubItem, LeagueCode } from "@/domain/entities/football.entity";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type FootballDataSource = "espn" | "api-football";

interface FootballStoreState {
  activeLeague: LeagueCode;
  favoriteClubs: ClubItem[];
  theme: "dark" | "light";
  customProviderKey: string;
  dataSource: FootballDataSource;
  apiFootballSeason: number;
  setActiveLeague: (league: LeagueCode) => void;
  toggleFavoriteClub: (club: ClubItem) => void;
  setTheme: (theme: "dark" | "light") => void;
  setCustomProviderKey: (key: string) => void;
  setDataSource: (source: FootballDataSource) => void;
  setApiFootballSeason: (season: number) => void;
}

export const useFootballStore = create<FootballStoreState>()(
  persist(
    (set) => ({
      activeLeague: "eng.1",
      favoriteClubs: [],
      theme: "dark",
      customProviderKey: "",
      dataSource: "espn",
      apiFootballSeason: 2024,
      setActiveLeague: (activeLeague) => set({ activeLeague }),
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
      setCustomProviderKey: (customProviderKey) =>
        set({ customProviderKey: customProviderKey.trim() }),
      setDataSource: (dataSource) => set({ dataSource }),
      setApiFootballSeason: (apiFootballSeason) => set({ apiFootballSeason }),
    }),
    {
      name: "matchdaydesk-football-v1",
      partialize: (state) => ({
        activeLeague: state.activeLeague,
        favoriteClubs: state.favoriteClubs,
        theme: state.theme,
        customProviderKey: state.customProviderKey,
        dataSource: state.dataSource,
        apiFootballSeason: state.apiFootballSeason,
      }),
    },
  ),
);
