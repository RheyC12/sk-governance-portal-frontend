# Engineering decisions and limitations

- **No persistent JWT storage:** a page refresh requires login again, avoiding long-lived browser storage of bearer credentials.
- **Server is authoritative:** route visibility improves navigation, while the API enforces role and record ownership.
- **API-driven aggregates:** dashboard counts and chart series come from `/api/dashboard`; an empty response stays visibly empty.
- **Ticket recovery:** registration history returns identifiers and event details only. The youth asks the backend to issue a new token; the old token is invalidated atomically. Attended tickets cannot be reissued.
- **Error shape:** one fetch client unwraps the backend `{error:{code,message,details}}` envelope and handles 401 by clearing the in-memory session.
- **Camera permission:** QR scanning starts only after an explicit user click; manual ticket entry is a fallback.
- **Synthetic-only presentation:** generic text and seeded demo names replace any actual member data or photographs.

## Known limitations

- The frontend currently has no browser automation suite. Unit-level API error, API URL, and role-guard tests run under Node's built-in test runner.
- Live end-to-end usage needs the companion local PostgreSQL API to be running and seeded.
- The camera scanner depends on browser camera permission and a localhost/HTTPS secure context.
- The QR value is displayed only when created or reissued. If the user closes the tab before copying it, they must reissue it.
- No account registration, password reset, token refresh/revocation, upload pipeline, or production deployment is included.
- These repositories are portfolio demos, not certified operational systems.
