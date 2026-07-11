# Outlaw Tattoo Studios — Full Site Deployment (Vercel)

This repo contains **both**:

| Path | What it is | Live URL |
|------|------------|----------|
| `/` (root) | Public website — `index.html`, artists, piercing, etc. | `https://your-site.vercel.app/` |
| `/portal/` | Outlaw OS Founder Portal (React app) | `https://your-site.vercel.app/portal/` |

## Vercel setup (entire website)

1. Import repo: `mistyon165hz-cmd/outlawtattoostudioss`
2. **Root Directory:** leave empty (repo root — **not** `outlaw-os`)
3. **Framework Preset:** Other
4. Build settings are read from root `vercel.json` automatically
5. Add **Environment Variables** (for the portal only):

| Name | Value |
|------|--------|
| `VITE_SUPABASE_URL` | your Supabase URL |
| `VITE_SUPABASE_ANON_KEY` | your anon key |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | your publishable key |

6. Deploy

## After deploy

- **Public site:** `https://your-app.vercel.app/`
- **Founder portal:** `https://your-app.vercel.app/portal/`

In Supabase → **Authentication → URL Configuration**, add:
- Site URL: `https://your-app.vercel.app/portal/`
- Redirect URLs: `https://your-app.vercel.app/portal/**`

## Local development

```powershell
# Public website
npm run dev:site
# → http://localhost:3456

# Founder portal
npm run dev:portal
# → http://localhost:5180
```

## Build locally (same as Vercel)

```powershell
npm run build
```

This builds the portal into `public/portal/` and copies the static site into `public/`. Vercel serves from `public/` as the output directory.
