# Outlaw Tattoo Studios — Full Site Deployment (Vercel)

This repo contains **both**:

| Path | What it is | Live URL |
|------|------------|----------|
| `/` (root) | Public website — `index.html`, artists, piercing, etc. | `https://outlawtattoostudioss-main.vercel.app/` |
| `/portal/` | Outlaw OS Founder Portal (React app) | `https://outlawtattoostudioss-main.vercel.app/portal/` |

## Vercel setup (entire website)

1. Import repo: `mistyon165hz-cmd/outlawtattoostudioss`
2. **Root Directory:** leave empty (repo root — **not** `outlaw-os`)
3. **Framework Preset:** Other
4. Build settings are read from root `vercel.json` automatically
5. Add **Environment Variables** (Production + Preview):

### Required for portal + public CMS (Vite build)

| Name | Value | Notes |
|------|--------|--------|
| `VITE_SUPABASE_URL` | `https://pijqxvgzfmgzttxywcle.supabase.co` | Project URL from Supabase → Settings → API |
| `VITE_SUPABASE_ANON_KEY` | your **anon** JWT key | Primary browser key |

`VITE_SUPABASE_PUBLISHABLE_KEY` is optional — if set without `VITE_SUPABASE_ANON_KEY`, the app uses it as a fallback.

If these are missing at build time, the build falls back to the baked-in project defaults in `config/supabase-public.defaults.js` (portal and CMS still connect, but you should set env vars for rotation and clarity).

### Required for serverless APIs (`/api/*`)

| Name | Value | Notes |
|------|--------|--------|
| `SUPABASE_SERVICE_ROLE_KEY` | service role secret | **Never** prefix with `VITE_` — server only |
| `VITE_SUPABASE_URL` or `SUPABASE_URL` | same project URL | Used by `/api/portal-auth` and `/api/public-consultation` |

Without `SUPABASE_SERVICE_ROLE_KEY`:

- **Create portal login** (Users & Roles) fails
- **Public booking form** returns “Booking is temporarily unavailable”

6. Deploy (or **Redeploy** after changing any `VITE_*` variable — they are baked in at build time)

## After deploy

- **Public site:** `https://outlawtattoostudioss-main.vercel.app/`
- **Founder portal:** `https://outlawtattoostudioss-main.vercel.app/portal/`

In Supabase → **Authentication → URL Configuration**, add:

- **Site URL:** `https://outlawtattoostudioss-main.vercel.app/portal/`
- **Redirect URLs:** `https://outlawtattoostudioss-main.vercel.app/portal/**`

Promote your account to founder (SQL Editor):

```sql
update public.profiles set role = 'founder' where id = 'YOUR-AUTH-USER-UUID';
```

## Supabase database setup

Run in the Supabase SQL Editor **in order** (all files under `outlaw-os/supabase/`):

1. `schema.sql` — base tables + RLS
2. `migrate-presence.sql` — live presence, activity, notifications
3. `migrate-sync-auth-users.sql` — auth ↔ portal_users sync, `list_auth_directory`
4. `migrate-multi-roles.sql` — `roles[]` on portal_users
5. `migrate-portal-roles.sql` — custom portal roles
6. `migrate-portal-access.sql` — module-scoped RLS for non-founders
7. `migrate-portal-users-roles-trigger.sql` — normalize roles on insert
8. `migrate-public-artist-presence.sql` — `public_artist_presence()` for marketing site
9. `migrate-live-messaging.sql` — Realtime publications
10. `migrate-shop-modules.sql` — consultations, messages, waivers, etc.
11. Remaining migrations as needed (`migrate-fix-*.sql`, `migrate-show-on-site.sql`, …)

Safe to re-run migrations marked “safe to re-run” in their headers.

## Local development

```powershell
# Public website
npm run dev:site
# → http://localhost:3456

# Founder portal
npm run dev:portal
# → http://localhost:5180
```

Copy `outlaw-os/.env.example` → `outlaw-os/.env` and fill in keys for local override.

## Build locally (same as Vercel)

```powershell
npm run build
```

This builds the portal into `public/portal/`, writes `public/js/cms-config.js` from env (or defaults), and copies the static site into `public/`. Vercel serves from `public/` as the output directory.
