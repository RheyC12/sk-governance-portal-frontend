# SK Governance Portal · Synthetic Portfolio Demo

[![Frontend CI](https://github.com/RheyC12/sk-governance-portal-frontend/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/RheyC12/sk-governance-portal-frontend/actions/workflows/tests.yml)

**Rhey Christian S. Verunque** · [Portfolio](https://rheyverunque-portfolio.vercel.app/) · [Backend API](https://github.com/RheyC12/sk-governance-portal-backend)

A responsive civic governance dashboard built with React, Vite, Tailwind CSS, React Router, Recharts, and Lucide. It calls the companion Express API and displays only data returned by that API. This is a synthetic reconstruction of workflows from an operational civic governance application; it is independently implemented for a local portfolio demo and is not connected to the live system. Every seeded name, reference, account, statement, and event is fictional.

> This is a local portfolio demonstration, not a live public service. Do not enter real personal information.

## Features

- Demo login with Administrator, Staff, and Youth roles; tokens remain in memory and clear on logout or tab close.
- Admin/staff dashboard with KPI cards, participation chart, and application status chart from `/api/dashboard`.
- Search and pagination for the synthetic youth registry.
- Upcoming and past event listing; staff event creation; youth event registration, QR display, and ownership-checked ticket recovery.
- Camera QR scanning (permission is requested only after the user starts the scanner) and manual attendance token entry.
- Youth education assistance applications; staff review, status counts, and waitlist order.
- User profile, sign out, API error states, loading states, and mobile navigation.

## Local setup

Use the companion backend from [sk-governance-portal-backend](https://github.com/RheyC12/sk-governance-portal-backend). Follow its local PostgreSQL, migration, and seed instructions first. Then run this repository:

```sh
npm ci
npm run dev
```

Open `http://localhost:5173`. The default API URL is `http://localhost:4000/api`; override it with `VITE_API_URL` in a local `.env` if needed. `.env.example` contains the safe local default. Keep the backend bound to `127.0.0.1` unless you intentionally configure a trusted isolated network.

Demo password for all accounts: `Demo-Only-Change-Me-2026!`

| Role | Email | Main workflows |
| --- | --- | --- |
| Administrator | `admin@example.test` | Dashboard, youth registry, event creation, attendance, assistance review |
| Staff | `staff@example.test` | Dashboard, youth registry, event creation, attendance, assistance review |
| Youth | `youth.one@example.test` | Events, QR passes, profile, education applications |

Other synthetic youth accounts are `youth.two@example.test`, `youth.three@example.test`, and `youth.four@example.test`.

## Verification

```sh
npm test
npm run lint
npm run build
npm run test:e2e
npm audit
```

GitHub Actions runs regression tests, lint, production build, dependency audit, and Playwright browser tests on Node.js 22 and Chromium. `npm run test:e2e` uses deterministic synthetic API fixtures; it is not live integration coverage. `npm run test:e2e:integration` runs a separate no-mock browser suite against the React app, Express API, and disposable PostgreSQL. Its workflow requires the fine-grained read-only frontend repository secret `PORTFOLIO_BACKEND_READ_TOKEN` (Contents: read, backend repository only). The secret is now configured; the live workflow run after this revision will provide the result. Do not paste tokens into chat or commit them. The backend repository separately runs real PostgreSQL API integration tests.

Latest verified feature-branch results: **17/17 unit tests** and **3/3 fixture-based Playwright tests** passed; lint, production build, and audit passed with **0 vulnerabilities**. The live cross-repository suite now includes actual JWT expiration in a separate 5-second-token server phase; its execution result will be recorded after CI completes.

## Documentation and screenshots

- [Architecture and integration](docs/architecture.md)
- [Engineering decisions and limitations](docs/engineering-decisions.md)
- [Synthetic screenshots](docs/screenshots/README.md)
- [Backend reliability case study](https://github.com/RheyC12/sk-governance-portal-backend/blob/main/docs/reliability-case-study.md)
- [Backend API contract](https://github.com/RheyC12/sk-governance-portal-backend/blob/main/docs/api.md)

The companion backend contract documents roles, pagination, event filters, QR ticket reissue, assistance waitlisting, and the shared nested JSON error format.

The live cross-repository CI job checks out reviewed backend commit `d9167e653500882809ea51b7cc1caaf5e9234aa4` for reproducible integration tests. Update that pin only when reviewing a corresponding backend change.

## Privacy and limits

No constituent information, production API URL, private photograph, or real account is used. The application never stores JWTs in localStorage or sessionStorage. A 401 response clears the in-memory session and redirects the user to login. There is no fake refresh-token flow.

The camera scanner requires browser camera permission and a secure context (localhost is allowed). Manual ticket entry remains available. Password recovery, self-registration, uploads, deployable production configuration, and persistent ticket-token recovery are out of scope. A recovered ticket is a newly issued QR; the previous QR is invalidated by the API.

No open-source license is granted by this README; contact the author for reuse permissions.
