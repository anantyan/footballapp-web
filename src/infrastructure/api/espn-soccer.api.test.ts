import {
  getDefaultMonthForSeason,
  getSeasonMonths,
  sortMatchesByLivePriority,
} from "@/domain/entities/football.entity";
import {
  mapScoreboardResponse,
  mapStandingsResponse,
  mapStandingsToClubs,
} from "@/infrastructure/api/espn-soccer.api";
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

  it("derives alphabetically sorted clubs from standings rows", () => {
    const clubs = mapStandingsToClubs([
      {
        rank: 1,
        teamId: "360",
        teamName: "Liverpool",
        shortName: "Liverpool",
        abbreviation: "LIV",
        logoUrl: "https://example.com/liv.png",
        played: 10,
        wins: 8,
        draws: 1,
        losses: 1,
        goalsFor: 20,
        goalsAgainst: 8,
        goalDiff: "+12",
        points: 25,
        noteDescription: null,
      },
      {
        rank: 2,
        teamId: "359",
        teamName: "Arsenal",
        shortName: "Arsenal",
        abbreviation: "ARS",
        logoUrl: "https://example.com/ars.png",
        played: 10,
        wins: 7,
        draws: 2,
        losses: 1,
        goalsFor: 18,
        goalsAgainst: 7,
        goalDiff: "+11",
        points: 23,
        noteDescription: null,
      },
    ]);

    expect(clubs).toHaveLength(2);
    expect(clubs[0]).toEqual({
      id: "359",
      name: "Arsenal",
      shortName: "Arsenal",
      abbreviation: "ARS",
      colorHex: null,
      logoUrl: "https://example.com/ars.png",
    });
    expect(clubs[1]?.name).toBe("Liverpool");
  });

  it("generates 10 European season months and prioritizes Live -> Upcoming -> Finished matches", () => {
    const months2026 = getSeasonMonths(2026);
    expect(months2026).toHaveLength(10);
    expect(months2026[0]?.value).toBe("202608");
    expect(months2026[9]?.value).toBe("202705");
    expect(getDefaultMonthForSeason(2024)).toBe("202505");
    expect(getDefaultMonthForSeason(2026, new Date("2026-12-02T12:00Z"))).toBe("202612");

    const sorted = sortMatchesByLivePriority([
      { id: "post", state: "post", dateIso: "2026-12-01T19:00Z" },
      { id: "pre-late", state: "pre", dateIso: "2026-12-05T19:00Z" },
      { id: "live", state: "in", dateIso: "2026-12-02T19:00Z" },
      { id: "pre-early", state: "pre", dateIso: "2026-12-03T19:00Z" },
    ]);
    expect(sorted.map((s) => s.id)).toEqual(["live", "pre-early", "pre-late", "post"]);
  });
});
