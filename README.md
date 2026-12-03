# MAX'S CODE

**From Learning to Engineering** — the coding & learning journey of [UzLeeder](https://uzleeder.uz).

- Public page: **[uzleeder.uz/maxcode](https://uzleeder.uz/maxcode)** — coding journal, learning roadmap, projects, code snippets, videos and topics (EN / UZ, Uzbek in the 2026 Latin alphabet).
- Learning app: **[uzleeder.uz/maxcode/app](https://uzleeder.uz/maxcode/app)** — courses, lessons, a real Python lab in the browser (Pyodide), journals, vocabulary, assessments, progress analytics and a student profile. Beta/Demo: try it with login `demo` · password `demo2026` (read-only).

These are the Max's Code files from the UzLeeder website, in the same folders as on the site:

| Path | What it is |
|---|---|
| `maxcode.html`, `maxcode.js`, `maxcode.css`, `maxcode-md.js` | The public Max's Code page |
| `maxcode-app.html`, `maxcode-app.js`, `maxcode-app-views.js`, `maxcode-app-uz.js`, `maxcode-app.css` | The learning app (EN/UZ, neo + glass design) |
| `maxcode-py-worker.js` | The Python lab (Pyodide in a Web Worker) |
| `maxcode-admin.js` | Max's Code section of the UzLeeder Control Center |
| `api/_lib/maxcode.js`, `api/_lib/maxcode-page.js` | Public journal data and page meta (server) |
| `api/_lib/learn.js`, `api/_lib/learn-seed.js`, `api/_lib/students.js` | Learning data, the starter curriculum and student / demo sign-in (server) |
| `server/test-learn.cjs`, `server/test-maxcode.cjs` | Tests |
| `MAXS-CODE-APP.md` | Notes on the learning app |

They run inside the UzLeeder site (its API, storage and sign-in), so this repository is a copy of the Max's Code part, not a standalone app. Server keys are read from environment variables and are not in this repository.

© 2026 UzLeeder · Tashkent
