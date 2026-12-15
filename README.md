# SIJA Nine — Student Portfolio Platform

The official portfolio platform for the 8th generation of **SIJA** at
**SMK Negeri 9 Bekasi**. A public site for discovering student work, plus a
student studio and an administrator console.

> **Status:** frontend complete against a mock API. The real HTTP contract,
> environment configuration, and integration checklist live in
> [`docs/API.md`](docs/API.md).

## The idea

The brief asked for a school platform that does not look like a school website.
The design uses warm paper, sharp rules, oversized type, and one electric blue.
The homepage leads with the generation itself, then moves directly into an
asymmetric editorial index of student work.

- Palette: warm white `#F5F3EE`, charcoal `#242424`, electric blue `#526BFF`,
  stone `#D8D2C7`, with a small amount of red for destructive and report states.
- Type: Manrope for text, Instrument Serif for editorial accents, IBM Plex Mono
  for labels and metadata.
- Motion is restrained and respects `prefers-reduced-motion`. No glassmorphism,
  no gradient soup, no rounded-card grid.

## What is included

**Public site**

- Homepage with the required headline, rotating messages, both hero CTAs,
  featured projects in an editorial layout, featured students, generation
  overview, about section, and footer.
- Student directory with search, areas-of-interest/skill filters, sorting, and
  pagination.
- Project index with search, category filter, and sorting.
- Public leaderboard ranking published students by portfolio and project likes.
- Likes on portfolios and projects for signed-in visitors, with counts shared
  across the directory, detail pages, and the leaderboard.
- Project detail pages with custom project artwork, credits, tech, links, and
  related work.
- Independent portfolio pages at `/u/:username`, rendered from each student's
  own theme, typography, palette, section order, and visibility settings.
- About page covering the programme, the generation, and the platform.
- Report dialog for visitors on portfolios and projects.
- Custom 404.

**Student workspace**

- Overview with profile completion and next actions.
- Profile, skills and interests, experience, and achievements editors with
  add/edit/remove flows.
- Project manager with drafts, publishing, artwork selection, and links.
- Visual portfolio editor: three templates, six palettes, custom colours and
  fonts, editable hero copy, section visibility, drag reordering plus keyboard
  accessible move buttons, and a live preview using the real portfolio renderer.
- Visibility page with a publishing checklist, public link, and instant
  publish/unpublish.
- Settings: name and email, password change, JSON data export, sign out, and
  unpublish.

**Admin console**

- Platform overview with counters, open reports, active invitations,
  specialisation distribution, and quick actions.
- Student management: search, filters, feature/unfeature, open portfolio,
  suspend.
- Invitations: create for an email, copy, filter, revoke. Registration is
  invite-only.
- Reports: review, resolve, dismiss, reopen.
- Featured content: curate projects and students for the homepage.
- Project monitor: search, category and status filters, publish/unpublish,
  feature/unfeature.

**Auth**

- Login, invite-only registration, forgot password, reset password.
- Role-guarded student and admin routes.
- Session persistence in `localStorage`.

## Getting started

```bash
npm install
npm run dev
```

Open the printed local URL (Vite defaults to `http://localhost:5173`).

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Student | `alya.putri@student.smkn9bekasi.sch.id` | `demo1234` |
| Student | `bagas.pratama@student.smkn9bekasi.sch.id` | `demo1234` |
| Admin | `admin@smkn9bekasi.sch.id` | `demo1234` |

The login screen has **Use student demo** and **Use admin demo** buttons that
fill these in.

### Demo invitation codes

Registration is closed to the public. Use one of these active codes:

- `SIJA-2026-DEMO1`
- `SIJA-2026-DEMO2`

The register screen has a **Use demo code** button. A code can only be redeemed
once; the demo account list lives in `src/services/api.ts`.

## Environment

Copy `.env.example` to `.env.local` when you connect a backend:

```bash
VITE_API_URL=http://localhost:8000/api
VITE_USE_MOCK=true
```

Mock mode is on unless `VITE_USE_MOCK` is exactly `false`. See
[`docs/API.md`](docs/API.md) for endpoints, payloads, error shape, and the
integration checklist.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server. |
| `npm run build` | Type-check with TypeScript and build for production. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint. |

## Project structure

```
src/
  assets/                 School and SIJA logos
  components/
    auth/                 Auth shell and protected route
    common/               Buttons, fields, modal, toast, avatar, logo, …
    dashboard/            Workspace primitives (panels, stats, rings)
    layout/               Public shell, navbar, footer, workspace shell
    portfolio/            Shared portfolio renderer
    project/              Project artwork and cards
    student/              Student cards
  context/                Session/auth provider
  data/                   Seed mock data (clearly separated)
  hooks/                  Data loading, titles, scroll lock
  pages/
    public/               Home, students, projects, about, portfolio, 404
    auth/                 Login, register, password flows
    student/              Dashboard screens
    admin/                Console screens
  services/api.ts         Single API service layer (mock + HTTP)
  types/                  Shared domain types
  utils/                  Formatting and small helpers
  index.css               Design tokens, base styles, animations
docs/API.md               Backend contract and integration notes
```

Workspace screens are code-split with `React.lazy` so the public homepage stays
light. The layout shells keep their chrome visible while a screen loads.

## Mock mode and resetting the demo

The mock service persists changes in `localStorage` under `sija:mock:v1:`.
It dispatches a `sija:data-changed` event so open screens refresh after edits.

To reset all mock records to their seed state, run this in the browser console
and reload:

```js
Object.keys(localStorage)
  .filter((key) => key.startsWith("sija:mock:v1:"))
  .forEach((key) => localStorage.removeItem(key));
location.reload();
```

Remove `sija:session` and `sija:token` as well to sign out.

The seed includes 80 students (one private portfolio), 73 projects,
invitations, reports, likes, and a featured selection. The public generation
figure is `80`, matching the seeded profiles.

## Accessibility and quality notes

- Skip link, semantic landmarks, labelled controls, visible focus styles, and
  keyboard-operable dialogs, menus, and editor controls.
- Section reordering works with native drag **and** with move buttons, so it is
  not drag-only.
- Status is never communicated by colour alone; text labels accompany badges.
- `prefers-reduced-motion` disables non-essential animation.
- Decorative artwork is marked `aria-hidden`; project and student visuals carry
  text alternatives.
- Forms show inline errors and disable submit while a request is in flight.
- No dead buttons: every action either changes data, navigates, copies, exports,
  or opens a modal.

## Known limitations

- This repository is the frontend only. The API is mocked, including password
  reset, file behaviour, and email delivery.
- Student portraits use remote Unsplash URLs; offline or blocked networks fall
  back to initials.
- Project covers and galleries accept uploaded images in mock mode (stored as
  data URLs in `localStorage`); a production backend needs a real media
  pipeline. Without a cover, `ProjectVisual` draws a procedural fallback.
- Moderation actions are not audited because the current API shape has no audit
  log. This is called out in `docs/API.md`.
- Project creator names resolve from seed data in mock mode. The real API should
  embed creator summaries or expose per-id lookups; see `docs/API.md`.

## Credits

Designed and built for the SIJA 8th generation, SMK Negeri 9 Bekasi. School and
SIJA marks are used with the programme's permission. Portrait photography via
Unsplash.
#   s i j a - n i n e - p o t r f o l i o w e b  
 