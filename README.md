# MatchdayDesk — European Football Broadcast Hub (`footballapp-web`)

[![CI & Deploy GitHub Pages](https://github.com/anantyan/footballapp-web/actions/workflows/ci-deploy.yml/badge.svg)](https://github.com/anantyan/footballapp-web/actions/workflows/ci-deploy.yml)

Lightweight **Matchday Broadcast React 19 SPA** powered by zero-CORS live European soccer feeds (`eng.1` Premier League, `esp.1` LALIGA, `ita.1` Serie A, `ger.1` Bundesliga, `fra.1` Ligue 1, `uefa.champions` UCL), auto-deployed to GitHub Pages.

- **Live App**: https://anantyan.github.io/footballapp-web/
- **Tech Stack**: React 19, Vite, TypeScript (Strict), Tailwind CSS v4, TanStack Router (`HashHistory`) & Query v5, Zustand 5 (`localStorage` persistence), Motion (`LazyMotion`), Phosphor Icons, Biome, Vitest.

## Features
- **Live Matchday Scoreboard & Filter**: Filter `All / Live / Upcoming / Finished` + club search + Followed Clubs filter.
- **Standings Table**: Tabular numerals (`font-mono-num`) with qualification/relegation zone markers & 1-click club star follow.
- **Match Center Detail**: Comparative team stats bars, chronological key events timeline, and squad rosters.
- **Dark Broadcast & Light Mode + API Source Settings**: Instant theme toggle and optional custom API key storage.

## Local Development
```bash
npm install
npm run dev
npm run format && npm run typecheck && npm run check && npm run test && npm run build
```
