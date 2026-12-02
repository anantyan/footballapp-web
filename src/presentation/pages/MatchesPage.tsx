import { useLeagueMatchesQuery } from "@/application/hooks/use-football";
import {
  AVAILABLE_SEASONS,
  CURRENT_SEASON_YEAR,
  EUROPEAN_LEAGUES,
  type MatchItem,
  getSeasonMonths,
} from "@/domain/entities/football.entity";
import { LeagueSwitcherBar } from "@/presentation/components/LeagueSwitcherBar";
import { FormBadges, SeasonPicker } from "@/presentation/components/SeasonPicker";
import { useFootballStore } from "@/presentation/stores/football.store";
import {
  ArrowRight,
  ArrowsClockwise,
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

function formatUpdatedClock(ms: number): string {
  if (!ms) return "";
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ms));
  } catch {
    return "";
  }
}

function MatchBroadcastCard({ match, index }: { match: MatchItem; index: number }) {
  const isLive = match.state === "in";
  return (
    <m.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: Math.min(index * 0.025, 0.2) }}
      whileHover={{ y: -2 }}
    >
      <Link
        to="/match/$league/$eventId"
        params={{ league: match.league, eventId: match.id }}
        className="fluent-card group flex flex-col gap-3 rounded-xl p-4 lg:gap-2.5 lg:p-3.5"
      >
        <div className="flex items-center justify-between gap-2 text-xs lg:text-[11px]">
          <div className="flex items-center gap-2">
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--fb-live)]/15 px-2 py-0.5 font-bold text-[var(--fb-live)]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--fb-live)]" />
                <span>LIVE · {match.statusDetail}</span>
              </span>
            ) : (
              <span className="font-mono-num rounded-md bg-[var(--fb-elevated)] px-2 py-0.5 font-semibold text-[var(--fb-muted)]">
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
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5">
          {/* Home Team */}
          <div className="flex min-w-0 items-center justify-end gap-2 text-right">
            <div className="min-w-0 space-y-0.5">
              <p
                className={`truncate text-sm font-bold lg:text-[13px] ${
                  match.home.winner ? "text-[var(--fb-emerald)]" : "text-[var(--fb-ink)]"
                }`}
              >
                {match.home.shortName}
              </p>
              {match.home.form && <FormBadges form={match.home.form} />}
            </div>
            {match.home.logoUrl && (
              <img
                src={match.home.logoUrl}
                alt={match.home.name}
                loading="lazy"
                className="h-8 w-8 shrink-0 object-contain lg:h-7 lg:w-7"
              />
            )}
          </div>

          {/* Center Score Pill */}
          <div className="font-mono-num flex min-w-[68px] items-center justify-center gap-1 rounded-lg border border-[var(--fb-border)] bg-[var(--fb-elevated)] px-2.5 py-1.5 text-base font-extrabold tracking-tight lg:min-w-[60px] lg:py-1 lg:text-sm">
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
          <div className="flex min-w-0 items-center justify-start gap-2 text-left">
            {match.away.logoUrl && (
              <img
                src={match.away.logoUrl}
                alt={match.away.name}
                loading="lazy"
                className="h-8 w-8 shrink-0 object-contain lg:h-7 lg:w-7"
              />
            )}
            <div className="min-w-0 space-y-0.5">
              <p
                className={`truncate text-sm font-bold lg:text-[13px] ${
                  match.away.winner ? "text-[var(--fb-emerald)]" : "text-[var(--fb-ink)]"
                }`}
              >
                {match.away.shortName}
              </p>
              {match.away.form && <FormBadges form={match.away.form} />}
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
  const activeSeason = useFootballStore((s) => s.activeSeason);
  const activeMonth = useFootballStore((s) => s.activeMonth);
  const setActiveMonth = useFootballStore((s) => s.setActiveMonth);
  const favoriteClubs = useFootballStore((s) => s.favoriteClubs);

  const matchesQuery = useLeagueMatchesQuery(activeLeague, activeSeason, activeMonth);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [followedOnly, setFollowedOnly] = useState(false);

  const leagueInfo = EUROPEAN_LEAGUES.find((l) => l.code === activeLeague);
  const seasonMeta = AVAILABLE_SEASONS.find((s) => s.year === activeSeason);
  const monthOptions = useMemo(() => getSeasonMonths(activeSeason), [activeSeason]);
  const favoriteIds = useMemo(() => new Set(favoriteClubs.map((c) => c.id)), [favoriteClubs]);
  const updatedTime = formatUpdatedClock(matchesQuery.dataUpdatedAt);
  const isCurrentSeason = activeSeason === CURRENT_SEASON_YEAR;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (matchesQuery.data ?? []).filter((item) => {
      if (statusFilter !== "all" && item.state !== statusFilter) return false;
      if (followedOnly && !favoriteIds.has(item.home.id) && !favoriteIds.has(item.away.id)) {
        return false;
      }
      if (!q) return true;
      return (
        item.home.name.toLowerCase().includes(q) ||
        item.away.name.toLowerCase().includes(q) ||
        (item.venue?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [matchesQuery.data, statusFilter, followedOnly, favoriteIds, search]);

  return (
    <div className="space-y-6 lg:space-y-5">
      <section className="fluent-card flex flex-col gap-4 rounded-xl p-5 lg:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--fb-emerald)]/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--fb-emerald)]">
                <Broadcast size={13} weight="fill" />
                <span>
                  {isCurrentSeason
                    ? `${seasonMeta?.label ?? "2026/27 · Live"}`
                    : `Archive · ${seasonMeta?.label ?? activeSeason}`}
                </span>
              </span>
              {updatedTime && (
                <span className="font-mono-num text-[11px] text-[var(--fb-muted)]">
                  Updated {updatedTime}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight lg:text-2xl">
              {leagueInfo?.name ?? "Matches"}
            </h1>
            <p className="text-[13px] text-[var(--fb-muted)] lg:text-xs">
              Skor realtime, statistik tim, &amp; arsip jadwal musim 2021/22–2026/27.
            </p>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div className="flex-1 sm:flex-initial">
              <SeasonPicker />
            </div>
            <button
              type="button"
              onClick={() => void matchesQuery.refetch()}
              disabled={matchesQuery.isFetching}
              aria-label="Refresh matches"
              className="fluent-control fluent-touch flex h-11 items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold text-[var(--fb-ink)] hover:border-[var(--fb-emerald)]/50 disabled:opacity-60 lg:h-8 lg:px-3 lg:text-xs"
            >
              <ArrowsClockwise
                size={14}
                className={matchesQuery.isFetching ? "animate-spin text-[var(--fb-emerald)]" : ""}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <LeagueSwitcherBar />
      </section>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select match month"
            value={activeMonth}
            onChange={(e) => setActiveMonth(e.target.value)}
            className="fluent-control fluent-input w-full rounded-lg px-3 font-semibold text-[var(--fb-ink)] focus:border-[var(--fb-emerald)] focus:outline-none sm:w-auto"
          >
            {monthOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <div className="fluent-control inline-flex min-h-[44px] items-center rounded-lg p-1 text-sm lg:min-h-0 lg:p-0.5 lg:text-xs">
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
                className={`flex h-9 items-center rounded-md px-3 font-semibold lg:h-7 lg:px-2.5 ${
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
            className={`fluent-touch flex h-11 items-center gap-1.5 rounded-lg border px-3.5 text-sm font-semibold lg:h-8 lg:px-3 lg:text-xs ${
              followedOnly
                ? "border-[var(--fb-emerald)] bg-[var(--fb-emerald)]/15 text-[var(--fb-emerald)]"
                : "fluent-control text-[var(--fb-muted)]"
            }`}
          >
            <Star size={13} weight={followedOnly ? "fill" : "regular"} />
            <span>Followed ({favoriteClubs.length})</span>
          </button>
        </div>

        <div className="relative w-full lg:w-64">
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
            className="fluent-control fluent-input w-full rounded-lg pr-3 pl-9 text-[var(--fb-ink)] placeholder:text-[var(--fb-muted)]/60 focus:border-[var(--fb-emerald)] focus:outline-none"
          />
        </div>
      </div>

      {/* Matches Grid */}
      {matchesQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-3.5 xl:grid-cols-3">
          {SKELETON_MATCHES.map((k) => (
            <div
              key={k}
              className="h-32 animate-pulse rounded-xl border border-[var(--fb-border)] bg-[var(--fb-surface)]"
            />
          ))}
        </div>
      ) : matchesQuery.isError ? (
        <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-6 text-center text-xs text-rose-300">
          Gagal memuat jadwal pertandingan. Periksa koneksi internet Anda.
        </div>
      ) : filtered.length === 0 ? (
        <div className="fluent-card flex flex-col items-center rounded-xl p-10 text-center">
          <ShieldStar size={26} weight="duotone" className="text-[var(--fb-emerald)]" />
          <p className="mt-2 text-sm font-bold">Tidak ada pertandingan untuk filter saat ini.</p>
          <p className="mt-1 text-xs text-[var(--fb-muted)]">
            Coba pilih bulan/musim lain di atas atau reset filter status.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-3.5 xl:grid-cols-3">
          {filtered.map((match, idx) => (
            <MatchBroadcastCard key={match.id} match={match} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
