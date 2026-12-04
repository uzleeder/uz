/* Max’s Code — public site (code.uzleeder.uz). One script, client-side navigation between:
     /                       home: hero, journey, journal, projects, learning lab, snippets, videos, roadmap
     /journal[/slug]         developer journal + article reader (contents, reading progress, share, related, sequence)
     /learn[/subject]        learning center: subjects, the current track, topics, lessons, code, progress
     /projects[/slug]        project laboratory (case studies with a lifecycle)
     /snippets[/slug]        code library (search, filters, copy, run Python in the browser)
     /videos[/slug]          video hub (embedded YouTube, chapters, connected material)
     /roadmap                personal roadmap (stages, milestones, evidence)
     /about                  about Max
     /topics[/tag]           everything by tag
   Data: /api/content?mc=index (published only) and ?mc=<kind>&slug=… for one item. Owner preview: ?preview=<kind>:<id>.
   Nothing is invented: counts, dates and statuses come from published records; empty sections say so. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var M = window.MCMD, esc = M.esc, root = document.documentElement, view = $("#mcView");
  var LKEY = "uzleeder_mc_lang", lang = "en";
  try { var sl = localStorage.getItem(LKEY); lang = sl === "uz" || sl === "en" ? sl : /^uz/i.test(navigator.language || "") ? "uz" : "en"; } catch (e) {}
  var ICON = function (id) { return '<svg aria-hidden="true"><use href="#i-' + id + '"/></svg>'; };
  var MARK = '<svg class="mc-mark" aria-hidden="true" focusable="false"><use href="#mc-mark"/></svg>';
  var AUTHOR_NAME = "Mehriddin Muhammad Al-Akbar (Max)";

  /* ---------- interface text (content itself is written in the Control Center, uz/en) ---------- */
  var T = {
    en: {
      home: "Home", journal: "Journal", learn: "Learn", projects: "Projects", snippets: "Snippets", videos: "Videos", roadmap: "Roadmap", about: "About", topics: "Topics",
      h1a: "Learning Today.", h1b: "Engineering Tomorrow.",
      heroLede: "An open record of my journey through programming, software engineering, artificial intelligence, and the technologies shaping tomorrow.",
      ctaJourney: "Explore My Journey", ctaProjects: "Explore Projects", identity: "Max · Developer & founder of UzLeeder",
      tFocus: "current_focus", tStage: "development_stage", tLatest: "latest_entry", tTrack: "track_progress", tActive: "active_projects", tNone: "nothing published yet",
      termFoot: "Read from published records — nothing here is typed by hand.",
      secJourney: "My Journey", secJourneyP: "The road from the first line of code to advanced research. Stages, not qualifications — each one is marked only from real progress.",
      secJournal: "Latest Journal Entries", secJournalP: "What I learned, built and broke — written as it happens.",
      secProjects: "Featured Projects", secProjectsP: "Products and experiments, each with its real status.",
      secLab: "Learning Laboratory", secLabP: "The track I’m on right now, the topics I’ve studied and the code that came out of it.",
      secSnippets: "Code Snippets", secSnippetsP: "Small, tested pieces from my personal code library.",
      secVideos: "Latest Videos", secVideosP: "Lessons and build sessions from the Max’s Code channel.",
      secRoadmap: "Roadmap", secRoadmapP: "Where I am on the long road — and what comes next.",
      finalH: "Every Engineer Starts Somewhere.", finalP: "Document the process. Understand the fundamentals. Build something meaningful.",
      all: "See all", open: "Open", read: "Read", min: "min read", byRole: "Developer · Founder of UzLeeder",
      done: "Completed", now: "In progress", practicing: "Practicing", plan: "Planned", notStarted: "Not started", hold: "On hold",
      noPosts: "No journal entries are published yet. The first one is being written.", noProjects: "No projects are published yet.", noSnippets: "No snippets are published yet.",
      noVideos: "No videos are published yet. They will appear here as lessons are recorded.", noTopics: "No topics yet — they appear as tagged entries are published.",
      noMilestones: "No milestones are published for this stage yet.", nothing: "Nothing matches this search.", load: "Couldn’t load Max’s Code. Check your connection and refresh the page.",
      notFound: "This page doesn’t exist or isn’t published.", back: "Back",
      search: "Search", searchPh: "Search…", allCats: "All categories", allLangs: "All languages", allLevels: "All levels", allStages: "All statuses", tags: "Tags", results: "Results",
      featured: "Featured", latestEntry: "Latest entry", category: "Category", published: "Published", updated: "Updated",
      onThisPage: "On this page", share: "Share", copyLink: "Copy link", linkCopied: "Link copied", copied: "Copied", copy: "Copy", copyFail: "Copy failed — select the text and copy it manually.",
      connected: "Connected", related: "Related", moreTopic: "More on this topic", prev: "Previous", next: "Next", otherLang: "This entry is only available in English.",
      preview: "Draft preview — only you can see this. It is not public.",
      // learn
      learnH: "Learning Center", learnP: "The subjects I’m studying, the track I’m on and everything I’ve published about them — lessons, notes, code and progress.",
      currentTrack: "Current track", track: "Track", subjects: "Subjects", subjectsP: "Each subject collects the lessons, code, videos and projects published about it. Statuses come from the roadmap.",
      progressNote: "Progress is set by hand after real work — it is not synced from any course provider.",
      openTrack: "Open the track", trackProgress: "Track progress", courses: "courses", ofDone: "completed",
      practice: "Practise in the learning app", practiceP: "Courses, a real Python lab in your browser, vocabulary, journals and progress — the private side of this journey. Beta.",
      openApp: "Open the learning app", lessons: "Lessons", codeExamples: "Code examples", topicsH: "Topics", resources: "Resources", relProjects: "Related projects",
      overview: "Overview", status: "Status", emptySubject: "Nothing is published for this subject yet. It is on the long-term road; lessons and code appear here as they are written.",
      notYet: "not yet", items: "items", allSnippetsIn: "All snippets", started: "Started", completedOn: "Completed",
      // projects
      lifecycle: "Lifecycle", stack: "Technology", repo: "Repository", demo: "Live demo", startedOn: "Started", screenshots: "Screenshots", timeline: "Development timeline", story: "Read the development story",
      // snippets
      explanation: "Explanation", tested: "Tested by the author", sourceRepo: "Source on GitHub", run: "Run", running: "Running…", output: "Output", runNote: "Runs in your browser (Pyodide, WebAssembly) — never on a server.", runFail: "Python couldn’t start. Check your connection and try again.", timeout: "Stopped: the code ran longer than 10 seconds.", noOutput: "(no output)",
      // videos
      watchYt: "Watch on YouTube", subscribe: "Subscribe on YouTube", chapters: "Chapters", onYt: "On YouTube",
      // roadmap
      roadmapH: "Personal Roadmap", roadmapP: "My real development journey, stage by stage. Statuses and dates are set by hand — a milestone is completed only when the work is done.",
      stage: "Stage", milestones: "milestones", materials: "Learning materials", evidence: "Evidence", plannedStage: "The road ahead — no milestones here yet.",
      progressLine: "of the published milestones completed",
      // about
      aboutH: "About Max", aboutRole: "Developer · Technology enthusiast · Founder of UzLeeder",
      currently: "Currently studying", basedIn: "Part of", links: "Links",
      // topics
      topicsH: "Topics", topicsP: "Everything published, by tag."
    },
    uz: {
      home: "Bosh sahifa", journal: "Jurnal", learn: "O‘rganish", projects: "Loyihalar", snippets: "Snippetlar", videos: "Videolar", roadmap: "Yo‘l xaritasi", about: "Haqida", topics: "Mavzular",
      h1a: "Bugun o‘rganaman.", h1b: "Ertaga quraman.",
      heroLede: "Dasturlash, dasturiy injiniring, sun’iy intellekt va ertangi kunni shakllantirayotgan texnologiyalar bo‘ylab yo‘limning ochiq kundaligi.",
      ctaJourney: "Yo‘limni ko‘rish", ctaProjects: "Loyihalarni ko‘rish", identity: "Max · Dasturchi, UzLeeder asoschisi",
      tFocus: "hozirgi_fokus", tStage: "rivojlanish_bosqichi", tLatest: "songgi_yozuv", tTrack: "yonalish_holati", tActive: "faol_loyihalar", tNone: "hali chop etilmagan",
      termFoot: "Chop etilgan yozuvlardan o‘qiladi — bu yerda hech narsa qo‘lda yozilmagan.",
      secJourney: "Mening yo‘lim", secJourneyP: "Birinchi kod qatoridan ilg‘or tadqiqotgacha bo‘lgan yo‘l. Bu malaka emas, bosqichlar — har biri faqat haqiqiy natija bilan belgilanadi.",
      secJournal: "Jurnaldagi so‘nggi yozuvlar", secJournalP: "Nimani o‘rgandim, qurdim va buzdim — sodir bo‘lganidek yozilgan.",
      secProjects: "Tanlangan loyihalar", secProjectsP: "Mahsulotlar va tajribalar — har biri haqiqiy holati bilan.",
      secLab: "O‘quv laboratoriyasi", secLabP: "Hozir o‘tayotgan yo‘nalishim, o‘rgangan mavzularim va ulardan chiqqan kod.",
      secSnippets: "Kod snippetlari", secSnippetsP: "Shaxsiy kod kutubxonamdan sinalgan kichik qismlar.",
      secVideos: "So‘nggi videolar", secVideosP: "Max’s Code kanalidagi darslar va qurilish seanslari.",
      secRoadmap: "Yo‘l xaritasi", secRoadmapP: "Uzoq yo‘lda qayerdaman — va keyin nima.",
      finalH: "Har bir muhandis biror joydan boshlaydi.", finalP: "Jarayonni hujjatlashtir. Asoslarni tushun. Mazmunli narsa qur.",
      all: "Hammasi", open: "Ochish", read: "O‘qish", min: "daq o‘qish", byRole: "Dasturchi · UzLeeder asoschisi",
      done: "Tugatilgan", now: "Jarayonda", practicing: "Mashq qilinmoqda", plan: "Rejada", notStarted: "Boshlanmagan", hold: "To‘xtatilgan",
      noPosts: "Hozircha jurnal yozuvi chop etilmagan. Birinchisi yozilmoqda.", noProjects: "Hozircha loyiha chop etilmagan.", noSnippets: "Hozircha snippet chop etilmagan.",
      noVideos: "Hozircha video chop etilmagan. Darslar yozib olingani sari shu yerda paydo bo‘ladi.", noTopics: "Hali mavzu yo‘q — teglangan yozuvlar chop etilganda paydo bo‘ladi.",
      noMilestones: "Bu bosqich uchun hali bosqich-maqsad chop etilmagan.", nothing: "Bu qidiruvga mos narsa yo‘q.", load: "Max’s Code yuklanmadi. Internetni tekshirib, sahifani yangilang.",
      notFound: "Bu sahifa mavjud emas yoki chop etilmagan.", back: "Orqaga",
      search: "Qidirish", searchPh: "Qidirish…", allCats: "Barcha bo‘limlar", allLangs: "Barcha tillar", allLevels: "Barcha darajalar", allStages: "Barcha holatlar", tags: "Teglar", results: "Natijalar",
      featured: "Tanlangan", latestEntry: "So‘nggi yozuv", category: "Bo‘lim", published: "Chop etilgan", updated: "Yangilangan",
      onThisPage: "Bu sahifada", share: "Ulashish", copyLink: "Havolani nusxalash", linkCopied: "Havola nusxalandi", copied: "Nusxalandi", copy: "Nusxa", copyFail: "Nusxalab bo‘lmadi — matnni belgilab, qo‘lda nusxalang.",
      connected: "Bog‘liq", related: "O‘xshash", moreTopic: "Shu mavzuda yana", prev: "Oldingi", next: "Keyingi", otherLang: "Bu yozuv faqat o‘zbek tilida.",
      preview: "Qoralama ko‘rinishi — buni faqat siz ko‘ryapsiz. U ommaviy emas.",
      learnH: "O‘quv markazi", learnP: "O‘rganayotgan fanlarim, hozirgi yo‘nalishim va ular haqida chop etilgan hamma narsa — darslar, qaydlar, kod va natija.",
      currentTrack: "Hozirgi yo‘nalish", track: "Yo‘nalish", subjects: "Fanlar", subjectsP: "Har bir fan u haqda chop etilgan darslar, kod, videolar va loyihalarni jamlaydi. Holatlar yo‘l xaritasidan olinadi.",
      progressNote: "Natija haqiqiy ishdan keyin qo‘lda belgilanadi — hech qaysi kurs platformasi bilan sinxronlanmaydi.",
      openTrack: "Yo‘nalishni ochish", trackProgress: "Yo‘nalish holati", courses: "kurs", ofDone: "tugatilgan",
      practice: "O‘quv ilovasida mashq qiling", practiceP: "Kurslar, brauzerdagi haqiqiy Python laboratoriyasi, lug‘at, kundaliklar va natijalar — bu yo‘lning shaxsiy tomoni. Beta.",
      openApp: "O‘quv ilovasini ochish", lessons: "Darslar", codeExamples: "Kod misollari", topicsH: "Mavzular", resources: "Manbalar", relProjects: "Bog‘liq loyihalar",
      overview: "Umumiy", status: "Holat", emptySubject: "Bu fan bo‘yicha hali hech narsa chop etilmagan. U uzoq yo‘lda bor; darslar va kod yozilgani sari shu yerda paydo bo‘ladi.",
      notYet: "hali yo‘q", items: "ta", allSnippetsIn: "Barcha snippetlar", started: "Boshlangan", completedOn: "Tugatilgan",
      lifecycle: "Hayot sikli", stack: "Texnologiyalar", repo: "Repozitoriy", demo: "Jonli demo", startedOn: "Boshlangan", screenshots: "Skrinshotlar", timeline: "Ishlab chiqish tarixi", story: "Ishlab chiqish tarixini o‘qish",
      explanation: "Tushuntirish", tested: "Muallif tomonidan sinab ko‘rilgan", sourceRepo: "GitHub’dagi manba", run: "Ishga tushirish", running: "Ishlamoqda…", output: "Natija", runNote: "Brauzeringizda ishlaydi (Pyodide, WebAssembly) — hech qachon serverda emas.", runFail: "Python ishga tushmadi. Internetni tekshirib, qayta urinib ko‘ring.", timeout: "To‘xtatildi: kod 10 soniyadan uzoq ishladi.", noOutput: "(natija yo‘q)",
      watchYt: "YouTube’da ko‘rish", subscribe: "YouTube’ga obuna", chapters: "Bo‘limlar", onYt: "YouTube’da",
      roadmapH: "Shaxsiy yo‘l xaritasi", roadmapP: "Bosqichma-bosqich haqiqiy rivojlanish yo‘lim. Holat va sanalar qo‘lda belgilanadi — bosqich faqat ish tugaganda tugatilgan hisoblanadi.",
      stage: "Bosqich", milestones: "bosqich-maqsad", materials: "O‘quv materiallari", evidence: "Dalil", plannedStage: "Oldindagi yo‘l — bu yerda hali bosqich-maqsad yo‘q.",
      progressLine: "chop etilgan bosqich-maqsaddan tugatilgan",
      aboutH: "Max haqida", aboutRole: "Dasturchi · Texnologiya ishqibozi · UzLeeder asoschisi",
      currently: "Hozir o‘rganilmoqda", basedIn: "Qayerda", links: "Havolalar",
      topicsH: "Mavzular", topicsP: "Chop etilgan hamma narsa — teglar bo‘yicha."
    }
  };
  var t = function (k) { return (T[lang] && T[lang][k]) || T.en[k] || k; };
  // content text: the chosen language, else the other one (marked with lang= so screen readers pronounce it right)
  var tx = function (o) { if (!o || typeof o !== "object") return String(o || ""); return o[lang] || o[lang === "uz" ? "en" : "uz"] || ""; };
  var txLang = function (o) { return o && typeof o === "object" && o[lang] ? lang : lang === "uz" ? "en" : "uz"; };
  var two = function (en, uz) { return lang === "uz" ? uz : en; };

  /* ---------- vocabularies ---------- */
  // project lifecycle (stored keys stay as they are; labels follow the publishing plan)
  var STAGE = { idea: ["Idea", "G‘oya"], experiment: ["Research", "Tadqiqot"], prototype: ["Prototype", "Prototip"], development: ["In Development", "Ishlab chiqilmoqda"],
    testing: ["Testing", "Sinovda"], released: ["Completed", "Tugatilgan"], maintenance: ["Maintained", "Qo‘llab-quvvatlanmoqda"], archived: ["Archived", "Arxivlangan"] };
  var LIFE = ["idea", "experiment", "prototype", "development", "testing", "released"];
  var ACTIVE = ["experiment", "prototype", "development", "testing"];
  var LEVEL = { fundamentals: ["Fundamentals", "Asoslar"], intermediate: ["Intermediate", "O‘rta"], advanced: ["Advanced", "Yuqori"], project: ["Project", "Loyiha"] };
  var lab = function (map, k) { var v = map[k]; return v ? v[lang === "uz" ? 1 : 0] : ""; };
  // milestone statuses → one honest scale
  function msStatus(s) { return s === "completed" ? ["s-done", t("done")] : s === "learning" ? ["s-now", t("now")] : s === "practicing" ? ["s-now", t("practicing")] : ["s-plan", t("plan")]; }
  var pill = function (cls, label) { return '<span class="mc-status ' + cls + '">' + esc(label) + "</span>"; };
  // the roadmap's five stages (the server sends the same list; this copy also carries suggested topics)
  var STAGES = [
    { id: 1, en: "Programming Foundations", uz: "Dasturlash asoslari", topics: "Python syntax · variables · data types · strings · lists · dictionaries · tuples and sets · conditionals · loops · functions" },
    { id: 2, en: "Software Development", uz: "Dasturiy ta’minot ishlab chiqish", topics: "Modules · error handling · files · Git · APIs · testing · backend fundamentals" },
    { id: 3, en: "AI Engineering", uz: "AI muhandisligi", topics: "LLM APIs · prompt engineering · embeddings · vector databases · RAG · evaluation · AI workflows" },
    { id: 4, en: "Advanced AI Systems", uz: "Murakkab AI tizimlar", topics: "AI agents · orchestration · model evaluation · observability · scalable infrastructure · reliability and security" },
    { id: 5, en: "Future Intelligence Exploration", uz: "Kelajak intellektini o‘rganish", topics: "AGI concepts · advanced architectures · AI safety and alignment · frontier research literacy" }];
  // learning subjects: what each collects is found by tags, categories and languages of published records
  var SUBJECTS = [
    { id: "python", g: "Py", en: "Python", uz: "Python", keys: ["python"], d: ["The language this journey starts with — syntax, data structures, functions and real programs.", "Bu yo‘l boshlanadigan til — sintaksis, ma’lumotlar tuzilmalari, funksiyalar va haqiqiy dasturlar."] },
    { id: "programming-fundamentals", g: "{ }", en: "Programming Fundamentals", uz: "Dasturlash asoslari", keys: ["fundamentals", "programming fundamentals", "variables", "data types", "conditions", "loops", "functions"], d: ["Variables, types, conditions, loops and functions — the ideas every language shares.", "O‘zgaruvchilar, turlar, shartlar, sikllar va funksiyalar — har bir tilda bor g‘oyalar."] },
    { id: "computer-science", g: "CS", en: "Computer Science", uz: "Kompyuter fanlari", keys: ["computer science", "algorithms", "algorithm", "data structures", "complexity"], d: ["Algorithms, data structures and how computers actually work.", "Algoritmlar, ma’lumotlar tuzilmalari va kompyuter qanday ishlashi."] },
    { id: "javascript", g: "JS", en: "JavaScript", uz: "JavaScript", keys: ["javascript", "typescript", "js", "ts", "node"], d: ["The language of the web — in the browser and on the server.", "Veb tili — brauzerda ham, serverda ham."] },
    { id: "web-development", g: "</>", en: "Web Development", uz: "Veb dasturlash", keys: ["web", "web development", "html", "css", "frontend", "backend", "apis", "apis and backend development", "api"], d: ["HTML, CSS, APIs and the backends behind real websites.", "HTML, CSS, API va haqiqiy saytlar ortidagi backend."] },
    { id: "databases", g: "DB", en: "Databases", uz: "Ma’lumotlar bazalari", keys: ["sql", "database", "databases", "postgres", "postgresql", "sqlite"], d: ["Storing, querying and modelling data with SQL.", "SQL bilan ma’lumotni saqlash, so‘rash va modellashtirish."] },
    { id: "software-architecture", g: "◇", en: "Software Architecture", uz: "Dasturiy arxitektura", keys: ["software architecture", "architecture", "system design", "design patterns", "software engineering"], d: ["How larger systems are structured, tested and kept maintainable.", "Katta tizimlar qanday tuziladi, sinaladi va qo‘llab-quvvatlanadi."] },
    { id: "artificial-intelligence", g: "AI", en: "Artificial Intelligence", uz: "Sun’iy intellekt", keys: ["ai", "artificial intelligence", "future technologies"], d: ["What AI is, how it works and where it is heading.", "Sun’iy intellekt nima, qanday ishlaydi va qayoqqa ketmoqda."] },
    { id: "machine-learning", g: "ML", en: "Machine Learning", uz: "Mashinali o‘qitish", keys: ["machine learning", "ml", "deep learning", "neural networks"], d: ["Models that learn from data — the maths and the practice.", "Ma’lumotdan o‘rganadigan modellar — matematika va amaliyot."] },
    { id: "ai-engineering", g: "⚙", en: "AI Engineering", uz: "AI muhandisligi", keys: ["ai engineering", "llm", "llm applications", "rag", "rag systems", "ai agents", "agents", "prompt engineering", "embeddings"], d: ["Building real products with LLMs: retrieval, agents, evaluation.", "LLM bilan haqiqiy mahsulot qurish: qidiruv, agentlar, baholash."] }];
  // the homepage journey: seven stages of the road, each marked only from what is published
  var JOURNEY = [
    { en: "Programming Fundamentals", uz: "Dasturlash asoslari", subj: ["programming-fundamentals"], stage: [1] },
    { en: "Python Development", uz: "Python dasturlash", subj: ["python"] },
    { en: "Software Engineering", uz: "Dasturiy injiniring", subj: ["software-architecture", "computer-science"], stage: [2] },
    { en: "Web Development", uz: "Veb dasturlash", subj: ["web-development", "javascript", "databases"] },
    { en: "Artificial Intelligence", uz: "Sun’iy intellekt", subj: ["artificial-intelligence", "machine-learning"] },
    { en: "AI Engineering", uz: "AI muhandisligi", subj: ["ai-engineering"], stage: [3, 4] },
    { en: "Advanced Research", uz: "Ilg‘or tadqiqot", subj: [], stage: [5] }];
  // the Python track's topic map (each topic links to what is actually published about it)
  var PY_TOPICS = [["Variables", "O‘zgaruvchilar", ["variables"]], ["Data types", "Ma’lumot turlari", ["data types"]], ["Strings", "Satrlar", ["strings"]], ["Lists", "Ro‘yxatlar", ["lists"]],
    ["Dictionaries", "Lug‘atlar", ["dictionaries"]], ["Sets", "To‘plamlar", ["sets"]], ["Tuples", "Kortejlar", ["tuples"]], ["Conditions", "Shartlar", ["conditions", "conditionals"]],
    ["Loops", "Sikllar", ["loops"]], ["Functions", "Funksiyalar", ["functions", "lambda"]], ["Modules", "Modullar", ["modules"]], ["Object-oriented programming", "Obyektga yo‘naltirilgan dasturlash", ["oop", "classes", "object-oriented programming"]],
    ["Error handling", "Xatolarni boshqarish", ["error handling", "exceptions"]], ["Iterators & generators", "Iteratorlar va generatorlar", ["iterators", "generators", "comprehensions"]], ["Practical programming", "Amaliy dasturlash", ["practice", "projects", "practical programming"]]];

  var fmt = function (iso, opt) { if (!iso) return ""; try { return new Intl.DateTimeFormat(lang === "uz" ? "uz-Latn-UZ" : "en-GB", opt || { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso)); } catch (e) { return String(iso).slice(0, 10); } };
  var isoDate = function (iso) { return iso ? '<time datetime="' + esc(String(iso).slice(0, 10)) + '">' + esc(fmt(iso)) + "</time>" : ""; };

  /* ---------- route ---------- */
  var R = { sec: "", slug: "", pv: null };
  function parseRoute() {
    var parts = location.pathname.replace(/^\/+/, "").replace(/\/+$/, "").split("/").filter(Boolean);
    R.sec = parts[0] || ""; R.slug = parts[1] ? decodeURIComponent(parts[1]) : "";
    R.pv = /^(journal|project|snippet|video):([a-z0-9_-]{4,40})$/i.exec(new URLSearchParams(location.search).get("preview") || "");
    R.q = new URLSearchParams(location.search);
  }
  parseRoute();

  /* ---------- data ---------- */
  var cache = { items: {} };
  function getJSON(url, headers) { return fetch(url, { headers: headers || {} }).then(function (r) { return r.json().then(function (j) { j.__status = r.status; return j; }); }); }
  function index() {
    return cache.index || (cache.index = getJSON("/api/content?mc=index").then(function (d) {
      if (!d || !d.ok) throw new Error("index");
      ["journal", "projects", "milestones", "snippets", "videos"].forEach(function (k) { d[k] = d[k] || []; });
      d.settings = d.settings || {}; d.stats = d.stats || {};
      return d;
    }).catch(function (e) { cache.index = null; throw e; }));
  }
  function item(kind, slug) {
    if (R.pv) { var tok = null; try { tok = sessionStorage.getItem("uz_admin_token"); } catch (e) {} return getJSON("/api/content?mc=preview&kind=" + R.pv[1] + "&id=" + R.pv[2], tok ? { Authorization: "Bearer " + tok } : {}); }
    var key = kind + "/" + slug;
    return cache.items[key] || (cache.items[key] = getJSON("/api/content?mc=" + kind + "&slug=" + encodeURIComponent(slug)).catch(function (e) { delete cache.items[key]; throw e; }));
  }

  /* ---------- what belongs to what ---------- */
  var SECOF = { journal: "journal", project: "projects", snippet: "snippets", video: "videos" };
  var href = function (k, s) { return "/" + (SECOF[k] || k) + "/" + encodeURIComponent(s); };
  var low = function (s) { return String(s || "").toLowerCase().trim(); };
  function tokensOf(k, r) {
    var out = (r.tags || []).concat(r.technologyStack || []).concat([r.category, r.programmingLanguage, k === "snippet" ? r.language : ""]);
    if (k === "milestone") out.push(tx(r.title));
    return out.map(low).filter(Boolean);
  }
  var reCache = {};
  function hasKey(tokens, keys) {
    return keys.some(function (k) { var re = reCache[k] || (reCache[k] = new RegExp("(^|[^a-z0-9])" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-z0-9])")); return tokens.some(function (x) { return x === k || re.test(x); }); });
  }
  function subjectData(s, d) {
    var m = function (k, rows) { return rows.filter(function (r) { return hasKey(tokensOf(k, r), s.keys); }); };
    var o = { journal: m("journal", d.journal), snippets: m("snippet", d.snippets), videos: m("video", d.videos), projects: m("project", d.projects), milestones: m("milestone", d.milestones) };
    o.total = o.journal.length + o.snippets.length + o.videos.length + o.projects.length;
    var ms = o.milestones, done = ms.filter(function (x) { return x.learningStatus === "completed"; }).length, active = ms.some(function (x) { return x.learningStatus === "learning" || x.learningStatus === "practicing"; });
    o.state = ms.length && done === ms.length ? "done" : active || done || o.total ? "now" : "plan";
    return o;
  }
  function subjectPill(state) { return state === "done" ? pill("s-done", t("done")) : state === "now" ? pill("s-now", t("now")) : pill("s-plan", t("notStarted")); }
  // tracks = milestone categories (e.g. "Python Programming Fundamentals": four courses and a bonus project)
  function tracksOf(milestones) {
    var by = {};
    milestones.forEach(function (m) { var c = m.category || ""; if (!c) return; (by[c] = by[c] || []).push(m); });
    return Object.keys(by).map(function (c) {
      var ms = by[c].slice().sort(function (a, b) { return (a.stage || 9) - (b.stage || 9) || (a.order || 0) - (b.order || 0); });
      var done = ms.filter(function (x) { return x.learningStatus === "completed"; }).length, now = ms.filter(function (x) { return x.learningStatus === "learning" || x.learningStatus === "practicing"; });
      return { name: c, ms: ms, done: done, now: now, total: ms.length, active: now.length > 0 };
    }).sort(function (a, b) { return b.active - a.active || b.total - a.total; });
  }
  function currentFocus(d) {
    return d.milestones.filter(function (m) { return m.learningStatus === "learning" || m.learningStatus === "practicing"; })
      .sort(function (a, b) { return String(b.startDate || "").localeCompare(String(a.startDate || "")); })[0] || null;
  }
  function stageOf(d, id) { var list = d.stages && d.stages.length ? d.stages : STAGES; for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  // connections, both directions, from the index (list pages); detail pages get them from the server
  function linksOf(kind, r, d) {
    var key = kind + ":" + r.id, want = (r.rel || []).slice();
    (r.projectIds || []).forEach(function (id) { want.push("project:" + id); }); (r.articleIds || []).forEach(function (id) { want.push("journal:" + id); });
    var pools = { journal: d.journal, project: d.projects, snippet: d.snippets, video: d.videos, milestone: d.milestones }, out = {};
    Object.keys(pools).forEach(function (k) {
      out[k] = pools[k].filter(function (x) {
        return x.id !== r.id && (want.indexOf(k + ":" + x.id) >= 0 || (x.rel || []).indexOf(key) >= 0 ||
          (kind === "project" && (x.projectIds || []).indexOf(r.id) >= 0) || (kind === "journal" && (x.articleIds || []).indexOf(r.id) >= 0));
      });
    });
    return out;
  }

  /* ---------- small builders ---------- */
  var chip = function (s, attrs) { return '<span class="mc-chip"' + (attrs || "") + ">" + esc(s) + "</span>"; };
  var tagLinks = function (tags, n) { return (tags || []).length ? '<p class="mc-tags">' + tags.slice(0, n || 12).map(function (g) { return '<a class="mc-chip" href="/topics/' + encodeURIComponent(g) + '">#' + esc(g) + "</a>"; }).join("") + "</p>" : ""; };
  var arrow = function (label, url) { return '<a class="mc-link" href="' + url + '">' + esc(label) + ICON("arrow") + "</a>"; };
  var ext = function (label, url, cls) { return '<a class="' + (cls || "mc-link mc-ext") + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + ICON("ext") + "</a>"; };
  var phead = function (kicker, title, lede, extra) { return '<header class="mc-phead"><p class="mc-kicker">' + esc(kicker) + "</p><h1>" + esc(title) + "</h1>" + (lede ? '<p class="mc-lede">' + esc(lede) + "</p>" : "") + (extra || "") + "</header>"; };
  var empty = function (msg, cls) { return '<div class="mc-empty' + (cls ? " " + cls : "") + '">' + esc(msg) + "</div>"; };
  var secHead = function (n, title, lede, link) {
    return '<div class="mc-sec-h"><div>' + (n ? '<span class="mc-num">' + n + "</span>" : "") + "<h2>" + esc(title) + "</h2>" + (lede ? "<p>" + esc(lede) + "</p>" : "") + "</div>" + (link ? arrow(t("all"), link) : "") + "</div>";
  };
  var rt = function (j) { return (j.readingTime || 1) + " " + t("min"); };

  function journalRow(j) {
    return '<li class="mc-row"><div>' + isoDate(j.publishedAt) + "</div>" +
      '<div><p class="mc-meta">' + (j.category ? "<span>" + esc(j.category) + "</span>" : "") + "<span>" + esc(rt(j)) + "</span>" + (j.video ? "<span>▶ " + esc(t("videos")) + "</span>" : "") + "</p>" +
      '<h3 lang="' + txLang(j.title) + '"><a href="' + href("journal", j.slug) + '">' + esc(tx(j.title)) + "</a></h3>" +
      (tx(j.summary) ? '<p lang="' + txLang(j.summary) + '">' + esc(tx(j.summary)) + "</p>" : "") + tagLinks(j.tags, 5) + "</div>" +
      '<div class="mc-row-side">' + (j.coverImage ? '<img class="mc-row-thumb" src="' + esc(j.coverImage) + '" alt="" loading="lazy" decoding="async"/>' : "") + "</div></li>";
  }
  function journalFeature(j) {
    return '<article class="mc-card mc-feature">' + (j.coverImage ? '<img class="mc-cover" src="' + esc(j.coverImage) + '" alt="" loading="lazy" decoding="async"/>' : '<div class="mc-cover-ph" aria-hidden="true">' + MARK + "</div>") +
      '<div class="mc-card-b"><span class="mc-label">' + esc(t("latestEntry")) + '</span><p class="mc-meta">' + isoDate(j.publishedAt) + (j.category ? "<span>" + esc(j.category) + "</span>" : "") + "<span>" + esc(rt(j)) + "</span></p>" +
      '<h3 lang="' + txLang(j.title) + '"><a href="' + href("journal", j.slug) + '">' + esc(tx(j.title)) + "</a></h3>" +
      (tx(j.summary) ? '<p class="mc-desc" lang="' + txLang(j.summary) + '">' + esc(tx(j.summary)) + "</p>" : "") + tagLinks(j.tags, 5) + "</div></article>";
  }
  function projectCard(p) {
    return '<article class="mc-card">' + (p.thumbnail ? '<img class="mc-cover" src="' + esc(p.thumbnail) + '" alt="" loading="lazy" decoding="async"/>' : '<div class="mc-cover-ph" aria-hidden="true">&lt;/&gt;</div>') +
      '<div class="mc-card-b"><p class="mc-meta">' + projPill(p.stage) + "</p>" +
      '<h3 lang="' + txLang(p.title) + '"><a href="' + href("project", p.slug) + '">' + esc(tx(p.title)) + "</a></h3>" +
      (tx(p.description) ? '<p class="mc-desc">' + esc(tx(p.description)) + "</p>" : "") +
      ((p.technologyStack || []).length ? '<p class="mc-tags">' + p.technologyStack.slice(0, 6).map(function (s) { return chip(s); }).join("") + "</p>" : "") +
      '<p class="mc-card-links">' + (p.githubUrl ? '<a href="' + esc(p.githubUrl) + '" target="_blank" rel="noopener noreferrer">GitHub ↗</a>' : "") + (p.demoUrl ? '<a href="' + esc(p.demoUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t("demo")) + " ↗</a>" : "") + "</p></div></article>";
  }
  function projPill(stage) { return pill(stage === "released" || stage === "maintenance" ? "s-done" : ACTIVE.indexOf(stage) >= 0 ? "s-now" : stage === "archived" ? "s-hold" : "s-plan", lab(STAGE, stage) || stage); }
  function snippetCard(s) {
    var code = String(s.code || ""), lines = code.split("\n"), short = lines.length > 12 ? lines.slice(0, 12).join("\n") + "\n…" : code;
    return '<article class="mc-card mc-scard"><div class="mc-card-b"><p class="mc-meta">' + chip(M.LABEL[M.langOf(s.language)] || s.language) + (s.category ? "<span>" + esc(s.category) + "</span>" : "") + (s.tested ? '<span class="mc-status s-done">' + esc(t("tested")) + "</span>" : "") + "</p>" +
      '<h3 lang="' + txLang(s.title) + '"><a href="' + href("snippet", s.slug) + '">' + esc(tx(s.title)) + "</a></h3></div>" + M.codeBlock(short, s.language) + "</article>";
  }
  function videoCard(v) {
    return '<article class="mc-card"><a class="mc-thumb" href="' + href("video", v.slug) + '" tabindex="-1" aria-hidden="true"><img class="mc-cover" src="' + esc(v.thumbnail) + '" alt="" loading="lazy" decoding="async"/>' +
      '<span class="mc-play"></span>' + (v.duration ? '<span class="mc-dur">' + esc(v.duration) + "</span>" : "") + "</a>" +
      '<div class="mc-card-b"><p class="mc-meta">' + isoDate(v.youtubePublishedAt || v.publishedAt) + (v.category ? "<span>" + esc(v.category) + "</span>" : "") + (v.learningStage ? "<span>" + esc(lab(LEVEL, v.learningStage)) + "</span>" : "") + "</p>" +
      '<h3 lang="' + txLang(v.title) + '"><a href="' + href("video", v.slug) + '">' + esc(tx(v.title)) + "</a></h3></div></article>";
  }
  function subjectCard(s, sd) {
    var c = function (n, k) { return n ? "<span>" + n + " " + esc(t(k).toLowerCase()) + "</span>" : ""; };
    return '<article class="mc-subject' + (sd.state === "plan" && !sd.total ? " is-quiet" : "") + '"><span class="mc-glyph" aria-hidden="true">' + esc(s.g) + "</span>" +
      '<h3><a href="/learn/' + s.id + '">' + esc(s[lang] || s.en) + "</a></h3><p>" + esc(s.d[lang === "uz" ? 1 : 0]) + "</p>" + subjectPill(sd.state) +
      '<p class="mc-counts">' + (c(sd.journal.length, "lessons") + c(sd.snippets.length, "snippets") + c(sd.videos.length, "videos") + c(sd.projects.length, "projects") || "<span>—</span>") + "</p></article>";
  }
  function trackPanel(tr, opts) {
    opts = opts || {};
    var pct = tr.total ? Math.round(tr.done / tr.total * 100) : 0;
    return '<div class="mc-panel"><span class="mc-label">' + esc(opts.label || t("currentTrack")) + "</span><h3>" + esc(tr.name) + "</h3>" +
      '<div class="mc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + tr.total + '" aria-valuenow="' + tr.done + '" aria-label="' + esc(t("trackProgress")) + '"><span style="width:' + pct + '%"></span></div>' +
      '<p class="mc-bar-l"><span>' + tr.done + " / " + tr.total + " " + esc(t("ofDone")) + "</span><span>" + pct + "%</span></p>" +
      '<ol class="mc-steps">' + tr.ms.map(function (m, i) {
        var st = m.learningStatus === "completed" ? "done" : m.learningStatus === "learning" || m.learningStatus === "practicing" ? "now" : "";
        var s = msStatus(m.learningStatus);
        return '<li class="' + st + '"><span class="n">' + (st === "done" ? "✓" : i + 1) + '</span><span class="t" lang="' + txLang(m.title) + '">' + esc(tx(m.title)) +
          (m.startDate || m.completionDate ? "<small>" + (m.completionDate ? esc(t("completedOn")) + " " + esc(fmt(m.completionDate)) : esc(t("started")) + " " + esc(fmt(m.startDate))) + "</small>" : "") + "</span>" + pill(s[0], s[1]) + "</li>";
      }).join("") + "</ol>" + (opts.foot === false ? "" : '<p class="mc-note" style="margin-top:14px">' + esc(t("progressNote")) + "</p>") + (opts.link ? '<p style="margin-top:14px">' + opts.link + "</p>" : "") + "</div>";
  }
  function connectedBlock(rel) {
    rel = rel || {};
    var order = [["video", "videos"], ["journal", "journal"], ["snippet", "snippets"], ["project", "projects"], ["milestone", "roadmap"]], rows = order.filter(function (o) { return (rel[o[0]] || []).length; });
    if (!rows.length) return "";
    return '<aside class="mc-connected" aria-label="' + esc(t("connected")) + '"><h2>' + esc(t("connected")) + "</h2><dl>" + rows.map(function (o) {
      return "<dt>" + esc(t(o[1])) + "</dt><dd>" + rel[o[0]].map(function (x) { return o[0] === "milestone" ? '<a href="/roadmap#m-' + esc(x.id) + '">' + esc(tx(x.title)) + "</a>" : '<a href="' + href(o[0], x.slug) + '">' + esc(tx(x.title)) + "</a>"; }).join("") + "</dd>";
    }).join("") + "</dl></aside>";
  }
  function ytId(u) { var y = /(?:youtube\.com\/watch\?(?:[^#\s]*&)?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([\w-]{11})/.exec(u || ""); return y ? y[1] : ""; }
  function videoEmbed(u, title) {
    var y = ytId(u), v = /vimeo\.com\/(\d+)/.exec(u || "");
    if (y) return '<div class="mc-video"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(y) + '" title="' + esc(title || t("videos")) + '" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
    if (v) return '<div class="mc-video"><iframe src="https://player.vimeo.com/video/' + esc(v[1]) + '" title="' + esc(title || t("videos")) + '" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>';
    if (u) return '<div class="mc-video"><video src="' + esc(u) + '" controls preload="metadata"></video></div>';
    return "";
  }
  function prose(o, shift) {
    if (!tx(o)) return { html: "", toc: [] };
    var r = M.render(tx(o), { shift: shift == null ? 1 : shift });
    var note = o && typeof o === "object" && !o[lang] ? '<p class="mc-note-box mc-other-lang">' + esc(lang === "uz" ? T.uz.otherLang.replace("o‘zbek", "ingliz") : T.en.otherLang.replace("English", "Uzbek")) + "</p>" : "";
    return { html: note + '<div class="mc-prose" lang="' + txLang(o) + '">' + r.html + "</div>", toc: r.toc };
  }
  function tocNav(toc, inline) {
    if (!toc || toc.length < 2) return "";
    var list = "<ol>" + toc.map(function (h) { return '<li class="lv' + h.level + '"><a href="#' + esc(h.id) + '">' + esc(h.text.replace(/[*`_]/g, "")) + "</a></li>"; }).join("") + "</ol>";
    return inline ? '<details class="mc-toc-inline mc-toc"><summary>' + esc(t("onThisPage")) + "</summary>" + list + "</details>" : '<nav class="mc-toc" aria-label="' + esc(t("onThisPage")) + '"><p class="mc-toc-h">' + esc(t("onThisPage")) + "</p>" + list + "</nav>";
  }
  function shareBar(title) {
    var u = encodeURIComponent(location.origin + location.pathname), tt = encodeURIComponent(title);
    return '<div class="mc-share" role="group" aria-label="' + esc(t("share")) + '"><button type="button" data-copylink>' + ICON("link") + esc(t("copyLink")) + "</button>" +
      '<a href="https://t.me/share/url?url=' + u + "&text=" + tt + '" target="_blank" rel="noopener noreferrer">Telegram</a>' +
      '<a href="https://x.com/intent/post?url=' + u + "&text=" + tt + '" target="_blank" rel="noopener noreferrer">X</a>' +
      '<a href="https://www.linkedin.com/sharing/share-offsite/?url=' + u + '" target="_blank" rel="noopener noreferrer">LinkedIn</a>' +
      (navigator.share ? '<button type="button" data-share aria-label="' + esc(t("share")) + '">' + ICON("share") + "</button>" : "") + "</div>";
  }
  function setTitle(s, desc) {
    document.title = "UzLeeder — " + (s || "Coding & Learning Journey");
    if (desc) { var m = $('meta[name="description"]'); if (m) m.setAttribute("content", desc); }
  }
  function followLinks(s) {
    var links = (s.links || []).slice();
    if (s.youtubeChannelUrl) links.unshift({ label: "YouTube", url: s.youtubeChannelUrl });
    if (s.telegramChannel) links.push({ label: "Telegram", url: s.telegramChannel });
    return links;
  }
  function uniq(a) { return a.filter(Boolean).filter(function (x, i, s) { return s.indexOf(x) === i; }).sort(); }

  /* ================================================================== views */
  var V = {};

  // the status panel: every line is read from published records
  function terminal(d) {
    var f = currentFocus(d), st = f ? stageOf(d, f.stage) : null, latest = d.journal[0], tr = tracksOf(d.milestones)[0];
    var active = d.projects.filter(function (p) { return ACTIVE.indexOf(p.stage) >= 0; });
    var none = '<span class="mc-term-none">' + esc(t("tNone")) + "</span>";
    var row = function (k, v) { return "<div><dt>" + esc(t(k)) + "</dt><dd>" + (v || none) + "</dd></div>"; };
    var pct = tr && tr.total ? Math.round(tr.done / tr.total * 100) : 0;
    return '<div class="mc-term" role="group" aria-label="Max’s Code status"><div class="mc-term-bar"><i></i><i></i><i></i><span>~/maxs-code — status.log</span></div><dl>' +
      row("tFocus", f ? '<a href="/roadmap#m-' + esc(f.id) + '" lang="' + txLang(f.title) + '">' + esc(tx(f.title)) + "</a>" + pill("s-now", msStatus(f.learningStatus)[1]) : "") +
      row("tStage", st ? esc(t("stage")) + " " + st.id + " — " + esc(st[lang] || st.en) : "") +
      row("tLatest", latest ? '<a href="' + href("journal", latest.slug) + '" lang="' + txLang(latest.title) + '">' + esc(tx(latest.title)) + "</a>" : "") +
      row("tTrack", tr ? esc(tr.name) + " — " + tr.done + "/" + tr.total : "") +
      "</dl>" + (tr ? '<div class="mc-term-bar2" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' : "") +
      '<dl style="padding-top:8px">' + row("tActive", active.length ? active.slice(0, 2).map(function (p) { return '<a href="' + href("project", p.slug) + '">' + esc(tx(p.title)) + "</a>"; }).join(", ") : "") + "</dl>" +
      '<p class="mc-term-foot">' + esc(t("termFoot")) + '<span class="mc-cursor" aria-hidden="true"></span></p></div>';
  }
  function journeyList(d) {
    var data = {}; SUBJECTS.forEach(function (s) { data[s.id] = subjectData(s, d); });
    return '<ol class="mc-journey">' + JOURNEY.map(function (j, i) {
      var ms = d.milestones.filter(function (m) { return (j.stage || []).indexOf(m.stage) >= 0; });
      (j.subj || []).forEach(function (id) { data[id].milestones.forEach(function (m) { if (ms.indexOf(m) < 0) ms.push(m); }); });
      var content = (j.subj || []).reduce(function (a, id) { return a + data[id].total; }, 0);
      var done = ms.filter(function (m) { return m.learningStatus === "completed"; }).length, active = ms.some(function (m) { return m.learningStatus === "learning" || m.learningStatus === "practicing"; });
      var state = ms.length && done === ms.length ? "done" : active || done || content ? "now" : "";
      var note = ms.length ? done + "/" + ms.length + " " + t("milestones") : content ? content + " " + t("items") : "";
      return '<li class="' + state + '"><span class="dot">' + (state === "done" ? "✓" : i + 1) + "</span><b>" + esc(j[lang] || j.en) + "</b>" +
        (state === "done" ? pill("s-done", t("done")) : state === "now" ? pill("s-now", t("now")) : pill("s-plan", t("plan"))) + (note ? "<small>" + esc(note) + "</small>" : "") + "</li>";
    }).join("") + "</ol>";
  }
  function stageBar(d) {
    var stages = d.stages && d.stages.length ? d.stages : STAGES;
    return '<div class="mc-stagebar">' + stages.map(function (g) {
      var ms = d.milestones.filter(function (m) { return m.stage === g.id; }), done = ms.filter(function (m) { return m.learningStatus === "completed"; }).length;
      var cur = ms.some(function (m) { return m.learningStatus === "learning" || m.learningStatus === "practicing"; });
      return '<a class="mc-stage ' + (cur ? "now" : ms.length && done === ms.length ? "done" : "") + '" href="/roadmap#stage-' + g.id + '"><span class="mc-num">' + esc(t("stage")) + " 0" + g.id + "</span><b>" + esc(g[lang] || g.en) + "</b><small>" +
        (ms.length ? done + "/" + ms.length + " " + esc(t("ofDone")) : esc(t("plan"))) + "</small></a>";
    }).join("") + "</div>";
  }

  V.home = function (d) {
    setTitle("", t("heroLede"));
    var st = d.stats || {}, tr = tracksOf(d.milestones)[0];
    var facts = [esc(t("identity"))];
    if (st.posts) facts.push("<b>" + st.posts + "</b> " + esc(two(st.posts === 1 ? "entry" : "entries", "yozuv")));
    if (st.snippets) facts.push("<b>" + st.snippets + "</b> " + esc(two("snippets", "snippet")));
    if (st.projects) facts.push("<b>" + st.projects + "</b> " + esc(two(st.projects === 1 ? "project" : "projects", "loyiha")));
    if (st.firstPost) facts.push(esc(two("since ", "")) + esc(fmt(st.firstPost)) + esc(two("", " dan beri")));
    var html = '<section class="mc-hero"><div class="mc-wrap mc-hero-in"><div><p class="mc-kicker">Max’s Code</p>' +
      "<h1>" + esc(t("h1a")) + ' <span class="b">' + esc(t("h1b")) + "</span></h1>" + '<p class="mc-lede">' + esc(t("heroLede")) + "</p>" +
      '<div class="mc-ctas"><a class="mc-btn mc-btn-primary" href="/journal">' + esc(t("ctaJourney")) + ICON("arrow") + '</a><a class="mc-btn mc-btn-ghost" href="/projects">' + esc(t("ctaProjects")) + "</a></div>" +
      '<p class="mc-hero-facts">' + facts.map(function (f) { return "<span>" + f + "</span>"; }).join("") + "</p></div>" + terminal(d) + "</div></section>";
    html += '<div class="mc-wrap">';
    html += '<section class="mc-sec" aria-labelledby="hJourney">' + secHead("01", t("secJourney"), t("secJourneyP"), "/roadmap").replace("<h2>", '<h2 id="hJourney">') + journeyList(d) + "</section>";
    html += '<section class="mc-sec">' + secHead("02", t("secJournal"), t("secJournalP"), d.journal.length ? "/journal" : "") + (d.journal.length ? '<ol class="mc-rows">' + d.journal.slice(0, 3).map(journalRow).join("") + "</ol>" : empty(t("noPosts"))) + "</section>";
    var feat = d.projects.filter(function (p) { return p.featured; }); feat = (feat.length ? feat : d.projects).slice(0, 3);
    html += '<section class="mc-sec">' + secHead("03", t("secProjects"), t("secProjectsP"), d.projects.length ? "/projects" : "") + (feat.length ? '<div class="mc-grid">' + feat.map(projectCard).join("") + "</div>" : empty(t("noProjects"))) + "</section>";
    // learning lab: the current track, recently studied topics, one example
    var recentCats = uniq(d.snippets.slice(0, 40).map(function (s) { return s.category; })).slice(0, 14);
    var example = d.snippets[0];
    html += '<section class="mc-sec">' + secHead("04", t("secLab"), t("secLabP"), "/learn") + '<div class="mc-split">' +
      (tr ? trackPanel(tr, { link: arrow(t("openTrack"), "/learn/python"), foot: false }) : '<div class="mc-panel">' + empty(t("emptySubject")) + "</div>") +
      '<div class="mc-panel"><span class="mc-label">' + esc(two("Recently studied", "Yaqinda o‘rganilgan")) + "</span>" +
      (recentCats.length ? '<div class="mc-topic-cloud">' + recentCats.map(function (c) { return '<a class="mc-chip" href="/snippets?cat=' + encodeURIComponent(c) + '">' + esc(c) + "</a>"; }).join("") + "</div>" : '<p class="mc-note">' + esc(t("noTopics")) + "</p>") +
      (example ? '<div style="margin-top:18px">' + M.codeBlock(example.code, example.language) + '<p class="mc-note" style="margin-top:8px">' + arrow(tx(example.title), href("snippet", example.slug)) + "</p></div>" : "") +
      '<p class="mc-ctas" style="margin-top:18px"><a class="mc-btn mc-btn-ghost mc-btn-sm" href="/app">' + ICON("lock") + esc(t("openApp")) + "</a></p></div></div></section>";
    html += '<section class="mc-sec">' + secHead("05", t("secSnippets"), t("secSnippetsP"), d.snippets.length ? "/snippets" : "") + (d.snippets.length ? '<div class="mc-grid mc-grid-2">' + d.snippets.slice(1, 5).map(snippetCard).join("") + "</div>" : empty(t("noSnippets"))) + "</section>";
    var s = d.settings || {};
    html += '<section class="mc-sec">' + secHead("06", t("secVideos"), t("secVideosP"), d.videos.length ? "/videos" : "") + (d.videos.length ? '<div class="mc-grid">' + d.videos.slice(0, 3).map(videoCard).join("") + "</div>" : empty(t("noVideos"))) +
      (s.youtubeChannelUrl ? '<p style="margin-top:16px">' + ext(t("subscribe"), s.youtubeChannelUrl) + "</p>" : "") + "</section>";
    html += '<section class="mc-sec">' + secHead("07", t("secRoadmap"), t("secRoadmapP"), "/roadmap") + stageBar(d) + "</section>";
    html += '<section class="mc-final">' + MARK + "<h2>" + esc(t("finalH")) + "</h2><p>" + esc(t("finalP")) + '</p><div class="mc-ctas"><a class="mc-btn mc-btn-primary" href="/learn">' + esc(t("learnH")) + ICON("arrow") + '</a><a class="mc-btn mc-btn-ghost" href="/about">' + esc(t("aboutH")) + "</a></div></section>";
    view.innerHTML = html + "</div>";
  };

  /* ---------- journal ---------- */
  V.journal = function (d) {
    setTitle(t("journal"), t("secJournalP"));
    var J = d.journal, cats = uniq(J.map(function (j) { return j.category; })), tags = uniq([].concat.apply([], J.map(function (j) { return j.tags || []; })));
    var html = '<div class="mc-wrap">' + phead(t("journal"), two("Developer Journal", "Dasturchi jurnali"), two("The central archive of the journey: what I learned, built and fixed — lessons, experiments and project notes.", "Yo‘lning markaziy arxivi: nimani o‘rgandim, qurdim va tuzatdim — darslar, tajribalar va loyiha qaydlari."));
    if (!J.length) { view.innerHTML = html + empty(t("noPosts")) + "</div>"; return; }
    if (J.length > 3) html += '<div style="margin-bottom:36px">' + journalFeature(J[0]) + "</div>";
    html += filters({ cats: cats, tags: tags, levels: uniq(J.map(function (j) { return j.learningStage; })), langs: uniq(J.map(function (j) { return j.programmingLanguage; })) }) +
      '<h2 class="pp-vh">' + esc(t("results")) + '</h2><p class="mc-count" id="mcCount" aria-live="polite"></p><ol class="mc-rows" id="mcList"></ol></div>';
    view.innerHTML = html;
    bindFilter(J, journalRow, function (j) { return [tx(j.title), tx(j.summary), (j.tags || []).join(" "), j.category].join(" "); },
      function (j, f) { return (!f.cat || j.category === f.cat) && (!f.tag || (j.tags || []).indexOf(f.tag) >= 0) && (!f.level || j.learningStage === f.level) && (!f.lang || j.programmingLanguage === f.lang); });
  };
  V.journalItem = function (j, d) {
    var title = tx(j.title), P = prose(j.content, 1), rel = j.related || {};
    setTitle(j.seoTitle || title, j.seoDescription || tx(j.summary));
    var meta = '<p class="mc-meta">' + (j.publishedAt ? isoDate(j.publishedAt) : chip("Draft")) + "<span>" + esc(rt(j)) + "</span>" + (j.category ? "<span>" + esc(j.category) + "</span>" : "") +
      (j.programmingLanguage ? "<span>" + esc(M.LABEL[M.langOf(j.programmingLanguage)] || j.programmingLanguage) + "</span>" : "") + (j.learningStage ? "<span>" + esc(lab(LEVEL, j.learningStage)) + "</span>" : "") + "</p>";
    var html = '<div class="mc-wrap mc-article-wrap"><article class="mc-article">' + (R.pv ? '<p class="mc-preview" role="status">' + esc(t("preview")) + "</p>" : "") +
      '<p class="mc-back"><a href="/journal">← ' + esc(t("journal")) + "</a></p>" +
      '<header class="mc-post-h">' + (j.category ? '<p class="mc-kicker">' + esc(j.category) + "</p>" : "") + '<h1 lang="' + txLang(j.title) + '">' + esc(title) + "</h1>" +
      (tx(j.summary) ? '<p class="mc-lede" lang="' + txLang(j.summary) + '">' + esc(tx(j.summary)) + "</p>" : "") +
      '<div class="mc-byline"><span class="mc-avatar">' + MARK + "</span><div><b>" + esc(AUTHOR_NAME) + "</b><small>" + esc(t("byRole")) + "</small></div>" + shareBar(title) + "</div>" + meta + "</header>" +
      (j.coverImage ? '<img class="mc-post-cover" src="' + esc(j.coverImage) + '" alt="" decoding="async"/>' : "") +
      (j.video ? videoEmbed(j.video, title) : "") + tocNav(P.toc, true) + P.html +
      '<footer class="mc-post-foot">' + tagLinks(j.tags) + connectedBlock(rel) +
      (j.updatedAt && j.publishedAt && j.updatedAt.slice(0, 10) !== j.publishedAt.slice(0, 10) ? '<p class="mc-meta"><span>' + esc(t("updated")) + " " + esc(fmt(j.updatedAt)) + "</span></p>" : "") +
      '<div id="mcMore"></div></footer></article><aside class="mc-aside">' + tocNav(P.toc) + "</aside></div>";
    view.innerHTML = html;
    articleTools();
    if (!R.pv) moreFor("journal", j);
  };

  /* ---------- learn ---------- */
  V.learn = function (d) {
    if (R.slug) return V.subject(d);
    setTitle(t("learnH"), t("learnP"));
    var trs = tracksOf(d.milestones), cur = trs.filter(function (x) { return x.active; })[0] || trs[0];
    var html = '<div class="mc-wrap">' + phead(t("learn"), t("learnH"), t("learnP"));
    if (cur) {
      var sid = SUBJECTS.filter(function (s) { return hasKey([low(cur.name)], s.keys); })[0];
      html += '<section class="mc-track"><div><span class="mc-label">' + esc(t("currentTrack")) + "</span><h2>" + esc(cur.name) + '</h2><p class="mc-lede" style="font-size:1rem">' +
        esc(two(cur.total + " parts — " + cur.done + " completed, " + cur.now.length + " in progress. Each part is marked done only when the course work is actually finished.",
          cur.total + " qism — " + cur.done + " tasi tugatilgan, " + cur.now.length + " tasi jarayonda. Har bir qism kurs ishi haqiqatan tugagandagina belgilanadi.")) + "</p>" +
        '<div class="mc-ctas">' + (sid ? '<a class="mc-btn mc-btn-primary" href="/learn/' + sid.id + '">' + esc(t("openTrack")) + ICON("arrow") + "</a>" : "") + '<a class="mc-btn mc-btn-ghost" href="/app">' + ICON("lock") + esc(t("openApp")) + "</a></div></div>" +
        trackPanel(cur, { label: t("trackProgress") }) + "</section>";
    }
    html += '<section class="mc-learn-sec"><h2>' + esc(t("subjects")) + '</h2><p class="mc-note">' + esc(t("subjectsP")) + '</p><div class="mc-subjects">' +
      SUBJECTS.map(function (s) { return { s: s, d: subjectData(s, d) }; }).sort(function (a, b) { return (b.d.state !== "plan") - (a.d.state !== "plan") || b.d.total - a.d.total; })
        .map(function (x) { return subjectCard(x.s, x.d); }).join("") + "</div></section>";
    html += '<section class="mc-learn-sec"><div class="mc-panel"><span class="mc-label">Beta</span><h3>' + esc(t("practice")) + '</h3><p class="mc-note" style="margin-top:6px">' + esc(t("practiceP")) +
      '</p><p class="mc-ctas" style="margin-top:16px"><a class="mc-btn mc-btn-primary mc-btn-sm" href="/app">' + ICON("lock") + esc(t("openApp")) + "</a></p></div></section></div>";
    view.innerHTML = html;
  };
  V.subject = function (d) {
    var s = SUBJECTS.filter(function (x) { return x.id === R.slug; })[0];
    if (!s) return notFound();
    var sd = subjectData(s, d), name = s[lang] || s.en;
    setTitle(name + " — " + t("learn"), s.d[0]);
    var trs = tracksOf(sd.milestones);
    var counts = [[sd.journal.length, "lessons"], [sd.snippets.length, "snippets"], [sd.videos.length, "videos"], [sd.projects.length, "projects"]].filter(function (c) { return c[0]; });
    var html = '<div class="mc-wrap"><p class="mc-back"><a href="/learn">← ' + esc(t("learnH")) + "</a></p>" +
      phead(t("learn") + " / " + name, name, s.d[lang === "uz" ? 1 : 0], '<div class="mc-legend">' + subjectPill(sd.state) + counts.map(function (c) { return chip(c[0] + " " + t(c[1]).toLowerCase()); }).join("") + "</div>");
    if (!sd.total && !sd.milestones.length) {
      view.innerHTML = html + empty(t("emptySubject")) + '<p style="margin-top:22px">' + arrow(t("roadmapH"), "/roadmap") + "</p></div>"; return;
    }
    // the track(s) and their real progress
    if (trs.length) html += '<section class="mc-learn-sec"><h2>' + esc(t("track")) + '</h2><p class="mc-note">' + esc(t("progressNote")) + '</p><div class="mc-split">' + trs.map(function (tr) { return trackPanel(tr, { label: t("trackProgress"), foot: false, link: arrow(t("roadmap"), "/roadmap") }); }).join("") +
      (trs.length === 1 ? '<div class="mc-panel"><span class="mc-label">' + esc(t("overview")) + "</span>" + trs[0].ms.filter(function (m) { return tx(m.description); }).slice(0, 2).map(function (m) { return "<h3 style=\"margin-top:8px\">" + esc(tx(m.title)) + "</h3>" + prose(m.description, 2).html; }).join("") +
        (trs[0].ms.some(function (m) { return tx(m.description); }) ? "" : '<p class="mc-note">' + esc(s.d[lang === "uz" ? 1 : 0]) + "</p>") +
        '<p class="mc-ctas" style="margin-top:18px"><a class="mc-btn mc-btn-ghost mc-btn-sm" href="/app">' + ICON("lock") + esc(t("practice")) + "</a></p></div>" : "") + "</div></section>";
    // topics: the Python map for Python and the fundamentals; for other subjects, the tags of what is published
    var pool = sd.snippets.map(function (x) { return ["snippet", x]; }).concat(sd.journal.map(function (x) { return ["journal", x]; }), sd.videos.map(function (x) { return ["video", x]; }));
    if (s.id === "python" || s.id === "programming-fundamentals") {
      html += '<section class="mc-learn-sec"><h2>' + esc(t("topicsH")) + '</h2><p class="mc-note">' + esc(two("Each topic links to the snippets and lessons published about it. Dashed topics have nothing published yet.", "Har bir mavzu u haqda chop etilgan snippet va darslarga olib boradi. Uzuq chiziqli mavzular bo‘yicha hali hech narsa yo‘q.")) + '</p><div class="mc-topics-grid">' +
        PY_TOPICS.map(function (tp) {
          var n = pool.filter(function (x) { return hasKey(tokensOf(x[0], x[1]), tp[2]); }).length;
          return n ? '<a class="mc-topic" href="/topics/' + encodeURIComponent(tp[2][0]) + '"><span>' + esc(lang === "uz" ? tp[1] : tp[0]) + "</span><small>" + n + "</small></a>"
            : '<span class="mc-topic is-empty"><span>' + esc(lang === "uz" ? tp[1] : tp[0]) + "</span><small>" + esc(t("notYet")) + "</small></span>";
        }).join("") + "</div></section>";
    } else {
      var tagCount = {}; pool.forEach(function (x) { (x[1].tags || []).forEach(function (g) { tagCount[g] = (tagCount[g] || 0) + 1; }); });
      var tg = Object.keys(tagCount).sort(function (a, b) { return tagCount[b] - tagCount[a]; }).slice(0, 24);
      if (tg.length) html += '<section class="mc-learn-sec"><h2>' + esc(t("topicsH")) + '</h2><div class="mc-tagcloud">' + tg.map(function (g) { return '<a class="mc-chip" href="/topics/' + encodeURIComponent(g) + '">#' + esc(g) + " <small>" + tagCount[g] + "</small></a>"; }).join("") + "</div></section>";
    }
    if (sd.journal.length) html += '<section class="mc-learn-sec"><h2>' + esc(t("lessons")) + '</h2><ol class="mc-rows">' + sd.journal.map(journalRow).join("") + "</ol></section>";
    if (sd.snippets.length) html += '<section class="mc-learn-sec"><div class="mc-sec-h" style="margin-bottom:16px"><h2>' + esc(t("codeExamples")) + "</h2>" + (sd.snippets.length > 6 ? arrow(t("allSnippetsIn") + " (" + sd.snippets.length + ")", "/snippets" + (s.id === "python" ? "?lang=python" : "")) : "") + '</div><div class="mc-grid mc-grid-2">' + sd.snippets.slice(0, 6).map(snippetCard).join("") + "</div></section>";
    if (sd.videos.length) html += '<section class="mc-learn-sec"><h2>' + esc(t("videos")) + '</h2><div class="mc-grid">' + sd.videos.slice(0, 6).map(videoCard).join("") + "</div></section>";
    // related projects: matched by stack, or connected to this subject's milestones
    var projs = sd.projects.slice();
    sd.milestones.forEach(function (m) { linksOf("milestone", m, d).project.forEach(function (p) { if (projs.indexOf(p) < 0) projs.push(p); }); });
    if (projs.length) html += '<section class="mc-learn-sec"><h2>' + esc(t("relProjects")) + '</h2><div class="mc-grid">' + projs.map(projectCard).join("") + "</div></section>";
    var res = [].concat.apply([], sd.milestones.map(function (m) { return m.resources || []; }));
    if (res.length) html += '<section class="mc-learn-sec"><h2>' + esc(t("resources")) + '</h2><ul class="mc-hits">' + res.map(function (r) { return '<li class="mc-hit">' + chip("↗") + '<a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.label) + "</a></li>"; }).join("") + "</ul></section>";
    view.innerHTML = html + "</div>";
  };

  /* ---------- projects ---------- */
  V.projects = function (d) {
    setTitle(t("projects"), t("secProjectsP"));
    var html = '<div class="mc-wrap">' + phead(t("projects"), two("Project Laboratory", "Loyihalar laboratoriyasi"), two("Products and experiments, documented as technical case studies — the problem, the build, the challenges and what I learned.", "Mahsulotlar va tajribalar texnik keys sifatida: muammo, qurilish, qiyinchiliklar va xulosalar."));
    if (!d.projects.length) { view.innerHTML = html + empty(t("noProjects")) + "</div>"; return; }
    view.innerHTML = html + filters({ stages: uniq(d.projects.map(function (p) { return p.stage; })) }) + '<h2 class="pp-vh">' + esc(t("results")) + '</h2><p class="mc-count" id="mcCount" aria-live="polite"></p><div class="mc-grid" id="mcList"></div></div>';
    bindFilter(d.projects, projectCard, function (p) { return [tx(p.title), tx(p.description), (p.technologyStack || []).join(" ")].join(" "); }, function (p, f) { return !f.stage || p.stage === f.stage; });
  };
  V.projectItem = function (p) {
    var title = tx(p.title), P = prose(p.content, 1);
    setTitle(title, p.seoDescription || tx(p.description));
    var at = LIFE.indexOf(p.stage), fin = p.stage === "maintenance" ? LIFE.length : at;
    var life = p.stage === "archived" ? "" : '<ol class="mc-lifecycle" aria-label="' + esc(t("lifecycle")) + '">' + LIFE.map(function (k, i) {
      return '<li class="' + (i < fin || (k === "released" && fin >= LIFE.length - 1 && p.stage !== "testing") ? "done" : i === fin ? "now" : "") + '"' + (i === fin ? ' aria-current="step"' : "") + "><span>" + esc(lab(STAGE, k)) + "</span></li>";
    }).join("") + "</ol>";
    var first = (p.timeline || [])[0];
    var facts = '<dl class="mc-facts"><div><dt>' + esc(t("status")) + "</dt><dd>" + projPill(p.stage) + "</dd></div>" +
      ((p.technologyStack || []).length ? "<div><dt>" + esc(t("stack")) + "</dt><dd>" + p.technologyStack.map(function (s) { return chip(s); }).join("") + "</dd></div>" : "") +
      (p.githubUrl ? "<div><dt>" + esc(t("repo")) + "</dt><dd>" + ext(p.githubUrl.replace(/^https:\/\/github\.com\//, ""), p.githubUrl) + "</dd></div>" : "") +
      (p.demoUrl ? "<div><dt>" + esc(t("demo")) + "</dt><dd>" + ext(p.demoUrl.replace(/^https:\/\//, "").replace(/\/$/, ""), p.demoUrl) + "</dd></div>" : "") +
      (first ? "<div><dt>" + esc(t("startedOn")) + "</dt><dd>" + isoDate(first.date) + "</dd></div>" : p.publishedAt ? "<div><dt>" + esc(t("published")) + "</dt><dd>" + isoDate(p.publishedAt) + "</dd></div>" : "") + "</dl>";
    var gal = (p.gallery || []).map(function (g, i) { return '<a href="' + esc(g) + '" target="_blank" rel="noopener noreferrer"><img src="' + esc(g) + '" alt="' + esc(title + " — " + t("screenshots") + " " + (i + 1)) + '" loading="lazy" decoding="async"/></a>'; }).join("");
    var tl = (p.timeline || []).map(function (x, i, a) { return '<li class="' + (i < a.length - 1 ? "done" : "now") + '"><p class="mc-meta">' + isoDate(x.date) + '</p><h3 lang="' + txLang(x.title) + '">' + esc(tx(x.title)) + "</h3>" + (tx(x.note) ? "<p>" + esc(tx(x.note)) + "</p>" : "") + "</li>"; }).join("");
    view.innerHTML = '<div class="mc-wrap mc-article-wrap"><article class="mc-article">' + (R.pv ? '<p class="mc-preview" role="status">' + esc(t("preview")) + "</p>" : "") +
      '<p class="mc-back"><a href="/projects">← ' + esc(t("projects")) + "</a></p>" +
      '<header class="mc-post-h"><p class="mc-kicker">' + esc(two("Project", "Loyiha")) + '</p><h1 lang="' + txLang(p.title) + '">' + esc(title) + "</h1>" + (tx(p.description) ? '<p class="mc-lede">' + esc(tx(p.description)) + "</p>" : "") + life +
      '<div class="mc-ctas">' + (p.demoUrl ? ext(t("demo"), p.demoUrl, "mc-btn mc-btn-primary") : "") + (p.githubUrl ? ext("GitHub", p.githubUrl, "mc-btn mc-btn-ghost") : "") + "</div></header>" +
      facts + (p.thumbnail ? '<img class="mc-post-cover" src="' + esc(p.thumbnail) + '" alt="" decoding="async"/>' : "") + tocNav(P.toc, true) + P.html +
      (gal ? '<section class="mc-learn-sec"><h2>' + esc(t("screenshots")) + '</h2><div class="mc-gallery">' + gal + "</div></section>" : "") +
      (tl ? '<section class="mc-learn-sec"><h2>' + esc(t("timeline")) + '</h2><ol class="mc-timeline">' + tl + "</ol></section>" : "") +
      '<footer class="mc-post-foot">' + connectedBlock(p.related) + "</footer></article><aside class=\"mc-aside\">" + tocNav(P.toc) + "</aside></div>";
    articleTools();
  };

  /* ---------- snippets ---------- */
  V.snippets = function (d) {
    setTitle(t("snippets"), t("secSnippetsP"));
    var S = d.snippets, html = '<div class="mc-wrap">' + phead(t("snippets"), two("Code Snippet Library", "Kod snippetlari kutubxonasi"), two("Small, reusable pieces of code with explanations — searchable by language, category and tag. Python snippets run right in your browser.", "Tushuntirishli kichik, qayta ishlatiladigan kod qismlari — til, bo‘lim va teg bo‘yicha qidiriladi. Python snippetlari to‘g‘ridan-to‘g‘ri brauzeringizda ishlaydi."));
    if (!S.length) { view.innerHTML = html + empty(t("noSnippets")) + "</div>"; return; }
    view.innerHTML = html + filters({ cats: uniq(S.map(function (s) { return s.category; })), langs: uniq(S.map(function (s) { return s.language; })), tags: uniq([].concat.apply([], S.map(function (s) { return s.tags || []; }))) }) +
      '<h2 class="pp-vh">' + esc(t("results")) + '</h2><p class="mc-count" id="mcCount" aria-live="polite"></p><div class="mc-grid mc-grid-2" id="mcList"></div></div>';
    bindFilter(S, snippetCard, function (s) { return [tx(s.title), tx(s.explanation), s.code, (s.tags || []).join(" "), s.category].join(" "); },
      function (s, f) { return (!f.cat || s.category === f.cat) && (!f.lang || s.language === f.lang) && (!f.tag || (s.tags || []).indexOf(f.tag) >= 0); });
  };
  V.snippetItem = function (s, d) {
    var title = tx(s.title), P = prose(s.explanation, 1), py = M.langOf(s.language) === "python";
    setTitle(title, tx(s.explanation).replace(/\s+/g, " ").slice(0, 160));
    view.innerHTML = '<div class="mc-wrap" style="max-width:920px"><article class="mc-article">' + (R.pv ? '<p class="mc-preview" role="status">' + esc(t("preview")) + "</p>" : "") +
      '<p class="mc-back"><a href="/snippets">← ' + esc(t("snippets")) + "</a></p>" +
      '<header class="mc-post-h"><p class="mc-kicker">' + esc((M.LABEL[M.langOf(s.language)] || s.language) + (s.category ? " · " + s.category : "")) + '</p><h1 lang="' + txLang(s.title) + '">' + esc(title) + "</h1>" +
      '<p class="mc-meta" style="margin-top:14px">' + isoDate(s.publishedAt) + (s.tested ? pill("s-done", t("tested") + (s.testedNote ? " — " + s.testedNote : "")) : "") + "</p></header>" +
      '<div style="margin-top:24px" id="mcSnipCode">' + M.codeBlock(s.code, s.language) + "</div>" +
      (py ? '<div class="mc-run"><p class="mc-ctas" style="margin-top:14px"><button type="button" class="mc-btn mc-btn-primary mc-btn-sm" id="mcRun">▶ ' + esc(t("run")) + '</button><span class="mc-note" style="align-self:center">' + esc(t("runNote")) + '</span></p><div id="mcRunOut" hidden></div></div>' : "") +
      (s.repoUrl ? '<p style="margin-top:14px">' + ext(t("sourceRepo"), s.repoUrl) + "</p>" : "") +
      (P.html ? '<section class="mc-learn-sec"><h2>' + esc(t("explanation")) + "</h2>" + P.html + "</section>" : "") +
      '<footer class="mc-post-foot">' + tagLinks(s.tags) + connectedBlock(s.related) + '<div id="mcMore"></div></footer></article></div>';
    if (py) bindRun(s.code);
    if (!R.pv) moreFor("snippet", s);
  };
  // Python runs in a Web Worker (Pyodide/WebAssembly) in the visitor's browser, with a 10-second limit — never on a server
  var pyw = null, pyReady = null, runId = 0;
  function pyWorker() {
    if (pyReady) return pyReady;
    pyReady = new Promise(function (ok, no) {
      try { pyw = new Worker("/maxcode-py-worker.js?v=1"); } catch (e) { return no(e); }
      pyw.onmessage = function (e) { if (e.data.type === "ready") ok(pyw); else if (e.data.type === "loadError") no(new Error(e.data.error)); };
      pyw.onerror = function () { no(new Error("worker")); };
    });
    pyReady.catch(function () { pyReady = null; });
    return pyReady;
  }
  function bindRun(code) {
    var btn = $("#mcRun"), out = $("#mcRunOut");
    if (!btn) return;
    btn.addEventListener("click", function () {
      btn.disabled = true; btn.textContent = t("running"); out.hidden = false;
      out.innerHTML = M.codeBlock("…", "text").replace(">Text<", ">" + esc(t("output")) + "<");
      var id = ++runId, timer;
      pyWorker().then(function (w) {
        return new Promise(function (ok) {
          timer = setTimeout(function () { w.terminate(); pyw = null; pyReady = null; ok({ error: t("timeout") }); }, 10000);
          var h = function (e) { if (e.data.type === "result" && e.data.id === id) { w.removeEventListener("message", h); clearTimeout(timer); ok(e.data); } };
          w.addEventListener("message", h); w.postMessage({ id: id, code: code });
        });
      }).then(function (r) {
        var text = (r.stdout || "") + (r.error ? (r.stdout ? "\n" : "") + r.error : "");
        out.innerHTML = M.codeBlock(text || t("noOutput"), "text").replace(">Text<", ">" + esc(t("output")) + "<");
      }).catch(function () { out.innerHTML = empty(t("runFail"), "mc-error"); })
        .then(function () { btn.disabled = false; btn.textContent = "▶ " + t("run"); });
    });
  }

  /* ---------- videos ---------- */
  V.videos = function (d) {
    setTitle(t("videos"), t("secVideosP"));
    var s = d.settings || {}, html = '<div class="mc-wrap">' + phead(t("videos"), two("Video Hub", "Video markazi"), two("Lessons and build sessions — each video connected to the articles, code and projects that go with it.", "Darslar va qurilish seanslari — har bir video unga tegishli maqola, kod va loyihalar bilan bog‘langan."),
      s.youtubeChannelUrl ? '<p class="mc-ctas">' + ext(t("subscribe"), s.youtubeChannelUrl, "mc-btn mc-btn-ghost mc-btn-sm") + "</p>" : "");
    if (!d.videos.length) { view.innerHTML = html + empty(t("noVideos")) + "</div>"; return; }
    view.innerHTML = html + filters({ cats: uniq(d.videos.map(function (v) { return v.category; })), levels: uniq(d.videos.map(function (v) { return v.learningStage; })), tags: uniq([].concat.apply([], d.videos.map(function (v) { return v.tags || []; }))) }) +
      '<h2 class="pp-vh">' + esc(t("results")) + '</h2><p class="mc-count" id="mcCount" aria-live="polite"></p><div class="mc-grid" id="mcList"></div></div>';
    bindFilter(d.videos, videoCard, function (v) { return [tx(v.title), tx(v.description), (v.tags || []).join(" "), v.category].join(" "); },
      function (v, f) { return (!f.cat || v.category === f.cat) && (!f.level || v.learningStage === f.level) && (!f.tag || (v.tags || []).indexOf(f.tag) >= 0); });
  };
  // chapters: lines in the description that start with a timestamp (as YouTube writes them)
  function chaptersOf(desc, yt) {
    var out = [];
    String(desc || "").split("\n").forEach(function (l) {
      var m = /^\s*(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\s*[-–—:]?\s*(.+)$/.exec(l);
      if (m) out.push({ s: (+m[1] || 0) * 3600 + (+m[2]) * 60 + (+m[3]), at: (m[1] ? m[1] + ":" : "") + m[2] + ":" + m[3], title: m[4].trim() });
    });
    return out.length >= 2 && yt ? '<section class="mc-learn-sec"><h2>' + esc(t("chapters")) + '</h2><ol class="mc-hits">' + out.map(function (c) {
      return '<li class="mc-hit">' + chip(c.at) + '<a href="https://www.youtube.com/watch?v=' + esc(yt) + "&amp;t=" + c.s + 's" target="_blank" rel="noopener noreferrer">' + esc(c.title) + "</a></li>"; }).join("") + "</ol></section>" : "";
  }
  V.videoItem = function (v, d) {
    var title = tx(v.title), desc = tx(v.description), s = (d && d.settings) || {};
    setTitle(title, (v.seoDescription || desc).replace(/\s+/g, " ").slice(0, 160));
    view.innerHTML = '<div class="mc-wrap" style="max-width:1000px"><article class="mc-article">' + (R.pv ? '<p class="mc-preview" role="status">' + esc(t("preview")) + "</p>" : "") +
      '<p class="mc-back"><a href="/videos">← ' + esc(t("videos")) + "</a></p>" +
      '<header class="mc-post-h"><p class="mc-kicker">' + esc(v.category || t("videos")) + '</p><h1 lang="' + txLang(v.title) + '">' + esc(title) + "</h1>" +
      '<p class="mc-meta" style="margin-top:14px">' + (v.youtubePublishedAt ? "<span>" + esc(t("onYt")) + " " + esc(fmt(v.youtubePublishedAt)) + "</span>" : "") + (v.learningStage ? "<span>" + esc(lab(LEVEL, v.learningStage)) + "</span>" : "") + (v.duration ? "<span>" + esc(v.duration) + "</span>" : "") + "</p></header>" +
      videoEmbed(v.url, title) + '<p class="mc-ctas">' + ext(t("watchYt"), v.url, "mc-btn mc-btn-ghost mc-btn-sm") + (s.youtubeChannelUrl ? ext(t("subscribe"), s.youtubeChannelUrl, "mc-btn mc-btn-ghost mc-btn-sm") : "") + "</p>" +
      (desc ? '<div class="mc-ytdesc" lang="' + txLang(v.description) + '" style="margin-top:24px">' + esc(desc) + "</div>" : "") + chaptersOf(desc, v.youtubeId || ytId(v.url)) +
      '<footer class="mc-post-foot">' + tagLinks(v.tags) + connectedBlock(v.related) + '<div id="mcMore"></div></footer></article></div>';
    if (!R.pv) moreFor("video", v);
  };

  /* ---------- roadmap ---------- */
  function milestoneCard(m, d) {
    var L = linksOf("milestone", m, d), s = msStatus(m.learningStatus);
    var rel = function (k, label) { return L[k].length ? "<dt>" + esc(label) + "</dt><dd>" + L[k].map(function (x) { return '<a href="' + href(k, x.slug) + '">' + esc(tx(x.title)) + "</a>"; }).join("") + "</dd>" : ""; };
    var mats = rel("journal", t("journal")) + rel("video", t("videos")) + rel("snippet", t("snippets"));
    var dl = (m.startDate ? "<dt>" + esc(t("started")) + "</dt><dd>" + isoDate(m.startDate) + "</dd>" : "") + (m.completionDate ? "<dt>" + esc(t("completedOn")) + "</dt><dd>" + isoDate(m.completionDate) + "</dd>" : "") +
      (mats ? mats.replace(/<dt>/, "<dt>").replace(esc(t("journal")) + "</dt>", esc(t("materials")) + " · " + esc(t("journal")) + "</dt>") : "") + rel("project", t("projects")) +
      ((m.resources || []).length ? "<dt>" + esc(t("resources")) + "</dt><dd>" + m.resources.map(function (r) { return '<a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.label) + " ↗</a>"; }).join("") + "</dd>" : "");
    return '<li class="' + (m.learningStatus === "completed" ? "done" : s[0] === "s-now" ? "now" : "") + '" id="m-' + esc(m.id) + '"><div class="mc-ms"><div class="mc-ms-h"><h3 lang="' + txLang(m.title) + '" style="margin:0">' + esc(tx(m.title)) + "</h3>" + pill(s[0], s[1]) + "</div>" +
      (m.category ? '<p class="mc-meta" style="margin-top:6px"><span>' + esc(m.category) + "</span></p>" : "") + (tx(m.description) ? prose(m.description, 2).html : "") + (dl ? "<dl>" + dl + "</dl>" : "") + "</div></li>";
  }
  V.roadmap = function (d) {
    setTitle(t("roadmap"), t("roadmapP"));
    var stages = d.stages && d.stages.length ? d.stages : STAGES, done = d.milestones.filter(function (m) { return m.learningStatus === "completed"; }).length;
    var now = d.milestones.filter(function (m) { return m.learningStatus === "learning" || m.learningStatus === "practicing"; }).length;
    var html = '<div class="mc-wrap" style="max-width:1000px">' + phead(t("roadmap"), t("roadmapH"), t("roadmapP"),
      '<div class="mc-legend">' + pill("s-done", t("done")) + pill("s-now", t("now")) + pill("s-plan", t("plan")) + "</div>" +
      (d.milestones.length ? '<p class="mc-meta" style="margin-top:14px"><span><b>' + done + " / " + d.milestones.length + "</b> " + esc(t("progressLine")) + "</span>" + (now ? "<span>" + now + " " + esc(t("now").toLowerCase()) + "</span>" : "") + "</p>" : ""));
    html += stageBar(d);
    stages.forEach(function (g) {
      var ms = d.milestones.filter(function (m) { return m.stage === g.id; });
      var sug = STAGES.filter(function (x) { return x.id === g.id; })[0];
      html += '<section class="mc-stage-sec" id="stage-' + g.id + '"><h2><span class="mc-num">' + esc(t("stage")) + " 0" + g.id + "</span>" + esc(g[lang] || g.en) + "</h2>" +
        (ms.length ? '<ol class="mc-timeline">' + ms.map(function (m) { return milestoneCard(m, d); }).join("") + "</ol>"
          : '<div class="mc-empty">' + esc(t("plannedStage")) + (sug ? " " + esc(sug.topics) : "") + "</div>") + "</section>";
    });
    var loose = d.milestones.filter(function (m) { return !m.stage; });
    if (loose.length) html += '<section class="mc-stage-sec"><h2>' + esc(two("Other milestones", "Boshqa bosqich-maqsadlar")) + '</h2><ol class="mc-timeline">' + loose.map(function (m) { return milestoneCard(m, d); }).join("") + "</ol></section>";
    view.innerHTML = html + "</div>";
    if (location.hash) { var el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
  };

  /* ---------- about ---------- */
  V.about = function (d) {
    setTitle(t("aboutH"), t("aboutRole"));
    var s = d.settings || {}, f = currentFocus(d), tr = tracksOf(d.milestones)[0], links = followLinks(s);
    var own = tx(s.description);
    var body = own ? M.render(own, { shift: 1 }).html : (lang === "uz" ? [
      "<p>Men Max — endi shakllanayotgan dasturchi, texnologiya ishqibozi va UzLeeder asoschisiman.</p>",
      "<p>Max’s Code — men ochiq o‘rganadigan joy. O‘qigan har bir darsim, yozgan har bir snippetim va qurgan har bir loyiham shu yerda, sodir bo‘lganidek qayd etiladi — tugallanmagan qismlari bilan birga.</p>",
      "<h2>Hozir nima o‘rganyapman</h2>",
      "<p>" + (tr ? esc(tr.name) + " yo‘nalishini o‘tyapman: " + tr.total + " qismdan " + tr.done + " tasi tugatilgan" + (f ? ", hozir — " + esc(tx(f.title)) : "") + ". " : "") + "Yo‘l xaritam dasturlash asoslaridan dasturiy ta’minot ishlab chiqishga, keyin esa AI muhandisligiga boradi.</p>",
      "<h2>Qanday o‘rganaman</h2>",
      "<p>Yozib boraman. Har bir mavzu qisqa qayd, ishlaydigan kod namunasi va iloji bo‘lsa kichik loyihaga aylanadi. Shunday qilib, nimani haqiqatan tushunganimni ko‘raman — va nimani hali tushunmaganimni ham.</p>",
      "<h2>Nega dasturiy injiniring va AI</h2>",
      "<p>Men shunchaki kod yozishni emas, ishonchli tizimlar qurishni o‘rganmoqchiman. Uzoq muddatli maqsadim — UzLeeder vizyoni ko‘rsatayotgan sun’iy intellekt tizimlarini tushunish va qurish.</p>",
      "<h2>UzLeeder bilan aloqasi</h2>",
      "<p>Max’s Code — UzLeeder’ning bir qismi. UzLeeder yetakchilar uchun mahsulotlar quradi; bu esa uning ortidagi muhandislik daftari.</p>",
      "<h2>Bu yerda nima yo‘q</h2>",
      "<p>Hali yo‘q mutaxassislik da’volari. Holatlar va sanalar faqat haqiqiy ishdan keyin qo‘lda belgilanadi.</p>"].join("") : [
      "<p>I’m Max — a developer in the making, a technology enthusiast and the founder of UzLeeder.</p>",
      "<p>Max’s Code is where I learn in public. Every lesson I study, every snippet I write and every project I build is recorded here as it happens — including the parts that aren’t finished yet.</p>",
      "<h2>What I’m studying now</h2>",
      "<p>" + (tr ? "I’m working through " + esc(tr.name) + ": " + tr.done + " of " + tr.total + " parts completed" + (f ? ", currently " + esc(tx(f.title)) : "") + ". " : "") + "My roadmap runs from programming foundations through software development to AI engineering.</p>",
      "<h2>How I learn</h2>",
      "<p>I write things down. Each topic becomes a short note, a working code example and, where it makes sense, a small project. That shows me what I actually understand — and what I don’t yet.</p>",
      "<h2>Why software engineering and AI</h2>",
      "<p>I want to learn to build reliable systems, not just to write code. Long term, I want to understand and build the kind of AI systems UzLeeder’s vision points to.</p>",
      "<h2>The connection with UzLeeder</h2>",
      "<p>Max’s Code is part of UzLeeder. UzLeeder builds products for leaders; this is the engineering notebook behind it.</p>",
      "<h2>What you won’t find here</h2>",
      "<p>Claims of expertise I don’t have yet. Statuses and dates are set by hand, only after the work is real.</p>"].join(""));
    var lk = links.length ? links : [{ label: "uzleeder.uz", url: "https://uzleeder.uz" }, { label: "Telegram · UzLeeder", url: "https://t.me/uzleeder" }];
    view.innerHTML = '<div class="mc-wrap">' + phead(t("about"), t("aboutH"), t("aboutRole")) + '<div class="mc-about"><div><div class="mc-prose" style="margin-top:0">' + body + "</div>" +
      '<ul class="mc-principles"><li><b>' + esc(two("Document the process.", "Jarayonni hujjatlashtir.")) + "</b>" + esc(two("Notes, code and dates, as they happen.", "Qaydlar, kod va sanalar — sodir bo‘lganidek.")) + "</li><li><b>" +
      esc(two("Understand the fundamentals.", "Asoslarni tushun.")) + "</b>" + esc(two("Depth before speed.", "Tezlikdan oldin chuqurlik.")) + "</li><li><b>" + esc(two("Build something meaningful.", "Mazmunli narsa qur.")) + "</b>" + esc(two("Every topic ends in working code.", "Har bir mavzu ishlaydigan kod bilan tugaydi.")) + "</li></ul></div>" +
      '<aside class="mc-about-card"><span class="mc-avatar">' + MARK + "</span><h2>" + esc(AUTHOR_NAME) + "</h2><p>" + esc(t("aboutRole")) + "</p><dl>" +
      (f ? "<div><dt>" + esc(t("currently")) + '</dt><dd><a href="/learn">' + esc(tx(f.title)) + "</a></dd></div>" : "") +
      "<div><dt>" + esc(t("basedIn")) + '</dt><dd><a href="https://uzleeder.uz/">UzLeeder</a> · ' + esc(two("Tashkent", "Toshkent")) + "</dd></div>" +
      "<div><dt>" + esc(t("links")) + '</dt><dd style="display:grid;gap:6px">' + lk.map(function (l) { return ext(l.label, l.url); }).join("") + "</dd></div></dl></aside></div></div>";
  };

  /* ---------- topics ---------- */
  function everything(d) {
    var rows = [];
    d.journal.forEach(function (r) { rows.push({ k: "journal", r: r, date: r.publishedAt }); });
    d.videos.forEach(function (r) { rows.push({ k: "video", r: r, date: r.youtubePublishedAt || r.publishedAt }); });
    d.snippets.forEach(function (r) { rows.push({ k: "snippet", r: r, date: r.publishedAt }); });
    d.projects.forEach(function (r) { rows.push({ k: "project", r: r, date: r.publishedAt }); });
    rows.forEach(function (x) { x.tags = (x.r.tags || []).map(low); });
    return rows.sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
  }
  var KLABEL = function (k) { return { journal: two("Article", "Maqola"), video: two("Video", "Video"), snippet: two("Snippet", "Snippet"), project: two("Project", "Loyiha"), milestone: two("Milestone", "Bosqich"), learn: two("Learn", "O‘rganish"), page: two("Page", "Sahifa") }[k] || k; };
  function hitRow(x) { return '<li class="mc-hit">' + chip(KLABEL(x.k)) + '<a href="' + href(x.k, x.r.slug) + '" lang="' + txLang(x.r.title) + '">' + esc(tx(x.r.title)) + "</a>" + (x.date ? isoDate(x.date) : "") + "</li>"; }
  V.topics = function (d) {
    var rows = everything(d), counts = {};
    rows.forEach(function (x) { x.tags.forEach(function (g) { counts[g] = (counts[g] || 0) + 1; }); });
    if (R.slug) {
      var tag = low(R.slug), hits = rows.filter(function (x) { return x.tags.indexOf(tag) >= 0; });
      setTitle("#" + tag);
      view.innerHTML = '<div class="mc-wrap" style="max-width:900px"><p class="mc-back"><a href="/topics">← ' + esc(t("topics")) + "</a></p>" + phead(t("topics"), "#" + tag, hits.length + " " + t("items")) +
        (hits.length ? '<ul class="mc-hits">' + hits.map(hitRow).join("") + "</ul>" : empty(t("nothing"))) + "</div>";
      return;
    }
    setTitle(t("topics"), t("topicsP"));
    var tags = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); });
    view.innerHTML = '<div class="mc-wrap" style="max-width:900px">' + phead(t("topics"), t("topicsH"), t("topicsP")) +
      (tags.length ? '<div class="mc-tagcloud">' + tags.map(function (g) { return '<a class="mc-chip" href="/topics/' + encodeURIComponent(g) + '">#' + esc(g) + " <small>" + counts[g] + "</small></a>"; }).join("") + "</div>" +
        '<ul class="mc-hits">' + rows.slice(0, 30).map(hitRow).join("") + "</ul>" : empty(t("noTopics"))) + "</div>";
  };

  /* ---------- related: shared tags or category, not already connected; prev / next in the journal ---------- */
  function moreFor(kind, r) {
    index().then(function (d) {
      var box = $("#mcMore"); if (!box) return;
      var rel = r.related || {}, skip = {}; Object.keys(rel).forEach(function (k) { rel[k].forEach(function (x) { skip[k + ":" + x.id] = 1; }); }); skip[kind + ":" + r.id] = 1;
      var tags = (r.tags || []).map(low), score = function (x) { return x.tags.filter(function (g) { return tags.indexOf(g) >= 0; }).length * 2 + (r.category && x.r.category === r.category ? 1 : 0); };
      var more = everything(d).filter(function (x) { return !skip[x.k + ":" + x.r.id] && x.r.id !== r.id; }).map(function (x) { return { x: x, s: score(x) }; }).filter(function (o) { return o.s > 0; })
        .sort(function (a, b) { return b.s - a.s; }).slice(0, 5).map(function (o) { return o.x; });
      var html = more.length ? '<section class="mc-more-sec"><h2>' + esc(t("moreTopic")) + '</h2><ul class="mc-hits">' + more.map(hitRow).join("") + "</ul></section>" : "";
      if (kind === "journal") {
        var seq = d.journal.slice().sort(function (a, b) { return String(a.publishedAt || "").localeCompare(String(b.publishedAt || "")); }), i = seq.findIndex(function (x) { return x.id === r.id; });
        var prev = i > 0 ? seq[i - 1] : null, next = i >= 0 && i < seq.length - 1 ? seq[i + 1] : null;
        if (prev || next) html += '<nav class="mc-seq" aria-label="' + esc(t("journal")) + '">' + (prev ? '<a href="' + href("journal", prev.slug) + '"><small>← ' + esc(t("prev")) + "</small>" + esc(tx(prev.title)) + "</a>" : "") +
          (next ? '<a class="nx" href="' + href("journal", next.slug) + '"><small>' + esc(t("next")) + " →</small>" + esc(tx(next.title)) + "</a>" : "") + "</nav>";
      }
      box.innerHTML = html;
    }).catch(function () {});
  }
  function notFound() { setTitle("Not found"); view.innerHTML = '<div class="mc-wrap">' + phead("404", t("notFound")) + '<p><a class="mc-btn mc-btn-ghost" href="/">← Max’s Code</a></p></div>'; }

  /* ---------- filters (search + selects + tag chips), client-side over the published list ---------- */
  function sel(id, label, opts, map) { return opts.length > 1 ? '<label><span class="pp-vh">' + esc(label) + '</span><select id="' + id + '"><option value="">' + esc(label) + "</option>" + opts.map(function (o) { return '<option value="' + esc(o) + '">' + esc(map ? map(o) : o) + "</option>"; }).join("") + "</select></label>" : ""; }
  function filters(o) {
    var tags = o.tags || [];
    return '<div class="mc-filters" role="search"><label class="mc-field">' + ICON("search") + '<span class="pp-vh">' + esc(t("search")) + '</span><input id="mcQ" type="search" placeholder="' + esc(t("searchPh")) + '" autocomplete="off"/></label>' +
      sel("mcCat", t("allCats"), o.cats || []) + sel("mcLang", t("allLangs"), o.langs || [], function (l) { return M.LABEL[M.langOf(l)] || l; }) + sel("mcLevel", t("allLevels"), o.levels || [], function (l) { return lab(LEVEL, l); }) +
      sel("mcStage", t("allStages"), o.stages || [], function (s) { return lab(STAGE, s); }) + "</div>" +
      (tags.length > 1 ? '<div class="mc-tagbar" role="group" aria-label="' + esc(t("tags")) + '">' + tags.slice(0, 30).map(function (g) { return '<button type="button" class="mc-chip" data-tag="' + esc(g) + '" aria-pressed="false">#' + esc(g) + "</button>"; }).join("") + "</div>" : "");
  }
  function bindFilter(rows, card, text, match) {
    var f = { q: R.q.get("q") || "", cat: R.q.get("cat") || "", lang: R.q.get("lang") || "", stage: R.q.get("stage") || "", level: "", tag: R.q.get("tag") || "" }, list = $("#mcList"), count = $("#mcCount");
    function draw() {
      var q = f.q.toLowerCase().trim(), out = rows.filter(function (r) { return (!q || text(r).toLowerCase().indexOf(q) >= 0) && match(r, f); });
      list.innerHTML = out.map(card).join("");
      count.textContent = out.length ? out.length + " / " + rows.length : t("nothing");
      $$(".mc-tagbar .mc-chip").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.tag === f.tag ? "true" : "false"); });
      // the filter is part of the address, so a filtered list can be shared or reloaded
      var p = new URLSearchParams(); ["q", "cat", "lang", "stage", "tag"].forEach(function (k) { if (f[k]) p.set(k, f[k]); });
      history.replaceState(history.state, "", location.pathname + (p.toString() ? "?" + p : ""));
    }
    var on = function (id, k) { var el = $("#" + id); if (!el) return; if (f[k]) el.value = f[k]; el.addEventListener(id === "mcQ" ? "input" : "change", function () { f[k] = el.value; draw(); }); };
    on("mcQ", "q"); on("mcCat", "cat"); on("mcLang", "lang"); on("mcStage", "stage"); on("mcLevel", "level");
    $$(".mc-tagbar .mc-chip").forEach(function (b) { b.addEventListener("click", function () { f.tag = f.tag === b.dataset.tag ? "" : b.dataset.tag; draw(); }); });
    draw();
  }

  /* ---------- article tools: reading progress, contents scroll-spy, share ---------- */
  var spy = null;
  function articleTools() {
    var bar = $("#mcProgress"), art = $(".mc-article .mc-prose") ? $(".mc-article") : null;
    if (spy) { window.removeEventListener("scroll", spy); spy = null; }
    if (!art) { bar.classList.remove("on"); return; }
    var links = $$(".mc-aside .mc-toc a"), heads = links.map(function (a) { return document.getElementById(decodeURIComponent(a.hash.slice(1))); }).filter(Boolean);
    spy = function () {
      var r = art.getBoundingClientRect(), h = window.innerHeight, p = Math.min(1, Math.max(0, (-r.top) / Math.max(1, r.height - h * .6)));
      bar.style.transform = "scaleX(" + p + ")"; bar.classList.toggle("on", r.top < 0);
      var cur = null; heads.forEach(function (el) { if (el.getBoundingClientRect().top < 140) cur = el.id; });
      links.forEach(function (a) { a.classList.toggle("on", decodeURIComponent(a.hash.slice(1)) === cur); });
    };
    window.addEventListener("scroll", spy, { passive: true }); spy();
  }

  /* ---------- toasts + copy (code, links) ---------- */
  function toast(msg, err) {
    var box = $("#mcToasts"), el = document.createElement("div");
    el.className = "mc-toast" + (err ? " err" : ""); el.textContent = msg; box.appendChild(el);
    setTimeout(function () { el.remove(); }, 2400);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallback(text); });
    return Promise.resolve(fallback(text));
  }
  function fallback(text) { try { var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); var ok = document.execCommand("copy"); ta.remove(); return ok; } catch (e) { return false; } }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]");
    if (b) {
      copyText(b.closest(".mc-code").querySelector("code").textContent).then(function (ok) {
        if (ok) { b.textContent = t("copied"); b.classList.add("ok"); setTimeout(function () { b.textContent = t("copy"); b.classList.remove("ok"); }, 1600); toast(t("copied")); }
        else toast(t("copyFail"), true);
      });
      return;
    }
    if (e.target.closest("[data-copylink]")) { copyText(location.origin + location.pathname).then(function (ok) { toast(ok ? t("linkCopied") : t("copyFail"), !ok); }); return; }
    if (e.target.closest("[data-share]")) { navigator.share({ title: document.title, url: location.origin + location.pathname }).catch(function () {}); }
  });

  /* ---------- global search (Ctrl+K / ⌘K / "/") ---------- */
  var S = { open: false, rows: null, cat: "", sel: 0, hits: [], last: null };
  var SCATS = [["", ["All", "Hammasi"]], ["journal", ["Articles", "Maqolalar"]], ["learn", ["Learn", "O‘rganish"]], ["project", ["Projects", "Loyihalar"]], ["snippet", ["Snippets", "Snippetlar"]], ["video", ["Videos", "Videolar"]], ["milestone", ["Roadmap", "Yo‘l xaritasi"]]];
  function searchRows(d) {
    var rows = [];
    var add = function (k, title, sub, url, text, date) { rows.push({ k: k, title: title, sub: sub || "", url: url, text: low([title, sub, text].join(" ")), date: date || "" }); };
    d.journal.forEach(function (r) { add("journal", tx(r.title), tx(r.summary), href("journal", r.slug), [r.category, (r.tags || []).join(" "), r.title.en, r.title.uz].join(" "), r.publishedAt); });
    d.projects.forEach(function (r) { add("project", tx(r.title), tx(r.description), href("project", r.slug), [(r.technologyStack || []).join(" "), lab(STAGE, r.stage)].join(" "), r.publishedAt); });
    d.snippets.forEach(function (r) { add("snippet", tx(r.title), (M.LABEL[M.langOf(r.language)] || r.language) + (r.category ? " · " + r.category : ""), href("snippet", r.slug), [r.code, tx(r.explanation), (r.tags || []).join(" "), r.title.en, r.title.uz].join(" "), r.publishedAt); });
    d.videos.forEach(function (r) { add("video", tx(r.title), r.category, href("video", r.slug), [tx(r.description), (r.tags || []).join(" ")].join(" "), r.youtubePublishedAt); });
    d.milestones.forEach(function (r) { add("milestone", tx(r.title), [r.category, msStatus(r.learningStatus)[1]].filter(Boolean).join(" · "), "/roadmap#m-" + r.id, tx(r.description)); });
    SUBJECTS.forEach(function (s) { add("learn", s[lang] || s.en, s.d[lang === "uz" ? 1 : 0], "/learn/" + s.id, s.keys.join(" ") + " " + s.en); });
    [["", "home"], ["journal", "journal"], ["learn", "learn"], ["projects", "projects"], ["snippets", "snippets"], ["videos", "videos"], ["roadmap", "roadmap"], ["about", "about"], ["topics", "topics"]]
      .forEach(function (p) { add("page", t(p[1]), "code.uzleeder.uz/" + p[0], "/" + p[0], p[1]); });
    return rows;
  }
  function openSearch(q) {
    var box = $("#mcSearch"); if (S.open) return;
    S.open = true; S.last = document.activeElement; box.hidden = false; document.body.style.overflow = "hidden";
    var input = $("#mcSearchQ"); input.value = q || ""; input.placeholder = two("Search articles, lessons, projects, snippets, videos…", "Maqola, dars, loyiha, snippet, video qidirish…");
    $("#mcSearchCats").innerHTML = SCATS.map(function (c) { return '<button type="button" class="mc-chip" data-scat="' + c[0] + '" aria-pressed="' + (S.cat === c[0]) + '">' + esc(c[1][lang === "uz" ? 1 : 0]) + "</button>"; }).join("");
    $("#mcSearchList").innerHTML = '<li class="mc-search-empty">' + esc(two("Loading…", "Yuklanmoqda…")) + "</li>";
    setTimeout(function () { input.focus(); }, 0);
    index().then(function (d) { S.rows = searchRows(d); runSearch(); }).catch(function () { $("#mcSearchList").innerHTML = '<li class="mc-search-empty">' + esc(t("load")) + "</li>"; });
  }
  function closeSearch() {
    if (!S.open) return; S.open = false; $("#mcSearch").hidden = true; document.body.style.overflow = "";
    if (S.last && S.last.focus) S.last.focus();
  }
  function hl(s, terms) {
    var words = terms.filter(function (w) { return w.length >= 2; }).sort(function (a, b) { return b.length - a.length; });
    if (!words.length) return esc(s);
    var pattern = words.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|");
    return String(s).split(new RegExp("(" + pattern + ")", "ig")).map(function (part, i) {
      return i % 2 ? "<mark>" + esc(part) + "</mark>" : esc(part);
    }).join("");
  }
  function runSearch() {
    if (!S.rows) return;
    var q = low($("#mcSearchQ").value), terms = q.split(/\s+/).filter(Boolean), list = $("#mcSearchList");
    var pool = S.rows.filter(function (r) { return !S.cat || r.k === S.cat; });
    var hits;
    if (!terms.length) {
      // suggestions: the newest of each kind, then the sections
      hits = pool.filter(function (r) { return r.k !== "page"; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 8);
      if (!S.cat) hits = hits.concat(pool.filter(function (r) { return r.k === "page"; }));
    } else {
      hits = pool.map(function (r) {
        var tl = low(r.title), sc = 0;
        for (var i = 0; i < terms.length; i++) { var w = terms[i]; if (r.text.indexOf(w) < 0) return null; sc += tl.indexOf(w) === 0 ? 6 : tl.indexOf(w) > 0 ? 4 : 1; }
        if (r.k === "page") sc += 1;
        return { r: r, s: sc };
      }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 30).map(function (x) { return x.r; });
    }
    S.hits = hits; S.sel = 0;
    if (!hits.length) { $("#mcSearchQ").removeAttribute("aria-activedescendant"); list.innerHTML = '<li class="mc-search-empty">' + esc(t("nothing")) + "<br><small>" + esc(two("Try another word, or a different type above.", "Boshqa so‘z yoki yuqoridagi boshqa turni sinab ko‘ring.")) + "</small></li>"; return; }
    list.innerHTML = (terms.length ? "" : '<li class="mc-sr-h" role="presentation">' + esc(two("Recent", "So‘nggilar")) + "</li>") + hits.map(function (r, i) {
      return '<li role="option" id="sr' + i + '" data-i="' + i + '" aria-selected="' + (i === 0) + '"><span class="mc-sr-k">' + esc(KLABEL(r.k)) + '</span><span class="mc-sr-t"><b>' + hl(r.title, terms) + "</b>" + (r.sub ? "<small>" + esc(r.sub) + "</small>" : "") + "</span></li>";
    }).join("");
    $("#mcSearchQ").setAttribute("aria-activedescendant", "sr0");
  }
  function moveSel(n) {
    if (!S.hits.length) return;
    S.sel = (S.sel + n + S.hits.length) % S.hits.length;
    $$("#mcSearchList [role=option]").forEach(function (li) { li.setAttribute("aria-selected", +li.dataset.i === S.sel ? "true" : "false"); });
    var el = $("#sr" + S.sel); if (el) { el.scrollIntoView({ block: "nearest" }); $("#mcSearchQ").setAttribute("aria-activedescendant", el.id); }
  }
  function pick(i) { var r = S.hits[i]; if (!r) return; closeSearch(); go(r.url); }
  $("#mcSearchBtn").addEventListener("click", function () { openSearch(); });
  $("#mcSearchClose").addEventListener("click", closeSearch);
  $("#mcSearch").addEventListener("click", function (e) { if (e.target === e.currentTarget) closeSearch(); });
  $("#mcSearchQ").addEventListener("input", runSearch);
  $("#mcSearchCats").addEventListener("click", function (e) { var b = e.target.closest("[data-scat]"); if (!b) return; S.cat = b.dataset.scat; $$("#mcSearchCats [data-scat]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); runSearch(); $("#mcSearchQ").focus(); });
  $("#mcSearchList").addEventListener("click", function (e) { var li = e.target.closest("[role=option]"); if (li) pick(+li.dataset.i); });
  $("#mcSearchList").addEventListener("mousemove", function (e) { var li = e.target.closest("[role=option]"); if (li && +li.dataset.i !== S.sel) { S.sel = +li.dataset.i - 0; moveSel(0); } });
  document.addEventListener("keydown", function (e) {
    var k = e.key, typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || "") || (e.target && e.target.isContentEditable);
    if ((e.ctrlKey || e.metaKey) && (k === "k" || k === "K")) { e.preventDefault(); S.open ? closeSearch() : openSearch(); return; }
    if (k === "/" && !typing && !S.open) { e.preventDefault(); openSearch(); return; }
    if (S.open) {
      if (k === "Escape") { e.preventDefault(); closeSearch(); }
      else if (k === "ArrowDown") { e.preventDefault(); moveSel(1); }
      else if (k === "ArrowUp") { e.preventDefault(); moveSel(-1); }
      else if (k === "Enter" && e.target.id === "mcSearchQ") { e.preventDefault(); pick(S.sel); }
      else if (k === "Tab") { // keep focus inside the dialog
        var f = $$("#mcSearch button, #mcSearch input"), i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
      return;
    }
    if (k === "Escape" && !$("#mcMenu").hidden) setMenu(false);
  });
  if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) { var kb = $("#mcKbd"); if (kb) kb.textContent = "⌘ K"; }

  /* ---------- mobile menu ---------- */
  var menu = $("#mcMenu"), menuBtn = $("#mcMenuBtn");
  $(".mc-menu-nav").innerHTML = $$("#mcNav a").map(function (a) { return a.outerHTML; }).join("");
  function setMenu(o) {
    menu.hidden = !o; menuBtn.setAttribute("aria-expanded", o ? "true" : "false"); menuBtn.setAttribute("aria-label", o ? "Close menu" : "Open menu");
    menuBtn.innerHTML = ICON(o ? "close" : "menu"); document.body.style.overflow = o ? "hidden" : "";
    if (o) { var a = $(".mc-menu-nav a"); if (a) a.focus(); }
  }
  menuBtn.addEventListener("click", function () { setMenu(menu.hidden); });
  menu.addEventListener("click", function (e) { if (e.target === menu) setMenu(false); });
  window.addEventListener("resize", function () {
    if (!menu.hidden && getComputedStyle(menuBtn).display === "none") setMenu(false);
  });

  /* ---------- theme + language ---------- */
  var themeButtons = $$("#themeToggle, [data-theme-toggle]");
  function syncThemeButtons() {
    var dark = root.getAttribute("data-theme") === "dark";
    themeButtons.forEach(function (button) { button.setAttribute("aria-pressed", String(dark)); });
  }
  function toggleTheme() {
    var theme = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", theme);
    $('meta[name="theme-color"]').content = theme === "light" ? "#F7F6EF" : "#20231C";
    try { localStorage.setItem("mc_theme", theme); } catch (e) {}
    syncThemeButtons();
  }
  themeButtons.forEach(function (button) { button.addEventListener("click", toggleTheme); });
  syncThemeButtons();
  function syncLang() {
    root.setAttribute("lang", lang);
    $$("[data-uz][data-en]").forEach(function (el) { el.textContent = lang === "uz" ? el.dataset.uz : el.dataset.en; });
    $$(".mc-copy").forEach(function (b) { b.textContent = t("copy"); });
    $$(".mc-lang button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.lang === lang ? "true" : "false"); });
  }
  $$(".mc-lang button").forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.lang === lang) return; lang = b.dataset.lang; try { localStorage.setItem(LKEY, lang); } catch (e) {} S.rows = null; syncLang(); render(); }); });
  var nav = $("#navbar"); window.addEventListener("scroll", function () { nav.classList.toggle("scrolled", window.scrollY > 8); }, { passive: true });

  /* ---------- client-side navigation (same page, no reload) ---------- */
  var ROUTES = /^\/(?:$|(?:journal|learn|projects|snippets|videos|roadmap|about|topics)(?:\/[^/]*)?\/?$)/;
  function go(url, replace) {
    var u = new URL(url, location.href);
    if (u.origin !== location.origin || !ROUTES.test(u.pathname)) { location.href = u.href; return; }
    if (u.pathname === location.pathname && u.search === location.search && u.hash) { history.pushState(null, "", u.href); var el = document.getElementById(decodeURIComponent(u.hash.slice(1))); if (el) el.scrollIntoView(); return; }
    history[replace ? "replaceState" : "pushState"](null, "", u.pathname + u.search + u.hash);
    render(true);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank" || a.hasAttribute("download")) return;
    var u = new URL(a.getAttribute("href"), location.href);
    if (u.origin !== location.origin || !ROUTES.test(u.pathname) || R.pv) return;
    if (u.pathname === location.pathname && u.search === location.search && u.hash) return;   // in-page anchor: the browser handles it
    e.preventDefault(); if (!menu.hidden) setMenu(false); go(u.href);
  });
  window.addEventListener("popstate", function () { render(true, true); });

  /* ---------- render ---------- */
  var KIND = { journal: "journal", projects: "project", snippets: "snippet", videos: "video" };
  function markNav() { $$(".mc-nav a, .mc-menu-nav a").forEach(function (a) { var on = a.dataset.sec === R.sec || (R.sec === "topics" && a.dataset.sec === ""); if (a.dataset.sec === R.sec) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); }); }
  var seq = 0;   // each render gets a number; a slow answer for an older address is dropped
  function render(navigated, fromHistory) {
    var my = ++seq;
    parseRoute(); markNav(); syncLang();
    view.setAttribute("aria-busy", "true");
    var done = function () {
      view.setAttribute("aria-busy", "false"); syncLang();
      if (navigated) { if (location.hash) { var el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el) { el.scrollIntoView(); return; } } if (!fromHistory) window.scrollTo(0, 0); $("#main").focus({ preventScroll: true }); }
      if (!$(".mc-article .mc-prose")) articleTools();
    };
    var fail = function () { if (my !== seq) return; view.innerHTML = '<div class="mc-wrap" style="padding-top:56px">' + empty(t("load"), "mc-error") + '<p style="margin-top:16px"><button type="button" class="mc-btn mc-btn-ghost mc-btn-sm" onclick="location.reload()">' + esc(two("Try again", "Qayta urinish")) + "</button></p></div>"; done(); };
    var swap = function (fn) { if (my !== seq) return; if (navigated && document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(fn); else fn(); };
    if ((R.slug && KIND[R.sec]) || R.pv) {
      var kind = R.pv ? R.pv[1].toLowerCase() : KIND[R.sec];
      return Promise.all([item(kind, R.slug), index().catch(function () { return null; })]).then(function (x) {
        var j = x[0];
        swap(function () {
          if (!j || !j.ok || !j.item) notFound();
          else ({ journal: V.journalItem, project: V.projectItem, snippet: V.snippetItem, video: V.videoItem })[kind](j.item, x[1]);
          if (R.pv) { var m = document.createElement("meta"); m.name = "robots"; m.content = "noindex"; document.head.appendChild(m); }
          done();
        });
      }).catch(fail);
    }
    if (R.sec && !V[R.sec]) { notFound(); return done(); }
    return index().then(function (d) { swap(function () { (R.sec ? V[R.sec] : V.home)(d); done(); }); }).catch(fail);
  }
  render(false);
})();
