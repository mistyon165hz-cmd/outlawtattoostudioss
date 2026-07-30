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
      var logoSrc = siteAssetUrl(b.logoUrl);
      $all('img.site-logo, [data-cms="logo"]').forEach(function (img) {
        img.src = logoSrc;
        img.alt = b.siteName || img.alt;
      });
    }
    if (b.faviconUrl) {
      let fav = document.querySelector('link[rel="icon"]');
      if (fav) fav.href = siteAssetUrl(b.faviconUrl);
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
          bg.style.backgroundImage = 'url("' + String(h.hero.backgroundImage).replace(/"/g, '\\"') + '")';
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
    setText('[data-cms="hours-card-title"]', h.hoursCardTitle);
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

    // Contact section copy + form
    if (h.contactSection) {
      setText('[data-cms="contact-eyebrow"]', h.contactSection.eyebrow);
      setText('[data-cms="contact-title"]', h.contactSection.title);
      setText('[data-cms="contact-phone-label"]', h.contactSection.phoneLabel);
      setText('[data-cms="contact-email-label"]', h.contactSection.emailLabel);
      setText('[data-cms="contact-ig-label"]', h.contactSection.instagramLabel);
      setText('[data-cms="form-submit"]', h.contactSection.submitLabel);
      setText('[data-cms="portal-book-note"]', h.contactSection.portalNote);
      setText('[data-cms="portal-book-cta"]', h.contactSection.portalCtaLabel);
      setHref('[data-cms="portal-book-cta"]', h.contactSection.portalHref || '/portal/');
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
    setText('[data-cms="footer-copyright"]', h.footerCopyright);

    if (h.floatingPromo) {
      var promo = $('[data-cms="floating-promo"]');
      if (promo) {
        if (h.floatingPromo.enabled === false) {
          promo.style.display = 'none';
        } else {
          promo.style.display = '';
          if (h.floatingPromo.href) promo.setAttribute('href', h.floatingPromo.href);
          if (h.floatingPromo.label) promo.setAttribute('aria-label', h.floatingPromo.label);
          var promoImg = $('[data-cms="floating-promo-img"]');
          if (promoImg && h.floatingPromo.imageUrl) {
            promoImg.setAttribute('src', h.floatingPromo.imageUrl);
            promoImg.setAttribute('alt', h.floatingPromo.label || 'Promo');
          }
        }
      }
    }

    if (Array.isArray(h.sectionOrder) && h.sectionOrder.length) {
      applyHomeSectionOrder(h.sectionOrder);
    }
  }

  function applyHomeSectionOrder(order) {
    applySectionOrder('data-home-section', order);
  }

  /** Show/hide + reorder page sections marked with a data-* attribute. */
  function applySectionOrder(attr, order) {
    if (!Array.isArray(order)) return;
    var nodes = {};
    document.querySelectorAll('[' + attr + ']').forEach(function (el) {
      var id = el.getAttribute(attr);
      if (id) nodes[id] = el;
    });
    if (!Object.keys(nodes).length) return;
    var visible = {};
    order.forEach(function (id) { visible[id] = true; });
    Object.keys(nodes).forEach(function (id) {
      if (visible[id]) {
        nodes[id].style.display = '';
        nodes[id].removeAttribute('hidden');
      } else {
        nodes[id].style.display = 'none';
        nodes[id].setAttribute('hidden', '');
      }
    });
    var ordered = [];
    order.forEach(function (id) {
      if (nodes[id]) ordered.push(nodes[id]);
    });
    if (!ordered.length) return;
    var parent = ordered[0].parentNode;
    if (!parent) return;
    var first = parent.querySelector('[' + attr + ']');
    if (!first) return;
    var marker = document.createComment('cms-section-order');
    parent.insertBefore(marker, first);
    ordered.forEach(function (el) {
      parent.insertBefore(el, marker);
    });
    parent.removeChild(marker);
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
      applyNavigation(map.navigation);
      applyAbout(map.about);
      applySpecials(map.specials);
      applyFaq(map.faq);
      applySeo(map.seo);
      applyPiercing(map.piercing);
      applyArtists(map.artists);
      applyEvents(map.events);
      applyGallery(map.gallery);
      document.documentElement.classList.add('cms-loaded');
    } catch (err) {
      console.warn('[Outlaw CMS] Could not load site content', err);
    }
  }

  function artistCardHtml(a) {
    /* Do not use .reveal — CMS replaces the grid after IntersectionObserver runs,
       which left artist cards stuck at opacity:0 on the live site. */
    return (
      '<a href="' +
      escapeAttr(a.href || 'index.html#contact') +
      '" class="artist-card" data-artist-name="' +
      escapeAttr(a.name || '') +
      '">' +
      (a.image
        ? '<div class="artist-card-img"><img src="' +
          escapeAttr(a.image) +
          '" alt="' +
          escapeAttr(a.name || '') +
          '" loading="lazy"></div>'
        : '<div class="artist-card-img is-blank" aria-hidden="true"></div>') +
      '<div class="artist-card-body">' +
      '<h3>' +
      escapeHtml(a.name || '') +
      '</h3>' +
      '<p class="role">' +
      escapeHtml(a.role || 'Tattoo Artist') +
      '</p>' +
      '<p class="artist-live-status is-offline"><span class="artist-live-dot" aria-hidden="true"></span><span class="artist-live-label">Checking…</span></p>' +
      (a.phone ? '<p class="phone">' + escapeHtml(a.phone) + '</p>' : '') +
      '<span class="artist-card-arrow"><i class="fas fa-arrow-right"></i></span>' +
      '</div></a>'
    );
  }

  /** Resolve CMS asset paths so root-relative URLs work from /artisthtml/ pages too. */
  function siteAssetUrl(url) {
    if (!url) return '';
    if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return url;
    if (url.startsWith('/') || url.startsWith('../')) return url;
    var dir = String(location.pathname || '/').replace(/\/[^/]*$/, '/');
    var depth = dir.split('/').filter(Boolean).length;
    if (depth > 0) return new Array(depth + 1).join('../') + url.replace(/^\.\//, '');
    return url;
  }

  function artistAssetUrl(url) {
    return siteAssetUrl(url);
  }

  function applyArtistProfilePage(roster) {
    if (!Array.isArray(roster) || !roster.length) return;
    var path = String(location.pathname || '').toLowerCase();
    var artist = roster.find(function (r) {
      var href = String(r.href || '').toLowerCase();
      var file = href.split('/').pop() || '';
      return file && path.indexOf(file) !== -1;
    });
    if (!artist) return;

    setText('[data-cms="artist-name"]', artist.name);
    $all('[data-cms="artist-name"]').forEach(function (el) {
      el.textContent = artist.name || el.textContent;
    });
    setText('[data-cms="artist-role"]', artist.role);
    $all('[data-cms="artist-role"]').forEach(function (el) {
      el.textContent = artist.role || el.textContent;
    });
    if (artist.phone) {
      $all('[data-cms="artist-phone"]').forEach(function (el) {
        var text = (el.textContent || '').trim();
        if (!text || /^[\d\s().+-]+$/.test(text)) {
          el.textContent = artist.phone;
          return;
        }
        // Keep prefixes like "16+ Years Experience • " and swap the phone portion
        if (/\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}/.test(text)) {
          el.textContent = text.replace(/\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}/, artist.phone);
        } else {
          el.textContent = artist.phone;
        }
      });
    }
    var profileImg = $('[data-cms="artist-image"]');
    if (profileImg) {
      if (artist.image) {
        if (profileImg.tagName === 'IMG') {
          profileImg.setAttribute('src', artistAssetUrl(artist.image));
          profileImg.setAttribute('alt', artist.name || '');
          profileImg.classList.remove('is-blank');
        } else {
          var img = document.createElement('img');
          img.className = 'profile-img';
          img.setAttribute('data-cms', 'artist-image');
          img.src = artistAssetUrl(artist.image);
          img.alt = artist.name || '';
          profileImg.replaceWith(img);
        }
      } else if (profileImg.tagName === 'IMG') {
        var blank = document.createElement('div');
        blank.className = 'profile-img is-blank';
        blank.setAttribute('data-cms', 'artist-image');
        blank.setAttribute('role', 'img');
        blank.setAttribute('aria-label', 'Photo coming soon');
        profileImg.replaceWith(blank);
      } else {
        profileImg.classList.add('is-blank');
      }
    }
    var bioWrap = $('[data-cms="artist-bio"]');
    if (bioWrap && artist.bio) {
      bioWrap.innerHTML = String(artist.bio)
        .split(/\n+/)
        .map(function (p) { return p.trim(); })
        .filter(Boolean)
        .map(function (p) {
          return '<p class="bio">' + escapeHtml(p) + '</p>';
        })
        .join('');
    }
    var gallery = $('[data-cms="artist-portfolio"]');
    if (gallery && Array.isArray(artist.photos)) {
      var photos = artist.photos.map(String).filter(Boolean);
      if (photos.length) {
        gallery.innerHTML = photos
          .map(function (src, i) {
            var url = artistAssetUrl(src);
            return (
              '<div class="reveal" data-lightbox="' +
              escapeAttr(url) +
              '"><img src="' +
              escapeAttr(url) +
              '" alt="' +
              escapeAttr((artist.name || 'Artist') + ' tattoo ' + (i + 1)) +
              '" loading="lazy"></div>'
            );
          })
          .join('');
      } else {
        gallery.innerHTML = '';
      }
    }
  }

  function applyArtists(a) {
    if (!a) return;
    setText('[data-cms="artists-page-title"]', a.pageTitle);
    setText('[data-cms="artists-page-intro"]', a.intro);
    if (Array.isArray(a.sectionOrder)) applySectionOrder('data-artists-section', a.sectionOrder);

    var roster = Array.isArray(a.roster) ? a.roster : [];
    if (roster.length) {
      document.querySelectorAll('[data-cms="artists-grid"]').forEach(function (grid) {
        var scope = grid.getAttribute('data-artists-scope') || 'all';
        var list =
          scope === 'home'
            ? roster.filter(function (r) {
                return r.showOnHome !== false && r.showOnHome !== 'false';
              })
            : roster;
        if (!list.length) return;
        grid.innerHTML = list.map(artistCardHtml).join('');
      });

      var select = document.querySelector('select[name="artist"]');
      if (select) {
        var current = select.value;
        select.innerHTML =
          '<option value="">Select Artist</option>' +
          roster
            .map(function (r) {
              return '<option value="' + escapeAttr(r.name || '') + '">' + escapeHtml(r.name || '') + '</option>';
            })
            .join('');
        if (current) select.value = current;
      }

      applyArtistProfilePage(roster);

      try {
        window.dispatchEvent(new CustomEvent('outlaw:artists-rendered'));
      } catch (e) {
        /* ignore */
      }
      return;
    }

    // Legacy featured dimming when roster is absent
    var featured = Array.isArray(a.featured) ? a.featured : [];
    if (featured.length) {
      document.querySelectorAll('[data-artist-name]').forEach(function (el) {
        var name = (el.getAttribute('data-artist-name') || '').toLowerCase();
        var match = featured.some(function (f) {
          return name.indexOf(String(f).toLowerCase()) !== -1;
        });
        if (!match) el.classList.add('cms-artist-dim');
        else el.classList.remove('cms-artist-dim');
      });
    }
  }

  function applyEvents(e) {
    if (!e) return;
    var posts = Array.isArray(e.posts) ? e.posts : [];
    var grid = $('[data-cms="events-grid"]');
    if (!grid || !posts.length) return;
    grid.innerHTML = posts
      .map(function (p) {
        return (
          '<article class="special-card">' +
          '<p class="eyebrow">' + escapeHtml(p.date || '') + '</p>' +
          '<h3>' + escapeHtml(p.title || '') + '</h3>' +
          '<p>' + escapeHtml(p.body || '') + '</p>' +
          '</article>'
        );
      })
      .join('');
  }

  function applyGallery(g) {
    if (!g) return;
    var images = Array.isArray(g.images) ? g.images : [];
    var flash = Array.isArray(g.flash) ? g.flash : [];
    var gallery = $('[data-cms="gallery-grid"]');
    if (gallery && images.length) {
      gallery.innerHTML = images
        .map(function (img) {
          var url = typeof img === 'string' ? img : img.url;
          var label = typeof img === 'string' ? '' : img.label || '';
          if (!url) return '';
          return (
            '<figure class="gallery-item">' +
            '<img src="' + escapeAttr(url) + '" alt="' + escapeAttr(label || 'Tattoo work') + '" loading="lazy">' +
            (label ? '<figcaption>' + escapeHtml(label) + '</figcaption>' : '') +
            '</figure>'
          );
        })
        .join('');
    }
    var flashGrid = $('[data-cms="flash-grid"]');
    if (flashGrid && flash.length) {
      flashGrid.innerHTML = flash
        .map(function (f) {
          return (
            '<div class="flash-card">' +
            '<h3>' + escapeHtml(f.title || 'Flash') + '</h3>' +
            '<p class="price">$' + escapeHtml(String(f.price != null ? f.price : '')) + '</p>' +
            '</div>'
          );
        })
        .join('');
    }
  }

  function applyNavigation(n) {
    if (!n || !Array.isArray(n.links)) return;
    const nav = document.querySelector('header nav, nav#nav');
    if (!nav) return;
    const cta = n.links.find(function (l) { return /book/i.test(l.label); });
    const rest = n.links.filter(function (l) {
      return l !== cta && !/portal/i.test(l.label);
    });
    const path = location.pathname;
    const hash = location.hash || '';
    const onHome = /\/$|index\.html$/i.test(path);
    nav.innerHTML =
      rest
        .map(function (l) {
          var href = l.href || '';
          var isHours = /#hours$/i.test(href) || /^hours$/i.test(l.label);
          var isHome = /index\.html$/i.test(href) || /^home$/i.test(l.label);
          var active = false;
          if (isHours) {
            active = onHome && hash === '#hours';
          } else if (isHome) {
            active = onHome && hash !== '#hours' && hash !== '#contact';
          } else if (href && !href.startsWith('#')) {
            active = path.endsWith(href) || path.endsWith('/' + href);
          }
          var attrs = ' href="' + escapeAttr(href) + '"';
          if (isHome) attrs += ' data-nav="home"';
          if (isHours) attrs += ' data-nav="hours"';
          if (active) attrs += ' class="active"';
          return '<a' + attrs + '>' + escapeHtml(l.label) + '</a>';
        })
        .join('') +
      '<a href="/portal/" class="nav-cta nav-cta-outline">Portal</a>' +
      (cta
        ? '<a href="' + escapeAttr(cta.href) + '" class="nav-cta">' + escapeHtml(cta.label) + '</a>'
        : '<a href="#contact" class="nav-cta">Book Now</a>');

    var footerNav = $('[data-cms="footer-nav"]');
    if (footerNav) {
      footerNav.innerHTML = rest
        .filter(function (l) {
          return !/#hours$/i.test(l.href || '') && !/^hours$/i.test(l.label || '');
        })
        .map(function (l) {
          return '<a href="' + escapeAttr(l.href || '#') + '">' + escapeHtml(l.label || '') + '</a>';
        })
        .join('');
    }
  }

  function applyAbout(a) {
    if (!a) return;
    setText('[data-cms="about-eyebrow"]', a.eyebrow);
    setText('[data-cms="about-title"]', a.title);
    var body = $('[data-cms="about-body"]');
    if (body && a.body) {
      body.innerHTML = String(a.body)
        .split(/\n+/)
        .filter(Boolean)
        .map(function (p) { return '<p>' + escapeHtml(p) + '</p>'; })
        .join('');
    }
    setText('[data-cms="about-philosophy"]', a.philosophy);
    if (Array.isArray(a.sectionOrder)) applySectionOrder('data-about-section', a.sectionOrder);
  }

  function applySpecials(s) {
    if (!s) return;
    setText('[data-cms="specials-title"]', s.title);
    setText('[data-cms="specials-intro"]', s.intro);
    setText('[data-cms="specials-deals-eyebrow"]', s.dealsEyebrow);
    setText('[data-cms="specials-deals-title"]', s.dealsTitle);
    setText('[data-cms="specials-events-eyebrow"]', s.eventsEyebrow);
    setText('[data-cms="specials-events-title"]', s.eventsTitle);
    setText('[data-cms="specials-cta-title"]', s.ctaTitle);
    setText('[data-cms="specials-cta-body"]', s.ctaBody);
    var cta = $('[data-cms="specials-cta-link"]');
    if (cta) {
      if (s.ctaLabel) cta.textContent = s.ctaLabel;
      if (s.ctaHref) cta.setAttribute('href', s.ctaHref);
    }
    var grid = $('[data-cms="specials-grid"]');
    if (grid && Array.isArray(s.deals)) {
      grid.innerHTML = s.deals
        .map(function (d) {
          return (
            '<article class="special-card">' +
            '<h3>' + escapeHtml(d.title || '') + '</h3>' +
            (d.price ? '<p class="price">' + escapeHtml(d.price) + '</p>' : '') +
            '<p>' + escapeHtml(d.detail || '') + '</p>' +
            '</article>'
          );
        })
        .join('');
    }
    if (Array.isArray(s.sectionOrder)) applySectionOrder('data-specials-section', s.sectionOrder);
  }

  function applyFaq(f) {
    if (!f) return;
    setText('[data-cms="faq-title"]', f.title);
    setText('[data-cms="faq-subtitle"]', f.subtitle);
    setText('[data-cms="faq-cta-title"]', f.ctaTitle);
    setText('[data-cms="faq-cta-body"]', f.ctaBody);
    var cta = $('[data-cms="faq-cta-link"]');
    if (cta) {
      if (f.ctaLabel) cta.textContent = f.ctaLabel;
      if (f.ctaHref) cta.setAttribute('href', f.ctaHref);
    }
    if (!Array.isArray(f.items) || !f.items.length) return;
    var list = $('[data-cms="faq-list"]');
    if (!list) return;
    var items = f.items.filter(function (item) {
      return item && (item.q || item.a);
    });
    if (!items.length) return;
    /* Do not use .reveal here — CMS replaces nodes after IntersectionObserver runs,
       which left FAQ items stuck at opacity:0 on the live site. */
    list.innerHTML = items
      .map(function (item) {
        return (
          '<div class="faq-item">' +
          '<button type="button" class="faq-question" aria-expanded="false">' +
          escapeHtml(item.q || '') +
          '</button>' +
          '<div class="faq-answer">' +
          escapeHtml(item.a || '') +
          '</div>' +
          '</div>'
        );
      })
      .join('');
    if (Array.isArray(f.sectionOrder)) applySectionOrder('data-faq-section', f.sectionOrder);
  }

  function applySeo(s) {
    if (!s) return;
    if (s.title) document.title = s.title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc && s.description) desc.setAttribute('content', s.description);
    var keys = document.querySelector('meta[name="keywords"]');
    if (keys && s.keywords) keys.setAttribute('content', s.keywords);
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle && s.title) ogTitle.setAttribute('content', s.title);
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc && s.description) ogDesc.setAttribute('content', s.description);
  }

  function applyPiercing(p) {
    if (!p) return;
    setText('[data-cms="piercing-hero-title"]', p.heroTitle);
    setText('[data-cms="piercing-hero-subtitle"]', p.heroSubtitle);
    var heroCta = $('[data-cms="piercing-hero-cta"]');
    if (heroCta) {
      if (p.heroCtaLabel) heroCta.textContent = p.heroCtaLabel;
      if (p.heroCtaHref) heroCta.setAttribute('href', p.heroCtaHref);
    }
    setText('[data-cms="piercing-name"]', p.piercer);
    setText('[data-cms="piercing-role"]', p.role);
    setText('[data-cms="piercing-phone"]', p.phone);
    setText('[data-cms="piercing-intro"]', p.intro);
    setText('[data-cms="piercing-contact-note"]', p.contactNote);
    setText('[data-cms="piercing-sterile-note"]', p.sterileNote);
    setText('[data-cms="piercing-gallery-title"]', p.galleryTitle);
    setText('[data-cms="piercing-jewelry-eyebrow"]', p.jewelryEyebrow);
    setText('[data-cms="piercing-jewelry-title"]', p.jewelryTitle);
    setText('[data-cms="piercing-pricing-eyebrow"]', p.pricingEyebrow);
    setText('[data-cms="piercing-pricing-title"]', p.pricingTitle);
    setText('[data-cms="piercing-pricing-note"]', p.pricingNote);
    setText('[data-cms="piercing-minors-title"]', p.minorsTitle);
    setText('[data-cms="piercing-aftercare-eyebrow"]', p.aftercareEyebrow);
    setText('[data-cms="piercing-aftercare-title"]', p.aftercareTitle);

    var photo = $('[data-cms="piercing-photo"]');
    if (photo && p.photo) {
      photo.setAttribute('src', siteAssetUrl(p.photo));
      if (p.piercer) photo.setAttribute('alt', p.piercer + ', body piercer at Outlaw Tattoo Studios');
    }

    var bio = $('[data-cms="piercing-bio"]');
    if (bio && p.bio) {
      bio.innerHTML = String(p.bio)
        .split(/\n+/)
        .filter(Boolean)
        .map(function (para) { return '<p>' + escapeHtml(para) + '</p>'; })
        .join('');
    }

    var minors = $('[data-cms="piercing-minors-body"]');
    if (minors && p.minorsBody) {
      minors.innerHTML = String(p.minorsBody)
        .split(/\n+/)
        .filter(Boolean)
        .map(function (para) { return '<p>' + escapeHtml(para) + '</p>'; })
        .join('');
    }

    var ig = $('[data-cms="piercing-instagram"]');
    if (ig && p.instagramUrl) ig.setAttribute('href', p.instagramUrl);
    var tt = $('[data-cms="piercing-tiktok"]');
    if (tt && p.tiktokUrl) tt.setAttribute('href', p.tiktokUrl);

    var gallery = $('[data-cms="piercing-gallery"]');
    if (gallery && Array.isArray(p.photos) && p.photos.length) {
      gallery.innerHTML = p.photos
        .filter(Boolean)
        .map(function (url, i) {
          var src = siteAssetUrl(url);
          return (
            '<div data-lightbox="' + escapeAttr(src) + '">' +
            '<img src="' + escapeAttr(src) + '" alt="Piercing portfolio ' + (i + 1) + '" loading="lazy">' +
            '</div>'
          );
        })
        .join('');
    }

    var jewelry = $('[data-cms="piercing-jewelry"]');
    if (jewelry && Array.isArray(p.jewelry) && p.jewelry.length) {
      jewelry.innerHTML = p.jewelry
        .map(function (j) {
          return (
            '<div class="jewelry-item">' +
            '<h3>' + escapeHtml(j.title || '') + '</h3>' +
            '<p>' + escapeHtml(j.detail || '') + '</p>' +
            '</div>'
          );
        })
        .join('');
    }

    var pricing = $('[data-cms="piercing-pricing"]');
    if (pricing && Array.isArray(p.pricing) && p.pricing.length) {
      pricing.innerHTML = p.pricing
        .map(function (cat) {
          var items = Array.isArray(cat.items) ? cat.items : [];
          return (
            '<details>' +
            '<summary>' + escapeHtml(cat.title || '') + '</summary>' +
            '<ul>' +
            items
              .map(function (it) {
                return (
                  '<li><span>' +
                  escapeHtml(it.name || '') +
                  '</span><span>' +
                  escapeHtml(it.price || '') +
                  '</span></li>'
                );
              })
              .join('') +
            '</ul></details>'
          );
        })
        .join('');
    }

    var aftercare = $('[data-cms="piercing-aftercare"]');
    if (aftercare && Array.isArray(p.aftercareItems) && p.aftercareItems.length) {
      aftercare.innerHTML = p.aftercareItems
        .map(function (a) {
          return (
            '<div class="aftercare-item">' +
            '<h3>' + escapeHtml(a.title || '') + '</h3>' +
            '<p>' + escapeHtml(a.body || '') + '</p>' +
            '</div>'
          );
        })
        .join('');
    }

    var root = document.querySelector('[data-piercer-live], .piercer-info');
    if (root && p.piercer) root.setAttribute('data-piercer-name', p.piercer);
    if (Array.isArray(p.sectionOrder)) applySectionOrder('data-piercing-section', p.sectionOrder);
    window.dispatchEvent(new CustomEvent('outlaw:piercing-rendered'));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', load);
  } else {
    load();
  }
})();
