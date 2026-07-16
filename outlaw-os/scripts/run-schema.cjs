const fs = require('fs');
const { Client } = require('pg');

const password = process.env.SUPABASE_DB_PASSWORD;
if (!password) {
  console.error('Missing SUPABASE_DB_PASSWORD');
  process.exit(1);
}

const sql = fs.readFileSync('D:/OutLawTattoos/outlaw-os/supabase/schema.sql', 'utf8');

// Direct db.*.supabase.co is IPv6-only; use session pooler (IPv4) for migrations.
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
    console.log('Connected');
    await client.query(sql);
    console.log('Schema applied successfully');
  } catch (err) {
    console.error('FAILED:', err.message);
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => {});
  }
})();
