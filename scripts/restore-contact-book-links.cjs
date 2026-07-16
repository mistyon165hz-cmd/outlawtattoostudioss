const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'outlaw-os', 'public', '.git', '.vercel', 'scripts'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
      continue;
    }
    if (!entry.name.endsWith('.html')) continue;
    let text = fs.readFileSync(full, 'utf8');
    const inArtist = full.includes(`${path.sep}artisthtml${path.sep}`);
    const contact = inArtist ? '../index.html#contact' : 'index.html#contact';
    const next = text
      // Book Now / Book Appointment / Request Consultation that currently point at portal
      .replace(/href="\/portal\/" class="nav-cta"/g, `href="${contact}" class="nav-cta"`)
      .replace(/href="\/portal\/" class="book-btn"/g, `href="${contact}" class="book-btn"`)
      .replace(/href="\/portal\/" class="btn btn-outline">Book Consultation/g, `href="${contact}" class="btn btn-outline">Book Consultation`)
      .replace(/href="\/portal\/" class="btn btn-outline">Request Consultation/g, `href="${contact}" class="btn btn-outline">Request Consultation`)
      .replace(/href="\/portal\/" class="btn btn-outline">Contact The Studio/g, `href="${contact}" class="btn btn-outline">Contact The Studio`);
    if (next !== text) {
      fs.writeFileSync(full, next);
      console.log('updated', path.relative(root, full));
    }
  }
}

walk(root);
