import { useFootballStore } from "@/presentation/stores/football.store";
import { CheckCircle, Key, X } from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import { useEffect, useState } from "react";

interface ApiSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function ApiSettingsModal({ open, onClose }: ApiSettingsModalProps) {
  const customProviderKey = useFootballStore((s) => s.customProviderKey);
  const setCustomProviderKey = useFootballStore((s) => s.setCustomProviderKey);

  const [draft, setDraft] = useState(customProviderKey);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDraft(useFootballStore.getState().customProviderKey);
      setSavedNotice(null);
    }
  }, [open]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomProviderKey(draft);
    setSavedNotice(
      draft.trim()
        ? "Custom provider key disimpan secara lokal di browser."
        : "Kembali menggunakan ESPN Zero-Key Live Feed.",
    );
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
                    Active Feed: Live Zero-CORS ESPN Soccer API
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
              <div className="rounded-xl border border-[var(--fb-emerald)]/35 bg-[var(--fb-emerald)]/10 p-3 text-xs text-[var(--fb-ink)]">
                Jadwal, skor live, klasemen 6 liga top Eropa, lineups, dan berita aktif otomatis{" "}
                <strong>tanpa memerlukan API Key</strong>.
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="fb-custom-key-input"
                  className="block text-xs font-semibold text-[var(--fb-ink)]"
                >
                  Optional Custom Provider API Key
                </label>
                <input
                  id="fb-custom-key-input"
                  type="password"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Opsional (tersimpan di localStorage browser)"
                  className="h-10 w-full rounded-xl border border-[var(--fb-border)] bg-[var(--fb-bg)] px-3 text-xs text-[var(--fb-ink)] placeholder:text-[var(--fb-muted)]/60 focus:border-[var(--fb-emerald)] focus:outline-none"
                />
              </div>

              {savedNotice && (
                <div className="flex items-center gap-2 rounded-xl border border-[var(--fb-emerald)]/35 bg-[var(--fb-emerald)]/10 px-3 py-2 text-xs text-[var(--fb-emerald)]">
                  <CheckCircle size={15} />
                  <span>{savedNotice}</span>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraft("");
                    setCustomProviderKey("");
                    setSavedNotice("Kembali menggunakan ESPN Zero-Key Live Feed.");
                  }}
                  className="h-9 rounded-xl border border-[var(--fb-border)] px-3.5 text-xs font-semibold text-[var(--fb-muted)] hover:bg-[var(--fb-elevated)]"
                >
                  Clear Key
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-xl bg-[var(--fb-emerald)] px-4 text-xs font-bold text-[var(--fb-emerald-fg)] hover:bg-[var(--fb-emerald-hover)]"
                >
                  Save Key
                </button>
              </div>
            </form>
          </m.dialog>
        </m.div>
      )}
    </AnimatePresence>
  );
}
