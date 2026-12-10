# Portfolio

The bilingual (English and Spanish) portfolio site of 2High2Work, covering game development (Unity/C#), web development and QA automation. It is deployed on Vercel at <https://www.2high2.work>.

The site is being rebuilt in phases. The plan, its status tracker and its decisions are in [`docs/REVAMP_PLAN.md`](docs/REVAMP_PLAN.md). Read it before changing anything.

## Stack (current)

- React 19, Vite 7 and Tailwind CSS 4, built into a single HTML file with `vite-plugin-singlefile`
- Contact form back end: a Vercel Function in `api/contact.ts`, plus an Express server in `server.js` for running outside Vercel. Both send mail over SMTP with nodemailer.
- Tests: Playwright with axe-core, Lighthouse CI and html-validate (Phase 0 adds the baseline capture; later phases add gates)

## Requirements

- Node.js 24 (see `.nvmrc`) and npm
- For end-to-end tests: `npx playwright install --with-deps chromium`

## Scripts

| Command | What it does |
|---|---|
| `npm ci` | Install the exact dependency versions from `package-lock.json` |
| `npm run dev` | Start Vite on <http://localhost:5173>. Requests to `/api` are proxied to <http://localhost:3000>. |
| `npm run build` | Build to `dist/` (`dist/index.html` with all JS and CSS inlined, plus `dist/images`) |
| `npm run preview` | Serve the production build with Vite |
| `npm run serve` | Run the Express server on port 3000. It needs a built `dist/` and the SMTP variables below to send mail. |
| `npm run start` | `build`, then `serve` |
| `npm run typecheck` | Type-check with `tsc` |
| `npm run test:e2e` | Run the Playwright tests |
| `npm run lhci` | Run Lighthouse CI (configured in a later phase) |

The Phase 0 baseline (screenshots, axe and Lighthouse results) and the commands that reproduce it are documented in [`docs/baseline/BASELINE.md`](docs/baseline/BASELINE.md).

## Environment variables

Copy `.env.example` to `.env` for local use. On Vercel, set them in the project settings. Never commit real values.

| Name | Used for |
|---|---|
| `SMTP_HOST` | SMTP server host name |
| `SMTP_PORT` | SMTP server port |
| `SMTP_SECURE` | `true` to use TLS from the start of the connection |
| `SMTP_USER` | SMTP user name |
| `SMTP_PASS` | SMTP password |
| `EMAIL_FROM` | Sender address of contact emails |
| `PORT` | Port for the Express server (default 3000) |

## Continuous integration

`.github/workflows/ci.yml` runs `npm ci`, `npm run typecheck` and `npm run build` on every pull request and on every push to `main`. Dependabot proposes npm and GitHub Actions updates weekly.

## Deployment

Vercel builds and deploys every push to `main` to production. Work happens on `revamp/phase-<n>-<slug>` branches and reaches `main` only through a reviewed pull request.
