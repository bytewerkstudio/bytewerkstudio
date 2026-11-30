/* ============================================================
   BYTEWERK STUDIO — components.js
   Shared minimal header, footer and DE/EN language toggle.
   ============================================================ */

(function () {
  const LOGO = `
    <svg viewBox="0 0 28 28" class="bw-logo" aria-hidden="true">
      <rect x="2" y="2" width="10.5" height="10.5" rx="2" fill="#0a0a0a"/>
      <rect x="15.5" y="2" width="10.5" height="10.5" rx="2" fill="#0a0a0a"/>
      <rect x="2" y="15.5" width="10.5" height="10.5" rx="2" fill="#0a0a0a"/>
      <circle cx="20.75" cy="20.75" r="4.4" fill="none" stroke="#0a0a0a" stroke-width="2.2"/>
    </svg>`;

  const NAV_LINKS = [
    { href: 'index.html#leistungen', de: 'Leistungen', en: 'Services', match: 'softwareentwicklung-ludwigshafen' },
    { href: 'arbeiten.html',         de: 'Arbeiten',   en: 'Work',     match: 'arbeiten' },
    { href: 'shop.html',             de: 'Shop',       en: 'Shop',     match: 'shop' },
    { href: 'studio.html',           de: 'Studio',     en: 'Studio',   match: 'studio' },
    { href: 'kontakt.html',          de: 'Kontakt',    en: 'Contact',  match: 'kontakt' },
  ];

  const page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');

  const langToggle = `
    <div class="lang-toggle" role="group" aria-label="Sprache / Language">
      <button type="button" data-lang-btn="de" aria-label="Deutsch">DE</button>
      <span class="lang-sep" aria-hidden="true">/</span>
      <button type="button" data-lang-btn="en" aria-label="English">EN</button>
    </div>`;

  const linksHTML = () => NAV_LINKS.map(l => {
    const active = l.match && page === l.match ? ' class="active"' : '';
    return `<a href="${l.href}"${active} data-en="${l.en}">${l.de}</a>`;
  }).join('');

  const HEADER = `
    <header class="nav">
      <div class="wrap nav-inner">
        <a class="brand" href="index.html" aria-label="Bytewerk Studio — Startseite" data-en-aria="Bytewerk Studio — Home">
          ${LOGO}
          <span class="brand-name">Bytewerk <span>Studio</span></span>
        </a>
        <nav class="nav-links" aria-label="Hauptnavigation" data-en-aria="Main navigation">
          ${linksHTML()}
        </nav>
        <div class="nav-right">
          ${langToggle}
          <a class="btn btn-primary btn-sm" href="kontakt.html" data-en="Start a project <span class=&quot;arr&quot;>→</span>">Projekt starten <span class="arr">→</span></a>
          <button class="nav-toggle" type="button" aria-label="Menü öffnen" aria-expanded="false" data-en-aria="Open menu">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <line x1="4" y1="9" x2="20" y2="9"/>
              <line x1="4" y1="15" x2="20" y2="15"/>
            </svg>
          </button>
        </div>
      </div>
    </header>
    <div class="mobile-menu" id="mobile-menu" aria-label="Mobiles Menü" data-en-aria="Mobile menu">
      ${linksHTML()}
      <div class="mobile-menu-foot">
        <a class="btn btn-primary btn-lg" href="kontakt.html" data-en="Start a project <span class=&quot;arr&quot;>→</span>">Projekt starten <span class="arr">→</span></a>
        ${langToggle}
      </div>
    </div>`;

  const FOOTER = `
    <footer class="footer">
      <div class="wrap">
        <div class="footer-grid">
          <div class="footer-col">
            <a class="brand" href="index.html" aria-label="Bytewerk Studio">
              ${LOGO}
              <span class="brand-name">Bytewerk <span>Studio</span></span>
            </a>
            <p class="footer-blurb" data-en="Software, web and app development, IT services and digital products from Ludwigshafen am Rhein.">Software, Web- &amp; App-Entwicklung, IT-Dienstleistungen und digitale Produkte aus Ludwigshafen am Rhein.</p>
          </div>
          <div class="footer-col">
            <h4 data-en="Services">Leistungen</h4>
            <a href="softwareentwicklung-ludwigshafen.html" data-en="Software development">Softwareentwicklung</a>
            <a href="softwareentwicklung-ludwigshafen.html#webentwicklung" data-en="Web development">Web-Entwicklung</a>
            <a href="softwareentwicklung-ludwigshafen.html#app-entwicklung" data-en="App development">App-Entwicklung</a>
            <a href="softwareentwicklung-ludwigshafen.html#it-dienstleistungen" data-en="IT services">IT-Dienstleistungen</a>
          </div>
          <div class="footer-col">
            <h4 data-en="Studio">Studio</h4>
            <a href="arbeiten.html" data-en="Work">Arbeiten</a>
            <a href="shop.html" data-en="Shop">Shop</a>
            <a href="index.html#preise" data-en="Pricing">Preise</a>
            <a href="studio.html" data-en="About us">Über uns</a>
            <a href="kontakt.html" data-en="Contact">Kontakt</a>
          </div>
          <div class="footer-col">
            <h4 data-en="Legal">Rechtliches</h4>
            <a href="impressum.html" data-en="Imprint">Impressum</a>
            <a href="datenschutz.html" data-en="Privacy">Datenschutz</a>
            <a href="agb.html" data-en="Terms">AGB</a>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© <span data-year>2026</span> Bytewerk Studio · Ludwigshafen am Rhein</span>
          <a class="footer-mail" href="mailto:Haqmalh@icloud.com">Haqmalh@icloud.com</a>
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

    document.querySelectorAll('[data-en]').forEach(el => {
      if (el.dataset.de === undefined) el.dataset.de = el.innerHTML;
      el.innerHTML = (lang === 'en') ? el.dataset.en : el.dataset.de;
    });
    document.querySelectorAll('[data-en-ph]').forEach(el => {
      if (el.dataset.dePh === undefined) el.dataset.dePh = el.getAttribute('placeholder') || '';
      el.setAttribute('placeholder', (lang === 'en') ? el.dataset.enPh : el.dataset.dePh);
    });
    document.querySelectorAll('[data-en-aria]').forEach(el => {
      if (el.dataset.deAria === undefined) el.dataset.deAria = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', (lang === 'en') ? el.dataset.enAria : el.dataset.deAria);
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
