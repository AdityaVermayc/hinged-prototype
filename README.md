# HINGED — Date Planning Prototype

An interactive prototype of "HINGED," a proposed Hinge feature that helps
matched users go from chat to a confirmed date plan (day, shared interest,
meeting spot, and a specific date idea), with graceful fallbacks whenever
the two people don't immediately agree.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Outputs a static site to `dist/`.

## Deploy

### Option A — GitHub Pages (included, zero extra setup)
1. Push this repo to GitHub.
2. In your repo: **Settings → Pages → Source: GitHub Actions**.
3. Every push to `main` rebuilds and redeploys automatically via
   `.github/workflows/deploy.yml`.
4. Your live URL: `https://<username>.github.io/<repo-name>/`
   (make sure `base` in `vite.config.js` matches your repo name).

### Option B — Vercel (recommended, faster, zero config)
1. Push this repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new), import the repo.
3. Vercel auto-detects Vite — click Deploy.
4. Every future push auto-deploys. No `base` path edits needed;
   change `vite.config.js`'s `base` to `"/"` for this option.
