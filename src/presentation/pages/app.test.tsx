import {
  executeWithFallback,
  resetApiFootballFallbackState,
} from "@/application/hooks/use-football";
import { LeagueSwitcherBar } from "@/presentation/components/LeagueSwitcherBar";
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

describe("footballapp-web UI components & auto-fallback", () => {
  beforeEach(() => {
    resetApiFootballFallbackState();
    useFootballStore.setState({
      activeLeague: "eng.1",
      favoriteClubs: [],
      theme: "dark",
    });
  });

  it("switches European competitions cleanly in LeagueSwitcherBar", () => {
    wrap(<LeagueSwitcherBar />);
    fireEvent.click(screen.getByRole("tab", { name: "UCL" }));
    expect(useFootballStore.getState().activeLeague).toBe("uefa.champions");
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

  it("uses primary API-Football result when healthy and falls back silently to ESPN on error", async () => {
    const primaryHealthy = await executeWithFallback({
      hasKey: true,
      primary: async () => "api-football-ok",
      fallback: async () => "espn-ok",
    });
    expect(primaryHealthy).toBe("api-football-ok");

    const fallbackAfterQuota = await executeWithFallback({
      hasKey: true,
      primary: async () => {
        throw new Error("requests quota reached");
      },
      fallback: async () => "espn-fallback",
    });
    expect(fallbackAfterQuota).toBe("espn-fallback");

    // Subsequent call during cooldown skips primary directly
    const primarySpy = vi.fn(async () => "api-football-ok");
    const duringCooldown = await executeWithFallback({
      hasKey: true,
      primary: primarySpy,
      fallback: async () => "espn-cooldown",
    });
    expect(duringCooldown).toBe("espn-cooldown");
    expect(primarySpy).not.toHaveBeenCalled();
  });
});
