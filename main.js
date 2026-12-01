/* ============================================================
   BYTEWERK STUDIO — main.js
   Sticky nav, mobile menu, subtle dual-plane depth on home,
   scroll reveal, shop & work filters, copy-to-clipboard, forms.
   ============================================================ */

/* ---------- Sticky nav border ---------- */
(function () {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ---------- Mobile menu ---------- */
(function () {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('.mobile-menu');
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) setOpen(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 860 && menu.classList.contains('open')) setOpen(false);
  });
})();

/* ---------- Subtle dual-plane optical depth (index.html, desktop fine pointer) ---------- */
(function () {
  const body = document.body;
  if (!body || !body.classList.contains('home-screen')) return;
  if (!window.matchMedia) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;

  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;

  function step() {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    body.style.setProperty('--px', cx.toFixed(2) + 'px');
    body.style.setProperty('--py', cy.toFixed(2) + 'px');
    if (Math.abs(tx - cx) > 0.04 || Math.abs(ty - cy) > 0.04) {
      raf = requestAnimationFrame(step);
    } else {
      raf = 0;
    }
  }

  function nudge(x, y) {
    tx = x;
    ty = y;
    if (!raf) raf = requestAnimationFrame(step);
  }

  window.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
    const ny = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
    nudge(nx * 9, ny * 6);
  }, { passive: true });

  window.addEventListener('pointerleave', () => nudge(0, 0), { passive: true });
  window.addEventListener('blur', () => nudge(0, 0));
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

    const sorted = [...cards].sort((a, b) => {
      if (activeSort === 'name') {
        return (a.dataset.name || '').localeCompare(b.dataset.name || '', 'de');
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
      const hay = (card.textContent || '').toLowerCase();
      const matchQuery = !q || hay.includes(q);
      const showCard = matchCat && matchQuery;
      card.classList.toggle('hide', !showCard);
      if (showCard) visible++;
    });

    updateCount(visible);
    if (emptyEl) emptyEl.hidden = visible > 0;
  }

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      activeFilter = chip.dataset.shopFilter || 'all';
      chips.forEach(c => {
        const isActive = c === chip;
        c.classList.toggle('active', isActive);
        c.setAttribute('aria-pressed', String(isActive));
      });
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

/* ---------- Contact form (kontakt.html) ---------- */
(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const success = document.getElementById('form-success');
  const fields = [...form.querySelectorAll('[required]')];

  function validate(field) {
    const wrap = field.closest('.field');
    const invalid = !field.checkValidity() || !String(field.value || '').trim();
    if (wrap) wrap.classList.toggle('invalid', invalid);
    return !invalid;
  }

  fields.forEach(f => f.addEventListener('input', () => validate(f)));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const ok = fields.map(validate).every(Boolean);
    if (!ok) return;

    const data = new FormData(form);
    const body = [
      'Name: ' + data.get('name'),
      'E-Mail: ' + data.get('email'),
      'Projektart: ' + data.get('type'),
      'Budget: ' + data.get('budget'),
      '',
      String(data.get('message') || '')
    ].join('\n');

    if (success) success.classList.add('show');
    window.location.href =
      'mailto:Haqmalh@icloud.com?subject=' +
      encodeURIComponent('Projektanfrage an Bytewerk Studio') +
      '&body=' +
      encodeURIComponent(body);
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

  document.querySelectorAll('[data-toast-trigger]').forEach(el => {
    el.addEventListener('click', () => showToast());
  });

  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.copy || '';
      if (!value) return;
      const isEn = document.documentElement.lang === 'en';
      const msg = isEn ? 'Email copied.' : 'E-Mail kopiert.';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(() => showToast(msg)).catch(() => {});
      } else {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); showToast(msg); } catch (_) {}
        document.body.removeChild(ta);
      }
    });
  });
})();

/* ---------- Footer year ---------- */
(function () {
  const y = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = y; });
})();
