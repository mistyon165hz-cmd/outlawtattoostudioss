const fs = require('fs');
const path = require('path');

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'outlaw-os', 'public', '.git', '.vercel'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
      continue;
    }
    if (!entry.name.endsWith('.html')) continue;
    let text = fs.readFileSync(full, 'utf8');
    const next = text
      .replace(/href="(?:\.\.\/)?index\.html#contact"/g, 'href="/portal/"')
      .replace(/href="#contact" class="nav-cta"/g, 'href="/portal/" class="nav-cta"')
      .replace(/href="#contact" class="btn/g, 'href="/portal/" class="btn')
      .replace(/href="#contact" class="book-btn"/g, 'href="/portal/" class="book-btn"');
    if (next !== text) {
      fs.writeFileSync(full, next);
      console.log('updated', full);
    }
  }
}

walk(path.join(__dirname, '..'));
