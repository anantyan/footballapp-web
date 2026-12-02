import { AVAILABLE_SEASONS } from "@/domain/entities/football.entity";
import { useFootballStore } from "@/presentation/stores/football.store";
import { CalendarBlank } from "@phosphor-icons/react";

export function SeasonPicker() {
  const activeSeason = useFootballStore((s) => s.activeSeason);
  const setActiveSeason = useFootballStore((s) => s.setActiveSeason);

  return (
    <div className="relative inline-flex items-center">
      <CalendarBlank
        size={15}
        weight="duotone"
        className="pointer-events-none absolute left-3 text-[var(--fb-emerald)] lg:left-2.5"
      />
      <select
        aria-label="Select football season"
        value={activeSeason}
        onChange={(e) => setActiveSeason(Number(e.target.value))}
        className="fluent-control fluent-input w-full rounded-lg pr-3 pl-9 font-semibold text-[var(--fb-ink)] focus:border-[var(--fb-emerald)] focus:outline-none sm:w-auto lg:pl-8"
      >
        {AVAILABLE_SEASONS.map((s) => (
          <option key={s.year} value={s.year}>
            {s.label}
          </option>
        ))}
      </select>
    </div>
  );
}

const FORM_SLOTS = ["f1", "f2", "f3", "f4", "f5"] as const;

export function FormBadges({ form }: { form: string }) {
  const letters = form.trim().toUpperCase().slice(-5).split("");
  if (letters.length === 0) return null;

  return (
    <div className="hidden items-center gap-0.5 sm:inline-flex" aria-label={`Form ${form}`}>
      {letters.map((ch, idx) => {
        const cls =
          ch === "W"
            ? "bg-emerald-500/20 text-emerald-400"
            : ch === "D"
              ? "bg-amber-500/20 text-amber-400"
              : "bg-rose-500/20 text-rose-400";
        return (
          <span
            key={FORM_SLOTS[idx]}
            className={`font-mono-num inline-flex h-4 w-4 items-center justify-center rounded text-[9px] font-bold ${cls}`}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
}
