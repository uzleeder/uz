// Local development only.
//
// The content store (Supabase) is configured in Preview and Production but not
// in Development, so `vercel dev` with no credentials serves an empty site and
// there is nothing to build, style or server-render against. Point
// MAXCODE_DEV_SEED at a JSON capture of the public ?mc=index response and the
// pages render real content, read-only, without putting a production service
// key on a developer's machine.
//
// It cannot shadow a real deployment: when any store is configured the store
// answers and none of this is consulted.
const fs = require("node:fs");

const storeConfigured = () =>
  !!(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY) ||
  !!process.env.BLOB_READ_WRITE_TOKEN ||
  process.env.UZL_BLOB_DRIVER === "netlify";

let cache, cachedPath;

function seed() {
  const path = process.env.MAXCODE_DEV_SEED;
  if (!path || storeConfigured()) return null;
  if (cache && cachedPath === path) return cache;
  try {
    cache = JSON.parse(fs.readFileSync(path, "utf8"));
    cachedPath = path;
    return cache;
  } catch {
    return null;
  }
}

const enabled = () => !!seed();

// The public index keys a collection by its plural name; a single item is
// looked up by slug the way mc.publicItem does.
const LIST = { journal: "journal", project: "projects", snippet: "snippets", video: "videos" };

function item(kind, slug) {
  const s = seed();
  if (!s) return null;
  // The index omits the article body by design, so a capture of the per-item
  // endpoint is kept under _items; fall back to the list entry without it.
  const full = (s._items || {})[kind + "/" + slug];
  if (full) return full;
  const list = s[LIST[kind] || kind] || [];
  return list.find(r => r && r.slug === slug) || null;
}

module.exports = { seed, enabled, item, storeConfigured };
