# Panduan Penggantian API Key — MatchdayDesk (`footballapp-web`)

Aplikasi ini menggunakan **dual-provider otomatis** tanpa tombol atau modal API di UI:

1. **Primary (`VITE_API_FOOTBALL_KEY`)**: jika secret/env key API-Football v3 (`api-sports.io`) diset saat build, aplikasi otomatis memakainya (default musim `2024`, dapat diubah via `VITE_API_FOOTBALL_SEASON`).
2. **Automatic Fallback (`ESPN Live`)**: jika key belum diset, kuota Free Plan (100 request/hari) habis, atau terjadi error autentikasi, aplikasi otomatis beralih mulus ke feed ESPN Live (`site.web.api.espn.com`) tanpa error di layar.
3. **Berita (`News`)**: selalu diambil dari ESPN Live (API-Football tidak menyediakan feed berita).

---

## 1. Mengganti Key via GitHub Actions Secrets (Produksi / GitHub Pages)

Saat Anda merotasi key API-Football dalam 7 hari ke depan:

### A. Melalui GitHub Web UI
1. Buka repositori `anantyan/footballapp-web` di GitHub.
2. Masuk ke **Settings** → **Secrets and variables** → **Actions**.
3. Klik ikon edit pada secret **`VITE_API_FOOTBALL_KEY`** (atau **New repository secret**).
4. Tempelkan API key baru Anda dari dashboard API-Sports, lalu klik **Update secret**.
5. *(Opsional)* Jika akun Anda memakai plan berbayar dan ingin mengganti musim (misal `2025` atau `2026`), buat Repository **Variable** (`Variables` tab) bernama `VITE_API_FOOTBALL_SEASON`.
6. Buka tab **Actions** → pilih **CI & Deploy GitHub Pages** → klik **Run workflow** (`main`) untuk build ulang GitHub Pages.

### B. Melalui GitHub CLI (`gh`)
```bash
echo "API_FOOTBALL_KEY_BARU" | gh secret set VITE_API_FOOTBALL_KEY --repo anantyan/footballapp-web
gh workflow run ci-deploy.yml --repo anantyan/footballapp-web
```

---

## 2. Pengembangan Lokal (`.env.local`)

File `.env.local` otomatis diabaikan oleh `.gitignore`:

```bash
cp .env.example .env.local
# Edit VITE_API_FOOTBALL_KEY dan VITE_API_FOOTBALL_SEASON di .env.local
npm run dev
```
