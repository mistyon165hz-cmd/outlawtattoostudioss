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
    img.dataset.fallbackIdx = index;
    img.src = next;
  }

  function bindImageFallback(img) {
    if (img.dataset.fallbackBound) return;
    img.dataset.fallbackBound = '1';
    img.addEventListener('error', () => {
      const filename = getFilename(img.src);
      const alternates = getAlternates(filename);
      const idx = parseInt(img.dataset.fallbackIdx || '0', 10) + 1;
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
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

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

  /* ── FAQ accordion ── */
  document.querySelectorAll('.faq-question').forEach((question) => {
    question.addEventListener('click', () => {
      const item = question.closest('.faq-item');
      const isActive = item.classList.contains('active');

      document.querySelectorAll('.faq-item.active').forEach((open) => {
        if (open !== item) open.classList.remove('active');
      });

      item.classList.toggle('active', !isActive);
      question.setAttribute('aria-expanded', !isActive);
    });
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
