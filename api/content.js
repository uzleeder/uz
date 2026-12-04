// MAX'S CODE public reads (code.uzleeder.uz) — page with meta, journal data, sign-in config, sitemap.
// Same handler as uzleeder.uz/api/content?mc…, on the same storage, so both sites show the same Max's Code.
const maxcode = require("./_lib/maxcode-page");
const { json } = require("./_lib/http");
const devSeed = require("./_lib/dev-seed");

module.exports = async (req, res) => {
  const q = req.query || {};
  if (q.mc === "index") {
    const seed = devSeed.seed();
    if (seed) return json(res, 200, seed);
  }
  // The client fetches one record per article, project or snippet page; serve
  // those from the same capture so local development matches the deployed site.
  if (["journal", "project", "snippet", "video"].includes(q.mc) && q.slug) {
    const item = devSeed.enabled() ? devSeed.item(String(q.mc), String(q.slug)) : null;
    if (item) return json(res, 200, { ok: true, item });
  }
  if (q.mc !== undefined || q.mcpage !== undefined || q.mcsitemap !== undefined || q.mcsync !== undefined) return maxcode.handle(req, res);
  return json(res, 404, { ok: false, error: "Not found" });
};
