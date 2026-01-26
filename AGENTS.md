# Repository Guidelines

## Project Structure & Module Organization
- `src/client/` holds the React UI (Vite + Tailwind).
- `src/server/` hosts the Express API and server-side logic.
- `tests/client/` and `tests/server/` keep UI and API tests separated; `tests/setup.js` wires global test setup.
- `public/` contains static assets served by Vite; `globomantics-asset-bundle/` stores shared training assets.
- `dist/` is the production build output (generated).
- `docs/` and `infra/` provide supplemental docs and infrastructure notes.

## Build, Test, and Development Commands
- `npm run dev` starts both client and server in watch mode.
- `npm run dev:client` runs the Vite dev server.
- `npm run dev:server` runs the Node server with file watching.
- `npm run build` creates a production bundle in `dist/`.
- `npm run preview` serves the production build locally.
- `npm start` runs the server without watch mode.
- `npm run lint` checks `src/` with ESLint.
- `npm test` runs the Vitest suite.

## Coding Style & Naming Conventions
- Indentation: 2 spaces; keep modules in ES module format (`type: module`).
- React components use PascalCase; helpers and utilities use camelCase.
- Use ESLint defaults plus React + Hooks rules; no unused vars (prefix unused args with `_`).
- Avoid upgrading intentionally vulnerable dependencies used for GHAS demos.

## Testing Guidelines
- Framework: Vitest with `@testing-library/*` for client tests and Node environment for server tests.
- Test files live in `tests/**/*.{test,spec}.{js,jsx}` or alongside code in `src/**`.
- Prefer naming patterns like `Dashboard.test.jsx` or `api.spec.js`.
- Coverage is configured with V8 and HTML/JSON/text reporters; see `vitest.config.js`.

## Commit & Pull Request Guidelines
- Commit style follows Conventional Commits (`feat: ...`, `fix: ...`).
- Keep commits focused and descriptive; include test and lint updates when relevant.
- PRs should include a concise summary, link related issues, and call out any demo-impacting changes.
- Run `npm run lint` and `npm test` before opening a PR.
- Keep changes aligned with the training goals; add exam tips using `EXAM TIP (Domain X):` where appropriate.

## Security & Configuration Tips
- Copy `.env.example` to `.env` for local development and keep secrets out of commits.
- This is a teaching artifact; security findings may be intentional for demonstration.
