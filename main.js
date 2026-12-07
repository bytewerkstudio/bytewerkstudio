/* ============================================================
   BYTEWERK STUDIO — main.js
   Sticky nav, mobile menu, subtle dual-plane depth on home,
   scroll reveal, shop & work filters, legal TOC, copy, forms.
   ============================================================ */

/* ---------- Sticky nav border ---------- */
(function () {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ---------- Mobile menu (ARIA, inert & keyboard focus management) ---------- */
(function () {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('mobile-menu') || document.querySelector('.mobile-menu');
  if (!toggle || !menu) return;

  const focusableSel = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

  const syncToggleLabel = (open) => {
    const isEn = document.documentElement.lang === 'en';
    const label = open
      ? (isEn ? 'Close menu' : 'Menü schließen')
      : (isEn ? 'Open menu' : 'Menü öffnen');
    toggle.setAttribute('aria-label', label);
  };

  const setOpen = (open, restoreFocus) => {
    const wasOpen = menu.classList.contains('open');
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menu.inert = !open;
    toggle.setAttribute('aria-expanded', String(open));
    syncToggleLabel(open);
    document.body.style.overflow = open ? 'hidden' : '';

    if (open && !wasOpen) {
      requestAnimationFrame(() => {
        const first = menu.querySelector(focusableSel);
        if (first) first.focus();
      });
    } else if (!open && wasOpen && restoreFocus) {
      toggle.focus();
    }
  };

  // Ensure initial inert / aria-hidden state
  menu.setAttribute('aria-hidden', 'true');
  menu.inert = true;
  syncToggleLabel(false);

  toggle.addEventListener('click', () => {
    const opening = !menu.classList.contains('open');
    setOpen(opening, !opening);
  });

  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false, false)));

  window.addEventListener('keydown', (e) => {
    if (!menu.classList.contains('open')) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false, true);
      return;
    }

    if (e.key === 'Tab') {
      const items = [toggle, ...menu.querySelectorAll(focusableSel)];
      if (items.length < 2) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 860 && menu.classList.contains('open')) setOpen(false, false);
  });

  document.addEventListener('bw:lang', () => {
    syncToggleLabel(menu.classList.contains('open'));
  });
})();

/* ---------- Subtle dual-plane optical depth (index.html, desktop fine pointer) ---------- */
(function () {
  const body = document.body;
  if (!body || !body.classList.contains('home-screen')) return;
  if (!window.matchMedia) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;

  let tx = 0, ty = 0, cx = 0, cy = 0, gx = 26, gy = 18, tgx = 26, tgy = 18, raf = 0;

  function step() {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    gx += (tgx - gx) * 0.08;
    gy += (tgy - gy) * 0.08;
    body.style.setProperty('--px', cx.toFixed(2) + 'px');
    body.style.setProperty('--py', cy.toFixed(2) + 'px');
    body.style.setProperty('--gx', gx.toFixed(1) + '%');
    body.style.setProperty('--gy', gy.toFixed(1) + '%');
    if (
      Math.abs(tx - cx) > 0.04 ||
      Math.abs(ty - cy) > 0.04 ||
      Math.abs(tgx - gx) > 0.12 ||
      Math.abs(tgy - gy) > 0.12
    ) {
      raf = requestAnimationFrame(step);
    } else {
      raf = 0;
    }
  }

  function nudge(x, y, sx, sy) {
    tx = x;
    ty = y;
    tgx = sx;
    tgy = sy;
    if (!raf) raf = requestAnimationFrame(step);
  }

  window.addEventListener('pointermove', (e) => {
    const px = e.clientX / (window.innerWidth || 1);
    const py = e.clientY / (window.innerHeight || 1);
    const nx = (px - 0.5) * 2;
    const ny = (py - 0.5) * 2;
    nudge(nx * 9, ny * 6, 14 + px * 72, 10 + py * 68);
  }, { passive: true });

  window.addEventListener('pointerleave', () => nudge(0, 0, 26, 18), { passive: true });
  window.addEventListener('blur', () => nudge(0, 0, 26, 18));
})();

/* ---------- Subtle scroll reveal ---------- */
(function () {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const show = (el) => {
    if (el.dataset.shown) return;
    el.dataset.shown = '1';
    el.classList.add('in');
  };

  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(show);
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        show(e.target);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0, rootMargin: '120px 0px 120px 0px' });

  els.forEach(el => io.observe(el));

  const revealVisible = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    els.forEach(el => {
      if (el.dataset.shown) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh + 120 && r.bottom > -120) {
        show(el);
        io.unobserve(el);
      }
    });
  };

  requestAnimationFrame(revealVisible);
  window.addEventListener('scroll', revealVisible, { passive: true });
  window.addEventListener('hashchange', revealVisible);
  window.addEventListener('load', revealVisible);
  setTimeout(revealVisible, 250);
})();

/* ---------- Shop filter, search & segmented sort (shop.html) ---------- */
(function () {
  const grid = document.getElementById('shop-grid');
  if (!grid) return;

  const cards = [...grid.querySelectorAll('.prod-card')];
  const chips = [...document.querySelectorAll('[data-shop-filter]')];
  const sortBtns = [...document.querySelectorAll('[data-shop-sort]')];
  const searchInput = document.getElementById('shop-search');
  const countEl = document.getElementById('shop-count');
  const emptyEl = document.getElementById('shop-empty');
  const resetBtn = document.getElementById('shop-reset');

  cards.forEach((card, i) => { card.dataset.order = String(i); });

  let activeFilter = 'all';
  let activeSort = 'featured';

  function updateCount(visible) {
    if (!countEl) return;
    const isEn = document.documentElement.lang === 'en';
    const total = cards.length;
    countEl.textContent = isEn
      ? `${visible} of ${total} products`
      : `${visible} von ${total} Produkten`;
  }

  function apply() {
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    const locale = document.documentElement.lang || 'de';

    const sorted = [...cards].sort((a, b) => {
      if (activeSort === 'name') {
        return (a.dataset.name || '').localeCompare(b.dataset.name || '', locale);
      }
      if (activeSort === 'price-asc') {
        return Number(a.dataset.price || 0) - Number(b.dataset.price || 0);
      }
      if (activeSort === 'price-desc') {
        return Number(b.dataset.price || 0) - Number(a.dataset.price || 0);
      }
      return Number(a.dataset.order || 0) - Number(b.dataset.order || 0);
    });

    sorted.forEach(card => grid.appendChild(card));

    let visible = 0;
    sorted.forEach(card => {
      const cats = (card.dataset.cat || '').split(/\s+/);
      const matchCat = activeFilter === 'all' || cats.includes(activeFilter);
      const hay = ((card.textContent || '') + ' ' + (card.dataset.name || '') + ' ' + (card.dataset.cat || '')).toLowerCase();
      const matchQuery = !q || hay.includes(q);
      const showCard = matchCat && matchQuery;
      card.classList.toggle('hide', !showCard);
      if (showCard) visible++;
    });

    updateCount(visible);
    if (emptyEl) emptyEl.hidden = visible > 0;
  }

  function setFilter(next) {
    activeFilter = next || 'all';
    chips.forEach(c => {
      const isActive = (c.dataset.shopFilter || 'all') === activeFilter;
      c.classList.toggle('active', isActive);
      c.setAttribute('aria-pressed', String(isActive));
    });
  }

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      setFilter(chip.dataset.shopFilter || 'all');
      apply();
    });
  });

  sortBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeSort = btn.dataset.shopSort || 'featured';
      sortBtns.forEach(b => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });
      apply();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', apply);
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '/' && document.activeElement !== searchInput && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) {
        e.preventDefault();
        searchInput.focus();
      } else if (e.key === 'Escape' && document.activeElement === searchInput) {
        if (searchInput.value) {
          searchInput.value = '';
          apply();
        } else {
          searchInput.blur();
        }
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      setFilter('all');
      apply();
      if (searchInput) searchInput.focus();
    });
  }

  document.addEventListener('bw:lang', apply);
  apply();
})();

/* ---------- Work catalogue filter (arbeiten.html) ---------- */
(function () {
  const index = document.getElementById('work-index');
  if (!index) return;

  const rows = [...index.querySelectorAll('.reg-row')];
  const buttons = [...document.querySelectorAll('[data-work-filter]')];
  const visibleEl = document.getElementById('work-visible');

  function apply(filter) {
    let count = 0;
    rows.forEach(row => {
      const showRow = filter === 'all' || row.dataset.kind === filter;
      row.classList.toggle('hide', !showRow);
      if (showRow) count++;
    });
    if (visibleEl) visibleEl.textContent = String(count);
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.workFilter || 'all';
      buttons.forEach(b => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      apply(f);
    });
  });
})();

/* ---------- Legal TOC active highlight ---------- */
(function () {
  const toc = document.querySelector('.legal-toc');
  if (!toc) return;

  const links = [...toc.querySelectorAll('a[href^="#"]')];
  const sections = links
    .map(a => document.getElementById(a.getAttribute('href').slice(1)))
    .filter(Boolean);
  if (!sections.length) return;

  function setActive(id) {
    links.forEach(a => {
      const match = a.getAttribute('href') === '#' + id;
      a.classList.toggle('active', match);
      if (match) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }

  const initialHash = location.hash ? location.hash.slice(1) : '';
  setActive(sections.some(s => s.id === initialHash) ? initialHash : sections[0].id);

  links.forEach(a => {
    a.addEventListener('click', () => setActive(a.getAttribute('href').slice(1)));
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) setActive(e.target.id);
      });
    }, { rootMargin: '-18% 0px -65% 0px', threshold: 0 });
    sections.forEach(s => io.observe(s));
  }
})();

/* ---------- Contact form (kontakt.html) ---------- */
(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const success = document.getElementById('form-success');
  const mailtoFallback = document.getElementById('form-mailto');
  const fields = [...form.querySelectorAll('[required]')];

  function validate(field) {
    const wrap = field.closest('.field');
    const invalid = !field.checkValidity() || !String(field.value || '').trim();
    if (wrap) wrap.classList.toggle('invalid', invalid);
    if (invalid) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !invalid;
  }

  fields.forEach(f => {
    f.addEventListener('blur', () => {
      if (String(f.value || '').trim() || f.closest('.field')?.classList.contains('invalid')) {
        validate(f);
      }
    });
    f.addEventListener('input', () => {
      if (f.closest('.field')?.classList.contains('invalid')) {
        validate(f);
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const invalidFields = fields.filter(f => !validate(f));
    if (invalidFields.length) {
      invalidFields[0].focus();
      return;
    }

    const isEn = document.documentElement.lang === 'en';
    const data = new FormData(form);
    const subject = isEn
      ? 'Project inquiry — Bytewerk Studio'
      : 'Projektanfrage an Bytewerk Studio';
    const body = isEn
      ? [
          'Name: ' + data.get('name'),
          'Email: ' + data.get('email'),
          'Topic: ' + data.get('type'),
          'Budget: ' + data.get('budget'),
          '',
          String(data.get('message') || '')
        ].join('\n')
      : [
          'Name: ' + data.get('name'),
          'E-Mail: ' + data.get('email'),
          'Bereich: ' + data.get('type'),
          'Rahmen: ' + data.get('budget'),
          '',
          String(data.get('message') || '')
        ].join('\n');

    const href =
      'mailto:kontakt@bytewerkstudio.com?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(body);

    if (mailtoFallback) mailtoFallback.setAttribute('href', href);
    if (success) success.classList.add('show');
    window.location.href = href;
  });
})();

/* ---------- Toast helper & copy-to-clipboard ---------- */
(function () {
  const toast = document.getElementById('toast');
  let timer;

  function showToast(msg) {
    if (!toast) return;
    if (msg) toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  function legacyCopy(value, onSuccess) {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      if (document.execCommand('copy')) onSuccess();
    } catch (_) {}
    document.body.removeChild(ta);
  }

  function copyText(value, onSuccess) {
    if (!value) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(onSuccess).catch(() => legacyCopy(value, onSuccess));
    } else {
      legacyCopy(value, onSuccess);
    }
  }

  window.bwToast = showToast;
  window.bwCopyText = copyText;

  document.querySelectorAll('[data-toast-trigger]').forEach(el => {
    el.addEventListener('click', () => showToast());
  });

  document.querySelectorAll('[data-copy]').forEach(btn => {
    let copiedTimer;
    btn.addEventListener('click', () => {
      const value = btn.dataset.copy || '';
      if (!value) return;
      const isEn = document.documentElement.lang === 'en';
      const msg = isEn ? 'Email copied.' : 'E-Mail kopiert.';
      copyText(value, () => {
        showToast(msg);
        btn.classList.add('copied');
        clearTimeout(copiedTimer);
        copiedTimer = setTimeout(() => btn.classList.remove('copied'), 1800);
      });
    });
  });
})();

/* ---------- Footer year ---------- */
(function () {
  const y = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = y; });
})();
