import { useLeagueMatchesQuery } from "@/application/hooks/use-football";
import { EUROPEAN_LEAGUES, type MatchItem } from "@/domain/entities/football.entity";
import { LeagueSwitcherBar } from "@/presentation/components/LeagueSwitcherBar";
import { useFootballStore } from "@/presentation/stores/football.store";
import {
  ArrowRight,
  Broadcast,
  MagnifyingGlass,
  MapPin,
  ShieldStar,
  Star,
} from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { m } from "motion/react";
import { useMemo, useState } from "react";

type StatusFilter = "all" | "in" | "pre" | "post";

const SKELETON_MATCHES = ["m1", "m2", "m3", "m4", "m5", "m6"];

function formatLocalKickoff(iso: string): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function MatchBroadcastCard({ match, index }: { match: MatchItem; index: number }) {
  const isLive = match.state === "in";
  return (
    <m.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: Math.min(index * 0.03, 0.22) }}
      whileHover={{ y: -2 }}
    >
      <Link
        to="/match/$league/$eventId"
        params={{ league: match.league, eventId: match.id }}
        className="group flex flex-col gap-3 rounded-2xl border border-[var(--fb-border)] bg-[var(--fb-surface)] p-4 transition-colors hover:border-[var(--fb-emerald)]/55"
      >
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2">
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--fb-live)]/15 px-2.5 py-0.5 font-bold text-[var(--fb-live)]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--fb-live)]" />
                <span>LIVE · {match.statusDetail}</span>
              </span>
            ) : (
              <span className="font-mono-num rounded-full bg-[var(--fb-elevated)] px-2.5 py-0.5 font-semibold text-[var(--fb-muted)]">
                {match.state === "post" ? match.statusDetail : formatLocalKickoff(match.dateIso)}
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 font-semibold text-[var(--fb-muted)] transition-colors group-hover:text-[var(--fb-emerald)]">
            <span>Match Center</span>
            <ArrowRight size={12} />
          </span>
        </div>

        {/* Scoreboard Row */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          {/* Home Team */}
          <div className="flex min-w-0 items-center justify-end gap-2.5 text-right">
            <div className="min-w-0">
              <p
                className={`truncate text-sm font-bold ${
                  match.home.winner ? "text-[var(--fb-emerald)]" : "text-[var(--fb-ink)]"
                }`}
              >
                {match.home.shortName}
              </p>
              {match.home.form && (
                <p className="font-mono-num hidden text-[10px] tracking-wider text-[var(--fb-muted)] sm:block">
                  {match.home.form}
                </p>
              )}
            </div>
            {match.home.logoUrl && (
              <img
                src={match.home.logoUrl}
                alt={match.home.name}
                loading="lazy"
                className="h-8 w-8 shrink-0 object-contain"
              />
            )}
          </div>

          {/* Center Score Pill */}
          <div className="font-mono-num flex min-w-[74px] items-center justify-center gap-1.5 rounded-xl border border-[var(--fb-border)] bg-[var(--fb-elevated)] px-3 py-1.5 text-base font-extrabold tracking-tight">
            {match.state === "pre" ? (
              <span className="text-xs font-bold text-[var(--fb-muted)]">VS</span>
            ) : (
              <>
                <span>{match.home.score}</span>
                <span className="text-[var(--fb-muted)]">:</span>
                <span>{match.away.score}</span>
              </>
            )}
          </div>

          {/* Away Team */}
          <div className="flex min-w-0 items-center justify-start gap-2.5 text-left">
            {match.away.logoUrl && (
              <img
                src={match.away.logoUrl}
                alt={match.away.name}
                loading="lazy"
                className="h-8 w-8 shrink-0 object-contain"
              />
            )}
            <div className="min-w-0">
              <p
                className={`truncate text-sm font-bold ${
                  match.away.winner ? "text-[var(--fb-emerald)]" : "text-[var(--fb-ink)]"
                }`}
              >
                {match.away.shortName}
              </p>
              {match.away.form && (
                <p className="font-mono-num hidden text-[10px] tracking-wider text-[var(--fb-muted)] sm:block">
                  {match.away.form}
                </p>
              )}
            </div>
          </div>
        </div>

        {match.venue && (
          <div className="flex items-center gap-1.5 border-t border-[var(--fb-border)]/70 pt-2 text-[11px] text-[var(--fb-muted)]">
            <MapPin size={12} className="shrink-0" />
            <span className="truncate">{match.venue}</span>
          </div>
        )}
      </Link>
    </m.div>
  );
}

export function MatchesPage() {
  const activeLeague = useFootballStore((s) => s.activeLeague);
  const favoriteClubs = useFootballStore((s) => s.favoriteClubs);
  const matchesQuery = useLeagueMatchesQuery(activeLeague);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [followedOnly, setFollowedOnly] = useState(false);

  const leagueInfo = EUROPEAN_LEAGUES.find((l) => l.code === activeLeague);
  const favoriteIds = useMemo(() => new Set(favoriteClubs.map((c) => c.id)), [favoriteClubs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (matchesQuery.data ?? []).filter((m) => {
      if (statusFilter !== "all" && m.state !== statusFilter) return false;
      if (followedOnly && !favoriteIds.has(m.home.id) && !favoriteIds.has(m.away.id)) return false;
      if (!q) return true;
      return (
        m.home.name.toLowerCase().includes(q) ||
        m.away.name.toLowerCase().includes(q) ||
        (m.venue?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [matchesQuery.data, statusFilter, followedOnly, favoriteIds, search]);

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--fb-border)] bg-[var(--fb-surface)] p-5 sm:p-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--fb-emerald)]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--fb-emerald)]">
            <Broadcast size={13} weight="fill" />
            <span>Matchday Live Hub</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {leagueInfo?.name ?? "Matches"}
          </h1>
          <p className="text-xs text-[var(--fb-muted)]">
            Skor realtime, statistik tim, timeline gol &amp; klasemen Eropa.
          </p>
        </div>

        <LeagueSwitcherBar />
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[var(--fb-border)] bg-[var(--fb-surface)] p-0.5 text-xs">
            {(
              [
                { id: "all", label: "All" },
                { id: "in", label: "Live" },
                { id: "pre", label: "Upcoming" },
                { id: "post", label: "Finished" },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`rounded-lg px-3 py-1 font-semibold ${
                  statusFilter === pill.id
                    ? "bg-[var(--fb-emerald)] text-[var(--fb-emerald-fg)]"
                    : "text-[var(--fb-muted)] hover:text-[var(--fb-ink)]"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setFollowedOnly((v) => !v)}
            className={`flex h-8 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold ${
              followedOnly
                ? "border-[var(--fb-emerald)] bg-[var(--fb-emerald)]/15 text-[var(--fb-emerald)]"
                : "border-[var(--fb-border)] bg-[var(--fb-surface)] text-[var(--fb-muted)]"
            }`}
          >
            <Star size={13} weight={followedOnly ? "fill" : "regular"} />
            <span>Followed Clubs ({favoriteClubs.length})</span>
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <MagnifyingGlass
            size={14}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--fb-muted)]"
          />
          <input
            type="search"
            aria-label="Filter matches by club"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter club or stadium..."
            className="h-9 w-full rounded-xl border border-[var(--fb-border)] bg-[var(--fb-surface)] pr-3 pl-8 text-xs text-[var(--fb-ink)] placeholder:text-[var(--fb-muted)]/60 focus:border-[var(--fb-emerald)] focus:outline-none"
          />
        </div>
      </div>

      {/* Matches Grid */}
      {matchesQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {SKELETON_MATCHES.map((k) => (
            <div
              key={k}
              className="h-32 animate-pulse rounded-2xl border border-[var(--fb-border)] bg-[var(--fb-surface)]"
            />
          ))}
        </div>
      ) : matchesQuery.isError ? (
        <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-6 text-center text-xs text-rose-300">
          Gagal memuat jadwal pertandingan dari ESPN Soccer API.
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-[var(--fb-border)] bg-[var(--fb-surface)] p-10 text-center">
          <ShieldStar size={26} weight="duotone" className="text-[var(--fb-emerald)]" />
          <p className="mt-2 text-sm font-bold">Tidak ada pertandingan untuk filter saat ini.</p>
          <p className="mt-1 text-xs text-[var(--fb-muted)]">
            Coba pilih liga lain di atas atau reset filter status/club favorit.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((match, idx) => (
            <MatchBroadcastCard key={match.id} match={match} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
