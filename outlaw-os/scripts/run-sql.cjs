const fs = require('fs');
const { Client } = require('pg');

const password = process.env.SUPABASE_DB_PASSWORD;
if (!password) {
  console.error('Missing SUPABASE_DB_PASSWORD');
  process.exit(1);
}

const file = process.argv[2] || 'D:/OutLawTattoos/outlaw-os/supabase/migrate-roles.sql';
const sql = fs.readFileSync(file, 'utf8');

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
    console.log('Connected — running', file);
    await client.query(sql);
    console.log('OK');
  } catch (err) {
    console.error('FAILED:', err.message);
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => {});
  }
})();
