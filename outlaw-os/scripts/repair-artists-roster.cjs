/**
 * Repair the public artists CMS roster: ensure Erick Flores is listed, Chris is removed.
 * Usage: SUPABASE_DB_PASSWORD=... node scripts/repair-artists-roster.cjs
 */
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const password = process.env.SUPABASE_DB_PASSWORD;
if (!password) {
  console.error('Missing SUPABASE_DB_PASSWORD');
  process.exit(1);
}

const seed = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'artists-roster-seed.json'), 'utf8')
);

function norm(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function isChris(artist) {
  const name = norm(artist.name);
  const href = String(artist.href || '').toLowerCase();
  const id = String(artist.id || '').toLowerCase();
  return name === 'chris' || href.includes('chris.html') || id === 'artist-chris';
}

function matchArtist(a, b) {
  if (a.id && b.id && a.id === b.id) return true;
  if (a.href && b.href && a.href === b.href) return true;
  const an = norm(a.name);
  const bn = norm(b.name);
  if (an && bn && (an === bn || an.includes(bn) || bn.includes(an))) return true;
  return false;
}

function mergeRoster(existing, canonical) {
  const kept = (Array.isArray(existing) ? existing : []).filter(function (artist) {
    return !isChris(artist);
  });

  const merged = canonical.map(function (def) {
    const found = kept.find(function (artist) {
      return matchArtist(artist, def);
    });
    if (!found) return def;
    return {
      ...def,
      ...found,
      id: def.id,
      href: found.href || def.href,
      name: found.name || def.name,
      photos: Array.isArray(found.photos) && found.photos.length ? found.photos : def.photos,
      bio: String(found.bio || '').trim() ? found.bio : def.bio,
      image: found.image || def.image,
      phone: found.phone || def.phone,
      role: found.role || def.role,
      showOnHome: found.showOnHome !== false && found.showOnHome !== 'false',
    };
  });

  kept.forEach(function (artist) {
    if (!merged.some(function (item) { return matchArtist(item, artist); })) {
      merged.push(artist);
    }
  });

  return merged;
}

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
    const { rows } = await client.query(
      `select id, content from public.site_content where section = 'artists'`
    );
    const row = rows[0];
    const existing = row && row.content ? row.content : {};
    const roster = mergeRoster(existing.roster, seed.roster);
    const content = {
      ...existing,
      intro: seed.intro,
      featured: seed.featured,
      roster,
    };

    if (row) {
      await client.query(
        `update public.site_content set content = $2::jsonb, updated_at = now() where section = 'artists'`,
        ['artists', JSON.stringify(content)]
      );
    } else {
      await client.query(
        `insert into public.site_content (id, section, content, updated_at)
         values (gen_random_uuid(), 'artists', $1::jsonb, now())`,
        [JSON.stringify(content)]
      );
    }

    console.log('Repaired artists roster:', roster.map(function (a) { return a.name; }).join(', '));
  } catch (err) {
    console.error('FAILED:', err.message);
    process.exitCode = 1;
  } finally {
    await client.end().catch(function () {});
  }
})();
