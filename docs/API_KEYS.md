# Panduan Penggantian API Key — MatchdayDesk (`footballapp-web`)

Aplikasi ini menggunakan **dual-provider otomatis** tanpa tombol atau modal API di UI:

1. **Primary (`ESPN Web API` — `site.web.api.espn.com`)**: aktif langsung untuk seluruh musim **`2021/22` hingga `2026/27 (Live)`** tanpa batas kuota harian — menyediakan jadwal bulanan, klasemen realtime, klub, match center, dan berita Eropa.
2. **Automatic Backup (`VITE_API_FOOTBALL_KEY`)**: apabila secret/env key API-Football v3 (`api-sports.io`) diset saat build, aplikasi menyimpannya sebagai backup otomatis untuk musim `2022–2024` dan Match Detail apabila feed utama gagal.

---

## 1. Mengganti Key Backup via GitHub Actions Secrets (Produksi / GitHub Pages)

Saat Anda merotasi key API-Football dalam 7 hari ke depan:

### A. Melalui GitHub Web UI
1. Buka repositori `anantyan/footballapp-web` di GitHub.
2. Masuk ke **Settings** → **Secrets and variables** → **Actions**.
3. Klik ikon edit pada secret **`VITE_API_FOOTBALL_KEY`** (atau **New repository secret**).
4. Tempelkan API key baru Anda dari dashboard API-Sports, lalu klik **Update secret**.
5. Buka tab **Actions** → pilih **CI & Deploy GitHub Pages** → klik **Run workflow** (`main`) untuk build ulang GitHub Pages.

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
# Edit VITE_API_FOOTBALL_KEY di .env.local jika ingin mengaktifkan key backup lokal
npm run dev
```
