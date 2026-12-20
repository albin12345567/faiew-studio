// Pulls every post from your Instagram account and saves the images + data/photos.json.
// Runs on GitHub Actions (free). Needs the IG_ACCESS_TOKEN secret. Node 18+.
import { writeFile, readFile, mkdir, access } from "node:fs/promises";
import path from "node:path";

const TOKEN = process.env.IG_ACCESS_TOKEN;
if (!TOKEN) { console.error("Missing IG_ACCESS_TOKEN"); process.exit(1); }

// Two modes:
//  - IG_USER_ID set  -> Facebook/Unified login token (graph.facebook.com), never-expiring system-user token
//  - IG_USER_ID unset -> classic Instagram login token (graph.instagram.com)
const IG_USER_ID = process.env.IG_USER_ID;
const API = IG_USER_ID ? "https://graph.facebook.com/v23.0" : "https://graph.instagram.com";
const ME = IG_USER_ID || "me";
const PHOTOS_DIR = "photos";
const DATA_FILE = "data/photos.json";
const exists = (f) => access(f).then(() => true, () => false);

// Keep the long-lived token alive (valid 60 days, refreshed on every run).
if (!IG_USER_ID) try {
  const r = await fetch(`${API}/refresh_access_token?grant_type=ig_refresh_token&access_token=${TOKEN}`);
  console.log("Token refresh:", r.ok ? "ok" : `skipped (${r.status})`);
} catch { console.log("Token refresh skipped"); }

// 1. Fetch all media, following pagination (this backfills your full history).
const fields = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{id,media_type,media_url}";
let url = `${API}/${ME}/media?fields=${fields}&limit=50&access_token=${TOKEN}`;
const media = [];
while (url) {
  const res = await fetch(url);
  const json = await res.json();
  if (!res.ok || json.error) { console.error("Instagram API error:", json.error || res.status); process.exit(1); }
  media.push(...json.data);
  url = json.paging?.next || null;
}
console.log(`Fetched ${media.length} posts`);

// 2. Flatten carousels, use video thumbnails, drop anything without an image.
const items = [];
for (const m of media) {
  const base = { caption: m.caption || "", permalink: m.permalink, date: m.timestamp };
  if (m.media_type === "CAROUSEL_ALBUM" && m.children?.data) {
    m.children.data.forEach((c, i) => {
      const src = c.media_type === "VIDEO" ? null : c.media_url;
      if (src) items.push({ ...base, id: `${m.id}_${i}`, remote: src });
    });
  } else {
    const src = m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url;
    if (src) items.push({ ...base, id: m.id, remote: src });
  }
}

// 3. Download images locally (Instagram CDN links expire, so we keep our own copies).
await mkdir(PHOTOS_DIR, { recursive: true });
await mkdir(path.dirname(DATA_FILE), { recursive: true });
const out = [];
for (const it of items) {
  const file = path.join(PHOTOS_DIR, `${it.id}.jpg`);
  if (!(await exists(file))) {
    try {
      const r = await fetch(it.remote);
      if (!r.ok) throw new Error(r.status);
      await writeFile(file, Buffer.from(await r.arrayBuffer()));
      console.log("Saved", file);
    } catch (e) { console.warn("Skip", it.id, e.message); continue; }
  }
  const tags = [...it.caption.matchAll(/#([\p{L}\p{N}_]+)/gu)].map((t) => t[1].toLowerCase());
  const caption = it.caption.replace(/#[\p{L}\p{N}_]+/gu, "").replace(/\s+/g, " ").trim();
  out.push({ id: it.id, src: file.replaceAll("\\", "/"), caption, tags, date: it.date, permalink: it.permalink });
}

// 4. Write only if something changed (keeps git history clean).
const next = JSON.stringify(out, null, 2) + "\n";
const prev = (await exists(DATA_FILE)) ? await readFile(DATA_FILE, "utf8") : "";
if (next !== prev) { await writeFile(DATA_FILE, next); console.log(`photos.json updated (${out.length} photos)`); }
else console.log("No changes");
