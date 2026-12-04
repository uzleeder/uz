// Max’s Code public reads through the existing /api/content function (no extra function — the Vercel plan caps them):
//   GET /api/content?mc=index                        → published journal/projects/milestones/snippets + settings
//   GET /api/content?mc=journal|project|snippet&slug  → one published item (drafts answer 404, like a missing page)
//   GET /api/content?mc=preview&kind&id  + admin token → any record, drafts included (Control Center “Preview”)
//   GET /api/content?mcpage=<path>                    → /maxcode.html with that page's title, description, canonical,
//                                                       Open Graph, Twitter and JSON-LD (public routes /maxcode/…)
//   GET /api/content?mcsitemap=1                      → sitemap of the published Max’s Code pages
//   GET /api/content?mcsync=1  + Authorization: Bearer CRON_SECRET → daily YouTube sync (Vercel Cron; refused without the secret)
// Canonical addresses are https://code.uzleeder.uz/… (uzleeder.uz/maxcode redirects here).
const { readFile } = require("node:fs/promises");
const { join } = require("node:path");
const mc = require("./maxcode");
const { json } = require("./http");
const { requireAuth } = require("./auth");
const store = require("./store");
// The browser bundle is UMD, so the same renderer runs here: one markdown
// implementation for the server and the client, never two that drift.
const MD = require("../../maxcode-md.js");
const devSeed = require("./dev-seed");

const BASE = "https://code.uzleeder.uz";
const AUTHOR = { "@type": "Person", name: "Mehriddin Muhammad Al-Akbar", alternateName: "Max", url: BASE + "/about" };
const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const txt = o => (o && typeof o === "object") ? (o.en || o.uz || "") : String(o || "");
const origin = req => {
  const h = req.headers || {}, host = String(h["x-forwarded-host"] || h.host || "uzleeder.uz").split(",")[0].trim();
  const proto = String(h["x-forwarded-proto"] || (/^(localhost|127\.)/.test(host) ? "http" : "https")).split(",")[0].trim();
  return proto + "://" + host;
};
const absImg = (u, base) => !u ? "" : /^https:\/\//i.test(u) ? u : base + u;
const SECTION = {
  "": ["UzLeeder — Coding & Learning Journey", "A public development journey through Python, software engineering, AI systems, experiments and the technologies shaping tomorrow — by UzLeeder’s founder."],
  learn: ["UzLeeder — Learning Center", "The subjects I’m studying, the track I’m on and everything published about them — lessons, notes, code and honest progress."],
  journal: ["UzLeeder — Coding Journal", "What I learned, built and fixed — the coding journal of UzLeeder’s founder."],
  projects: ["UzLeeder — Coding Projects", "Software projects and experiments, each with its real status."],
  roadmap: ["UzLeeder — Learning Roadmap", "The learning roadmap: topics, honest statuses and dates."],
  snippets: ["UzLeeder — Code Snippets", "Reusable code examples with explanations."],
  videos: ["UzLeeder — Coding Videos", "Coding lessons and development videos from the Max’s Code YouTube channel, with the code and notes that go with them."],
  topics: ["UzLeeder — Topics", "Browse lessons, videos, snippets and projects by topic."],
  about: ["UzLeeder — About the Journey", "Why Max’s Code exists: learning in public inside UzLeeder."]
};
const KIND = { journal: "journal", projects: "project", snippets: "snippet", videos: "video" };
// Learning Center subjects (the client keeps the same ids and keywords in maxcode.js → SUBJECTS).
// A subject page is indexed only while something published belongs to it.
const SUBJECTS = {
  "python": ["Python", ["python"], "Python: lessons, code examples and the track I’m on."],
  "programming-fundamentals": ["Programming Fundamentals", ["fundamentals", "programming fundamentals", "variables", "data types", "conditions", "loops", "functions"], "Variables, types, conditions, loops and functions — the ideas every language shares."],
  "computer-science": ["Computer Science", ["computer science", "algorithms", "algorithm", "data structures", "complexity"], "Algorithms, data structures and how computers actually work."],
  "javascript": ["JavaScript", ["javascript", "typescript", "js", "ts", "node"], "The language of the web — in the browser and on the server."],
  "web-development": ["Web Development", ["web", "web development", "html", "css", "frontend", "backend", "apis", "apis and backend development", "api"], "HTML, CSS, APIs and the backends behind real websites."],
  "databases": ["Databases", ["sql", "database", "databases", "postgres", "postgresql", "sqlite"], "Storing, querying and modelling data with SQL."],
  "software-architecture": ["Software Architecture", ["software architecture", "architecture", "system design", "design patterns", "software engineering"], "How larger systems are structured, tested and kept maintainable."],
  "artificial-intelligence": ["Artificial Intelligence", ["ai", "artificial intelligence", "future technologies"], "What AI is, how it works and where it is heading."],
  "machine-learning": ["Machine Learning", ["machine learning", "ml", "deep learning", "neural networks"], "Models that learn from data — the maths and the practice."],
  "ai-engineering": ["AI Engineering", ["ai engineering", "llm", "llm applications", "rag", "rag systems", "ai agents", "agents", "prompt engineering", "embeddings"], "Building real products with LLMs: retrieval, agents, evaluation."]
};
const low = v => String(v || "").toLowerCase().trim();
function subjectCount(id, P) {
  const keys = SUBJECTS[id][1];
  const hit = (k, r) => {
    const toks = [...(r.tags || []), ...(r.technologyStack || []), r.category, r.programmingLanguage, k === "snippet" ? r.language : "", k === "milestone" ? txt(r.title) : ""].map(low).filter(Boolean);
    return keys.some(key => { const re = new RegExp("(^|[^a-z0-9])" + key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-z0-9])"); return toks.some(x => x === key || re.test(x)); });
  };
  return ["journal", "project", "milestone", "snippet", "video"].reduce((a, k) => a + (P[k] || []).filter(r => hit(k, r)).length, 0);
}

function setMeta(html, m) {
  const set = (re, val) => { html = html.replace(re, (all, a, b) => a + esc(val) + b); };
  set(/(<title>)[^<]*(<\/title>)/, m.title);
  set(/(<meta name="description" content=")[^"]*(")/, m.desc);
  set(/(<link rel="canonical" href=")[^"]*(")/, m.url);
  set(/(<meta property="og:title" content=")[^"]*(")/, m.title);
  set(/(<meta property="og:description" content=")[^"]*(")/, m.desc);
  set(/(<meta property="og:url" content=")[^"]*(")/, m.url);
  set(/(<meta property="og:type" content=")[^"]*(")/, m.type || "website");
  if (m.image) { set(/(<meta property="og:image" content=")[^"]*(")/, m.image); set(/(<meta name="twitter:image" content=")[^"]*(")/, m.image); }
  set(/(<meta name="twitter:title" content=")[^"]*(")/, m.title);
  set(/(<meta name="twitter:description" content=")[^"]*(")/, m.desc);
  if (m.noindex) html = html.replace(/(<meta name="robots" content=")[^"]*(")/, "$1noindex, follow$2");
  if (m.ld) html = html.replace("</head>", '<script type="application/ld+json">' + JSON.stringify(m.ld).replace(/</g, "\\u003c") + "</script>\n</head>");
  return html;
}

async function pageMeta(path, base) {
  const parts = String(path || "").replace(/^\/+|\/+$/g, "").split("/").filter(Boolean).slice(0, 2);
  const sec = parts[0] || "";
  if (!Object.hasOwn(SECTION, sec)) return { title: "UzLeeder — Not Found", desc: SECTION[""][1], url: BASE, noindex: true };
  if (sec === "topics" && parts[1]) {
    // a topic page exists only while something published carries that tag
    const P = await mc.publishedAll(), tag = parts[1].toLowerCase();
    const n = ["journal", "snippet", "video", "project"].reduce((a, k) => a + P[k].filter(r => (r.tags || []).includes(tag)).length, 0);
    return { title: "UzLeeder — #" + tag, desc: n + " published lesson" + (n === 1 ? "" : "s") + ", videos, snippets and projects about " + tag + " in Max’s Code.", url: BASE + "/topics/" + tag, noindex: !n || !mc.SLUG.test(tag) };
  }
  if (sec === "learn" && parts[1]) {
    if (!Object.hasOwn(SUBJECTS, parts[1])) return { title: "UzLeeder — Not Found", desc: SECTION.learn[1], url: BASE + "/learn", noindex: true };
    const S = SUBJECTS[parts[1]];
    const n = subjectCount(parts[1], await mc.publishedAll());
    return { title: "UzLeeder — " + S[0] + " · Learning Center", desc: S[2], url: BASE + "/learn/" + parts[1], noindex: !n };
  }
  if (!parts[1] || !KIND[sec]) {
    const s = sec ? null : await mc.settings().catch(() => null);
    const title = SECTION[sec][0], desc = (s && s.seoDescription) || SECTION[sec][1];
    return { title, desc, url: BASE + (sec ? "/" + sec : ""), ld: sec ? null : { "@context": "https://schema.org", "@type": "Blog", name: "Max’s Code", url: BASE, publisher: { "@type": "Organization", name: "UzLeeder", url: "https://uzleeder.uz" } } };
  }
  let item = null;
  try { item = await mc.publicItem(KIND[sec], parts[1]); } catch (e) { item = null; }
  if (!item) return { title: "UzLeeder — Not Found", desc: SECTION[sec][1], url: BASE + "/" + sec, noindex: true };
  const url = BASE + "/" + sec + "/" + item.slug, name = txt(item.title);
  if (sec === "journal") {
    const desc = item.seoDescription || txt(item.summary) || SECTION.journal[1];
    return { title: "UzLeeder — " + (item.seoTitle || name), desc, url, type: "article", image: absImg(item.coverImage, base),
      ld: { "@context": "https://schema.org", "@type": "BlogPosting", headline: name, description: desc, url, datePublished: item.publishedAt, dateModified: item.updatedAt,
        image: item.coverImage ? absImg(item.coverImage, base) : undefined, inLanguage: item.content && item.content.uz && !item.content.en ? "uz" : "en",
        author: AUTHOR, publisher: { "@type": "Organization", name: "UzLeeder", url: "https://uzleeder.uz" }, keywords: (item.tags || []).join(", ") || undefined } };
  }
  if (sec === "projects") {
    const desc = item.seoDescription || txt(item.description) || SECTION.projects[1];
    return { title: name + " — Max’s Code", desc, url, image: absImg(item.thumbnail, base),
      ld: { "@context": "https://schema.org", "@type": "SoftwareSourceCode", name, description: desc, url, codeRepository: item.githubUrl || undefined, programmingLanguage: (item.technologyStack || []).join(", ") || undefined } };
  }
  if (sec === "videos") {
    const desc = item.seoDescription || txt(item.description).replace(/\s+/g, " ").slice(0, 160) || SECTION.videos[1];
    return { title: name + " — Video — Max’s Code", desc, url, type: "video.other", image: item.thumbnail,
      ld: { "@context": "https://schema.org", "@type": "VideoObject", name, description: desc, url, thumbnailUrl: item.thumbnail, uploadDate: item.youtubePublishedAt || item.publishedAt,
        embedUrl: "https://www.youtube-nocookie.com/embed/" + item.youtubeId, contentUrl: item.url, author: AUTHOR } };
  }
  const desc = txt(item.explanation).replace(/\s+/g, " ").slice(0, 160) || SECTION.snippets[1];
  return { title: name + " — " + item.language + " snippet — Max’s Code", desc, url,
    ld: { "@context": "https://schema.org", "@type": "SoftwareSourceCode", name, description: desc, url, programmingLanguage: item.language } };
}


/* ---------------------------------------------------------------------------
   Server-rendered article body.

   The shell already carried correct meta, but the words arrived by fetch, so a
   reader saw "Loading Max's Code…" and the article text was absent from the
   HTML. For a publication that is the wrong way round: the text is the page.
   This renders the article into <main> before it is sent. The client still
   renders over it, so there is one source of truth for the view; this only
   makes the first paint and the crawler's copy real.
   --------------------------------------------------------------------------- */
const READING_WPM = 200;              // a common figure for technical prose
const readingMinutes = md => Math.max(1, Math.round(MD.words(md) / READING_WPM));

const niceDate = v => {
  const d = new Date(v);
  return isNaN(d) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

function articleBody(item, index) {
  const name = txt(item.title), md = txt(item.content);
  if (!md) return "";

  // The renderer already assigns heading ids and returns the contents it
  // built from them, so the two cannot disagree. Nothing to re-derive.
  const rendered = MD.render(md);
  const prose = rendered.html, toc = rendered.toc || [];
  const tocList = toc.map(h => '<li class="lv' + h.level + '"><a href="#' + esc(h.id) + '">' + esc(h.text.replace(/[*`_]/g, "")) + "</a></li>").join("");

  // Previous and next, in the order the journal itself lists them.
  const list = (index && index.journal) || [];
  const at = list.findIndex(r => r.slug === item.slug);
  const prev = at > 0 ? list[at - 1] : null;
  const next = at >= 0 && at < list.length - 1 ? list[at + 1] : null;
  const seqLink = (r, cls, label) => !r ? "" :
    '<a class="' + cls + '" href="/journal/' + esc(r.slug) + '"><small>' + label + "</small>" + esc(txt(r.title)) + "</a>";

  const tags = (item.tags || []).slice(0, 8)
    .map(t => '<a class="mc-chip" href="/topics/' + esc(t) + '">#' + esc(t) + "</a>").join("");

  return '<div class="mc-wrap mc-article-wrap"><article class="mc-article">' +
    '<p class="mc-back"><a href="/journal">← Journal</a></p>' +
    '<header class="mc-post-h">' +
      (item.category ? '<p class="mc-kicker">' + esc(txt(item.category)) + "</p>" : "") +
      "<h1>" + esc(name) + "</h1>" +
      '<p class="mc-meta">' +
        (item.publishedAt ? '<time datetime="' + esc(item.publishedAt) + '">' + esc(niceDate(item.publishedAt)) + "</time>" : "") +
        '<span>' + (Number(item.readingTime) > 0 ? Number(item.readingTime) : readingMinutes(md)) + " min read</span>" +
      "</p>" +
      (tags ? '<p class="mc-tags">' + tags + "</p>" : "") +
    "</header>" +
    (item.coverImage ? '<img class="mc-post-cover" src="' + esc(item.coverImage) + '" alt="" loading="lazy">' : "") +
    (toc.length > 1 ? '<details class="mc-toc-inline mc-toc"><summary>On this page</summary><ol>' + tocList + "</ol></details>" : "") +
    '<div class="mc-prose">' + prose + "</div>" +
    (prev || next ? '<nav class="mc-seq" aria-label="More entries">' +
      seqLink(prev, "pv", "← Previous") + seqLink(next, "nx", "Next →") + "</nav>" : "") +
    "</article>" + (toc.length > 1 ? '<aside class="mc-aside"><nav class="mc-toc" aria-label="On this page"><p class="mc-toc-h">On this page</p><ol>' + tocList + "</ol></nav></aside>" : "") + "</div>";
}

// Only the article route is server-rendered so far; every other path keeps the
// client's view untouched rather than growing a second copy of each one.
async function pageBody(path) {
  const parts = String(path || "").replace(/^\/+|\/+$/g, "").split("/").filter(Boolean);
  if (parts[0] !== "journal" || !parts[1]) return "";
  const item = store.configured()
    ? await mc.publicItem("journal", parts[1]).catch(() => null)
    : devSeed.item("journal", parts[1]);
  if (!item) return "";
  const index = store.configured()
    ? await mc.publicIndex().catch(() => null)
    : devSeed.seed();
  return articleBody(item, index);
}

async function handle(req, res) {
  const q = req.query || {};
  const fail = e => json(res, e && e.status ? e.status : 500, { ok: false, error: e && e.status ? e.message : "Could not read Max’s Code" });

  if (q.mcsitemap !== undefined) {
    let urls = [];
    try { if (store.configured()) urls = await mc.sitemapUrls(); } catch (e) { console.error("maxcode sitemap:", e.message); }
    try {
      if (urls.length) { const P = await mc.publishedAll(); Object.keys(SUBJECTS).forEach(id => { if (subjectCount(id, P)) urls.push({ loc: BASE + "/learn/" + id }); }); }
    } catch (e) { console.error("maxcode sitemap learn:", e.message); }
    if (!urls.length) urls = ["", "/journal", "/learn", "/videos", "/projects", "/roadmap", "/snippets", "/topics", "/about"].map(p => ({ loc: BASE + p }));
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600");
    return res.end('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.map(u => "  <url><loc>" + esc(u.loc) + "</loc>" + (u.lastmod ? "<lastmod>" + esc(u.lastmod) + "</lastmod>" : "") + "</url>").join("\n") + "\n</urlset>\n");
  }

  if (q.mcpage !== undefined) {
    const base = origin(req);
    let html;
    try { html = await readFile(join(__dirname, "../../maxcode.html"), "utf8"); }
    catch (e) {
      console.error("maxcode page: static page unavailable:", e.message);
      res.statusCode = 503; res.setHeader("Content-Type", "text/html; charset=utf-8"); res.setHeader("Cache-Control", "no-store");
      return res.end('<!doctype html><meta charset="utf-8"><title>Max’s Code</title><p>The page is temporarily unavailable. <a href="/">UzLeeder</a></p>');
    }
    try { if (store.configured()) html = setMeta(html, await pageMeta(String(q.mcpage), base)); } catch (e) { console.error("maxcode page meta:", e.message); }
    try {
      if (store.configured() || devSeed.enabled()) {
        const body = await pageBody(String(q.mcpage));
        // The client renders over this once it loads; until then the words are
        // already here, which is what a crawler and a slow connection get.
        if (body) html = html.replace(/<!--ssr-->[\s\S]*?<!--\/ssr-->/, () => body);
      }
    } catch (e) { console.error("maxcode page body:", e.message); }
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=120, stale-while-revalidate=600");
    return res.end(html);
  }

  if (q.mcsync !== undefined) {
    res.setHeader("Cache-Control", "no-store");
    const secret = process.env.CRON_SECRET || "", got = String((req.headers || {}).authorization || "");
    // constant-time compare; without a configured secret the endpoint is closed
    const ok = secret.length >= 16 && got.length === secret.length + 7 && require("crypto").timingSafeEqual(Buffer.from(got), Buffer.from("Bearer " + secret));
    if (!ok) return json(res, 401, { ok: false, error: "Unauthorized" });
    if (!store.configured()) return json(res, 503, { ok: false, error: "Storage is not connected" });
    try { return json(res, 200, { ok: true, log: await mc.syncYouTube("cron") }); } catch (e) { return fail(e); }
  }
  // browser-safe Supabase Auth settings for the MAX'S CODE sign-in page (the publishable key is public by design)
  if (q.mc === "authcfg") {
    res.setHeader("Cache-Control", "public, max-age=300");
    const url = process.env.SUPABASE_URL || "", key = process.env.SUPABASE_PUBLISHABLE_KEY || "";
    const tg = process.env.TELEGRAM_LOGIN_BOT_TOKEN && /^[A-Za-z0-9_]{5,32}$/.test(process.env.TELEGRAM_LOGIN_BOT || "") ? process.env.TELEGRAM_LOGIN_BOT : "";
    return json(res, 200, { ok: true, enabled: !!(url && key), url, key, telegramBot: tg });
  }
  if (q.mc === "preview") {
    res.setHeader("Cache-Control", "no-store");
    if (!(await requireAuth(req))) return json(res, 401, { ok: false, error: "Unauthorized" });
    try { return json(res, 200, { ok: true, preview: true, item: await mc.previewItem(String(q.kind || ""), String(q.id || "")) }); } catch (e) { return fail(e); }
  }
  if (!store.configured()) return json(res, 200, { ok: true, initialized: false, settings: {}, journal: [], projects: [], milestones: [], snippets: [], videos: [], stats: {} });
  try {
    if (q.mc === "index") {
      res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=300");
      return json(res, 200, Object.assign({ ok: true, initialized: true }, await mc.publicIndex()));
    }
    if (["journal", "project", "snippet", "video"].includes(q.mc)) {
      const item = await mc.publicItem(q.mc, String(q.slug || ""));
      res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=300");
      return json(res, 200, { ok: true, item });
    }
    return json(res, 400, { ok: false, error: "Unknown request" });
  } catch (e) { if (!e.status) console.error("maxcode read:", e.message); res.setHeader("Cache-Control", "no-store"); return fail(e); }
}

module.exports = { handle, pageMeta, setMeta, articleBody, readingMinutes, SUBJECTS, subjectCount };
