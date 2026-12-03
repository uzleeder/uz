// MAX'S CODE public reads (code.uzleeder.uz) — page with meta, journal data, sign-in config, sitemap.
// Same handler as uzleeder.uz/api/content?mc…, on the same storage, so both sites show the same Max's Code.
const fs = require("node:fs");
const maxcode = require("./_lib/maxcode-page");
const { json } = require("./_lib/http");

// Local development only.
//
// The content store (Supabase) is configured in Preview and Production but not
// in Development, so `vercel dev` with no credentials serves an empty site and
// there is nothing to build or style against. Point MAXCODE_DEV_SEED at a JSON
// capture of the public ?mc=index response and the pages render real content,
// read-only, without putting a production service key on the machine.
//
// It cannot shadow a real deployment: if any store is configured, the store
// answers and this is never consulted.
const storeConfigured = () =>
  !!(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY) ||
  !!process.env.BLOB_READ_WRITE_TOKEN ||
  process.env.UZL_BLOB_DRIVER === "netlify";

const devSeed = () => {
  const path = process.env.MAXCODE_DEV_SEED;
  if (!path || storeConfigured()) return null;
  try {
    return JSON.parse(fs.readFileSync(path, "utf8"));
  } catch {
    return null;
  }
};

module.exports = async (req, res) => {
  const q = req.query || {};
  if (q.mc === "index") {
    const seed = devSeed();
    if (seed) return json(res, 200, seed);
  }
  if (q.mc !== undefined || q.mcpage !== undefined || q.mcsitemap !== undefined || q.mcsync !== undefined) return maxcode.handle(req, res);
  return json(res, 404, { ok: false, error: "Not found" });
};
