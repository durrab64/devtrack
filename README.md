# DevTrack

A local-first developer learning and task tracker, built as a first serious
React + TypeScript project.

DevTrack combines day-to-day task management with a structured learning roadmap
and an honest self-assessed skills tracker. Everything runs in the browser and
is stored in LocalStorage: there is no backend, no account and no analytics.

It is also an installable PWA. Once the app has loaded, the shell is cached so it
can open offline, and new deployments show a small “Reload” notice instead of
swapping code underneath you.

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
- **Learning Roadmap** — 15 dependency-ordered phases with 229 seeded learning
  topics and 30 practical projects for the 2027–2028 FYP preparation plan.
  Items track core/advanced/optional track, difficulty, priority, status, dates,
  prerequisites, effort estimates, notes, completion criteria and resource
  links. Progress is per phase and overall, with search and status/track
  filters, and **items never complete automatically** when you open them.
- **Learning plans** — every roadmap item opens a structured syllabus with an
  overview, why it matters, prerequisites, ordered modules and subtopics,
  explanations, exercises, mini-projects, completion checks, study-time
  estimates, curated resources and common mistakes. **Start learning** marks the
  topic active, creates one linked task per step in My Tasks, and keeps both
  sides in sync. Plans can be paused, resumed or stopped without losing
  completed steps, and repeated activation never duplicates tasks.
- **Skills Tracker** — 18 seeded skills with five self-assessed levels. Levels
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
- **Installable PWA** — standalone display, maskable icons, an offline app shell
  and a safe “Reload” prompt when a new deployment is ready. Installing the app
  does not move or change the LocalStorage data.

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

Requires Node.js 22.x and npm. This is pinned in `package.json` so local builds
and Vercel use a compatible runtime.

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

## Install as an app

The production build includes a manifest, maskable icons and a service worker.
Serve it over HTTPS (Vercel does this automatically) or on `localhost`, then
install it from the browser.

### Chrome (desktop)

1. Open the deployed DevTrack URL.
2. Click the install icon on the right side of the address bar (a monitor with a
   down arrow), or open the three-dot menu → **Cast, save, and share** →
   **Install page as app…** (the wording varies slightly by Chrome version).
3. Choose **Install**. DevTrack opens in its own window.

### Edge (desktop)

1. Open the deployed DevTrack URL.
2. Click the install icon in the address bar, or open the three-dot menu →
   **Apps** → **Install this site as an app**.
3. Choose **Install**.

If installation is unavailable, DevTrack still works normally in a browser tab.

The service worker is only registered in production builds. `npm run dev` does
not register one; use `npm run preview` or the deployed site to test offline
startup and update prompts. After the first successful production load the app
shell is cached, so a later reload can start without a network connection.

## Deploy to Vercel

1. Push the repository to GitHub.
2. In Vercel, choose **Add New… → Project** and import the repository.
3. Keep the detected **Vite** preset. The build command is `npm run build` and
   the output directory is `dist`; no environment variables are required.
4. Deploy. `vercel.json` rewrites unknown paths to `index.html`, so routes such
   as `/projects/:projectId` work on a direct visit or refresh.
5. Every push to the connected branch creates a new deployment. Existing
   LocalStorage data is untouched by a deployment.

With the CLI:

```bash
npm install -g vercel
vercel
vercel --prod
```

## Folder structure

```text
tracker-fyp/
├── public/
│   ├── icons/           # PWA icons (192/512, maskable and Apple touch)
│   ├── favicon.svg
│   ├── manifest.webmanifest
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
│   ├── services/        # Curriculum, seed data, storage, validation
│   ├── styles/          # global, layout, components, pages CSS
│   ├── types/           # Shared TypeScript data model
│   ├── utils/           # Date, task, project, learning and analytics helpers
│   ├── App.tsx          # Routes and providers
│   └── main.tsx         # React entry point
├── index.html
├── package.json
├── tsconfig.json
├── vercel.json          # SPA rewrite and static caching headers
└── vite.config.ts       # React plugin + build-time service worker generator
```

The production build also emits `dist/sw.js`. It is generated from the actual
hashed build files, so it is never edited by hand.

## How data is stored

All state lives in a single versioned object under the LocalStorage key
`devtrack:data:v1`. Changes are saved with a short debounce. On load, the raw
value is treated as `unknown` and rebuilt by a strict validator, so hand-edited
or corrupted backups cannot crash the app. Unreadable data is copied to
`devtrack:data:recovery` before a fresh workspace is created.

LocalStorage is specific to one browser profile on one device. It is **not**
stored in the service worker cache, uploaded, or synchronized to the cloud.
Installing the PWA, receiving a new deployment, or opening DevTrack in a
different browser/device does not move the data. Use **Export JSON backup** in
Settings to move a workspace, and import it on the other device.

The service worker only caches the application shell (HTML, CSS, JavaScript,
manifest and icons). It never caches LocalStorage contents, and clearing site
data still clears the workspace as before.

Backups exported from Settings use the same shape:

```json
{
  "app": "devtrack",
  "version": 1,
  "curriculumVersion": 2,
  "tasks": [],
  "projects": [],
  "topics": [],
  "skills": [],
  "preferences": {}
}
```

Importing validates the file, shows how many tasks/projects/topics it contains,
and asks for confirmation before replacing anything. Resource links are limited
to `http://` and `https://`. Topics may also carry a `learningPlan` object and
tasks a `learningTask` link; older backups without those fields import cleanly
and start with no plan, while unknown or malformed plan steps are discarded
without touching the topic's notes, resources or completion date.

## Notes on the design

- **Progress is a calculation, not a stored value.** Task completion drives
  project progress. A completed topic counts as 1; an unfinished topic with an
  active plan contributes its completed plan steps, so the roadmap reflects work
  without pretending the topic is finished. A topic is completed only when every
  plan step is checked (or when the user sets it manually).
- **One context, small actions.** `AppContext` owns the `AppData` object and
  exposes focused functions (`addTask`, `updateTopic`, `updateSkillLevel`, …).
  Pages never touch LocalStorage directly.
- **Components stay presentational.** Filtering, sorting, progress and chart data
  live in `src/utils`, so the same logic is reused by several pages.
- **Forms mount on open.** Dialogs render their form only while open, which
  gives every new/edit session fresh state without reset effects.

## Roadmap content

The built-in curriculum has 15 phases, 229 learning topics and 30 practical
projects. It is ordered by dependency, and every item is an estimate rather than
a deadline.

Learning-plan content lives in `src/services/learningPlanContent.ts` (curated
concepts for each seed topic) and `src/services/learningPlans.ts` (module
building, resources, mistakes and progress). The plan itself is derived app
content; only progress, status timestamps and generated task keys are stored on
the topic. Generated tasks carry a `learningTask` link back to the topic, module
and step, and their IDs are deterministic so a resume cannot create duplicates.

1. Programming Foundations
2. Computer Science Fundamentals
3. Computer Networking
4. Frontend Engineering
5. Mobile Development
6. Backend Engineering
7. Databases and Data Engineering
8. Real-Time Communication
9. Remote Streaming and Parsec-Style Engineering
10. Social and Community Systems
11. Cybersecurity and Privacy
12. Linux, DevOps and Infrastructure
13. Software Architecture and System Design
14. Testing, Quality and Observability
15. Advanced and Optional Specializations

Each phase lists prerequisites, learning objectives, an effort estimate,
completion criteria and practical projects. Each item supports a track
(**core**, **advanced** or **optional**), prerequisites, a practical exercise,
completion criteria and an effort estimate. Optional work is never treated as a
prerequisite for the core path, and the roadmap recommends the next unblocked
core item.

Items can be added, edited, moved between phases, linked to resources and
removed. All seeded items start as **Not started**.

### Curriculum migrations

Seed content lives in `src/services/curriculum.ts`. Every seeded item has a
permanent key, and saved workspaces store a `curriculumVersion`. When a newer
curriculum is shipped, the app merges it once:

- existing item IDs, statuses, notes, resources, dates, priority and difficulty
  are preserved;
- old seven-phase topics are matched by key, legacy name or phase and moved to
  the equivalent new phase;
- unmatched custom topics are preserved;
- missing seed items are added as **Not started**, never completed;
- repeated launches with the same version add nothing and create no duplicates.

The LocalStorage key and shape stay compatible. Older data without
`curriculumVersion` is treated as version 0 and migrated on load.

## License

This is a personal learning project. No license has been chosen yet.
