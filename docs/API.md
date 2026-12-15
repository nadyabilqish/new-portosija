# Frontend ↔ API contract

The frontend talks to the backend through a single service module:
`src/services/api.ts`. Nothing in the UI calls `fetch` directly.

The service layer runs in **mock mode by default** so the interface can be used
without a backend. Every function has a real HTTP branch that follows the
contract below.

## Configuration

Create `.env.local` (or `.env`) at the repository root:

```bash
VITE_API_URL=http://localhost:8000/api
VITE_USE_MOCK=true
```

| Variable | Default | Meaning |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:8000/api` | Base URL for every REST call. |
| `VITE_USE_MOCK` | `true` | Any value other than the exact string `false` keeps mock mode on. |

With `VITE_USE_MOCK=false`, the same feature set is expected from the backend.
No mock code runs, and requests are sent to `VITE_API_URL`.

## Conventions

- All request and response bodies are JSON (`Content-Type: application/json`).
- Authenticated requests send `Authorization: Bearer <token>`.
  The token is stored in `localStorage` under `sija:token`.
- Successful responses return the resource (or `204 No Content` for actions
  that return nothing).
- Failed responses use a non-2xx status and this body:

```json
{ "message": "Human readable explanation", "field": "email" }
```

`field` is optional and lets the UI point at a specific input.
The frontend displays `message` verbatim, so write it for end users.

- Dates are ISO strings (`2026-05-14` for records, full ISO timestamps for
  reports and audit-style fields).
- `username` is a URL-safe, unique slug. It is the public portfolio key.

## Authentication

| Method | Path | Purpose | Body | Response |
| --- | --- | --- | --- | --- |
| `POST` | `/auth/login` | Sign in | `{ email, password }` | `{ token, user }` |
| `POST` | `/auth/register` | Redeem an invitation | `{ name, email, password, inviteCode }` | `{ message }` |
| `POST` | `/auth/forgot-password` | Request a reset link | `{ email }` | `{ message }` |
| `POST` | `/auth/reset-password` | Set a new password | `{ token, password }` | `{ message }` |
| `POST` | `/auth/change-password` | Change a known password | `{ currentPassword, newPassword }` | `{ message }` |

`user` is a `SessionUser`:

```ts
{
  id: string;
  name: string;
  email: string;
  role: "student" | "admin";
  username: string;
}
```

Registration is **invite-only**: `/auth/register` must reject an unknown,
revoked, or already-used invitation code. It should mark a valid invitation as
used and create a student record plus a public portfolio draft.

Password reset is intentionally vague to avoid account enumeration
(“If an account exists…”). The frontend accepts a reset token through
`/reset-password?token=…`.

## Students and portfolios

| Method | Path | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/students` | Published students; accepts `query`, `areas`, `skill`, `sort` query params | public |
| `GET` | `/students/featured` | Featured, published students for the homepage | public |
| `GET` | `/students/:username` | One student by public username | public |
| `GET` | `/students/id/:studentId/projects` | Projects created by a student, including drafts | owner/admin |
| `PATCH` | `/students/:username` | Update profile fields, achievements, experience, visibility, theme | owner/admin |
| `PUT` | `/portfolios/:username` | Save the visual portfolio theme | owner/admin |
| `GET` | `/admin/students` | Every student, published or private | admin |
| `PATCH` | `/admin/students/:id/featured` | `{ featured: boolean }` | admin |
| `POST` | `/admin/students/:id/suspend` | Hide a portfolio and remove verification | admin |

`sort` for students is `name`, `featured`, or `area`. `areas` is a
comma-separated list of areas of interest (`areas=Web Development,UI/UX Design`).

A `Student` payload:

```ts
{
  id, username, name, className, cohort, tagline, bio, avatar,
  areasOfInterest[], skills[], interests[]?, tools[]?, languages[]?,
  location, email, phone?, dateOfBirth?, socials[], privacy?,
  education[], experience[], achievements[],
  featuredProjectIds[], published, verified,
  theme: PortfolioTheme
}
```

`areasOfInterest` holds up to three free-form values per student. `interests`
is deprecated and kept only for legacy records; new payloads can omit it.
`tools` and `languages` default from the student's primary area when absent.

`PortfolioTheme`:

```ts
{
  template: "editorial" | "minimal" | "bold";
  background: "#F5F3EE";
  text: "#242424";
  accent: "#526BFF";
  font: "sans" | "serif" | "mono";
  heading: string;
  intro: string;
  sections: { id, type, label, visible }[];
}
```

Section order in `sections` is the render order. The hero section is required
and should stay first. `visible: false` hides a section on the public page.

> **Important:** `GET /students/:username` is also used for drafts and preview
> mode. The backend must decide access: public visitors get `404`/`403` for a
> private portfolio, while the owner and administrators can read it. The
> frontend currently checks `student.published` and the active session.

## Projects

| Method | Path | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/projects` | Published projects; accepts `query`, `category`, and `sort` (`newest` or `title`) | public |
| `GET` | `/projects/featured` | Featured, published projects | public |
| `GET` | `/projects/:slug` | Project detail by slug | public |
| `POST` | `/projects` | Create a project for the signed-in student | student |
| `PATCH` | `/projects/:id` | Update a project | owner/admin |
| `DELETE` | `/projects/:id` | Delete a project | owner/admin |
| `GET` | `/admin/projects` | Every project, including drafts | admin |
| `PATCH` | `/admin/projects/:id/featured` | `{ featured: boolean }` | admin |

`POST /projects` receives the project draft fields plus `creatorIds`
(the frontend sends `[studentId]`). The backend owns `id`, `slug`, `featured`,
`images`, `visual`, and `updatedAt`. `images[0]` is the cover; at most eight
are accepted (`PUT`/`PATCH` with data URLs in mock mode, file uploads against a
media pipeline in production).

`Project` payloads include `creatorIds`. The current mock UI resolves creator
names and avatars from the local seed data (`getProjectCreators`). A production
API should either accept an `include=creators` parameter that embeds student
summaries on each project, or expose `GET /students/id/:id` so the frontend can
fetch them. This is the one remaining integration point that is not yet
abstracted behind the service layer.

## Invitations (admin)

| Method | Path | Purpose | Body |
| --- | --- | --- | --- |
| `GET` | `/invitations` | List every code | — |
| `POST` | `/invitations` | Issue a code for an email | `{ email }` |
| `DELETE` | `/invitations/:id` | Revoke a code | — |

`Invitation`:

```ts
{ id, code, email, status: "active" | "used" | "revoked", createdAt, usedBy? }
```

The code is generated server-side. The frontend displays it once after creation
for copying; a real backend should also email it.

## Reports and moderation

| Method | Path | Purpose | Body |
| --- | --- | --- | --- |
| `GET` | `/reports` | List reports (admin) | — |
| `POST` | `/reports` | Submit a report (public) | `{ targetType, targetName, targetUrl, reason, details, reporter? }` |
| `PATCH` | `/reports/:id` | Change status | `{ status: "open", "resolved", or "dismissed" }` |

`targetType` is `"portfolio"` or `"project"`. Public reports should be
rate-limited. Moderation status changes should be recorded with the acting
administrator and a timestamp; that audit history is not part of the current
response shape.

## Likes and leaderboard

| Method | Path | Purpose | Body / params | Auth |
| --- | --- | --- | --- | --- |
| `GET` | `/likes/summary` | Counts and current user's likes for one portfolio and a set of projects | `?portfolioId=…&projectIds=id1,id2` | public (user-aware when authenticated) |
| `POST` | `/likes/toggle` | Like or unlike a portfolio or project | `{ itemType, itemId, userId }` | signed-in |
| `GET` | `/likes/leaderboard` | Published students ranked by total likes | — | public |

`itemType` is `"portfolio"` or `"project"`. `toggle` returns
`{ liked: boolean, total: number }`; the operation is idempotent per user and
item. `summary` returns:

```ts
{
  portfolio: number;
  projects: Record<string, number>;
  likedPortfolio: boolean;
  likedProjects: string[];
}
```

`likedPortfolio` and `likedProjects` describe the requesting account and are
`false` / `[]` for anonymous visitors. Pass the signed-in user id as `userId`.

The leaderboard is computed from portfolio likes plus likes on the student's
published projects, sorted by total likes, then project likes, then name:

```ts
{
  rank, studentId, username, name, avatar, areas,
  portfolioLikes, projectLikes, totalLikes
}
```

The frontend treats likes as public counts; the backend should still dedupe by
account and ignore likes from suspended accounts where appropriate.

## Statistics

| Method | Path | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/admin/stats` | Dashboard counters | admin |
| `GET` | `/platform/overview` | Public generation summary | public |

```ts
// AdminStats
{
  totalStudents, publishedPortfolios, totalProjects, openReports,
  activeInvitations, featuredProjects, monthlyViews
}

// Platform overview
{
  totalStudents, areas, projects, generation
}
```

## Mock mode

Mock data lives in `src/data/mockData.ts`. The mock API in
`src/services/api.ts` persists changes to `localStorage` under the prefix
`sija:mock:v1:` and dispatches a `sija:data-changed` event so open screens
reload.

To reset the demo to its seed state, open the browser console:

```js
Object.keys(localStorage)
  .filter((key) => key.startsWith("sija:mock:v1:"))
  .forEach((key) => localStorage.removeItem(key));
location.reload();
```

The session itself is stored under `sija:session` and `sija:token`.
The mock has fixed accounts and invitation codes documented in the README.

## Integration checklist

1. Set `VITE_API_URL` and `VITE_USE_MOCK=false`.
2. Allow the frontend origin in the API's CORS configuration, including the
   `Authorization` header and `PATCH`/`PUT`/`DELETE` methods.
3. Return the error shape above; the UI surfaces `message` directly.
4. Implement role checks server-side. The frontend route guards are UX only.
5. Return only published records from public endpoints, and enforce portfolio
   privacy on `/students/:username`.
6. Keep field names identical to `src/types/index.ts`; the UI is typed against
   those interfaces.
7. Confirm the creator resolution strategy for projects (embedded summaries or
   per-id lookups) before replacing the mock helpers.
