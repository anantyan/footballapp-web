import { useLeagueClubsQuery } from "@/application/hooks/use-football";
import { LeagueSwitcherBar } from "@/presentation/components/LeagueSwitcherBar";
import { SeasonPicker } from "@/presentation/components/SeasonPicker";
import { useFootballStore } from "@/presentation/stores/football.store";
import { Star } from "@phosphor-icons/react";
import { m } from "motion/react";

export function ClubsPage() {
  const activeLeague = useFootballStore((s) => s.activeLeague);
  const activeSeason = useFootballStore((s) => s.activeSeason);
  const favoriteClubs = useFootballStore((s) => s.favoriteClubs);
  const toggleFavoriteClub = useFootballStore((s) => s.toggleFavoriteClub);
  const clubsQuery = useLeagueClubsQuery(activeLeague, activeSeason);

  return (
    <div className="space-y-6 lg:space-y-5">
      <div className="flex flex-col gap-3 border-b border-[var(--fb-border)] pb-4 sm:flex-row sm:items-center sm:justify-between lg:pb-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight lg:text-xl">
            Clubs &amp; Followed Teams
          </h1>
          <p className="mt-0.5 text-[13px] text-[var(--fb-muted)] lg:text-xs">
            Ikuti klub favorit untuk memfilter jadwal &amp; klasemen Anda secara instan.
          </p>
        </div>

        <SeasonPicker />
      </div>

      {favoriteClubs.length > 0 && (
        <section className="space-y-2.5 rounded-xl border border-[var(--fb-emerald)]/35 bg-[var(--fb-emerald)]/8 p-4 lg:p-3.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--fb-emerald)]">
            Pinned Favorite Clubs ({favoriteClubs.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {favoriteClubs.map((club) => (
              <button
                key={club.id}
                type="button"
                onClick={() => toggleFavoriteClub(club)}
                className="fluent-control fluent-touch flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold lg:h-8 lg:text-xs"
              >
                {club.logoUrl && (
                  <img src={club.logoUrl} alt={club.name} className="h-4 w-4 object-contain" />
                )}
                <span>{club.shortName}</span>
                <Star size={12} weight="fill" className="text-[var(--fb-emerald)]" />
              </button>
            ))}
          </div>
        </section>
      )}

      <LeagueSwitcherBar />

      {clubsQuery.isLoading ? (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-3.5">
          {["c1", "c2", "c3", "c4", "c5"].map((k) => (
            <div
              key={k}
              className="h-28 animate-pulse rounded-xl border border-[var(--fb-border)] bg-[var(--fb-surface)]"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-3.5">
          {(clubsQuery.data ?? []).map((club) => {
            const isFav = favoriteClubs.some((c) => c.id === club.id);
            return (
              <m.div
                key={club.id}
                whileHover={{ y: -3 }}
                className="fluent-card flex flex-col items-center justify-between gap-3 rounded-xl p-4 text-center lg:gap-2.5 lg:p-3"
              >
                {club.logoUrl && (
                  <img
                    src={club.logoUrl}
                    alt={club.name}
                    loading="lazy"
                    className="h-12 w-12 object-contain lg:h-10 lg:w-10"
                  />
                )}
                <div>
                  <p className="line-clamp-1 text-sm font-bold lg:text-xs">{club.name}</p>
                  <p className="font-mono-num text-[11px] text-[var(--fb-muted)] lg:text-[10px]">
                    {club.abbreviation}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFavoriteClub(club)}
                  className={`fluent-touch flex h-11 w-full items-center justify-center gap-1.5 rounded-lg border text-sm font-semibold transition-transform active:scale-[0.98] lg:h-8 lg:text-xs ${
                    isFav
                      ? "border-[var(--fb-emerald)] bg-[var(--fb-emerald)] text-[var(--fb-emerald-fg)]"
                      : "border-[var(--fb-border)] bg-[var(--fb-elevated)] text-[var(--fb-ink)]"
                  }`}
                >
                  <Star size={12} weight={isFav ? "fill" : "regular"} />
                  <span>{isFav ? "Following" : "Follow"}</span>
                </button>
              </m.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
