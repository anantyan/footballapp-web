import { useMatchSummaryQuery } from "@/application/hooks/use-football";
import type { LeagueCode } from "@/domain/entities/football.entity";
import { ArrowLeft, MapPin, SoccerBall, Users } from "@phosphor-icons/react";
import { Link, useParams } from "@tanstack/react-router";
import { m } from "motion/react";

export function MatchDetailPage() {
  const { league, eventId } = useParams({ from: "/match/$league/$eventId" });
  const summaryQuery = useMatchSummaryQuery(league as LeagueCode, eventId);
  const match = summaryQuery.data;

  if (summaryQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-36 animate-pulse rounded-xl bg-[var(--fb-elevated)]" />
        <div className="h-52 animate-pulse rounded-3xl bg-[var(--fb-surface)]" />
      </div>
    );
  }

  if (!match) {
    return (
      <div className="rounded-2xl border border-[var(--fb-border)] bg-[var(--fb-surface)] p-10 text-center">
        <p className="text-sm font-bold">Data pertandingan belum tersedia.</p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--fb-emerald)] px-4 py-2 text-xs font-bold text-[var(--fb-emerald-fg)]"
        >
          <ArrowLeft size={14} />
          <span>Back to Matches</span>
        </Link>
      </div>
    );
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className="space-y-7"
    >
      <div>
        <Link
          to="/"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--fb-border)] bg-[var(--fb-surface)] px-3.5 text-xs font-semibold text-[var(--fb-muted)] hover:text-[var(--fb-ink)]"
        >
          <ArrowLeft size={14} />
          <span>Back to Matches</span>
        </Link>
      </div>

      {/* Match Header Scoreboard */}
      <section className="rounded-3xl border border-[var(--fb-border)] bg-[var(--fb-surface)] p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--fb-muted)]">
          <span className="font-mono-num rounded-full bg-[var(--fb-elevated)] px-3 py-1 font-bold text-[var(--fb-emerald)]">
            {match.statusDetail}
          </span>
          {match.venue && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={13} />
              <span>{match.venue}</span>
              {match.attendance ? (
                <span className="font-mono-num">· {match.attendance.toLocaleString()} fans</span>
              ) : null}
            </span>
          )}
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          <div className="flex flex-col items-center gap-2 text-center">
            {match.home.logoUrl && (
              <img
                src={match.home.logoUrl}
                alt={match.home.name}
                className="h-14 w-14 object-contain"
              />
            )}
            <h1 className="text-sm font-extrabold sm:text-lg">{match.home.name}</h1>
          </div>

          <div className="font-mono-num flex items-center gap-3 rounded-2xl border border-[var(--fb-border)] bg-[var(--fb-elevated)] px-5 py-3 text-3xl font-black sm:text-4xl">
            <span>{match.home.score}</span>
            <span className="text-[var(--fb-muted)]">:</span>
            <span>{match.away.score}</span>
          </div>

          <div className="flex flex-col items-center gap-2 text-center">
            {match.away.logoUrl && (
              <img
                src={match.away.logoUrl}
                alt={match.away.name}
                className="h-14 w-14 object-contain"
              />
            )}
            <h2 className="text-sm font-extrabold sm:text-lg">{match.away.name}</h2>
          </div>
        </div>
      </section>

      {/* Stats + Key Events */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-[var(--fb-border)] bg-[var(--fb-surface)] p-5 sm:p-6">
          <h2 className="mb-4 border-b border-[var(--fb-border)] pb-3 text-sm font-bold">
            Team Statistics
          </h2>
          {match.stats.length === 0 ? (
            <p className="text-xs text-[var(--fb-muted)]">
              Statistik pertandingan akan muncul setelah kick-off.
            </p>
          ) : (
            <div className="space-y-3.5">
              {match.stats.map((st) => (
                <div key={st.name} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="font-mono-num">{st.homeValue}</span>
                    <span className="text-[var(--fb-muted)]">{st.label}</span>
                    <span className="font-mono-num">{st.awayValue}</span>
                  </div>
                  <div className="flex h-2 overflow-hidden rounded-full bg-[var(--fb-elevated)]">
                    <m.div
                      initial={{ width: "50%" }}
                      animate={{ width: `${st.homePct}%` }}
                      transition={{ duration: 0.45 }}
                      className="bg-[var(--fb-emerald)]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-[var(--fb-border)] bg-[var(--fb-surface)] p-5 sm:p-6">
          <h2 className="mb-4 flex items-center gap-2 border-b border-[var(--fb-border)] pb-3 text-sm font-bold">
            <SoccerBall size={16} className="text-[var(--fb-emerald)]" />
            <span>Key Match Events</span>
          </h2>
          {match.events.length === 0 ? (
            <p className="text-xs text-[var(--fb-muted)]">Belum ada peristiwa tercatat.</p>
          ) : (
            <ul className="max-h-96 space-y-2.5 overflow-y-auto pr-1 text-xs">
              {match.events.map((ev, i) => (
                <li
                  key={`${ev.clock}-${i}-${ev.typeText}`}
                  className={`flex items-start gap-3 rounded-xl border p-2.5 ${
                    ev.scoringPlay
                      ? "border-[var(--fb-emerald)]/40 bg-[var(--fb-emerald)]/10"
                      : "border-[var(--fb-border)] bg-[var(--fb-bg)]"
                  }`}
                >
                  <span className="font-mono-num w-11 shrink-0 rounded bg-[var(--fb-elevated)] px-1.5 py-0.5 text-center font-bold text-[var(--fb-emerald)]">
                    {ev.clock || "-"}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold">{ev.typeText}</p>
                    <p className="text-[var(--fb-muted)]">{ev.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Squad Rosters */}
      {match.rosters.length > 0 && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {match.rosters.map((team) => (
            <div
              key={team.teamName}
              className="rounded-3xl border border-[var(--fb-border)] bg-[var(--fb-surface)] p-5"
            >
              <h2 className="mb-3 flex items-center gap-2 border-b border-[var(--fb-border)] pb-2.5 text-sm font-bold">
                <Users size={15} className="text-[var(--fb-emerald)]" />
                <span>{team.teamName} Squad</span>
              </h2>
              <div className="grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                {team.players.map((p, idx) => (
                  <div
                    key={`${p.name}-${idx}`}
                    className="flex items-center justify-between rounded-lg bg-[var(--fb-elevated)]/65 px-2.5 py-1.5"
                  >
                    <span className="truncate font-medium">
                      <span className="font-mono-num mr-1.5 text-[var(--fb-muted)]">
                        #{p.jersey}
                      </span>
                      {p.name}
                    </span>
                    <span className="font-mono-num text-[10px] font-bold uppercase text-[var(--fb-emerald)]">
                      {p.position}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}
    </m.div>
  );
}
