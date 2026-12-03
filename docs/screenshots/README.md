# Synthetic UI screenshots

Screenshots in this folder are captures from Chromium rendering the local portfolio interface against deterministic synthetic API fixture responses. They are not live-database screenshots. The youth ticket image has its QR value replaced with an inactive placeholder so no bearer token is published. No real people or private photographs are used.

The Playwright suite can regenerate the UI captures with `SAVE_SCREENSHOTS=1 npm run test:e2e` (PowerShell: `$env:SAVE_SCREENSHOTS='1'; npm run test:e2e`). Reapply the inactive QR placeholder before committing a regenerated youth ticket screenshot.

- [Admin dashboard](admin-dashboard.png)
- [Youth event ticket](youth-event-ticket.png)
