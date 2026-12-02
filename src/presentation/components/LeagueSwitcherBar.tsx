import { EUROPEAN_LEAGUES } from "@/domain/entities/football.entity";
import { useFootballStore } from "@/presentation/stores/football.store";
import { m } from "motion/react";

export function LeagueSwitcherBar() {
  const activeLeague = useFootballStore((s) => s.activeLeague);
  const setActiveLeague = useFootballStore((s) => s.setActiveLeague);

  return (
    <div
      role="tablist"
      aria-label="European Football Competitions"
      className="flex items-center gap-1.5 overflow-x-auto pb-1"
    >
      {EUROPEAN_LEAGUES.map((lg) => {
        const active = activeLeague === lg.code;
        return (
          <button
            key={lg.code}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setActiveLeague(lg.code)}
            className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              active
                ? "text-[var(--fb-emerald-fg)]"
                : "border border-[var(--fb-border)] bg-[var(--fb-surface)] text-[var(--fb-muted)] hover:text-[var(--fb-ink)]"
            }`}
          >
            {active && (
              <m.span
                layoutId="fb-league-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-full bg-[var(--fb-emerald)]"
              />
            )}
            <span className="relative z-10">{lg.shortName}</span>
          </button>
        );
      })}
    </div>
  );
}
