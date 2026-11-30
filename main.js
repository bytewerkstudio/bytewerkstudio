/* ============================================================
   BYTEWERK STUDIO — main.js
   Minimal interactions: sticky nav, mobile menu, scroll reveal,
   shop & work filters, contact form, toasts and footer year.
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
  }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });

  els.forEach(el => io.observe(el));

  const revealVisible = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    els.forEach(el => {
      if (el.dataset.shown) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.98 && r.bottom > 0) {
        show(el);
        io.unobserve(el);
      }
    });
  };

  requestAnimationFrame(revealVisible);
  window.addEventListener('load', revealVisible);
  setTimeout(revealVisible, 300);
})();

/* ---------- Shop filter, search & sort (shop.html) ---------- */
(function () {
  const grid = document.getElementById('shop-grid');
  if (!grid) return;

  const cards = [...grid.querySelectorAll('.prod-card')];
  const chips = [...document.querySelectorAll('[data-shop-filter]')];
  const searchInput = document.getElementById('shop-search');
  const sortSelect = document.getElementById('shop-sort');
  const countEl = document.getElementById('shop-count');
  const emptyEl = document.getElementById('shop-empty');

  cards.forEach((card, i) => { card.dataset.order = String(i); });

  let activeFilter = 'all';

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
    const sortVal = sortSelect ? sortSelect.value : 'featured';

    const sorted = [...cards].sort((a, b) => {
      if (sortVal === 'name') {
        return (a.dataset.name || '').localeCompare(b.dataset.name || '', 'de');
      }
      if (sortVal === 'price-asc') {
        return Number(a.dataset.price || 0) - Number(b.dataset.price || 0);
      }
      if (sortVal === 'price-desc') {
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

  if (searchInput) searchInput.addEventListener('input', apply);
  if (sortSelect) sortSelect.addEventListener('change', apply);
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

/* ---------- Action toast on product pages ---------- */
(function () {
  const toast = document.getElementById('toast');
  if (!toast) return;
  const triggers = document.querySelectorAll('[data-toast-trigger]');
  let timer;
  triggers.forEach(el => {
    el.addEventListener('click', () => {
      toast.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('show'), 2600);
    });
  });
})();

/* ---------- Footer year ---------- */
(function () {
  const y = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = y; });
})();
