import { useFootballStore } from "@/presentation/stores/football.store";
import { ListBullets, Moon, Newspaper, ShieldStar, SoccerBall, Sun } from "@phosphor-icons/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import { type ReactNode, useEffect } from "react";

const NAV_ITEMS = [
  { to: "/", label: "Matches", icon: SoccerBall },
  { to: "/standings", label: "Standings", icon: ListBullets },
  { to: "/clubs", label: "Clubs", icon: ShieldStar },
  { to: "/news", label: "News", icon: Newspaper },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const theme = useFootballStore((s) => s.theme);
  const setTheme = useFootballStore((s) => s.setTheme);
  const favoriteCount = useFootballStore((s) => s.favoriteClubs.length);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="flex min-h-[100dvh] flex-col bg-[var(--fb-bg)] text-[var(--fb-ink)]">
          <header className="fluent-acrylic sticky top-0 z-30 border-b border-[var(--fb-border)]">
            <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-4 px-4 sm:h-16 sm:px-6 lg:px-8">
              <Link to="/" className="flex shrink-0 items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--fb-emerald)] text-[var(--fb-emerald-fg)] shadow-sm">
                  <SoccerBall size={19} weight="fill" />
                </span>
                <div>
                  <span className="block text-sm font-extrabold tracking-tight">MatchdayDesk</span>
                  <span className="hidden text-[11px] text-[var(--fb-muted)] sm:block">
                    European Football Live
                  </span>
                </div>
              </Link>

              <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`relative flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                        active
                          ? "bg-[var(--fb-elevated)] text-[var(--fb-emerald)]"
                          : "text-[var(--fb-muted)] hover:bg-[var(--fb-elevated)]/60 hover:text-[var(--fb-ink)]"
                      }`}
                    >
                      <Icon size={15} weight={active ? "fill" : "regular"} />
                      <span>{item.label}</span>
                      {item.to === "/clubs" && favoriteCount > 0 && (
                        <span className="font-mono-num rounded-md bg-[var(--fb-emerald)]/15 px-1.5 py-0.5 text-[10px] font-bold text-[var(--fb-emerald)]">
                          {favoriteCount}
                        </span>
                      )}
                      {active && (
                        <m.span
                          layoutId="fb-nav-indicator"
                          transition={{ type: "spring", stiffness: 460, damping: 34 }}
                          className="absolute bottom-0.5 left-1/2 h-[3px] w-5 -translate-x-1/2 rounded-full bg-[var(--fb-emerald)]"
                        />
                      )}
                    </Link>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle color theme"
                className="fluent-control flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--fb-ink)] transition-transform active:scale-95"
              >
                {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-6 pb-24 sm:px-6 sm:pt-8 md:pb-14 lg:px-8">
            {children}
          </main>

          <nav
            aria-label="Mobile navigation"
            className="fluent-acrylic fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-[var(--fb-border)] px-2 md:hidden"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-semibold ${
                    active ? "text-[var(--fb-emerald)]" : "text-[var(--fb-muted)]"
                  }`}
                >
                  {active && (
                    <span className="absolute top-0 h-[3px] w-6 rounded-full bg-[var(--fb-emerald)]" />
                  )}
                  <Icon size={19} weight={active ? "fill" : "regular"} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
