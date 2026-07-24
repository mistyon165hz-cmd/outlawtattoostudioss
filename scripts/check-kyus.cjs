const fs = require('fs');
const path = require('path');
const { Client } = require(path.join(__dirname, '..', 'outlaw-os', 'node_modules', 'pg'));

const env = Object.fromEntries(
  fs
    .readFileSync(path.join(__dirname, '..', 'outlaw-os', '.env'), 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .filter((l) => !l.startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
);

(async () => {
  const client = new Client({
    host: 'aws-0-us-east-1.pooler.supabase.com',
    port: 5432,
    database: 'postgres',
    user: 'postgres.pijqxvgzfmgzttxywcle',
    password: env.SUPABASE_DB_PASSWORD || process.env.SUPABASE_DB_PASSWORD,
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();
  const users = await client.query(
    'select name, email, role, roles, auth_user_id is not null as has_auth from portal_users order by name',
  );
  console.log('USERS', JSON.stringify(users.rows, null, 2));
  const artists = await client.query("select content from site_content where section='artists'");
  const roster = artists.rows[0]?.content?.roster || [];
  console.log('ROSTER_NAMES', roster.map((r) => r.name));
  await client.end();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
