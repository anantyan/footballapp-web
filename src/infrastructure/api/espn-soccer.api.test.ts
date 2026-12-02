import { mapScoreboardResponse, mapStandingsResponse } from "@/infrastructure/api/espn-soccer.api";
import { describe, expect, it } from "vitest";

describe("ESPN Soccer API mappers", () => {
  it("maps live scoreboard fixture with home/away sides, score, and venue", () => {
    const matches = mapScoreboardResponse(
      {
        events: [
          {
            id: "401879221",
            name: "Arsenal vs Chelsea",
            date: "2026-12-01T20:00Z",
            status: { type: { state: "in", shortDetail: "67'" } },
            competitions: [
              {
                venue: { fullName: "Emirates Stadium" },
                competitors: [
                  {
                    homeAway: "home",
                    score: "2",
                    winner: false,
                    form: "WWDWW",
                    team: {
                      id: "359",
                      displayName: "Arsenal",
                      shortDisplayName: "Arsenal",
                      abbreviation: "ARS",
                      logo: "https://example.com/ars.png",
                    },
                  },
                  {
                    homeAway: "away",
                    score: "1",
                    winner: false,
                    form: "WDWLW",
                    team: {
                      id: "363",
                      displayName: "Chelsea",
                      shortDisplayName: "Chelsea",
                      abbreviation: "CHE",
                      logo: "https://example.com/che.png",
                    },
                  },
                ],
              },
            ],
          },
        ],
      },
      "eng.1",
    );

    expect(matches).toHaveLength(1);
    expect(matches[0]?.state).toBe("in");
    expect(matches[0]?.statusDetail).toBe("67'");
    expect(matches[0]?.venue).toBe("Emirates Stadium");
    expect(matches[0]?.home.name).toBe("Arsenal");
    expect(matches[0]?.away.score).toBe("1");
  });

  it("maps standings entries by ESPN stat name keys sorted by rank", () => {
    const rows = mapStandingsResponse({
      children: [
        {
          standings: {
            entries: [
              {
                team: { id: "360", displayName: "Liverpool", abbreviation: "LIV" },
                stats: [
                  { name: "rank", value: 2 },
                  { name: "gamesPlayed", value: 12 },
                  { name: "wins", value: 8 },
                  { name: "ties", value: 2 },
                  { name: "losses", value: 2 },
                  { name: "pointsFor", value: 22 },
                  { name: "pointsAgainst", value: 11 },
                  { name: "pointDifferential", displayValue: "+11" },
                  { name: "points", value: 26 },
                ],
              },
              {
                team: { id: "359", displayName: "Arsenal", abbreviation: "ARS" },
                note: { description: "Champions League" },
                stats: [
                  { name: "rank", value: 1 },
                  { name: "gamesPlayed", value: 12 },
                  { name: "wins", value: 9 },
                  { name: "ties", value: 2 },
                  { name: "losses", value: 1 },
                  { name: "pointsFor", value: 19 },
                  { name: "pointsAgainst", value: 9 },
                  { name: "pointDifferential", displayValue: "+10" },
                  { name: "points", value: 29 },
                ],
              },
            ],
          },
        },
      ],
    });

    expect(rows).toHaveLength(2);
    expect(rows[0]?.teamName).toBe("Arsenal");
    expect(rows[0]?.points).toBe(29);
    expect(rows[0]?.goalDiff).toBe("+10");
    expect(rows[1]?.teamName).toBe("Liverpool");
  });
});
