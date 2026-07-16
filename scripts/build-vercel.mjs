import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatCmsConfigJs, resolveSupabasePublic } from '../config/supabase-public.defaults.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');

const staticItems = [
  'index.html',
  'about.html',
  'artist.html',
  'bpiercing.html',
  'faq.html',
  'specials.html',
  'shop.html',
  'style.css',
  'about.css',
  'artist.css',
  'bpiercing.css',
  'faq.css',
  'shop.css',
  'specials.css',
  'js',
  'images',
  'artisthtml',
];

if (existsSync(publicDir)) rmSync(publicDir, { recursive: true, force: true });
mkdirSync(publicDir, { recursive: true });

for (const item of staticItems) {
  const src = join(root, item);
  if (!existsSync(src)) {
    console.warn(`skip missing: ${item}`);
    continue;
  }
  cpSync(src, join(publicDir, item), { recursive: true });
}

console.log('Static site copied to public/');

const supabasePublic = resolveSupabasePublic(process.env);
const cmsConfigPath = join(publicDir, 'js', 'cms-config.js');
writeFileSync(cmsConfigPath, formatCmsConfigJs(supabasePublic), 'utf8');
console.log(
  supabasePublic.fromEnv
    ? 'cms-config.js written from Vercel env vars'
    : 'cms-config.js written from project defaults (set VITE_SUPABASE_* on Vercel to override)',
);

execSync('npm install --include=dev && npm run build', {
  cwd: join(root, 'outlaw-os'),
  stdio: 'inherit',
  env: { ...process.env, NODE_ENV: 'production' },
});

console.log('Build complete → public/');
