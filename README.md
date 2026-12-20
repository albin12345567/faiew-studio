# Faiew Studio — Photography Portfolio

A fast, static portfolio that mirrors your Instagram (@faiew.studio). New posts are pulled in automatically every 6 hours. Cost: $0.

## 1. Put it online (GitHub Pages, free)
1. Create a free account at github.com and a **public** repository, e.g. `faiew-studio`.
2. Upload everything in this folder (keep the `.github` folder).
3. Repo → **Settings → Pages** → Source: *Deploy from a branch* → `main` / `(root)` → Save.
4. Your site appears at `https://<your-username>.github.io/faiew-studio/`.

Alternatives that are also free: Cloudflare Pages or Netlify (connect the repo, no build command, output directory `/`).
Custom domain (optional, ~$12/yr): add it in Settings → Pages.

## 2. Turn on the Instagram auto-sync
Instagram only allows automatic reading through its official API, which needs a **Business or Creator** account (switching is free: Instagram → Settings → Account type).

1. Go to developers.facebook.com → **My Apps → Create App** → type *Business*.
2. Add the product **Instagram** → *API setup with Instagram login*.
3. Add your Instagram account under *Generate access tokens* and generate a token (add yourself as an Instagram Tester if asked, then accept the invite in Instagram → Settings → Website permissions → Apps and websites).
4. Exchange it for a **long-lived token** (60 days) — the Meta dashboard has a button for it.
5. In your GitHub repo: **Settings → Secrets and variables → Actions → New repository secret**
   - Name: `IG_ACCESS_TOKEN`
   - Value: the token
6. Go to the **Actions** tab → *Sync Instagram* → **Run workflow**.

The first run downloads **all your existing photos** (full history). After that it checks every 6 hours and adds new posts automatically. The script also refreshes the token on every run so it doesn't expire. If it ever does, generate a new one and update the secret.

## 3. Personalise
Open `app.js` and edit the `CONFIG` block at the top (name, tagline, bio, email).
Hashtags in your captions become filter buttons on the site, then are hidden from the displayed caption.

## Without the API (manual option)
Drop images into `photos/` and add entries to `data/photos.json`:
```json
{ "id": "1", "src": "photos/1.jpg", "caption": "Golden hour", "tags": ["portrait"], "date": "2026-12-01T00:00:00Z", "permalink": "https://www.instagram.com/p/XXXX/" }
```

## Files
- `index.html`, `styles.css`, `app.js` — the site
- `scripts/sync-instagram.mjs` — fetches posts and saves images
- `.github/workflows/sync.yml` — runs the sync on a schedule
- `data/photos.json`, `photos/` — filled automatically
