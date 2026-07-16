# Outlaw OS — Founder Portal

Premium shop management dashboard for **Outlaw Tattoo Studios**. Founder-only access with Supabase Auth and Row Level Security.

> This is separate from the public website. The public site at the repo root is **not** modified by Outlaw OS.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (matches Outlaw brand palette)
- Supabase Auth + PostgreSQL + RLS
- Recharts analytics
- @dnd-kit drag-and-drop scheduling

## Quick Start

```bash
cd outlaw-os
npm install
npm run dev
```

Open **http://localhost:5180**

### Demo Mode

Without Supabase credentials, click **Enter Demo Mode** on the login screen. Full UI with realistic sample data.

### Production Setup

1. Create a [Supabase](https://supabase.com) project
2. Run `supabase/schema.sql` in the SQL editor
3. Copy `.env.example` → `.env` and add your keys
4. Sign up a user, then promote to founder:

```sql
update public.profiles set role = 'founder' where id = 'YOUR-AUTH-USER-UUID';
```

5. Build: `npm run build`

## Modules

| Module | Features |
|--------|----------|
| **Dashboard** | Revenue KPIs, deposits, appointments, activity feed, charts |
| **Appointments** | Daily/weekly/monthly views, drag-and-drop, waitlist, walk-ins |
| **Customers** | CRM, tattoo/piercing history, waivers, messages, loyalty |
| **Staff** | Artists, piercers, commissions, vacation, payroll |
| **Inventory** | Tattoo & piercing supplies, low-stock alerts, suppliers |
| **Finance** | Stripe-ready transactions, deposits, refunds, gift cards |
| **Marketing** | Campaigns, promotions, referrals, loyalty, reviews |
| **Content** | Edit homepage, artists, gallery, pricing — no code |
| **Analytics** | Revenue, growth, top performers, popular services |

## Security

- Supabase Auth for login
- `is_founder()` RLS policy on every table
- Non-founder users are blocked at login
- Dashboard is `noindex` — not for public indexing

## Brand

Uses the exact Outlaw Tattoo Studios palette:

- Matte Black `#080808`
- Charcoal panels `#131313`
- Deep Blood Red `#e63946`
- Pirata One + Bebas Neue + Inter typography
- Glassmorphism, red glow, premium animations

## Deploy to Vercel

Outlaw OS lives in the `outlaw-os/` folder. Deploy it as its own Vercel project (separate from the public website).

### Option A — Vercel Dashboard (easiest)

1. Push this repo to GitHub (if not already)
2. Go to [vercel.com/new](https://vercel.com/new) → **Import** your repo
3. Set **Root Directory** to `outlaw-os`
4. Framework should auto-detect **Vite**
5. Add **Environment Variables** (Production):

| Name | Value |
|------|--------|
| `VITE_SUPABASE_URL` | `https://pijqxvgzfmgzttxywcle.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | your anon key |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | optional fallback if anon key is not set |

Do **not** add `SUPABASE_SERVICE_ROLE_KEY` to Vercel — it is server-only and not needed for this frontend app.

6. Click **Deploy**

### Option B — Vercel CLI

```bash
cd outlaw-os
npx vercel
npx vercel --prod
```

Add env vars when prompted, or in the Vercel dashboard under **Settings → Environment Variables**.

### After deploy — Supabase auth

In Supabase → **Authentication → URL Configuration**, add your Vercel URL:

- **Site URL:** `https://your-app.vercel.app`
- **Redirect URLs:** `https://your-app.vercel.app/**`

Then promote your user to founder (SQL Editor):

```sql
update public.profiles set role = 'founder' where id = 'YOUR-USER-UUID';
```

Share the Vercel link with your client — no home hosting required.

