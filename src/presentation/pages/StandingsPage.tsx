import { useLeagueStandingsQuery } from "@/application/hooks/use-football";
import { AVAILABLE_SEASONS, EUROPEAN_LEAGUES } from "@/domain/entities/football.entity";
import { LeagueSwitcherBar } from "@/presentation/components/LeagueSwitcherBar";
import { SeasonPicker } from "@/presentation/components/SeasonPicker";
import { useFootballStore } from "@/presentation/stores/football.store";
import { ArrowsClockwise, MagnifyingGlass, Star } from "@phosphor-icons/react";
import { useMemo, useState } from "react";

const SKELETON_ROWS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"];

function formatUpdatedClock(ms: number): string {
  if (!ms) return "";
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ms));
  } catch {
    return "";
  }
}

export function StandingsPage() {
  const activeLeague = useFootballStore((s) => s.activeLeague);
  const activeSeason = useFootballStore((s) => s.activeSeason);
  const favoriteClubs = useFootballStore((s) => s.favoriteClubs);
  const toggleFavoriteClub = useFootballStore((s) => s.toggleFavoriteClub);
  const standingsQuery = useLeagueStandingsQuery(activeLeague, activeSeason);
  const [search, setSearch] = useState("");

  const leagueInfo = EUROPEAN_LEAGUES.find((l) => l.code === activeLeague);
  const seasonMeta = AVAILABLE_SEASONS.find((s) => s.year === activeSeason);
  const favoriteIds = useMemo(() => new Set(favoriteClubs.map((c) => c.id)), [favoriteClubs]);
  const updatedTime = formatUpdatedClock(standingsQuery.dataUpdatedAt);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (standingsQuery.data ?? []).filter((r) =>
      q ? r.teamName.toLowerCase().includes(q) || r.abbreviation.toLowerCase().includes(q) : true,
    );
  }, [standingsQuery.data, search]);

  return (
    <div className="space-y-6 lg:space-y-5">
      <div className="flex flex-col gap-3 border-b border-[var(--fb-border)] pb-4 lg:flex-row lg:items-center lg:justify-between lg:pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight lg:text-xl">
              {leagueInfo?.name ?? "League"} Standings
            </h1>
            <span className="font-mono-num rounded-md bg-[var(--fb-emerald)]/15 px-2 py-0.5 text-[11px] font-bold text-[var(--fb-emerald)]">
              {seasonMeta?.label ?? activeSeason}
            </span>
          </div>
          <p className="mt-0.5 text-[13px] text-[var(--fb-muted)] lg:text-xs">
            Klasemen resmi · klik bintang untuk mengikuti klub favorit
            {updatedTime ? ` · Updated ${updatedTime}` : ""}.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
          <div className="w-full sm:w-auto">
            <SeasonPicker />
          </div>

          <div className="relative flex-1 sm:w-56">
            <MagnifyingGlass
              size={14}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--fb-muted)]"
            />
            <input
              type="search"
              aria-label="Filter clubs in standings"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter club name..."
              className="fluent-control fluent-input w-full rounded-lg pr-3 pl-9 text-[var(--fb-ink)] placeholder:text-[var(--fb-muted)]/60 focus:border-[var(--fb-emerald)] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => void standingsQuery.refetch()}
            disabled={standingsQuery.isFetching}
            aria-label="Refresh standings"
            className="fluent-control fluent-touch flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[var(--fb-ink)] hover:border-[var(--fb-emerald)]/50 disabled:opacity-60 lg:h-8 lg:w-8"
          >
            <ArrowsClockwise
              size={14}
              className={standingsQuery.isFetching ? "animate-spin text-[var(--fb-emerald)]" : ""}
            />
          </button>
        </div>
      </div>

      <LeagueSwitcherBar />

      <div className="fluent-card overflow-x-auto rounded-xl">
        {standingsQuery.isLoading ? (
          <div className="space-y-2 p-4">
            {SKELETON_ROWS.map((k) => (
              <div key={k} className="h-10 animate-pulse rounded-lg bg-[var(--fb-elevated)]" />
            ))}
          </div>
        ) : (
          <table className="w-full min-w-[640px] border-collapse text-left text-sm lg:text-xs">
            <thead>
              <tr className="border-b border-[var(--fb-border)] bg-[var(--fb-elevated)] text-[11px] font-bold uppercase tracking-wider text-[var(--fb-muted)]">
                <th className="w-12 px-3 py-3 text-center lg:py-2">#</th>
                <th className="px-3 py-3 lg:py-2">Club</th>
                <th className="w-12 px-2 py-3 text-right lg:py-2">MP</th>
                <th className="w-12 px-2 py-3 text-right lg:py-2">W</th>
                <th className="w-12 px-2 py-3 text-right lg:py-2">D</th>
                <th className="w-12 px-2 py-3 text-right lg:py-2">L</th>
                <th className="hidden w-16 px-2 py-3 text-right sm:table-cell lg:py-2">GF:GA</th>
                <th className="w-14 px-2 py-3 text-right lg:py-2">GD</th>
                <th className="w-16 px-3.5 py-3 text-right lg:py-2">PTS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--fb-border)]">
              {rows.map((row) => {
                const isFav = favoriteIds.has(row.teamId);
                const note = (row.noteDescription ?? "").toLowerCase();
                const zoneAccent = note.includes("champions")
                  ? "border-l-[3px] border-l-[var(--fb-emerald)]"
                  : note.includes("europa") || note.includes("conference")
                    ? "border-l-[3px] border-l-sky-400"
                    : note.includes("relegation")
                      ? "border-l-[3px] border-l-rose-500"
                      : "";

                return (
                  <tr
                    key={row.teamId}
                    className={`transition-colors hover:bg-[var(--fb-elevated)]/60 ${zoneAccent}`}
                  >
                    <td className="font-mono-num px-3 py-3 text-center font-bold text-[var(--fb-muted)] lg:py-2">
                      {row.rank}
                    </td>
                    <td className="px-3 py-2 lg:py-1.5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            toggleFavoriteClub({
                              id: row.teamId,
                              name: row.teamName,
                              shortName: row.shortName,
                              abbreviation: row.abbreviation,
                              colorHex: null,
                              logoUrl: row.logoUrl,
                            })
                          }
                          aria-label={isFav ? `Unfollow ${row.teamName}` : `Follow ${row.teamName}`}
                          className={`fluent-touch flex h-11 w-11 -ml-2 shrink-0 items-center justify-center rounded-lg transition-transform active:scale-90 lg:ml-0 lg:h-7 lg:w-7 ${
                            isFav
                              ? "text-[var(--fb-emerald)]"
                              : "text-[var(--fb-muted)]/55 hover:text-[var(--fb-emerald)]"
                          }`}
                        >
                          <Star size={14} weight={isFav ? "fill" : "regular"} />
                        </button>
                        {row.logoUrl && (
                          <img
                            src={row.logoUrl}
                            alt={row.teamName}
                            loading="lazy"
                            className="h-5 w-5 shrink-0 object-contain"
                          />
                        )}
                        <span className="truncate font-semibold">{row.teamName}</span>
                      </div>
                    </td>
                    <td className="font-mono-num px-2 py-3 text-right lg:py-2">{row.played}</td>
                    <td className="font-mono-num px-2 py-3 text-right lg:py-2">{row.wins}</td>
                    <td className="font-mono-num px-2 py-3 text-right lg:py-2">{row.draws}</td>
                    <td className="font-mono-num px-2 py-3 text-right lg:py-2">{row.losses}</td>
                    <td className="font-mono-num hidden px-2 py-3 text-right text-[var(--fb-muted)] sm:table-cell lg:py-2">
                      {row.goalsFor}:{row.goalsAgainst}
                    </td>
                    <td className="font-mono-num px-2 py-3 text-right lg:py-2">{row.goalDiff}</td>
                    <td className="font-mono-num px-3.5 py-3 text-right text-sm font-extrabold text-[var(--fb-ink)] lg:py-2 lg:text-xs">
                      {row.points}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Standings Zone Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--fb-muted)] lg:text-[11px]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[var(--fb-emerald)]" />
          <span>Champions League</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" />
          <span>Europa / Conference League</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />
          <span>Relegation Zone</span>
        </span>
      </div>
    </div>
  );
}
