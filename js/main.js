/* Outlaw Tattoo Studios — shared site behavior */

(function () {
  'use strict';

  /* ── Image path fallbacks (case / alias fixes) ── */
  const IMAGE_ALIASES = {
    'brooklyn.jpeg': ['brooklynn.jpeg'],
    'brandon.png': ['Brandon.png'],
    'erick.jpeg': ['Erick.jpeg'],
    'charlie.png': ['Charlie.png', 'charlie.PNG'],
    'outlawtattoo-pr.png': ['Outlawtattoo-PR.png'],
  };

  function getFilename(src) {
    try { return decodeURIComponent(src.split('/').pop().split('?')[0]); }
    catch { return ''; }
  }

  function getAlternates(filename) {
    const lower = filename.toLowerCase();
    const list = IMAGE_ALIASES[lower] || [];
    if (lower !== filename) list.unshift(filename);
    return list;
  }

  function tryAlternate(img, alternates, index) {
    if (index >= alternates.length) {
      img.classList.add('img-missing');
      return;
    }
    const base = img.src.replace(/[^/]+$/, '');
    const next = base + alternates[index];
    if (next === img.src) {
      tryAlternate(img, alternates, index + 1);
      return;
    }
    img.dataset.fallbackIdx = String(index);
    img.src = next;
  }

  function bindImageFallback(img) {
    if (img.dataset.fallbackBound) return;
    img.dataset.fallbackBound = '1';
    img.addEventListener('error', () => {
      const filename = getFilename(img.src);
      const alternates = getAlternates(filename);
      // Start at 0 so the first alias is actually tried
      const idx = img.dataset.fallbackIdx == null ? 0 : parseInt(img.dataset.fallbackIdx, 10) + 1;
      tryAlternate(img, alternates, idx);
    });
  }

  document.querySelectorAll('img').forEach(bindImageFallback);

  document.querySelectorAll('[data-lightbox]').forEach((el) => {
    const lb = el.dataset.lightbox;
    if (lb) {
      const filename = getFilename(lb);
      const alternates = [filename, ...getAlternates(filename)];
      el.dataset.lightbox = lb.replace(filename, alternates[0]);
    }
  });

  /* ── Mobile nav ── */
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('nav') || document.querySelector('header nav');

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      nav.classList.toggle('active');
      menuToggle.setAttribute('aria-expanded', nav.classList.contains('active'));
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => nav.classList.remove('active'));
    });

    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target) && !menuToggle.contains(e.target)) {
        nav.classList.remove('active');
      }
    });
  }

  /* ── Sticky header shadow ── */
  const header = document.querySelector('header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── Smooth scroll for anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.replaceState(null, '', href);
        if (typeof updateHomeNavActive === 'function') updateHomeNavActive(href);
      }
    });
  });

  /* ── Home page: underline Hours (not Home) when on #hours ── */
  function updateHomeNavActive(forcedHash) {
    const homeLink = document.querySelector('nav a[data-nav="home"], nav a[href="index.html"], nav a[href="./index.html"]');
    const hoursLink = document.querySelector('nav a[data-nav="hours"], nav a[href="#hours"], nav a[href="index.html#hours"]');
    if (!hoursLink && !homeLink) return;

    const hash = forcedHash || location.hash || '';
    const hoursSection = document.getElementById('hours');
    let onHours = hash === '#hours';

    if (!forcedHash && hoursSection) {
      const rect = hoursSection.getBoundingClientRect();
      const mid = window.innerHeight * 0.35;
      onHours = rect.top <= mid && rect.bottom > mid;
    }

    if (homeLink) homeLink.classList.toggle('active', !onHours && hash !== '#contact');
    if (hoursLink) hoursLink.classList.toggle('active', onHours);
  }

  if (document.getElementById('hours')) {
    updateHomeNavActive();
    window.addEventListener('scroll', () => updateHomeNavActive(), { passive: true });
    window.addEventListener('hashchange', () => updateHomeNavActive());
  }

  /* ── Scroll reveal ── */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* ── FAQ accordion (delegated so CMS-replaced items still work) ── */
  document.addEventListener('click', (e) => {
    const question = e.target instanceof Element ? e.target.closest('.faq-question') : null;
    if (!question) return;
    const item = question.closest('.faq-item');
    if (!item) return;
    e.preventDefault();
    const isActive = item.classList.contains('active');
    document.querySelectorAll('.faq-item.active').forEach((open) => {
      if (open !== item) {
        open.classList.remove('active');
        const q = open.querySelector('.faq-question');
        if (q) q.setAttribute('aria-expanded', 'false');
      }
    });
    item.classList.toggle('active', !isActive);
    question.setAttribute('aria-expanded', String(!isActive));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const question = e.target instanceof Element ? e.target.closest('.faq-question') : null;
    if (!question) return;
    e.preventDefault();
    question.click();
  });

  /* ── Lightbox gallery ── */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');

  function openLightbox(src, alt) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || 'Portfolio image';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lightboxImg) lightboxImg.src = '';
  }

  document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const img = trigger.querySelector('img');
      openLightbox(
        trigger.dataset.lightbox || (img && img.src),
        img && img.alt
      );
    });
  });

  if (lightbox) {
    lightbox.querySelector('.lightbox-close')?.addEventListener('click', closeLightbox);
    lightbox.querySelector('.lightbox-backdrop')?.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLightbox();
    });
  }

  /* ── Booking form file upload ── */
  const uploadArea = document.getElementById('upload-area');
  const fileInput = document.getElementById('file-input');
  const preview = document.getElementById('image-preview');

  function handleFiles(fileList) {
    if (!preview) return;
    Array.from(fileList).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const thumb = document.createElement('div');
        thumb.className = 'preview-thumb';
        thumb.innerHTML = `<img src="${e.target.result}" alt="Reference upload"><button type="button" aria-label="Remove image">&times;</button>`;
        thumb.querySelector('button').addEventListener('click', () => thumb.remove());
        preview.appendChild(thumb);
      };
      reader.readAsDataURL(file);
    });
  }

  if (uploadArea && fileInput) {
    uploadArea.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadArea.classList.add('dragover');
    });
    uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragover'));
    uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadArea.classList.remove('dragover');
      handleFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', () => handleFiles(fileInput.files));
  }

  /* ── Public consultation form → portal ── */
  const consultForm = document.getElementById('consultation-form');
  const consultStatus = document.getElementById('consultation-form-status');
  if (consultForm) {
    consultForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(consultForm);
      const payload = {
        name: String(fd.get('name') || '').trim(),
        email: String(fd.get('email') || '').trim(),
        phone: String(fd.get('phone') || '').trim(),
        preferred_date: String(fd.get('preferred_date') || '').trim(),
        artist: String(fd.get('artist') || '').trim(),
        placement: String(fd.get('placement') || '').trim(),
        size: String(fd.get('size') || '').trim(),
        description: String(fd.get('description') || '').trim(),
      };
      const btn = consultForm.querySelector('[type="submit"]');
      const setStatus = (msg, ok) => {
        if (!consultStatus) return;
        consultStatus.hidden = false;
        consultStatus.textContent = msg;
        consultStatus.classList.toggle('is-error', !ok);
        consultStatus.classList.toggle('is-ok', !!ok);
      };
      if (btn) btn.disabled = true;
      setStatus('Sending your consultation request…', true);
      try {
        const res = await fetch('/api/public-consultation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Request failed');
        setStatus(data.message || 'Request received — the studio will follow up soon.', true);
        consultForm.reset();
        if (preview) preview.innerHTML = '';
      } catch (err) {
        setStatus(
          err instanceof Error ? err.message : 'Could not send request. Please call the shop.',
          false,
        );
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  /* ── Announcement bar dismiss ── */
  const announceBar = document.querySelector('.announce-bar');
  const announceClose = document.querySelector('.announce-close');
  if (announceBar && announceClose) {
    if (sessionStorage.getItem('announce-dismissed')) {
      announceBar.hidden = true;
    }
    announceClose.addEventListener('click', () => {
      announceBar.hidden = true;
      sessionStorage.setItem('announce-dismissed', '1');
    });
  }
})();
