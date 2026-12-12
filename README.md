# DevTrack

A local-first developer learning and task tracker, built as a first serious
React + TypeScript project.

DevTrack combines day-to-day task management with a structured learning roadmap
and an honest self-assessed skills tracker. Everything runs in the browser and
is stored in LocalStorage: there is no backend, no account and no analytics.

## Features

- **Dashboard** — greeting, today's tasks, quick stats, a weekly completion
  chart, active projects and overall learning progress.
- **Tasks** — full CRUD, complete/reopen, 9 categories, priorities
  (low/medium/high/urgent), statuses (not started/in progress/completed),
  tags, due dates and times, search, six filter pills and four sort orders.
- **Today & Upcoming** — focused views grouped around real due dates, with
  overdue handling and an optional completed section.
- **Projects** — CRUD with start/target dates and statuses. Progress is
  calculated automatically from the project's tasks, and a detail page lists
  only that project's work.
- **Learning Roadmap** — 7 phases and 61 seeded topics covering the preparation
  plan for the 2027–2028 project. Topics track difficulty, priority, status,
  dates, notes and optional resource links. Progress is per phase and overall,
  and **topics never complete automatically**.
- **Skills Tracker** — 15 seeded skills with five self-assessed levels. Levels
  only change when you set them; no automatic mastery claims.
- **Analytics** — totals, completion rate, weekly/monthly productivity, learning
  and project progress, plus a combined task/topic activity history. All charts
  are derived from stored data and show honest empty states.
- **Settings** — dark/light theme, display name, task defaults, JSON export,
  validated JSON import with confirmation before replacing data, and a
  confirmed clear-all.
- **UX** — responsive sidebar (collapsible on desktop, drawer on mobile),
  keyboard-accessible dialogs, focus management, toasts, empty/error states,
  and WCAG AA color contrast.

## Tech stack

- [React 19](https://react.dev/) + TypeScript (strict)
- [Vite](https://vite.dev/)
- React Router
- [Lucide React](https://lucide.dev/) icons
- [date-fns](https://date-fns.org/) for dates
- `uuid` for IDs
- Plain CSS with custom properties (no UI or chart library)
- LocalStorage for persistence

## Getting started

Requires Node.js 20.19+ (or 22.12+) and npm.

```bash
npm install
npm run dev
```

Open the printed local URL (normally <http://localhost:5173>).

### Scripts

| Command             | What it does                                  |
| ------------------- | --------------------------------------------- |
| `npm run dev`       | Start the Vite development server             |
| `npm run typecheck` | Run the TypeScript compiler without emitting  |
| `npm run build`     | Type-check and create a production build      |
| `npm run preview`   | Serve the production build locally            |

## Folder structure

```text
tracker-fyp/
├── public/
│   ├── favicon.svg
│   └── robots.txt
├── src/
│   ├── components/
│   │   ├── common/      # Buttons, inputs, modal, badges, charts, panels…
│   │   ├── layout/      # Sidebar, header, app shell
│   │   ├── projects/    # Project card and form
│   │   ├── roadmap/     # Phase section, topic card and form
│   │   ├── skills/      # Skill card and add-skill dialog
│   │   └── tasks/       # Task card, list, toolbar and form
│   ├── context/         # AppContext (state + actions), ToastContext
│   ├── hooks/           # useDocumentTitle
│   ├── pages/           # One component per route
│   ├── services/        # Seed data, storage, validation/normalisation
│   ├── styles/          # global, layout, components, pages CSS
│   ├── types/           # Shared TypeScript data model
│   ├── utils/           # Date, task, project, learning and analytics helpers
│   ├── App.tsx          # Routes and providers
│   └── main.tsx         # React entry point
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## How data is stored

All state lives in a single versioned object under the LocalStorage key
`devtrack:data:v1`. Changes are saved with a short debounce. On load, the raw
value is treated as `unknown` and rebuilt by a strict validator, so hand-edited
or corrupted backups cannot crash the app. Unreadable data is copied to
`devtrack:data:recovery` before a fresh workspace is created.

Backups exported from Settings use the same shape:

```json
{
  "app": "devtrack",
  "version": 1,
  "tasks": [],
  "projects": [],
  "topics": [],
  "skills": [],
  "preferences": {}
}
```

Importing validates the file, shows how many tasks/projects/topics it contains,
and asks for confirmation before replacing anything. Resource links are limited
to `http://` and `https://`.

## Notes on the design

- **Progress is a calculation, not a stored value.** Task completion drives
  project progress; topic status drives roadmap progress. Nothing is inferred
  or auto-completed.
- **One context, small actions.** `AppContext` owns the `AppData` object and
  exposes focused functions (`addTask`, `updateTopic`, `updateSkillLevel`, …).
  Pages never touch LocalStorage directly.
- **Components stay presentational.** Filtering, sorting, progress and chart data
  live in `src/utils`, so the same logic is reused by several pages.
- **Forms mount on open.** Dialogs render their form only while open, which
  gives every new/edit session fresh state without reset effects.

## Roadmap content

The 61 seeded topics are organised into seven phases:

1. Programming Foundations
2. Frontend Development
3. Backend Development
4. Mobile Development
5. Real-Time Systems
6. DevOps and Cloud
7. Advanced Engineering

Topics can be added, edited, moved between phases, linked to resources and
removed. All seeded topics start as **Not started**.

## License

This is a personal learning project. No license has been chosen yet.
