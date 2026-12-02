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
    <div className="space-y-6 lg:space-y-5">
      <div className="border-b border-[var(--fb-border)] pb-4 lg:pb-3">
        <h1 className="text-2xl font-extrabold tracking-tight lg:text-xl">
          {leagueInfo?.shortName ?? "Football"} Headlines
        </h1>
        <p className="mt-0.5 text-[13px] text-[var(--fb-muted)] lg:text-xs">
          Berita terkini liga, transfer, &amp; update pra-pertandingan.
        </p>
      </div>

      <LeagueSwitcherBar />

      {newsQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-3.5">
          {["n1", "n2", "n3"].map((k) => (
            <div
              key={k}
              className="h-64 animate-pulse rounded-xl border border-[var(--fb-border)] bg-[var(--fb-surface)]"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {(newsQuery.data ?? []).map((item) => (
            <article key={item.id} className="fluent-card flex flex-col overflow-hidden rounded-xl">
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.headline}
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                />
              )}
              <div className="flex flex-1 flex-col justify-between gap-3 p-4 lg:p-3.5">
                <div className="space-y-2">
                  <h2 className="line-clamp-2 text-[15px] font-bold leading-snug lg:text-sm">
                    {item.headline}
                  </h2>
                  <p className="line-clamp-3 text-[13px] leading-relaxed text-[var(--fb-muted)] lg:text-xs">
                    {item.description}
                  </p>
                </div>

                {item.articleUrl && (
                  <a
                    href={item.articleUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="fluent-touch inline-flex items-center gap-1.5 text-sm font-bold text-[var(--fb-emerald)] hover:underline lg:text-xs"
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
