// MAX'S CODE public reads (code.uzleeder.uz) — page with meta, journal data, sign-in config, sitemap.
// Same handler as uzleeder.uz/api/content?mc…, on the same storage, so both sites show the same Max's Code.
const maxcode = require("./_lib/maxcode-page");
const { json } = require("./_lib/http");
module.exports = async (req, res) => {
  const q = req.query || {};
  if (q.mc !== undefined || q.mcpage !== undefined || q.mcsitemap !== undefined || q.mcsync !== undefined) return maxcode.handle(req, res);
  return json(res, 404, { ok: false, error: "Not found" });
};
