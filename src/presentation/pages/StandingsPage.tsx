import { useLeagueStandingsQuery } from "@/application/hooks/use-football";
import { EUROPEAN_LEAGUES } from "@/domain/entities/football.entity";
import { LeagueSwitcherBar } from "@/presentation/components/LeagueSwitcherBar";
import { useFootballStore } from "@/presentation/stores/football.store";
import { MagnifyingGlass, Star } from "@phosphor-icons/react";
import { useMemo, useState } from "react";

const SKELETON_ROWS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"];

export function StandingsPage() {
  const activeLeague = useFootballStore((s) => s.activeLeague);
  const favoriteClubs = useFootballStore((s) => s.favoriteClubs);
  const toggleFavoriteClub = useFootballStore((s) => s.toggleFavoriteClub);
  const standingsQuery = useLeagueStandingsQuery(activeLeague);
  const [search, setSearch] = useState("");

  const leagueInfo = EUROPEAN_LEAGUES.find((l) => l.code === activeLeague);
  const favoriteIds = useMemo(() => new Set(favoriteClubs.map((c) => c.id)), [favoriteClubs]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (standingsQuery.data ?? []).filter((r) =>
      q ? r.teamName.toLowerCase().includes(q) || r.abbreviation.toLowerCase().includes(q) : true,
    );
  }, [standingsQuery.data, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--fb-border)] pb-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            {leagueInfo?.name ?? "League"} Standings
          </h1>
          <p className="mt-0.5 text-xs text-[var(--fb-muted)]">
            Klasemen resmi musim aktif · klik bintang untuk mengikuti klub favorit.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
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
            className="h-9 w-full rounded-xl border border-[var(--fb-border)] bg-[var(--fb-surface)] pr-3 pl-8 text-xs text-[var(--fb-ink)] placeholder:text-[var(--fb-muted)]/60 focus:border-[var(--fb-emerald)] focus:outline-none"
          />
        </div>
      </div>

      <LeagueSwitcherBar />

      <div className="overflow-x-auto rounded-2xl border border-[var(--fb-border)] bg-[var(--fb-surface)]">
        {standingsQuery.isLoading ? (
          <div className="space-y-2 p-4">
            {SKELETON_ROWS.map((k) => (
              <div key={k} className="h-10 animate-pulse rounded-xl bg-[var(--fb-elevated)]" />
            ))}
          </div>
        ) : (
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--fb-border)] bg-[var(--fb-elevated)] text-[11px] font-bold uppercase tracking-wider text-[var(--fb-muted)]">
                <th className="w-12 px-3 py-3 text-center">#</th>
                <th className="px-3 py-3">Club</th>
                <th className="w-12 px-2 py-3 text-right">MP</th>
                <th className="w-12 px-2 py-3 text-right">W</th>
                <th className="w-12 px-2 py-3 text-right">D</th>
                <th className="w-12 px-2 py-3 text-right">L</th>
                <th className="hidden w-16 px-2 py-3 text-right sm:table-cell">GF:GA</th>
                <th className="w-14 px-2 py-3 text-right">GD</th>
                <th className="w-16 px-3 py-3 text-right">PTS</th>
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
                    <td className="font-mono-num px-3 py-2.5 text-center font-bold text-[var(--fb-muted)]">
                      {row.rank}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2.5">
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
                          className={`shrink-0 transition-transform active:scale-90 ${
                            isFav
                              ? "text-[var(--fb-emerald)]"
                              : "text-[var(--fb-muted)]/50 hover:text-[var(--fb-emerald)]"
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
                    <td className="font-mono-num px-2 py-2.5 text-right">{row.played}</td>
                    <td className="font-mono-num px-2 py-2.5 text-right">{row.wins}</td>
                    <td className="font-mono-num px-2 py-2.5 text-right">{row.draws}</td>
                    <td className="font-mono-num px-2 py-2.5 text-right">{row.losses}</td>
                    <td className="font-mono-num hidden px-2 py-2.5 text-right text-[var(--fb-muted)] sm:table-cell">
                      {row.goalsFor}:{row.goalsAgainst}
                    </td>
                    <td className="font-mono-num px-2 py-2.5 text-right">{row.goalDiff}</td>
                    <td className="font-mono-num px-3 py-2.5 text-right text-sm font-extrabold text-[var(--fb-ink)]">
                      {row.points}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
