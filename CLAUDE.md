# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Globomantics GHAS Dashboard is a full-stack React/Express application that visualizes GitHub Advanced Security (GHAS) data. It's a teaching artifact for GH-500 certification prep courses that practices "dogfooding" - monitoring its own security posture by intentionally including vulnerable dependencies to trigger real GHAS alerts.

## Commands

```bash
npm run dev              # Start both frontend (5173) and backend (3001) concurrently
npm run dev:client       # Start React dev server only (Vite)
npm run dev:server       # Start Express server only (with --watch)
npm run build            # Build React for production (outputs to dist/)
npm run lint             # Run ESLint on src/
npm run test             # Run Vitest
npm test -- --run        # Run tests once (CI mode)
```

## Architecture

```
Frontend (React/Vite:5173)  →  /api proxy  →  Backend (Express:3001)  →  GitHub API (Octokit)
    ↓                                              ↓
React Query hooks                           5-min cache middleware
(useAlerts, useRepo, etc.)                  (in-memory TTL)
```

**Frontend** (`src/client/`): React 18 + Vite, TanStack React Query for data fetching, Tailwind CSS for styling, Recharts for visualizations.

**Backend** (`src/server/`): Express with Helmet (security headers), CORS, rate limiting (100 req/15 min). Octokit singleton for GitHub API. Routes: `/api/repo`, `/api/alerts`, `/api/dependencies`, `/api/pull-requests`.

## Key Patterns

- **Singleton GitHub client**: `src/server/github/client.js` - reused across requests
- **API client with error handling**: `src/client/api/client.js` - APIError class with typed codes
- **Custom React Query hooks**: `src/client/hooks/` - one hook per endpoint
- **Environment config validation**: `src/server/config.js` - centralized env handling

## Environment Setup

Requires `.env` with:
```
GITHUB_TOKEN=<PAT with repo + security_events scopes>
```

Optional: `GITHUB_OWNER`, `GITHUB_REPO`, `PORT` (3001), `CACHE_TTL` (300000ms)

## GitHub Actions

- `ci.yml`: Build/test pipeline on push/PR to main
- `dependency-review.yml`: Blocks PRs introducing high/critical vulns
- `codeql.yml`: JavaScript security analysis with security-extended queries
- `dependabot.yml`: Daily npm updates, grouped by production/dev

## Intentional Vulnerabilities

Package.json includes pinned vulnerable packages for educational purposes (lodash 4.17.20, axios 0.21.1, minimist 1.2.5, etc.). These trigger real Dependabot alerts that the dashboard displays.

## Adding Features

**New page**: Create in `src/client/pages/`, add route in `App.jsx`, add nav link in `Sidebar.jsx`, create hook in `src/client/hooks/` if needed.

**New API endpoint**: Create route file in `src/server/routes/`, mount in `routes/index.js`, use `getGitHubClient()` for API calls.

## Globomantics Brand

Brand assets in `globomantics-asset-bundle/`. Tailwind config uses these colors:
- **Primary teal**: `#51B5B1` (`globo-primary`)
- **Light cyan accent**: `#BDFEF2` (`globo-accent`)
- **Dark background**: `#212121` (`globo-dark`)
- **Font**: Open Sans (loaded from `public/fonts/`)

Severity colors are colorblind-friendly and separate from brand colors.

## Debug Tips

- Check `/api/health` endpoint first
- Dev-only endpoints: `GET /api/cache/stats`, `POST /api/cache/clear`
- Token needs `repo` + `security_events` scopes

## Author

Tim Warner - tim@techtrainertim.com (Pluralsight)
