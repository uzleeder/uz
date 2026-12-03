# MAX'S CODE

**From Learning to Engineering** — the coding & learning journey of [UzLeeder](https://uzleeder.uz), live at **[code.uzleeder.uz](https://code.uzleeder.uz)**.

- **[code.uzleeder.uz](https://code.uzleeder.uz)** — coding journal, learning roadmap, projects, code snippets, videos and topics (EN / UZ, Uzbek in the 2026 Latin alphabet).
- **[code.uzleeder.uz/app](https://code.uzleeder.uz/app)** — the learning app: courses, lessons, a real Python lab in the browser (Pyodide), journals, vocabulary, assessments, progress analytics and a student profile. Beta/Demo: login `demo` · password `demo2026` (read-only).

Deployed on Vercel (project `maxcode`) from the `main` branch. It shares its data with uzleeder.uz (same Supabase storage), so the Max's Code content is managed in the UzLeeder Control Center (uzleeder.uz/admin → Max's Code).

| Path | What it is |
|---|---|
| `maxcode.html`, `maxcode.js`, `maxcode.css`, `maxcode-md.js` | Public pages (`/`, `/journal`, `/videos`, `/projects`, `/roadmap`, `/snippets`, `/topics`, `/about`) |
| `maxcode-app.html`, `maxcode-app*.js`, `maxcode-app.css`, `maxcode-py-worker.js` | The learning app (`/app`) |
| `api/content.js` | Pages with title / share preview, journal data, sign-in config, `/sitemap.xml` |
| `api/login.js`, `api/workspace.js` | Sign-in (admin, Telegram, email code, demo) and the learning-app data |
| `api/_lib/` | Storage (Supabase), sign-in, learning data, the starter curriculum, journal data |
| `style.css`, `partner.css`, `uz-latin.js`, icons | Shared UzLeeder design and the Uzbek 2026 alphabet |
| `server/test-learn.cjs` | Tests — `npm test` |

Server keys come from Vercel environment variables (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `ADMIN_SECRET`, `ADMIN_PASSWORD`, `TELEGRAM_LOGIN_BOT`, `TELEGRAM_LOGIN_BOT_TOKEN`); none are in this repository.

© 2026 UzLeeder · Tashkent
