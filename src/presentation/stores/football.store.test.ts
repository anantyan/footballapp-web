import { CURRENT_SEASON_YEAR } from "@/domain/entities/football.entity";
import { useFootballStore } from "@/presentation/stores/football.store";
import { beforeEach, describe, expect, it } from "vitest";

describe("useFootballStore persistence", () => {
  beforeEach(() => {
    useFootballStore.setState({
      activeLeague: "eng.1",
      activeSeason: CURRENT_SEASON_YEAR,
      activeMonth: "202612",
      favoriteClubs: [],
      theme: "dark",
    });
  });

  it("switches active competition, season, month, theme, and toggles favorite clubs", () => {
    useFootballStore.getState().setActiveLeague("uefa.champions");
    expect(useFootballStore.getState().activeLeague).toBe("uefa.champions");

    useFootballStore.getState().setActiveSeason(2024);
    expect(useFootballStore.getState().activeSeason).toBe(2024);
    expect(useFootballStore.getState().activeMonth).toBe("202505");

    useFootballStore.getState().setTheme("light");
    expect(useFootballStore.getState().theme).toBe("light");

    const club = {
      id: "359",
      name: "Arsenal",
      shortName: "Arsenal",
      abbreviation: "ARS",
      colorHex: "#EF0107",
      logoUrl: null,
    };
    useFootballStore.getState().toggleFavoriteClub(club);
    expect(useFootballStore.getState().favoriteClubs).toHaveLength(1);

    useFootballStore.getState().toggleFavoriteClub(club);
    expect(useFootballStore.getState().favoriteClubs).toEqual([]);
  });
});
