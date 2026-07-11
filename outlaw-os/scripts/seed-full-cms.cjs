/**
 * Seed all site_content sections from website defaults.
 * Usage: SUPABASE_DB_PASSWORD=... node scripts/seed-full-cms.cjs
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

const sections = {
  branding,
  homepage,
  navigation: {
    links: [
      { label: 'Home', href: 'index.html' },
      { label: 'Artists', href: 'artist.html' },
      { label: 'Piercing', href: 'bpiercing.html' },
      { label: 'Specials', href: 'specials.html' },
      { label: 'FAQ', href: 'faq.html' },
      { label: 'About', href: 'about.html' },
      { label: 'Book Now', href: '#contact' },
    ],
  },
  about: {
    title: 'About Outlaw Tattoo Studios',
    eyebrow: 'About',
    body: 'Outlaw Tattoo Studios was built around a simple idea — tattoos and piercings are more than just body art. They are personal statements, memories, milestones, and expressions of identity.\n\nOur studio focuses on creating a comfortable and professional environment where clients can feel confident bringing their ideas to life. Whether it\'s your first tattoo or your tenth, every piece deserves the same level of care and attention.\n\nWe believe great work comes from passion, creativity, and respect for the craft. Our artists take pride in producing tattoos that are bold, clean, and built to last.',
    philosophy: 'Where creativity meets precision and every piece of ink tells a story. At Outlaw Tattoo Studios, we believe tattoos should reflect who you are — not trends or limitations.',
  },
  specials: {
    title: 'Specials & Events',
    intro: 'Current specials and events at Outlaw Tattoo Studios — Friday the 13th flash, walk-in Wednesdays, and more.',
    deals: [
      { title: 'Friday the 13th Flash', detail: 'Limited flash tattoos starting at $31. Walk-ins welcome while sheets last.', price: 'From $31' },
      { title: 'Walk-in Wednesdays', detail: 'Come by for available flash and smaller pieces when artists are free.', price: 'Varies' },
    ],
  },
  artists: {
    intro: 'Eight talented artists, each with their own style and specialty.',
    featured: ['Brandon', 'Erick', 'Charlie', 'Brooklyn', 'Danie', 'Joss', 'Bella', 'Devyn'],
  },
  piercing: {
    piercer: 'Devyn',
    phone: '(951) 605-3523',
    intro: 'Professional body piercing with implant-grade jewelry, sterile technique, and expert aftercare guidance.',
    aftercare: 'Clean twice daily with sterile saline. Do not twist jewelry. Avoid pools and submersion until healed.',
  },
  services: {
    tattoo_hourly: 150,
    tattoo_minimum: 80,
    piercing_note: 'All prices include basic titanium jewelry unless noted.',
    services: [
      { name: 'Custom Tattoo', price: 'From $150/hr' },
      { name: 'Flash Tattoo', price: 'From $80' },
      { name: 'Consultation', price: 'Free' },
      { name: 'Ear Lobe Piercing', price: '$80' },
      { name: 'Helix / Flat', price: '$60' },
      { name: 'Septum', price: '$70' },
    ],
  },
  faq: {
    items: [
      { q: 'Do I need to make an appointment?', a: 'Although we do make appointments, walk-ins are always welcome when artists are available.' },
      { q: 'Is a deposit required?', a: 'Yes, deposits are required for all appointments. Deposit requirements vary based on artist and procedure.' },
      { q: 'Are children allowed?', a: 'Children are always welcome. We do have a small play area; however, we ask that children are watched at all times and distractions are kept to a minimum.' },
      { q: 'What forms of payment do you accept?', a: 'We accept Visa, Mastercard, Discover, Apple Pay, and Google Pay.' },
      { q: 'How do I book a consultation?', a: 'You can fill out the booking form on our home page, call the shop at (951) 587-9713, or reach out to your preferred artist directly.' },
      { q: 'Is there an age requirement?', a: 'You must be at least 18 years old with a valid ID to get tattooed at Outlaw Tattoo Studios. We do not tattoo minors, even with parental consent.' },
      { q: 'What should I bring to my appointment?', a: 'Bring a valid ID, any reference photos you have, and make sure you\'ve eaten and are well-hydrated.' },
      { q: 'How should I prepare for my tattoo?', a: 'Avoid alcohol or blood thinners 24 hours before your appointment, get a good night\'s sleep, and don\'t arrive sunburned on the area you want tattooed.' },
      { q: 'How do I take care of my new tattoo?', a: 'Your artist will go over aftercare with you before you leave. Gently wash the area, keep it clean and lightly moisturized, and avoid soaking or sun exposure while it heals.' },
      { q: 'How much will my tattoo cost?', a: 'Pricing depends on the artist, size, placement, and detail. Book a consultation for an estimate.' },
    ],
  },
  events: {
    posts: [
      { title: 'Friday the 13th Flash', date: '2026-03-13', body: 'Flash tattoos starting at $31. Walk-ins welcome while sheets last.' },
    ],
  },
  gallery: {
    images: [
      { label: 'Sleeve work — Brandon', url: 'images/brandon1.jpeg' },
      { label: 'Fine line — Charlie', url: 'images/charlie1.jpeg' },
      { label: 'Piercing — Devyn', url: 'images/dev1.jpeg' },
    ],
    flash: [
      { title: 'Traditional Rose', price: 120 },
      { title: 'Script Flash', price: 90 },
    ],
  },
  seo: {
    title: "Outlaw Tattoo Studios | Temecula's Premier Tattoo & Piercing Shop",
    description: 'Custom tattoos, body piercing, and cover-ups in Temecula, CA. Ink without rules.',
    keywords: 'tattoo shop Temecula, Outlaw Tattoo Studios, body piercing Temecula',
  },
};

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

    for (const [section, content] of Object.entries(sections)) {
      // Only fill missing / empty sections — do not overwrite founder edits
      const { rows } = await client.query(
        `select id, content from public.site_content where section = $1`,
        [section]
      );
      const existing = rows[0];
      const empty = !existing || !existing.content || Object.keys(existing.content).length === 0;
      if (!empty) {
        console.log('Skip (already set):', section);
        continue;
      }
      if (existing) {
        await client.query(
          `update public.site_content set content = $2::jsonb, updated_at = now() where section = $1`,
          [section, JSON.stringify(content)]
        );
      } else {
        await client.query(
          `insert into public.site_content (id, section, content, updated_at)
           values (gen_random_uuid(), $1, $2::jsonb, now())`,
          [section, JSON.stringify(content)]
        );
      }
      console.log('Seeded', section);
    }
    console.log('Done');
  } catch (err) {
    console.error('FAILED:', err.message);
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => {});
  }
})();
