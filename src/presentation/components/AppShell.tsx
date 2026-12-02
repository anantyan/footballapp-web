import { ApiSettingsModal } from "@/presentation/components/ApiSettingsModal";
import { useFootballStore } from "@/presentation/stores/football.store";
import {
  Key,
  ListBullets,
  Moon,
  Newspaper,
  ShieldStar,
  SoccerBall,
  Sun,
} from "@phosphor-icons/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { type ReactNode, useEffect, useState } from "react";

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
  const dataSource = useFootballStore((s) => s.dataSource);
  const customProviderKey = useFootballStore((s) => s.customProviderKey);
  const favoriteCount = useFootballStore((s) => s.favoriteClubs.length);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const usingApiFootball = dataSource === "api-football" && customProviderKey.trim().length > 0;

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="flex min-h-[100dvh] flex-col bg-[var(--fb-bg)] text-[var(--fb-ink)]">
          <header className="sticky top-0 z-30 border-b border-[var(--fb-border)] bg-[var(--fb-surface)]/92 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
              <Link to="/" className="flex shrink-0 items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--fb-emerald)] text-[var(--fb-emerald-fg)]">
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
                      className={`flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                        active
                          ? "bg-[var(--fb-elevated)] text-[var(--fb-emerald)]"
                          : "text-[var(--fb-muted)] hover:bg-[var(--fb-elevated)]/60 hover:text-[var(--fb-ink)]"
                      }`}
                    >
                      <Icon size={15} weight={active ? "fill" : "regular"} />
                      <span>{item.label}</span>
                      {item.to === "/clubs" && favoriteCount > 0 && (
                        <span className="font-mono-num rounded-full bg-[var(--fb-emerald)]/15 px-1.5 text-[10px] font-bold text-[var(--fb-emerald)]">
                          {favoriteCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  aria-label="Toggle color theme"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--fb-border)] bg-[var(--fb-elevated)] text-[var(--fb-ink)] transition-transform active:scale-95"
                >
                  {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                </button>

                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="flex h-9 items-center gap-1.5 rounded-xl border border-[var(--fb-border)] bg-[var(--fb-elevated)] px-3 text-xs font-semibold text-[var(--fb-ink)] transition-transform active:scale-[0.98]"
                >
                  <Key size={14} className="text-[var(--fb-emerald)]" />
                  <span className="hidden sm:inline">
                    {usingApiFootball ? "API-Football v3" : "API Source"}
                  </span>
                </button>
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-24 sm:px-6 md:pb-12">
            {children}
          </main>

          <nav
            aria-label="Mobile navigation"
            className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-[var(--fb-border)] bg-[var(--fb-surface)]/95 px-2 backdrop-blur-md md:hidden"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold ${
                    active ? "text-[var(--fb-emerald)]" : "text-[var(--fb-muted)]"
                  }`}
                >
                  <Icon size={18} weight={active ? "fill" : "regular"} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <ApiSettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
