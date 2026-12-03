// MAX'S CODE learning app API (code.uzleeder.uz/app) — POST {action: "ln.*", …}
// Admin sessions (password, /api/login) use Max's own space ln/; students (Telegram, email code) and the read-only demo use
// ln/students/<uid>/. Same storage as uzleeder.uz, so the data is shared.
const { json, body, onlyPost } = require("./_lib/http");
const auth = require("./_lib/auth");
const store = require("./_lib/store");
const ln = require("./_lib/learn");
const students = require("./_lib/students");
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
class Bad extends Error { constructor(m, s) { super(m); this.status = s || 400; } }
const A = {};

/* MAX'S CODE learning app (/maxcode/app, api/_lib/learn.js). The owner's own data lives in ln/; every student (Google or
   Apple sign-in, api/_lib/students.js) gets a private space ln/students/<uid>/ and can never name another one. */
const lnType = p => { const t = str(p.type, 20); if (!ln.TYPES.includes(t)) throw new Bad("Unknown record type."); return t; };
const lnNs = who => who.role === "student" ? "ln/students/" + who.uid + "/" : "ln/";
A["ln.me"] = async (p, res, req, who) => ({ me: who.role === "student" ? Object.assign({ role: "student", email: who.email, name: who.name, avatar: who.avatar, provider: who.provider }, who.demo ? { demo: true } : {}) : { role: "admin", name: "Max" } });
A["ln.load"] = async (p, res, req, who) => {
  const data = await ln.load(lnNs(who));
  // the demo account cannot seed itself (it is read-only), so the server sets up its starter curriculum once
  if (who.demo && !data.settings.seeded) { await ln.seed(lnNs(who), true); return { data: await ln.load(lnNs(who)) }; }
  return { data };
};
A["ln.save"] = async (p, res, req, who) => ln.save(lnType(p), p.item, p.rev, lnNs(who));
A["ln.delete"] = async (p, res, req, who) => ln.remove(lnType(p), str(p.id, 48), p.rev, lnNs(who));
A["ln.settings"] = async (p, res, req, who) => ({ settings: await ln.saveSettings(p.settings, lnNs(who)) });
A["ln.seed"] = async (p, res, req, who) => ({ added: await ln.seed(lnNs(who), who.role === "student") });
A["ln.export"] = async (p, res, req, who) => ({ backup: await ln.exportAll(lnNs(who)) });
A["ln.import"] = async (p, res, req, who) => ({ report: await ln.importData(p.data, p.mode === "replace" ? "replace" : "merge", lnNs(who)) });


const STUDENT = /^ln\.(me|load|save|delete|settings|seed|export|import)$/;
module.exports = async (req, res) => {
  if (!onlyPost(req, res)) return;
  if (!auth.configured()) return json(res, 503, { ok: false, error: "Sign-in is not configured on the server" });
  const who = (await auth.requireAuth(req)) || (await students.verify(req));
  if (!who) return json(res, 401, { ok: false, error: "Unauthorized" });
  if (!store.configured()) return json(res, 503, { ok: false, error: "Storage is not connected", code: "storage-missing" });
  let p;
  try { p = await body(req); } catch (e) { return json(res, 400, { ok: false, error: "Bad JSON" }); }
  const fn = A[p && p.action];
  if (!fn || !STUDENT.test(p.action)) return json(res, 400, { ok: false, error: "Unknown action" });
  if (who.role !== "admin" && who.role !== "student") return json(res, 403, { ok: false, error: "Your role does not allow this." });
  // the public demo account reads only: nothing a visitor does in the demo is stored
  if (who.demo && !/^ln\.(me|load|export)$/.test(p.action)) return json(res, 403, { ok: false, error: "The demo doesn't save changes. Sign in with Telegram or email to keep your work.", code: "demo-read-only" });
  try {
    const out = await fn(p, res, req, who);
    if (out === undefined) return;
    return json(res, 200, Object.assign({ ok: true }, out));
  } catch (e) {
    if (e instanceof Bad || e instanceof ln.Bad) return json(res, e.status, { ok: false, error: e.message });
    console.error("workspace", p.action, e);
    return json(res, 500, { ok: false, error: "Something went wrong. Please try again." });
  }
};
