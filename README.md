# MatchdayDesk — European Football Broadcast Hub (`footballapp-web`)

[![CI & Deploy GitHub Pages](https://github.com/anantyan/footballapp-web/actions/workflows/ci-deploy.yml/badge.svg)](https://github.com/anantyan/footballapp-web/actions/workflows/ci-deploy.yml)

Lightweight **Matchday Broadcast React 19 SPA** with **Adaptive Fluent Design 2 Hybrid** UI (`eng.1` Premier League, `esp.1` LALIGA, `ita.1` Serie A, `ger.1` Bundesliga, `fra.1` Ligue 1, `uefa.champions` UCL), auto-deployed to GitHub Pages.

- **Live App**: https://anantyan.github.io/footballapp-web/
- **Tech Stack**: React 19, Vite, TypeScript (Strict), Tailwind CSS v4, TanStack Router (`HashHistory`) & Query v5, Zustand 5 (`localStorage` persistence), Motion (`LazyMotion`), Phosphor Icons, Biome, Vitest.

## Features
- **Adaptive Fluent Design 2 UI**: Touch-friendly medium targets (`>=44px`, `16px` inputs anti-zoom iOS, `safe-area-inset-bottom`) pada mobile, serta mode compact Windows 11 native (`52px` header, `32px` controls) pada desktop/laptop.
- **Up-to-Date Live 2026/27 & Multi-Season Picker (`2021/22 – 2026/27`)**: Default musim aktif **`2026/27 · Live`** dengan auto-sync 45 detik, tombol Refresh + timestamp update, filter bulan musim (`Aug–May`), sorting prioritas Live → Upcoming → Finished, badge Form W/D/L, serta legenda zona UCL/UEL/Relegation.
- **Dual-Provider Auto-Fallback**: Feed utama ESPN Web API (`site.web.api.espn.com`) untuk musim `2021–2026`, dengan **API-Football v3** (`VITE_API_FOOTBALL_KEY`) sebagai backup otomatis untuk `2022–2024`.

## Konfigurasi & Rotasi API Key
Lihat panduan lengkap di [`docs/API_KEYS.md`](docs/API_KEYS.md) untuk cara memperbarui `VITE_API_FOOTBALL_KEY` di **GitHub Secrets**, CLI `gh`, maupun `.env.local`.

## Local Development
```bash
npm install
cp .env.example .env.local
npm run dev
npm run format && npm run typecheck && npm run check && npm run test && npm run build
```
