import {
  API_FOOTBALL_LEAGUE_IDS,
  mapApiFootballMatches,
  mapApiFootballStandings,
} from "@/infrastructure/api/api-football.api";
import { describe, expect, it } from "vitest";

describe("API-Football v3 adapters", () => {
  it("maps league codes to official API-Football league IDs", () => {
    expect(API_FOOTBALL_LEAGUE_IDS["eng.1"]).toBe(39);
    expect(API_FOOTBALL_LEAGUE_IDS["esp.1"]).toBe(140);
    expect(API_FOOTBALL_LEAGUE_IDS["ita.1"]).toBe(135);
    expect(API_FOOTBALL_LEAGUE_IDS["ger.1"]).toBe(78);
    expect(API_FOOTBALL_LEAGUE_IDS["fra.1"]).toBe(61);
    expect(API_FOOTBALL_LEAGUE_IDS["uefa.champions"]).toBe(2);
  });

  it("maps API-Football standings response into StandingRow[]", () => {
    const rows = mapApiFootballStandings([
      {
        league: {
          standings: [
            [
              {
                rank: 1,
                team: { id: 40, name: "Liverpool", logo: "https://example.com/liv.png" },
                points: 84,
                goalsDiff: 45,
                description: "Champions League",
                all: { played: 38, win: 25, draw: 9, lose: 4, goals: { for: 86, against: 41 } },
              },
            ],
          ],
        },
      },
    ]);

    expect(rows).toHaveLength(1);
    expect(rows[0]?.teamName).toBe("Liverpool");
    expect(rows[0]?.goalDiff).toBe("+45");
    expect(rows[0]?.points).toBe(84);
  });

  it("maps API-Football fixtures sorted newest-first with match state", () => {
    const matches = mapApiFootballMatches(
      [
        {
          fixture: {
            id: 1001,
            date: "2025-05-25T15:00:00+00:00",
            timestamp: 1748185200,
            venue: { name: "Vitality Stadium" },
            status: { short: "FT", elapsed: 90 },
          },
          teams: {
            home: { id: 35, name: "Bournemouth", winner: true },
            away: { id: 46, name: "Leicester", winner: false },
          },
          goals: { home: 2, away: 0 },
        },
      ],
      "eng.1",
    );

    expect(matches).toHaveLength(1);
    expect(matches[0]?.state).toBe("post");
    expect(matches[0]?.home.name).toBe("Bournemouth");
    expect(matches[0]?.home.score).toBe("2");
  });
});
