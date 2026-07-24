/**
 * Live status on public artist cards + piercer profile.
 * Matches portal presence by name (artists, founders, piercers).
 */
(function () {
  var cfg = window.OUTLAW_CMS;
  if (!cfg || !cfg.url || !cfg.anonKey) return;

  function normalize(name) {
    return String(name || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  function firstToken(name) {
    return normalize(name).split(/\s+/)[0] || '';
  }

  function labelFor(row) {
    if (!row || !row.is_online) return { text: 'Offline', cls: 'is-offline' };
    if (row.status === 'busy') return { text: 'Busy', cls: 'is-busy' };
    if (row.status === 'away') return { text: 'Away', cls: 'is-away' };
    return { text: 'Live now', cls: 'is-online' };
  }

  function matchRow(cardName, rows) {
    var list = rows || [];
    var full = normalize(cardName);
    var first = firstToken(cardName);
    if (!full) return null;
    var exact = list.find(function (r) {
      return normalize(r.name) === full;
    });
    if (exact) return exact;
    return (
      list.find(function (r) {
        var n = normalize(r.name);
        return n.indexOf(first) !== -1 || full.indexOf(firstToken(r.name)) !== -1;
      }) || null
    );
  }

  function paintBadge(badge, row, extraClass) {
    if (!badge) return;
    var labelEl = badge.querySelector('.artist-live-label');
    var info = labelFor(row);
    badge.className = 'artist-live-status ' + (extraClass ? extraClass + ' ' : '') + info.cls;
    if (labelEl) labelEl.textContent = info.text;
    else badge.textContent = info.text;
  }

  function ensureArtistBadge(card) {
    var body = card.querySelector('.artist-card-body');
    if (!body) return null;
    var badge = body.querySelector('.artist-live-status');
    if (!badge) {
      badge = document.createElement('p');
      badge.className = 'artist-live-status is-offline';
      badge.innerHTML =
        '<span class="artist-live-dot" aria-hidden="true"></span><span class="artist-live-label">Checking…</span>';
      var role = body.querySelector('.role');
      if (role && role.nextSibling) body.insertBefore(badge, role.nextSibling);
      else body.appendChild(badge);
    }
    return badge;
  }

  function ensurePiercerBadge(root) {
    if (!root) return null;
    var badge = root.querySelector('.piercer-live-status, .artist-live-status');
    if (!badge) {
      badge = document.createElement('p');
      badge.className = 'artist-live-status piercer-live-status is-offline';
      badge.innerHTML =
        '<span class="artist-live-dot" aria-hidden="true"></span><span class="artist-live-label">Checking…</span>';
      var subtitle = root.querySelector('.subtitle');
      if (subtitle) subtitle.insertAdjacentElement('afterend', badge);
      else {
        var heading = root.querySelector('h2, [data-cms="piercing-name"]');
        if (heading) heading.insertAdjacentElement('afterend', badge);
        else root.prepend(badge);
      }
    }
    return badge;
  }

  function applyArtists(rows) {
    document.querySelectorAll('.artist-card').forEach(function (card) {
      var name =
        card.getAttribute('data-artist-name') ||
        (card.querySelector('h3') && card.querySelector('h3').textContent) ||
        '';
      paintBadge(ensureArtistBadge(card), matchRow(name, rows));
    });
  }

  function applyPiercer(rows) {
    var roots = document.querySelectorAll('.piercer-info, [data-piercer-live]');
    if (!roots.length) return;
    roots.forEach(function (root) {
      var nameEl = root.querySelector('[data-cms="piercing-name"]');
      var name =
        root.getAttribute('data-piercer-name') ||
        (nameEl && nameEl.textContent) ||
        (root.querySelector('h2') && root.querySelector('h2').textContent) ||
        '';
      paintBadge(ensurePiercerBadge(root), matchRow(name, rows), 'piercer-live-status');
    });
  }

  function apply(rows) {
    var list = Array.isArray(rows) ? rows : [];
    applyArtists(list);
    applyPiercer(list);
  }

  async function refresh() {
    try {
      var res = await fetch(cfg.url + '/rest/v1/rpc/public_artist_presence', {
        method: 'POST',
        headers: {
          apikey: cfg.anonKey,
          Authorization: 'Bearer ' + cfg.anonKey,
          'Content-Type': 'application/json',
        },
        body: '{}',
      });
      if (!res.ok) throw new Error('presence ' + res.status);
      var rows = await res.json();
      apply(Array.isArray(rows) ? rows : []);
    } catch (err) {
      console.warn('[Outlaw] Live presence unavailable', err);
      apply([]);
    }
  }

  function boot() {
    refresh();
    setInterval(refresh, 20000);
    window.addEventListener('outlaw:artists-rendered', refresh);
    window.addEventListener('outlaw:piercing-rendered', refresh);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
