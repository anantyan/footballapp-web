import { verifyApiFootballKey } from "@/infrastructure/api/api-football.api";
import { type FootballDataSource, useFootballStore } from "@/presentation/stores/football.store";
import { CheckCircle, Key, WarningCircle, X } from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import { useEffect, useState } from "react";

interface ApiSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function ApiSettingsModal({ open, onClose }: ApiSettingsModalProps) {
  const customProviderKey = useFootballStore((s) => s.customProviderKey);
  const dataSource = useFootballStore((s) => s.dataSource);
  const apiFootballSeason = useFootballStore((s) => s.apiFootballSeason);
  const setCustomProviderKey = useFootballStore((s) => s.setCustomProviderKey);
  const setDataSource = useFootballStore((s) => s.setDataSource);
  const setApiFootballSeason = useFootballStore((s) => s.setApiFootballSeason);

  const [draft, setDraft] = useState(customProviderKey);
  const [draftSource, setDraftSource] = useState<FootballDataSource>(dataSource);
  const [draftSeason, setDraftSeason] = useState(apiFootballSeason);
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; message: string } | null>(null);

  useEffect(() => {
    if (open) {
      const s = useFootballStore.getState();
      setDraft(s.customProviderKey);
      setDraftSource(s.dataSource);
      setDraftSeason(s.apiFootballSeason);
      setFeedback(null);
    }
  }, [open]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) {
      setCustomProviderKey("");
      setDataSource("espn");
      setDraftSource("espn");
      setFeedback({
        kind: "ok",
        message: "Menggunakan ESPN Zero-Key Live Feed secara default.",
      });
      return;
    }

    setChecking(true);
    setFeedback(null);
    try {
      const status = await verifyApiFootballKey(cleaned);
      setCustomProviderKey(cleaned);
      setDataSource(draftSource);
      setApiFootballSeason(draftSeason);
      setFeedback({
        kind: "ok",
        message: `API-Football v3 terverifikasi (Plan: ${status.plan} · ${status.current}/${status.limitDay} req/hari).`,
      });
    } catch (err) {
      setFeedback({
        kind: "err",
        message:
          err instanceof Error
            ? `Verifikasi gagal: ${err.message}`
            : "Gagal memverifikasi key API-Football.",
      });
    } finally {
      setChecking(false);
    }
  };

  const handleClear = () => {
    setDraft("");
    setDraftSource("espn");
    setCustomProviderKey("");
    setDataSource("espn");
    setFeedback({ kind: "ok", message: "Key dihapus. Kembali ke ESPN Zero-Key Live Feed." });
  };

  return (
    <AnimatePresence>
      {open && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <m.dialog
            open
            aria-labelledby="fb-settings-title"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="static w-full max-w-md rounded-2xl border border-[var(--fb-border)] bg-[var(--fb-surface)] p-6 text-[var(--fb-ink)] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--fb-emerald)]/15 text-[var(--fb-emerald)]">
                  <Key size={18} weight="duotone" />
                </span>
                <div>
                  <h2 id="fb-settings-title" className="text-sm font-bold">
                    Football Data Source &amp; API Key
                  </h2>
                  <p className="text-xs text-[var(--fb-muted)]">
                    Active Source:{" "}
                    <span className="font-semibold text-[var(--fb-ink)]">
                      {dataSource === "api-football" && customProviderKey
                        ? `API-Football v3 (${apiFootballSeason})`
                        : "ESPN Zero-Key Live"}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close football data settings"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--fb-muted)] hover:bg-[var(--fb-elevated)]"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="fb-source-select"
                    className="block text-xs font-semibold text-[var(--fb-ink)]"
                  >
                    Data Source
                  </label>
                  <select
                    id="fb-source-select"
                    value={draftSource}
                    onChange={(e) => setDraftSource(e.target.value as FootballDataSource)}
                    className="h-10 w-full rounded-xl border border-[var(--fb-border)] bg-[var(--fb-bg)] px-2.5 text-xs text-[var(--fb-ink)] focus:border-[var(--fb-emerald)] focus:outline-none"
                  >
                    <option value="espn">ESPN Live (Free Unlimited)</option>
                    <option value="api-football">API-Football v3 (api-sports.io)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="fb-season-select"
                    className="block text-xs font-semibold text-[var(--fb-ink)]"
                  >
                    API-Football Season
                  </label>
                  <select
                    id="fb-season-select"
                    value={draftSeason}
                    onChange={(e) => setDraftSeason(Number(e.target.value))}
                    className="h-10 w-full rounded-xl border border-[var(--fb-border)] bg-[var(--fb-bg)] px-2.5 text-xs text-[var(--fb-ink)] focus:border-[var(--fb-emerald)] focus:outline-none"
                  >
                    <option value={2024}>2024 (Free Plan)</option>
                    <option value={2025}>2025</option>
                    <option value={2026}>2026</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="fb-custom-key-input"
                  className="block text-xs font-semibold text-[var(--fb-ink)]"
                >
                  API-Football v3 Key (api-sports.io)
                </label>
                <input
                  id="fb-custom-key-input"
                  type="password"
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    if (e.target.value.trim().length > 0 && draftSource === "espn") {
                      setDraftSource("api-football");
                    }
                  }}
                  placeholder="Kosongkan untuk ESPN Live tanpa key"
                  className="h-10 w-full rounded-xl border border-[var(--fb-border)] bg-[var(--fb-bg)] px-3 text-xs text-[var(--fb-ink)] placeholder:text-[var(--fb-muted)]/60 focus:border-[var(--fb-emerald)] focus:outline-none"
                />
                <p className="text-[11px] text-[var(--fb-muted)]">
                  Tersimpan aman di <code className="font-mono-num">localStorage</code> browser
                  Anda.
                </p>
              </div>

              {feedback && (
                <div
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                    feedback.kind === "ok"
                      ? "border-[var(--fb-emerald)]/35 bg-[var(--fb-emerald)]/10 text-[var(--fb-emerald)]"
                      : "border-rose-500/35 bg-rose-500/10 text-rose-300"
                  }`}
                >
                  {feedback.kind === "ok" ? (
                    <CheckCircle size={15} className="shrink-0" />
                  ) : (
                    <WarningCircle size={15} className="shrink-0" />
                  )}
                  <span>{feedback.message}</span>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleClear}
                  className="h-9 rounded-xl border border-[var(--fb-border)] px-3.5 text-xs font-semibold text-[var(--fb-muted)] hover:bg-[var(--fb-elevated)]"
                >
                  Clear Key
                </button>
                <button
                  type="submit"
                  disabled={checking}
                  className="h-9 rounded-xl bg-[var(--fb-emerald)] px-4 text-xs font-bold text-[var(--fb-emerald-fg)] hover:bg-[var(--fb-emerald-hover)] disabled:opacity-60"
                >
                  {checking ? "Verifying..." : "Verify & Save"}
                </button>
              </div>
            </form>
          </m.dialog>
        </m.div>
      )}
    </AnimatePresence>
  );
}
