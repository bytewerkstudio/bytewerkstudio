/* ============================================================
   BYTEWERK STUDIO — components.js
   Minimal header, architectural footer and DE/EN language toggle.
   ============================================================ */

(function () {
  const LOGO = `
    <svg viewBox="0 0 28 28" class="bw-logo" aria-hidden="true">
      <rect x="2" y="2" width="10.5" height="10.5" rx="2" fill="#0a0a0a"/>
      <rect x="15.5" y="2" width="10.5" height="10.5" rx="2" fill="#0a0a0a"/>
      <rect x="2" y="15.5" width="10.5" height="10.5" rx="2" fill="#0a0a0a"/>
      <circle cx="20.75" cy="20.75" r="4.4" fill="none" stroke="#0a0a0a" stroke-width="2.2"/>
    </svg>`;

  const DEV_ICON = `
    <svg viewBox="0 0 16 16" class="nav-dev-icon" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="5.5 4.5 2 8 5.5 11.5"/>
      <polyline points="10.5 4.5 14 8 10.5 11.5"/>
      <line x1="9" y1="3.5" x2="7" y2="12.5"/>
    </svg>`;

  const NAV_LINKS = [
    { href: 'softwareentwicklung-ludwigshafen.html', de: 'Leistungen', en: 'Services',  match: 'softwareentwicklung-ludwigshafen' },
    { href: 'arbeiten.html',                         de: 'Arbeiten',   en: 'Work',      match: 'arbeiten' },
    { href: 'shop.html',                             de: 'Shop',       en: 'Shop',      match: 'shop' },
    { href: 'developer.html',                        de: 'Developer',  en: 'Developer', match: 'developer', dev: true },
    { href: 'studio.html',                           de: 'Studio',     en: 'Studio',    match: 'studio' },
    { href: 'kontakt.html',                          de: 'Kontakt',    en: 'Contact',   match: 'kontakt' },
  ];

  const rawPage = location.pathname.split('/').pop();
  const page = (rawPage || 'index.html').replace(/\.html$/i, '') || 'index';

  const FOOTER_LINKS = [
    { href: 'softwareentwicklung-ludwigshafen.html', de: 'Leistungen',  en: 'Services',  match: 'softwareentwicklung-ludwigshafen' },
    { href: 'arbeiten.html',                         de: 'Arbeiten',    en: 'Work',      match: 'arbeiten' },
    { href: 'shop.html',                             de: 'Shop',        en: null,        match: 'shop' },
    { href: 'developer.html',                        de: 'Developer',   en: null,        match: 'developer' },
    { href: 'studio.html',                           de: 'Studio',      en: null,        match: 'studio' },
    { href: 'kontakt.html',                          de: 'Kontakt',     en: 'Contact',   match: 'kontakt' },
    { href: 'impressum.html',                        de: 'Impressum',   en: 'Imprint',   match: 'impressum' },
    { href: 'datenschutz.html',                      de: 'Datenschutz', en: 'Privacy',   match: 'datenschutz' },
    { href: 'agb.html',                              de: 'AGB',         en: 'Terms',     match: 'agb' },
  ];

  const langToggle = `
    <div class="lang-toggle" role="group" aria-label="Sprache / Language">
      <button type="button" data-lang-btn="de" aria-label="Deutsch">DE</button>
      <button type="button" data-lang-btn="en" aria-label="English">EN</button>
    </div>`;

  const linksHTML = () => NAV_LINKS.map(l => {
    const isActive = l.match && page === l.match;
    const classes = [l.dev ? 'nav-dev' : '', isActive ? 'active' : ''].filter(Boolean).join(' ');
    const classAttr = classes ? ` class="${classes}"` : '';
    const currentAttr = isActive ? ' aria-current="page"' : '';
    if (l.dev) {
      return `<a href="${l.href}"${classAttr}${currentAttr}><span class="nav-dev-label">${DEV_ICON}<span data-en="${l.en}">${l.de}</span></span></a>`;
    }
    return `<a href="${l.href}"${classAttr}${currentAttr} data-en="${l.en}">${l.de}</a>`;
  }).join('');

  const footerLinksHTML = () => FOOTER_LINKS.map(l => {
    const active = l.match && page === l.match ? ' aria-current="page"' : '';
    const enAttr = l.en ? ` data-en="${l.en}"` : '';
    return `<a href="${l.href}"${active}${enAttr}>${l.de}</a>`;
  }).join('\n            ');

  const brandCurrent = page === 'index' ? ' aria-current="page"' : '';

  const HEADER = `
    <header class="nav">
      <div class="wrap nav-inner">
        <a class="brand" href="index.html"${brandCurrent} aria-label="Bytewerk Studio — Startseite" data-en-aria="Bytewerk Studio — Home">
          ${LOGO}
          <span class="brand-name">Bytewerk <span>Studio</span></span>
        </a>
        <div class="nav-right">
          <nav class="nav-links" aria-label="Hauptnavigation" data-en-aria="Main navigation">
            ${linksHTML()}
          </nav>
          <span class="nav-sep" aria-hidden="true"></span>
          ${langToggle}
          <button class="nav-toggle" type="button" aria-label="Menü öffnen" aria-expanded="false" aria-controls="mobile-menu" data-en-aria="Open menu">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <line x1="5" y1="9.5" x2="19" y2="9.5"/>
              <line x1="5" y1="14.5" x2="19" y2="14.5"/>
            </svg>
          </button>
        </div>
      </div>
    </header>
    <nav class="mobile-menu" id="mobile-menu" aria-label="Mobiles Menü" data-en-aria="Mobile menu" aria-hidden="true" inert>
      ${linksHTML()}
      <div class="mobile-menu-foot">
        <a class="footer-mail" href="mailto:kontakt@bytewerkstudio.com">kontakt@bytewerkstudio.com</a>
        ${langToggle}
      </div>
    </nav>`;

  const FOOTER = `
    <footer class="footer">
      <div class="wrap">
        <div class="footer-row footer-row--top">
          <a class="brand" href="index.html" aria-label="Bytewerk Studio">
            ${LOGO}
            <span class="brand-name">Bytewerk <span>Studio</span></span>
          </a>
          <a class="footer-mail" href="mailto:kontakt@bytewerkstudio.com">kontakt@bytewerkstudio.com</a>
        </div>
        <div class="footer-row footer-row--bottom">
          <span>© <span data-year>2026</span> Bytewerk Studio · Ludwigshafen am Rhein</span>
          <nav class="footer-links" aria-label="Footer-Navigation" data-en-aria="Footer navigation">
            ${footerLinksHTML()}
          </nav>
        </div>
      </div>
    </footer>`;

  const hSlot = document.querySelector('[data-include="header"]');
  if (hSlot) hSlot.outerHTML = HEADER;
  const fSlot = document.querySelector('[data-include="footer"]');
  if (fSlot) fSlot.outerHTML = FOOTER;

  /* ---- Safe storage helpers ---- */
  const LANG_KEY = 'bw-lang';
  function readStore(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function writeStore(key, val) {
    try { localStorage.setItem(key, val); } catch (_) {}
  }

  function currentLang() {
    const stored = readStore(LANG_KEY);
    if (stored === 'de' || stored === 'en') return stored;
    return (navigator.language || '').toLowerCase().startsWith('en') ? 'en' : 'de';
  }

  function applyLang(lang) {
    document.documentElement.lang = lang;
    writeStore(LANG_KEY, lang);

    if (document.documentElement.dataset.enTitle !== undefined) {
      if (document.documentElement.dataset.deTitle === undefined) {
        document.documentElement.dataset.deTitle = document.title;
      }
      document.title = (lang === 'en')
        ? document.documentElement.dataset.enTitle
        : document.documentElement.dataset.deTitle;
    }

    document.querySelectorAll('[data-en]').forEach(el => {
      const useText = el.tagName === 'OPTION' || el.tagName === 'TITLE';
      if (el.dataset.de === undefined) {
        el.dataset.de = useText ? el.textContent : el.innerHTML;
      }
      const next = (lang === 'en') ? el.dataset.en : el.dataset.de;
      if (el.tagName === 'TITLE') {
        document.title = next;
      } else if (useText) {
        el.textContent = next;
      } else {
        el.innerHTML = next;
      }
    });
    document.querySelectorAll('[data-en-ph]').forEach(el => {
      if (el.dataset.dePh === undefined) el.dataset.dePh = el.getAttribute('placeholder') || '';
      el.setAttribute('placeholder', (lang === 'en') ? el.dataset.enPh : el.dataset.dePh);
    });
    document.querySelectorAll('[data-en-aria]').forEach(el => {
      if (el.dataset.deAria === undefined) el.dataset.deAria = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', (lang === 'en') ? el.dataset.enAria : el.dataset.deAria);
    });
    document.querySelectorAll('[data-en-alt]').forEach(el => {
      if (el.dataset.deAlt === undefined) el.dataset.deAlt = el.getAttribute('alt') || '';
      el.setAttribute('alt', (lang === 'en') ? el.dataset.enAlt : el.dataset.deAlt);
    });
    document.querySelectorAll('[data-lang-btn]').forEach(b => {
      b.classList.toggle('active', b.dataset.langBtn === lang);
      b.setAttribute('aria-pressed', String(b.dataset.langBtn === lang));
    });
    document.dispatchEvent(new CustomEvent('bw:lang', { detail: { lang } }));
  }

  document.querySelectorAll('[data-lang-btn]').forEach(b => {
    b.addEventListener('click', () => applyLang(b.dataset.langBtn));
  });

  applyLang(currentLang());
  window.bwApplyLang = applyLang;
})();
