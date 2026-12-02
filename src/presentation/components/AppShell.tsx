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
            <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-6 lg:h-[52px] lg:px-7">
              <Link
                to="/"
                className="flex min-h-[44px] shrink-0 items-center gap-3 lg:min-h-0 lg:gap-2.5"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--fb-emerald)] text-[var(--fb-emerald-fg)] shadow-sm lg:h-8 lg:w-8">
                  <SoccerBall size={18} weight="fill" />
                </span>
                <div>
                  <span className="block text-[15px] font-extrabold tracking-tight lg:text-[13px]">
                    MatchdayDesk
                  </span>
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
                      className={`relative flex h-8 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition-colors ${
                        active
                          ? "bg-[var(--fb-elevated)] text-[var(--fb-emerald)]"
                          : "text-[var(--fb-muted)] hover:bg-[var(--fb-elevated)]/60 hover:text-[var(--fb-ink)]"
                      }`}
                    >
                      <Icon size={14} weight={active ? "fill" : "regular"} />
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
                className="fluent-control flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[var(--fb-ink)] transition-transform active:scale-95 lg:h-8 lg:w-8"
              >
                {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-5 pb-28 sm:px-6 sm:pt-6 md:pb-12 lg:px-7 lg:pt-5 lg:pb-10">
            {children}
          </main>

          <nav
            aria-label="Mobile navigation"
            className="fluent-acrylic fluent-safe-bottom fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[var(--fb-border)] px-2 md:hidden"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-xs font-semibold ${
                    active ? "text-[var(--fb-emerald)]" : "text-[var(--fb-muted)]"
                  }`}
                >
                  {active && (
                    <span className="absolute top-0 h-[3px] w-6 rounded-full bg-[var(--fb-emerald)]" />
                  )}
                  <Icon size={20} weight={active ? "fill" : "regular"} />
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
