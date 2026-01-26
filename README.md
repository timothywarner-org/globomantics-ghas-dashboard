# Globomantics GHAS Dashboard

A **real, non-toy web application** that visualizes GitHub Advanced Security data for its own repository. Built as a teaching artifact for GH-500 certification preparation.

## Dogfooding Architecture

This dashboard practices what it preaches - it monitors **its own security posture**:

```
┌─────────────────────────────────────────────────────────────────┐
│                    SELF-REFERENTIAL DEMO                        │
├─────────────────────────────────────────────────────────────────┤
│  package.json contains intentionally vulnerable dependencies    │
│              ↓                                                  │
│  GHAS detects vulnerabilities → Creates Dependabot alerts       │
│              ↓                                                  │
│  Dashboard API fetches alerts → Displays in React UI            │
│              ↓                                                  │
│  Learners see real CVEs, real PRs, real security data          │
└─────────────────────────────────────────────────────────────────┘
```

## GH-500 Exam Alignment

| Domain | Weight | Dashboard Feature |
|--------|--------|-------------------|
| Domain 1 | 15% | Overall GHAS feature visibility |
| Domain 2 | 15% | (Future: Secret scanning) |
| **Domain 3** | **35%** | **Dependencies, Alerts, Dependency Review** |
| Domain 4 | 25% | CodeQL workflow included |
| Domain 5 | 10% | Best practices in workflows |

## Quick Start

### Prerequisites

- Node.js 20+
- GitHub Personal Access Token with scopes:
  - `repo` (for private repos)
  - `security_events` (for Dependabot alerts)

### Setup

```bash
# Clone the repository
git clone https://github.com/timothywarner-org/globomantics-ghas-dashboard.git
cd globomantics-ghas-dashboard

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env and add your GITHUB_TOKEN

# Start development server
npm run dev
```

The app will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## Intentional Vulnerabilities

This repository includes **pinned vulnerable dependencies** for educational purposes:

| Package | Version | CVE | Severity |
|---------|---------|-----|----------|
| lodash | 4.17.20 | CVE-2021-23337 | High |
| axios | 0.21.1 | CVE-2021-3749 | High |
| node-fetch | 2.6.1 | CVE-2022-0235 | High |
| minimist | 1.2.5 | CVE-2021-44906 | Critical |
| tar | 4.4.13 | CVE-2021-32803 | High |

> **Warning**: Do not use these dependency versions in production! They exist solely to trigger GHAS features for demonstration.

## Project Structure

```
globomantics-ghas-dashboard/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                 # Build/test pipeline
│   │   ├── dependency-review.yml  # Blocks PRs with new vulns
│   │   └── codeql.yml            # JavaScript security scanning
│   └── dependabot.yml            # Automated updates config
├── src/
│   ├── client/                   # React frontend (Vite)
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   └── api/
│   └── server/                   # Express backend
│       ├── routes/               # API endpoints
│       ├── github/               # Octokit client
│       └── middleware/
├── package.json                  # Includes vulnerable deps
└── README.md
```

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/repo` | Repository metadata and GHAS status |
| `GET /api/alerts` | Dependabot alerts with severity breakdown |
| `GET /api/dependencies` | Parsed dependencies with vulnerability correlation |
| `GET /api/pull-requests` | PRs with dependency changes and review status |

## GitHub Actions Workflows

### Dependency Review (`dependency-review.yml`)

Runs on every PR to block introduction of new vulnerabilities:

```yaml
- uses: actions/dependency-review-action@v4
  with:
    fail-on-severity: high
    deny-licenses: GPL-3.0, AGPL-3.0
    comment-summary-in-pr: always
```

### CodeQL Analysis (`codeql.yml`)

Scans JavaScript/TypeScript for security vulnerabilities:

```yaml
- uses: github/codeql-action/init@v3
  with:
    languages: javascript-typescript
    queries: security-extended
```

### Dependabot (`dependabot.yml`)

Automated dependency updates with grouping:

```yaml
updates:
  - package-ecosystem: "npm"
    schedule:
      interval: "daily"
    groups:
      production-minor-patch:
        dependency-type: "production"
        update-types: ["minor", "patch"]
```

## Teaching Narrative

This dashboard enables demonstration of:

1. **Dependency Graph**: How GitHub tracks direct and transitive dependencies
2. **Dependabot Alerts**: Real-time vulnerability notifications
3. **Dependency Review**: Blocking PRs that introduce vulnerabilities
4. **Dependabot Security Updates**: Automated fix PRs
5. **CodeQL Analysis**: Semantic code scanning for security issues

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GITHUB_TOKEN` | Yes | - | GitHub PAT with `repo` and `security_events` scopes |
| `GITHUB_OWNER` | No | `timothywarner-org` | Repository owner |
| `GITHUB_REPO` | No | `globomantics-ghas-dashboard` | Repository name |
| `PORT` | No | `3001` | Backend server port |
| `CACHE_TTL` | No | `300000` | API cache TTL in milliseconds |

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

## Contributing

This is a teaching artifact for Pluralsight courses. Issues and PRs welcome for:

- Bug fixes
- Documentation improvements
- Additional GHAS feature demonstrations

## License

MIT - See [LICENSE](LICENSE) for details.

---

**Built for [GH-500: GitHub Advanced Security Certification](https://resources.github.com/learn/certifications/) preparation**

*Globomantics Robotics - Platform Engineering Division*
