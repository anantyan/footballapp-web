import {
  executeWithFallback,
  resetApiFootballFallbackState,
} from "@/application/hooks/use-football";
import { CURRENT_SEASON_YEAR } from "@/domain/entities/football.entity";
import { LeagueSwitcherBar } from "@/presentation/components/LeagueSwitcherBar";
import { SeasonPicker } from "@/presentation/components/SeasonPicker";
import { StandingsPage } from "@/presentation/pages/StandingsPage";
import { useFootballStore } from "@/presentation/stores/football.store";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { LazyMotion, domAnimation } from "motion/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/application/hooks/use-football", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/application/hooks/use-football")>();
  return {
    ...actual,
    useLeagueStandingsQuery: () => ({
      data: [
        {
          rank: 1,
          teamId: "359",
          teamName: "Arsenal",
          shortName: "Arsenal",
          abbreviation: "ARS",
          logoUrl: null,
          played: 12,
          wins: 9,
          draws: 2,
          losses: 1,
          goalsFor: 19,
          goalsAgainst: 9,
          goalDiff: "+10",
          points: 29,
          noteDescription: "Champions League",
        },
        {
          rank: 2,
          teamId: "360",
          teamName: "Liverpool",
          shortName: "Liverpool",
          abbreviation: "LIV",
          logoUrl: null,
          played: 12,
          wins: 8,
          draws: 2,
          losses: 2,
          goalsFor: 22,
          goalsAgainst: 11,
          goalDiff: "+11",
          points: 26,
          noteDescription: "Champions League",
        },
      ],
      isLoading: false,
      isError: false,
      isFetching: false,
      dataUpdatedAt: Date.now(),
      refetch: vi.fn(),
    }),
  };
});

function wrap(ui: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <LazyMotion features={domAnimation} strict>
        {ui}
      </LazyMotion>
    </QueryClientProvider>,
  );
}

describe("footballapp-web UI components, season picker & ESPN-first fallback", () => {
  beforeEach(() => {
    resetApiFootballFallbackState();
    useFootballStore.setState({
      activeLeague: "eng.1",
      activeSeason: CURRENT_SEASON_YEAR,
      activeMonth: "202612",
      favoriteClubs: [],
      theme: "dark",
    });
  });

  it("switches European competitions cleanly in LeagueSwitcherBar", () => {
    wrap(<LeagueSwitcherBar />);
    fireEvent.click(screen.getByRole("tab", { name: "UCL" }));
    expect(useFootballStore.getState().activeLeague).toBe("uefa.champions");
  });

  it("switches seasons from 2026/27 down to historical years in SeasonPicker", () => {
    wrap(<SeasonPicker />);
    const select = screen.getByLabelText(/Select football season/i);
    expect(select).toHaveValue("2026");

    fireEvent.change(select, { target: { value: "2023" } });
    expect(useFootballStore.getState().activeSeason).toBe(2023);
    expect(useFootballStore.getState().activeMonth).toBe("202405");
  });

  it("renders Standings rows, filters clubs, and toggles favorite club stars", () => {
    wrap(<StandingsPage />);
    expect(screen.getByText("Arsenal")).toBeInTheDocument();
    expect(screen.getByText("Liverpool")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Follow Arsenal"));
    expect(useFootballStore.getState().favoriteClubs[0]?.name).toBe("Arsenal");

    fireEvent.change(screen.getByLabelText(/Filter clubs in standings/i), {
      target: { value: "Liverpool" },
    });
    expect(screen.queryByText("Arsenal")).not.toBeInTheDocument();
    expect(screen.getByText("Liverpool")).toBeInTheDocument();
  });

  it("uses primary ESPN result when healthy and falls back to API-Football backup on error", async () => {
    const primaryHealthy = await executeWithFallback({
      hasBackup: true,
      primary: async () => "espn-live-ok",
      backup: async () => "api-football-backup",
    });
    expect(primaryHealthy).toBe("espn-live-ok");

    const backupAfterEspnError = await executeWithFallback({
      hasBackup: true,
      primary: async () => {
        throw new Error("espn timeout");
      },
      backup: async () => "api-football-backup-used",
    });
    expect(backupAfterEspnError).toBe("api-football-backup-used");
  });
});
