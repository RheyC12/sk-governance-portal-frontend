# SK Governance Portal | Frontend engineering samples

**Rhey Christian S. Verunque** · [Portfolio](https://rheyverunque-portfolio.vercel.app/) · [Backend samples](https://github.com/RheyC12/sk-governance-portal-backend)

## Project overview

The original SK Sta. Rosa II Digital Youth & Governance System is a full-stack civic application designed to support 563 registered youth. It includes event registration, QR attendance, youth services, educational assistance, administrative dashboards, and budget transparency.

This repository is a curated portfolio edition: selected frontend business-logic modules from the private operational application, with condensed regression tests. It does **not** include the full React interface, real user data, production service configuration, or access to the operational portal. The samples run offline and require no API keys or accounts.

## Original application stack

React 19 · JavaScript · Vite 8 · React Router 7 · Tailwind CSS · REST APIs · Recharts · Vercel

## Engineering highlights

| Sample | What it demonstrates |
| --- | --- |
| `src/components/layout/authGuard.js` | Pure, testable role-aware route decisions and loading-state handling |
| `src/lib/apiError.js` | Consistent error contract, HTTP status preservation, and safe fallbacks |
| `*.test.js` | Regression tests using Node's built-in test runner and synthetic inputs |

The route guard controls presentation only: server-side authorization remains essential. The error helper separates HTTP status from application-specific status and avoids surfacing non-JSON infrastructure error bodies.

## Architecture of the original project

```mermaid
flowchart LR
  U[Youth and staff] --> R[React UI]
  R --> A[Auth context and route guards]
  R --> H[API client and feature hooks]
  A --> H
  H -->|REST / JSON| B[Express API]
  B --> D[(PostgreSQL)]
```

## Run the samples

Prerequisite: Node.js 22 or newer. There are no external dependencies.

```sh
npm test
```

The curated suite contains 11 regression tests. See the Actions tab for remote CI results, when available.

## Scope and confidentiality

The operational source repositories remain private. This edition excludes constituent records, credentials, production URLs, photographs, and deployment configuration. It is a source-code showcase, not a deployable version of the full application. No open-source license is granted by this README; contact the author for reuse permissions.
