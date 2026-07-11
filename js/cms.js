/**
 * Outlaw public Site Content hydration.
 * Loads branding + homepage from Supabase site_content and applies to the live page.
 */
(function () {
  const cfg = window.OUTLAW_CMS;
  if (!cfg || !cfg.url || !cfg.anonKey) return;

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function $all(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }
  function setText(sel, value) {
    const el = $(sel);
    if (el && value != null && value !== '') el.textContent = value;
  }
  function setHtml(sel, value) {
    const el = $(sel);
    if (el && value != null) el.innerHTML = value;
  }
  function setAttr(sel, attr, value) {
    const el = $(sel);
    if (el && value != null && value !== '') el.setAttribute(attr, value);
  }
  function setHref(sel, value) {
    const el = $(sel);
    if (el && value != null && value !== '') el.setAttribute('href', value);
  }

  function loadGoogleFonts(fonts) {
    if (!fonts) return;
    const families = [fonts.display, fonts.heading, fonts.body]
      .filter(Boolean)
      .map(function (name) {
        return 'family=' + encodeURIComponent(name).replace(/%20/g, '+') + ':wght@300;400;500;600;700';
      });
    if (!families.length) return;
    let link = document.getElementById('cms-fonts');
    if (!link) {
      link = document.createElement('link');
      link.id = 'cms-fonts';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    link.href = 'https://fonts.googleapis.com/css2?' + families.join('&') + '&display=swap';
  }

  function applyBranding(b) {
    if (!b) return;
    const root = document.documentElement;
    const c = b.colors || {};
    if (c.bg) root.style.setProperty('--bg', c.bg);
    if (c.bgElevated) root.style.setProperty('--bg-elevated', c.bgElevated);
    if (c.bgCard) root.style.setProperty('--bg-card', c.bgCard);
    if (c.accent) {
      root.style.setProperty('--red', c.accent);
      root.style.setProperty('--red-glow', hexToRgba(c.accent, 0.45));
      root.style.setProperty('--border-accent', hexToRgba(c.accent, 0.35));
    }
    if (c.accentBright) root.style.setProperty('--red-bright', c.accentBright);
    if (c.text) root.style.setProperty('--text', c.text);
    if (c.muted) root.style.setProperty('--text-muted', c.muted);

    const fonts = b.fonts || {};
    loadGoogleFonts(fonts);
    if (fonts.display) root.style.setProperty('--font-tattoo', "'" + fonts.display + "', Georgia, serif");
    if (fonts.heading) root.style.setProperty('--font-head', "'" + fonts.heading + "', 'Arial Narrow', sans-serif");
    if (fonts.body) {
      root.style.setProperty('--font-body', "'" + fonts.body + "', system-ui, sans-serif");
      root.style.setProperty('--font-ui', "'" + fonts.body + "', system-ui, sans-serif");
    }

    if (b.logoUrl) {
      $all('img.site-logo, [data-cms="logo"]').forEach(function (img) {
        img.src = b.logoUrl;
        img.alt = b.siteName || img.alt;
      });
    }
    if (b.faviconUrl) {
      let fav = document.querySelector('link[rel="icon"]');
      if (fav) fav.href = b.faviconUrl;
    }
    setText('[data-cms="site-name"]', b.siteName);
    setText('[data-cms="tagline"]', b.tagline);
    setText('[data-cms="footer-name"]', titleCase(b.siteName));
  }

  function titleCase(s) {
    if (!s) return s;
    return s.replace(/\w\S*/g, function (w) {
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    });
  }

  function hexToRgba(hex, a) {
    const h = String(hex).replace('#', '');
    if (h.length !== 6) return 'rgba(230,57,70,' + a + ')';
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  function applyHomepage(h) {
    if (!h) return;

    // Announce
    const bar = $('[data-cms="announce-bar"]');
    if (bar) {
      if (h.announce && h.announce.enabled === false) {
        bar.style.display = 'none';
      } else {
        bar.style.display = '';
        setText('[data-cms="announce-text"]', h.announce && h.announce.text);
        const link = $('[data-cms="announce-link"]');
        if (link && h.announce) {
          link.textContent = h.announce.linkText || link.textContent;
          if (h.announce.linkHref) link.setAttribute('href', h.announce.linkHref);
        }
      }
    }

    // Hero
    if (h.hero) {
      const titleEl = $('[data-cms="hero-title"]');
      if (titleEl) {
        titleEl.innerHTML =
          escapeHtml(h.hero.title || '') +
          (h.hero.highlight ? ' <span>' + escapeHtml(h.hero.highlight) + '</span>' : '');
      }
      setText('[data-cms="hero-body"]', h.hero.body);
      const tags = $('[data-cms="hero-tags"]');
      if (tags && Array.isArray(h.hero.tags)) {
        tags.innerHTML = h.hero.tags
          .map(function (t) {
            return '<span class="hero-tag">' + escapeHtml(t) + '</span>';
          })
          .join('');
      }
      setText('[data-cms="hero-cta-primary"]', h.hero.ctaPrimaryLabel);
      setHref('[data-cms="hero-cta-primary"]', h.hero.ctaPrimaryHref);
      setText('[data-cms="hero-cta-secondary"]', h.hero.ctaSecondaryLabel);
      setHref('[data-cms="hero-cta-secondary"]', h.hero.ctaSecondaryHref);
      if (h.hero.backgroundImage) {
        const bg = $('[data-cms="hero-bg"]');
        if (bg) {
          bg.style.backgroundImage = 'url("' + h.hero.backgroundImage + '")';
          bg.style.backgroundSize = 'cover';
          bg.style.backgroundPosition = 'center';
        }
      }
    }

    // Stats
    const statsGrid = $('[data-cms="stats-grid"]');
    if (statsGrid && Array.isArray(h.stats) && h.stats.length) {
      statsGrid.innerHTML = h.stats
        .map(function (s) {
          return (
            '<div class="stat-item reveal"><strong>' +
            escapeHtml(s.value) +
            '</strong><span>' +
            escapeHtml(s.label) +
            '</span></div>'
          );
        })
        .join('');
    }

    // Services section
    if (h.servicesSection) {
      setText('[data-cms="services-eyebrow"]', h.servicesSection.eyebrow);
      setText('[data-cms="services-title"]', h.servicesSection.title);
      setText('[data-cms="services-subtitle"]', h.servicesSection.subtitle);
    }
    const svcGrid = $('[data-cms="services-grid"]');
    if (svcGrid && Array.isArray(h.services) && h.services.length) {
      svcGrid.innerHTML = h.services
        .map(function (s) {
          const icon = (s.icon || 'fa-star').replace(/^fa /, '');
          return (
            '<div class="service-card reveal">' +
            '<i class="fas ' +
            escapeHtml(icon) +
            '"></i>' +
            '<h3>' +
            escapeHtml(s.title || '') +
            '</h3>' +
            '<p>' +
            escapeHtml(s.body || '') +
            '</p>' +
            '<a href="' +
            escapeAttr(s.linkHref || '#') +
            '">' +
            escapeHtml(s.linkLabel || 'Learn more') +
            '</a>' +
            '</div>'
          );
        })
        .join('');
    }

    // Portfolio
    const marquee = $('[data-cms="portfolio-marquee"]');
    if (marquee && Array.isArray(h.portfolioImages) && h.portfolioImages.length) {
      const imgs = h.portfolioImages.concat(h.portfolioImages);
      marquee.innerHTML = imgs
        .map(function (src, i) {
          const hidden = i >= h.portfolioImages.length ? ' aria-hidden="true" alt=""' : ' alt="Tattoo work" loading="lazy"';
          return '<img src="' + escapeAttr(src) + '"' + hidden + '>';
        })
        .join('');
    }

    // Artists section copy
    if (h.artistsSection) {
      setText('[data-cms="artists-eyebrow"]', h.artistsSection.eyebrow);
      setText('[data-cms="artists-title"]', h.artistsSection.title);
      setText('[data-cms="artists-subtitle"]', h.artistsSection.subtitle);
      setText('[data-cms="artists-cta"]', h.artistsSection.ctaLabel);
      setHref('[data-cms="artists-cta"]', h.artistsSection.ctaHref);
    }

    // Hours
    if (h.hoursSection) {
      setText('[data-cms="hours-eyebrow"]', h.hoursSection.eyebrow);
      setText('[data-cms="hours-title"]', h.hoursSection.title);
      setText('[data-cms="hours-subtitle"]', h.hoursSection.subtitle);
    }
    const hoursCard = $('[data-cms="hours-rows"]');
    if (hoursCard && Array.isArray(h.hours) && h.hours.length) {
      hoursCard.innerHTML = h.hours
        .map(function (row) {
          return (
            '<div class="hours-row"><span>' +
            escapeHtml(row.day) +
            '</span><span>' +
            escapeHtml(row.time) +
            '</span></div>'
          );
        })
        .join('');
    }

    // Contact
    if (h.contact) {
      setText('[data-cms="contact-address"]', h.contact.address);
      setHtml(
        '[data-cms="contact-address-icon"]',
        '<i class="fas fa-map-marker-alt"></i> ' + escapeHtml(h.contact.address || '')
      );
      setHtml(
        '[data-cms="contact-phone-icon"]',
        '<i class="fas fa-phone"></i> ' + escapeHtml(h.contact.phone || '')
      );
      setHtml(
        '[data-cms="contact-email-icon"]',
        '<i class="fas fa-envelope"></i> ' + escapeHtml(h.contact.email || '')
      );
      const tel = (h.contact.phone || '').replace(/[^\d+]/g, '');
      setText('[data-cms="contact-phone"]', h.contact.phone);
      setHref('[data-cms="contact-phone"]', tel ? 'tel:' + tel : undefined);
      setText('[data-cms="contact-email"]', h.contact.email);
      setHref('[data-cms="contact-email"]', h.contact.email ? 'mailto:' + h.contact.email : undefined);
      setText('[data-cms="contact-ig"]', h.contact.instagram);
      setHref('[data-cms="contact-ig"]', h.contact.instagramUrl);
      setText('[data-cms="form-intro"]', h.contact.formIntro);
      if (h.contact.mapQuery) {
        setAttr(
          '[data-cms="map"]',
          'src',
          'https://maps.google.com/maps?q=' + encodeURIComponent(h.contact.mapQuery) + '&output=embed'
        );
      }
      setText('[data-cms="footer-address-1"]', (h.contact.address || '').split(',')[0] || h.contact.address);
      const rest = (h.contact.address || '').split(',').slice(1).join(',').trim();
      if (rest) setText('[data-cms="footer-address-2"]', rest);
      setText('[data-cms="footer-phone"]', h.contact.phone);
      setHref('[data-cms="footer-phone"]', tel ? 'tel:' + tel : undefined);
      setText('[data-cms="footer-email"]', h.contact.email);
      setHref('[data-cms="footer-email"]', h.contact.email ? 'mailto:' + h.contact.email : undefined);
      setHref('[data-cms="footer-ig"]', h.contact.instagramUrl);
      setHref('[data-cms="footer-fb"]', h.contact.facebookUrl);
    }

    if (h.instagramCta) {
      setText('[data-cms="ig-cta-title"]', h.instagramCta.title);
      setText('[data-cms="ig-cta-body"]', h.instagramCta.body);
      setText('[data-cms="ig-cta-btn"]', h.instagramCta.handle);
      setHref('[data-cms="ig-cta-btn"]', h.instagramCta.url);
    }
    setText('[data-cms="footer-blurb"]', h.footerBlurb);
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function escapeAttr(s) {
    return escapeHtml(s).replace(/'/g, '&#39;');
  }

  async function load() {
    try {
      const res = await fetch(cfg.url + '/rest/v1/site_content?select=section,content', {
        headers: {
          apikey: cfg.anonKey,
          Authorization: 'Bearer ' + cfg.anonKey,
        },
      });
      if (!res.ok) return;
      const rows = await res.json();
      if (!Array.isArray(rows)) return;
      const map = {};
      rows.forEach(function (r) {
        map[r.section] = r.content;
      });
      applyBranding(map.branding);
      applyHomepage(map.homepage);
      document.documentElement.classList.add('cms-loaded');
    } catch (err) {
      console.warn('[Outlaw CMS] Could not load site content', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', load);
  } else {
    load();
  }
})();
