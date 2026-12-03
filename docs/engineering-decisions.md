# Engineering decisions and limitations

- **No persistent JWT storage:** a page refresh requires login again, avoiding long-lived browser storage of bearer credentials.
- **Server is authoritative:** route visibility improves navigation, while the API enforces role and record ownership.
- **API-driven aggregates:** dashboard counts and chart series come from `/api/dashboard`; an empty response stays visibly empty.
- **Ticket recovery:** registration history returns identifiers and event details only. The youth asks the backend to issue a new token; the old token is invalidated atomically. Attended tickets cannot be reissued.
- **Error shape:** one fetch client unwraps the backend `{error:{code,message,details}}` envelope and handles 401 by clearing the in-memory session.
- **Camera permission:** QR scanning starts only after an explicit user click; manual ticket entry is a fallback.
- **Synthetic-only presentation:** generic text and seeded demo names replace any actual member data or photographs.

## Known limitations

- The current Playwright suite uses deterministic synthetic API fixtures; it does not claim live integration coverage.
- A no-mock cross-repository live browser suite and disposable PostgreSQL workflow are implemented. GitHub skips the integration job until a fine-grained read-only Actions secret can check out the private backend. That secret is not configured, and Docker is unavailable locally, so the React-to-Express-to-PostgreSQL browser scenario remains unverified.
- The camera scanner depends on browser camera permission and a localhost/HTTPS secure context.
- The QR value is displayed only when created or reissued. If the user closes the tab before copying it, they must reissue it.
- No account registration, password reset, token refresh/revocation, upload pipeline, or production deployment is included.
- These repositories are portfolio demos, not certified operational systems.
