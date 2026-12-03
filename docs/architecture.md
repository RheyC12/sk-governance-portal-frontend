# Frontend architecture and API integration

```mermaid
flowchart LR
  User[Admin / staff / youth] --> Routes[React Router]
  Routes --> Guard[Role-aware route guard]
  Guard --> Pages[Dashboard, registry, events, attendance, assistance, profile]
  Pages --> Client[Fetch client]
  Client -->|Bearer JWT in memory| API[Express REST API]
  API --> Errors[Structured {error:{code,message,details}}]
  Errors --> Client
  Client -->|401| Session[Clear memory token and return to login]
  API --> DB[(Synthetic PostgreSQL demo)]
```

## Session flow

1. The login page posts credentials to `/api/auth/login` without an authorization header.
2. The API returns a one-hour JWT and a public account summary. The JWT is kept in a module-scoped in-memory value only.
3. Protected API calls attach that bearer token. Role restrictions are enforced on both the route UI and backend API.
4. Any protected 401 clears the token and user context. Reloading or closing the tab also clears it naturally.

There is no refresh token, browser storage, or client-side authorization substitute.

## API mapping

| Screen/action | Backend endpoint |
| --- | --- |
| Login / current profile | `POST /auth/login`, `GET /me` |
| Admin dashboard charts | `GET /dashboard` |
| Registry search/page | `GET /youth?page=&pageSize=&search=` |
| Event tabs | `GET /events?status=upcoming|past` |
| Create an event | `POST /events` |
| Youth sign-up and QR | `POST /events/:eventId/registrations` |
| Registration list and ticket recovery | `GET /me/registrations`, `POST /events/:eventId/registrations/:registrationId/ticket/reissue` |
| Attendance | `POST /events/:eventId/attendance` |
| Education support | `GET /assistance/programs`, `GET /assistance/applications`, `POST /assistance/programs/:programId/applications` |
| Review/waitlist | `PATCH /assistance/applications/:applicationId/review` |

## Visual system

Navy anchors the civic workspace, with teal for actions and neutral slate surfaces for tables and cards. Lucide icons carry no meaning without text labels. Charts consume API aggregates directly; the frontend has no hardcoded KPI or chart fixture values.
