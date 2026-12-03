# Synthetic UI screenshots

Screenshots in this folder are captures from a real Chromium browser rendering the local portfolio interface. They use deterministic synthetic API fixture responses so screenshots remain repeatable without a local PostgreSQL service. They are not presented as live-database screenshots. No real people or private photographs are used.

The Playwright suite can regenerate them with `SAVE_SCREENSHOTS=1 npm run test:e2e` (PowerShell: `$env:SAVE_SCREENSHOTS='1'; npm run test:e2e`).

- [Admin dashboard](admin-dashboard.png)
- [Youth event ticket](youth-event-ticket.png)
