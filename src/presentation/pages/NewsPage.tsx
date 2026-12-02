import { useLeagueNewsQuery } from "@/application/hooks/use-football";
import { EUROPEAN_LEAGUES } from "@/domain/entities/football.entity";
import { LeagueSwitcherBar } from "@/presentation/components/LeagueSwitcherBar";
import { useFootballStore } from "@/presentation/stores/football.store";
import { ArrowSquareOut } from "@phosphor-icons/react";

export function NewsPage() {
  const activeLeague = useFootballStore((s) => s.activeLeague);
  const newsQuery = useLeagueNewsQuery(activeLeague);
  const leagueInfo = EUROPEAN_LEAGUES.find((l) => l.code === activeLeague);

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--fb-border)] pb-4">
        <h1 className="text-2xl font-extrabold tracking-tight">
          {leagueInfo?.shortName ?? "Football"} Headlines
        </h1>
        <p className="mt-0.5 text-xs text-[var(--fb-muted)]">
          Berita terkini liga, transfer, &amp; update pra-pertandingan.
        </p>
      </div>

      <LeagueSwitcherBar />

      {newsQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {["n1", "n2", "n3"].map((k) => (
            <div
              key={k}
              className="h-64 animate-pulse rounded-2xl border border-[var(--fb-border)] bg-[var(--fb-surface)]"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {(newsQuery.data ?? []).map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[var(--fb-border)] bg-[var(--fb-surface)]"
            >
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.headline}
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                />
              )}
              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div className="space-y-2">
                  <h2 className="line-clamp-2 text-sm font-bold leading-snug">{item.headline}</h2>
                  <p className="line-clamp-3 text-xs leading-relaxed text-[var(--fb-muted)]">
                    {item.description}
                  </p>
                </div>

                {item.articleUrl && (
                  <a
                    href={item.articleUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--fb-emerald)] hover:underline"
                  >
                    <span>Read full story</span>
                    <ArrowSquareOut size={13} />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
