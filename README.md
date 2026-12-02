# MatchdayDesk — European Football Broadcast Hub (`footballapp-web`)

[![CI & Deploy GitHub Pages](https://github.com/anantyan/footballapp-web/actions/workflows/ci-deploy.yml/badge.svg)](https://github.com/anantyan/footballapp-web/actions/workflows/ci-deploy.yml)

Lightweight **Matchday Broadcast React 19 SPA** with **Fluent Design 2 Hybrid** UI (`eng.1` Premier League, `esp.1` LALIGA, `ita.1` Serie A, `ger.1` Bundesliga, `fra.1` Ligue 1, `uefa.champions` UCL), auto-deployed to GitHub Pages.

- **Live App**: https://anantyan.github.io/footballapp-web/
- **Tech Stack**: React 19, Vite, TypeScript (Strict), Tailwind CSS v4, TanStack Router (`HashHistory`) & Query v5, Zustand 5 (`localStorage` persistence), Motion (`LazyMotion`), Phosphor Icons, Biome, Vitest.

## Features
- **Fluent Design 2 Hybrid UI**: Acrylic translucent navigation bar, crisp surface cards with hairline specular highlights, active 3px emerald indicator bar, and consistent 4px/8px spacing rhythm.
- **Dual-Provider Auto-Fallback**: Otomatis memakai **API-Football v3** saat secret `VITE_API_FOOTBALL_KEY` diset saat build, dan beralih mulus ke **ESPN Live** (`site.web.api.espn.com`) apabila kuota habis atau key belum diset.
- **Live Matchday Scoreboard & Filter**: Filter `All / Live / Upcoming / Finished` + club search + Followed Clubs filter.
- **Standings Table**: Tabular numerals (`font-mono-num`) with qualification/relegation zone markers & 1-click club star follow.
- **Match Center Detail**: Comparative team stats bars, chronological key events timeline, and squad rosters.

## Konfigurasi & Rotasi API Key
Lihat panduan lengkap di [`docs/API_KEYS.md`](docs/API_KEYS.md) untuk cara memperbarui `VITE_API_FOOTBALL_KEY` di **GitHub Secrets**, CLI `gh`, maupun `.env.local`.

## Local Development
```bash
npm install
cp .env.example .env.local
npm run dev
npm run format && npm run typecheck && npm run check && npm run test && npm run build
```
