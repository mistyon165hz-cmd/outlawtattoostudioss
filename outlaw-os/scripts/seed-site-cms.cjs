/**
 * Apply public read RLS for site_content + seed branding/homepage defaults.
 * Usage: SUPABASE_DB_PASSWORD=... node scripts/seed-site-cms.cjs
 */
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const password = process.env.SUPABASE_DB_PASSWORD;
if (!password) {
  console.error('Missing SUPABASE_DB_PASSWORD');
  process.exit(1);
}

const branding = {
  logoUrl: 'images/Outlawtattoo-PR.png',
  faviconUrl: 'images/Outlawtattoo-PR.png',
  siteName: 'OUTLAW TATTOO STUDIOS',
  tagline: 'Ink Without Rules',
  colors: {
    bg: '#080808',
    bgElevated: '#0e0e0e',
    bgCard: '#131313',
    accent: '#e63946',
    accentBright: '#ff4d5a',
    text: '#f2f2f2',
    muted: '#9a9a9a',
  },
  fonts: { display: 'Pirata One', heading: 'Bebas Neue', body: 'Inter' },
};

const homepage = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'homepage-seed.json'), 'utf8')
);

const client = new Client({
  host: 'aws-0-us-east-1.pooler.supabase.com',
  port: 5432,
  database: 'postgres',
  user: 'postgres.pijqxvgzfmgzttxywcle',
  password,
  ssl: { rejectUnauthorized: false },
});

(async () => {
  try {
    await client.connect();
    await client.query(`
      drop policy if exists public_read_site_content on public.site_content;
      create policy public_read_site_content on public.site_content
        for select to anon, authenticated using (true);
    `);
    console.log('Public read policy applied');

    for (const [section, content] of [
      ['branding', branding],
      ['homepage', homepage],
    ]) {
      await client.query(
        `
        insert into public.site_content (id, section, content, updated_at)
        values (gen_random_uuid(), $1, $2::jsonb, now())
        on conflict (section) do update
          set content = excluded.content, updated_at = now()
        `,
        [section, JSON.stringify(content)]
      );
      console.log('Upserted', section);
    }
    console.log('Done');
  } catch (err) {
    console.error('FAILED:', err.message);
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => {});
  }
})();
