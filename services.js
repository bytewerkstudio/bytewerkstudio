/* ============================================================
   BYTEWERK STUDIO — services.js
   Interactive process stepper, Project & Timeline Estimator,
   Stack & Load-Time Comparison, and subtle Liquid Glass light
   response on softwareentwicklung-ludwigshafen.html.
   100% XSS-safe DOM APIs (textContent), zero external deps.
   ============================================================ */

(function () {
  if (!document.getElementById('srv-stepper') && !document.getElementById('srv-calc')) return;

  const isEn = () => document.documentElement.lang === 'en';
  const T = (de, en) => (isEn() ? en : de);

  function toast(msg) {
    if (typeof window.bwToast === 'function') window.bwToast(msg);
  }

  /* ---------- Subtle pointer specular reflection on service cards ---------- */
  (function () {
    const cards = [...document.querySelectorAll('.srv-card')];
    if (!cards.length || !window.matchMedia) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    cards.forEach(card => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        card.style.setProperty('--mx', x.toFixed(1) + '%');
        card.style.setProperty('--my', y.toFixed(1) + '%');
      }, { passive: true });

      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--mx');
        card.style.removeProperty('--my');
      }, { passive: true });
    });
  })();

  /* ---------- 02: Interactive Animated 4-Step Process Stepper ---------- */
  const STEPS = [
    {
      durationDe: '30 Min · unverbindlich',
      durationEn: '30 min · no obligation',
      titleDe: 'Kurzes Erstgespräch ohne Verkaufsdruck',
      titleEn: 'Short initial call, zero sales pressure',
      descDe: 'Du schilderst Ziel, bestehende Technik und Zeitrahmen — per E-Mail, Telefon oder vor Ort in Ludwigshafen. Wir klären direkt, was sinnvoll ist und wo Aufwand gespart werden kann.',
      descEn: 'You outline your goal, current setup, and schedule — by email, phone, or in person in Ludwigshafen. We clarify right away what makes sense and where to avoid unnecessary work.',
      pointsDe: [
        'Klare Einordnung, ob Eigenbau oder ein bestehendes Tool sinnvoller ist',
        'Offene Fragen zu Daten, Schnittstellen und Hosting direkt geklärt',
        'Erste ehrliche Einschätzung zu Zeitrahmen und Kosten'
      ],
      pointsEn: [
        'Honest advice on whether custom software or an existing tool fits better',
        'Key questions on data, interfaces, and hosting cleared up early',
        'Realistic ballpark for timeline and budget right away'
      ],
      outputDe: 'Schriftliche Kurzfassung der Anforderungen innerhalb von 24 Stunden.',
      outputEn: 'Concise written summary of requirements within 24 hours.'
    },
    {
      durationDe: '1–2 Werktage',
      durationEn: '1–2 business days',
      titleDe: 'Klarer Umsetzungsplan & verbindlicher Festpreis',
      titleEn: 'Clear build plan & fixed quote',
      descDe: 'Du bekommst einen verständlichen Plan ohne Fachchinesisch: welche Funktionen enthalten sind, wie die Technik aufgebaut wird und was das Projekt fest kostet.',
      descEn: 'You receive a plain-language plan: exactly which features are included, how the stack is structured, and the fixed price for the whole scope.',
      pointsDe: [
        'Fest definierter Funktionsumfang statt offener Stundenzettel',
        'Verbindlicher Festpreis und realistische Meilensteine',
        'Klare Übersicht, welche Texte, Daten oder Zugänge benötigt werden'
      ],
      pointsEn: [
        'Clearly bounded feature scope instead of open-ended hourly billing',
        'Binding fixed quote with realistic milestones',
        'Simple checklist of any copy, assets, or access needed from your side'
      ],
      outputDe: 'Verbindliches Festpreis-Angebot mit konkretem Zeitplan.',
      outputEn: 'Binding fixed-price offer with a concrete delivery schedule.'
    },
    {
      durationDe: '1–6 Wochen · je nach Umfang',
      durationEn: '1–6 weeks · by scope',
      titleDe: 'Umsetzung in sichtbaren Schritten mit Live-Vorschau',
      titleEn: 'Iterative build with a live preview link',
      descDe: 'Die Entwicklung läuft in kurzen, prüfbaren Abschnitten. Über einen Vorschau-Link oder Windows-Testbuild siehst du den aktuellen Stand jederzeit selbst und gibst direkt Rückmeldung.',
      descEn: 'Development moves in short, inspectable steps. Through a preview URL or Windows test build you see real progress along the way and share feedback directly.',
      pointsDe: [
        'Regelmäßige Zwischenstände statt Wochen ohne Rückmeldung',
        'Prüfung auf Desktop, Smartphone, Barrierefreiheit und Ladezeit',
        'Kurze Korrekturschleifen direkt am laufenden System'
      ],
      pointsEn: [
        'Regular working previews instead of weeks of radio silence',
        'Checked on desktop, mobile, accessibility, and real load speed',
        'Tight feedback loops directly on the working software'
      ],
      outputDe: 'Geprüfte Vorab-Version als Live-Link oder lauffähiger Windows-Testbuild.',
      outputEn: 'Tested release candidate via live preview link or Windows test build.'
    },
    {
      durationDe: '1–2 Tage + optionaler Betrieb',
      durationEn: '1–2 days + optional care',
      titleDe: 'Saubere Übergabe — Quellcode & Zugänge gehören dir',
      titleEn: 'Clean handover — full source & ownership',
      descDe: 'Nach deiner Freigabe geht die Lösung live oder wird als fertiger Installer ausgeliefert. Quellcode, Domain und Dokumentation bleiben komplett bei dir — laufende Pflege gibt es nur, wenn du sie willst.',
      descEn: 'Once approved, your project goes live or ships as a finished installer. Source code, domain, and documentation remain 100% yours — ongoing care is strictly optional.',
      pointsDe: [
        'Vollständiger Quellcode (Git) und verständliche technische Kurzdoku',
        'Einrichtung von Domain, HTTPS, E-Mail-DNS und Backup',
        'Auf Wunsch ruhige laufende Betreuung ohne Knebelverträge'
      ],
      pointsEn: [
        'Full source code in Git plus concise technical handover notes',
        'Setup of domain, HTTPS, email DNS records, and backups',
        'Optional ongoing maintenance with zero long-term lock-in'
      ],
      outputDe: 'Produktive Anwendung, voller Zugriff und klare Dokumentation.',
      outputEn: 'Production deployment, full ownership, and clean documentation.'
    }
  ];

  const stepBtns = [...document.querySelectorAll('[data-step]')];
  const stepFill = document.getElementById('srv-step-fill');
  const stepPanel = document.getElementById('srv-step-panel');
  const stepBadge = document.getElementById('srv-step-badge');
  const stepDuration = document.getElementById('srv-step-duration');
  const stepTitle = document.getElementById('srv-step-title');
  const stepDesc = document.getElementById('srv-step-desc');
  const stepPoints = document.getElementById('srv-step-points');
  const stepOutput = document.getElementById('srv-step-output');
  const stepPrev = document.getElementById('srv-step-prev');
  const stepNext = document.getElementById('srv-step-next');

  let activeStep = 0;

  function renderStep(animate) {
    const data = STEPS[activeStep] || STEPS[0];
    const pct = ((activeStep + 1) / STEPS.length) * 100;
    if (stepFill) stepFill.style.setProperty('--step-pct', pct + '%');

    stepBtns.forEach((btn, idx) => {
      const current = idx === activeStep;
      const done = idx < activeStep;
      btn.setAttribute('aria-selected', String(current));
      btn.tabIndex = current ? 0 : -1;
      btn.classList.toggle('is-active', current);
      btn.classList.toggle('is-done', done);
    });

    if (stepPanel) {
      stepPanel.setAttribute('aria-labelledby', 'step-tab-' + activeStep);
      if (animate) {
        stepPanel.classList.remove('is-swapping');
        void stepPanel.offsetWidth;
        stepPanel.classList.add('is-swapping');
      }
    }

    const numStr = String(activeStep + 1).padStart(2, '0');
    if (stepBadge) stepBadge.textContent = T(`Schritt ${numStr} von 04`, `Step ${numStr} of 04`);
    if (stepDuration) stepDuration.textContent = T(data.durationDe, data.durationEn);
    if (stepTitle) stepTitle.textContent = T(data.titleDe, data.titleEn);
    if (stepDesc) stepDesc.textContent = T(data.descDe, data.descEn);
    if (stepOutput) stepOutput.textContent = T(data.outputDe, data.outputEn);

    if (stepPoints) {
      stepPoints.textContent = '';
      const pts = isEn() ? data.pointsEn : data.pointsDe;
      pts.forEach(text => {
        const li = document.createElement('li');
        li.textContent = text;
        stepPoints.appendChild(li);
      });
    }

    if (stepPrev) stepPrev.disabled = activeStep === 0;
    if (stepNext) stepNext.disabled = activeStep === STEPS.length - 1;
  }

  function setStep(nextIdx, moveFocus) {
    const bounded = Math.max(0, Math.min(STEPS.length - 1, nextIdx));
    const changed = bounded !== activeStep;
    activeStep = bounded;
    renderStep(changed);
    if (moveFocus && stepBtns[activeStep]) stepBtns[activeStep].focus();
  }

  stepBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => setStep(idx, false));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); setStep((idx + 1) % STEPS.length, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setStep((idx - 1 + STEPS.length) % STEPS.length, true); }
      else if (e.key === 'Home') { e.preventDefault(); setStep(0, true); }
      else if (e.key === 'End') { e.preventDefault(); setStep(STEPS.length - 1, true); }
    });
  });

  if (stepPrev) stepPrev.addEventListener('click', () => setStep(activeStep - 1, false));
  if (stepNext) stepNext.addEventListener('click', () => setStep(activeStep + 1, false));

  /* ---------- 03 Tool A: Projekt- & Zeitrahmen-Rechner ---------- */
  const CALC_CATS = {
    website: {
      labelDe: 'Website',
      labelEn: 'Website',
      scopes: {
        compact:  { minD: 5,  maxD: 10, minB: 900,  maxB: 1800 },
        standard: { minD: 10, maxD: 20, minB: 1800, maxB: 3800 },
        extended: { minD: 20, maxD: 30, minB: 3800, maxB: 6800 }
      },
      delivDe: [
        'Klares Seitenkonzept & responsive Gestaltung (Desktop und Mobil)',
        'Sauberes HTML, CSS & Vanilla-JS ohne träge Baukasten-Plugins',
        'Kontakt- & Anfrageweg sauber angebunden, vollständiger Quellcode inklusive'
      ],
      delivEn: [
        'Clear page structure & responsive layout (desktop and mobile)',
        'Hand-built HTML, CSS & vanilla JS without sluggish builder plugins',
        'Direct inquiry flow wired up, complete source code included'
      ]
    },
    webapp: {
      labelDe: 'Web-App',
      labelEn: 'Web App',
      scopes: {
        compact:  { minD: 10, maxD: 15, minB: 2200, maxB: 4200 },
        standard: { minD: 20, maxD: 30, minB: 4200, maxB: 7800 },
        extended: { minD: 30, maxD: 50, minB: 7800, maxB: 14000 }
      },
      delivDe: [
        'Interaktive Oberfläche mit klaren Zuständen und sauberer Tastaturbedienung',
        'Strukturierte Datenlogik, Validierung und Exporte (z. B. CSV, JSON, PDF)',
        'Vorschau-Deployment, Tests und vollständiges Git-Repository'
      ],
      delivEn: [
        'Interactive UI with clear states and full keyboard navigation',
        'Structured data handling, validation, and exports (CSV, JSON, PDF)',
        'Preview deployment, verification, and complete Git repository'
      ]
    },
    windows: {
      labelDe: 'Windows-App',
      labelEn: 'Windows App',
      scopes: {
        compact:  { minD: 10, maxD: 15, minB: 1900, maxB: 3600 },
        standard: { minD: 15, maxD: 30, minB: 3600, maxB: 7200 },
        extended: { minD: 30, maxD: 50, minB: 7200, maxB: 13000 }
      },
      delivDe: [
        'Native Windows-Oberfläche ohne Abo, Launcher oder Cloud-Zwang',
        'Lokale Datenspeicherung mit sauberem Backup- und Exportformat',
        'Fertiger Windows-Installer, Quellcode und reproduzierbare Build-Doku'
      ],
      delivEn: [
        'Focused Windows desktop UI with no subscriptions or forced cloud',
        'Local-first storage with clean backup and export formats',
        'Ready-to-run Windows installer, source code, and build guide'
      ]
    },
    auto: {
      labelDe: 'Automatisierung',
      labelEn: 'Automation',
      scopes: {
        compact:  { minD: 3,  maxD: 7,  minB: 650,  maxB: 1400 },
        standard: { minD: 7,  maxD: 15, minB: 1400, maxB: 3200 },
        extended: { minD: 15, maxD: 25, minB: 3200, maxB: 6200 }
      },
      delivDe: [
        'Zuverlässige Verarbeitung von CSV-, Excel-, JSON- oder PDF-Daten',
        'Klare Fehlerprotokolle statt stiller Abbrüche im laufenden Betrieb',
        'Dokumentiertes Skript oder kleines Werkzeug zur direkten Ausführung'
      ],
      delivEn: [
        'Reliable processing of CSV, Excel, JSON, or PDF workflows',
        'Clear error reporting instead of silent failures',
        'Documented script or lightweight tool ready for daily execution'
      ]
    },
    ops: {
      labelDe: 'IT & Betrieb',
      labelEn: 'IT & Operations',
      scopes: {
        compact:  { minD: 1, maxD: 3,  minB: 350,  maxB: 750 },
        standard: { minD: 3, maxD: 7,  minB: 750,  maxB: 1600 },
        extended: { minD: 5, maxD: 10, minB: 1600, maxB: 3200 }
      },
      delivDe: [
        'Saubere DNS-, Domain- und E-Mail-Konfiguration (SPF, DKIM, DMARC)',
        'HTTPS/SSL, schlankes Hosting, Backup-Strategie und Sicherheits-Header',
        'Einrichtung direkt in deinen Konten inklusive Übergabe-Dokumentation'
      ],
      delivEn: [
        'Clean domain, DNS, and email setup (SPF, DKIM, DMARC)',
        'HTTPS/SSL, lean hosting, backup routine, and security headers',
        'Configured inside your own accounts with clear handover notes'
      ]
    }
  };

  const SCOPE_LABELS = {
    compact:  { de: 'Kompakt',   en: 'Compact' },
    standard: { de: 'Standard',  en: 'Standard' },
    extended: { de: 'Erweitert', en: 'Extended' }
  };

  const CALC_OPTIONS = {
    bilingual: {
      labelDe: 'Zweisprachig DE/EN',
      labelEn: 'Bilingual DE/EN',
      addMinD: 2, addMaxD: 4, addMinB: 250, addMaxB: 600,
      delivDe: 'Vollständige DE/EN-Sprachumschaltung ohne doppelte Pflege',
      delivEn: 'Full DE/EN language toggle without maintaining separate sites'
    },
    api: {
      labelDe: 'Schnittstelle / API',
      labelEn: 'Interface / API',
      addMinD: 3, addMaxD: 6, addMinB: 500, addMaxB: 1400,
      delivDe: 'Saubere API- oder Webhook-Anbindung an bestehende Systeme',
      delivEn: 'Clean API or webhook integration with existing systems'
    },
    seo: {
      labelDe: 'SEO & Performance',
      labelEn: 'SEO & Performance',
      addMinD: 2, addMaxD: 4, addMinB: 300, addMaxB: 700,
      delivDe: 'Technisches SEO, JSON-LD, OpenGraph & geprüfte Mobil-Ladezeit',
      delivEn: 'Technical SEO, JSON-LD, OpenGraph & verified mobile speed'
    },
    care: {
      labelDe: 'Laufende Pflege',
      labelEn: 'Ongoing maintenance',
      addMinD: 0, addMaxD: 0, addMinB: 0, addMaxB: 0,
      delivDe: 'Optionale monatliche Betreuung für Updates, Checks & Backups',
      delivEn: 'Optional monthly care for updates, security checks & backups'
    }
  };

  const catBtns = [...document.querySelectorAll('[data-calc-cat]')];
  const scopeBtns = [...document.querySelectorAll('[data-calc-scope]')];
  const optBoxes = [...document.querySelectorAll('[data-calc-opt]')];
  const calcReset = document.getElementById('calc-reset');
  const calcDuration = document.getElementById('calc-duration');
  const calcBudget = document.getElementById('calc-budget');
  const calcCareNote = document.getElementById('calc-care-note');
  const calcDeliv = document.getElementById('calc-deliverables');
  const calcMailto = document.getElementById('calc-mailto');
  const calcCopy = document.getElementById('calc-copy');

  const calcState = {
    cat: 'website',
    scope: 'standard',
    opts: { bilingual: false, api: false, seo: false, care: false }
  };

  let lastCalcSummaryText = '';

  function formatBudgetRange(minB, maxB) {
    if (isEn()) return `€${minB.toLocaleString('en-US')} – €${maxB.toLocaleString('en-US')}`;
    return `${minB.toLocaleString('de-DE')} – ${maxB.toLocaleString('de-DE')} €`;
  }

  function formatDuration(minD, maxD) {
    if (maxD <= 10) {
      return T(`${minD}–${maxD} Werktage`, `${minD}–${maxD} business days`);
    }
    const minW = Math.max(1, Math.round(minD / 5));
    const maxW = Math.max(minW + 1, Math.ceil(maxD / 5));
    return T(`${minW}–${maxW} Wochen`, `${minW}–${maxW} weeks`);
  }

  function pulseEl(el) {
    if (!el) return;
    el.classList.remove('is-updated');
    void el.offsetWidth;
    el.classList.add('is-updated');
  }

  function renderCalc(animate) {
    const cat = CALC_CATS[calcState.cat] || CALC_CATS.website;
    const base = cat.scopes[calcState.scope] || cat.scopes.standard;

    let minD = base.minD;
    let maxD = base.maxD;
    let minB = base.minB;
    let maxB = base.maxB;

    const chosenOpts = [];
    const optDelivs = [];

    Object.keys(CALC_OPTIONS).forEach(key => {
      if (!calcState.opts[key]) return;
      const opt = CALC_OPTIONS[key];
      minD += opt.addMinD;
      maxD += opt.addMaxD;
      minB += opt.addMinB;
      maxB += opt.addMaxB;
      chosenOpts.push(T(opt.labelDe, opt.labelEn));
      optDelivs.push(T(opt.delivDe, opt.delivEn));
    });

    const durText = formatDuration(minD, maxD);
    const budText = formatBudgetRange(minB, maxB);

    if (calcDuration) {
      calcDuration.textContent = durText;
      if (animate) pulseEl(calcDuration);
    }
    if (calcBudget) {
      calcBudget.textContent = budText;
      if (animate) pulseEl(calcBudget);
    }

    if (calcCareNote) {
      const showCare = !!calcState.opts.care;
      calcCareNote.hidden = !showCare;
      if (showCare) {
        calcCareNote.textContent = T(
          '+ Laufende Pflege optional ab 90 € / Monat (monatlich kündbar).',
          '+ Ongoing maintenance optional from €90 / month (cancel anytime).'
        );
      }
    }

    const baseDelivs = isEn() ? cat.delivEn : cat.delivDe;
    const allDelivs = [...baseDelivs, ...optDelivs];

    if (calcDeliv) {
      calcDeliv.textContent = '';
      allDelivs.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        calcDeliv.appendChild(li);
      });
    }

    const catLabel = T(cat.labelDe, cat.labelEn);
    const scopeLabel = T(SCOPE_LABELS[calcState.scope].de, SCOPE_LABELS[calcState.scope].en);
    const optsLine = chosenOpts.length ? chosenOpts.join(', ') : T('Keine', 'None');

    const subject = T(
      `Projektanfrage: ${catLabel} (${scopeLabel}) — Bytewerk Studio`,
      `Project inquiry: ${catLabel} (${scopeLabel}) — Bytewerk Studio`
    );

    const lines = isEn()
      ? [
          'Hello Bytewerk Studio,',
          '',
          'I put together a quick outline using the scope estimator:',
          `Category: ${catLabel}`,
          `Scope: ${scopeLabel}`,
          `Optional modules: ${optsLine}`,
          `Estimated timeline: ${durText}`,
          `Budget orientation: ${budText}${calcState.opts.care ? ' (+ optional care from €90/mo)' : ''}`,
          '',
          'Short description of my project:',
          ''
        ]
      : [
          'Hallo Bytewerk Studio,',
          '',
          'ich habe mir über den Projekt-Rechner einen ersten Rahmen zusammengestellt:',
          `Kategorie: ${catLabel}`,
          `Umfang: ${scopeLabel}`,
          `Optionale Bausteine: ${optsLine}`,
          `Zeitrahmen (Richtwert): ${durText}`,
          `Budget-Orientierung: ${budText}${calcState.opts.care ? ' (+ optionale Pflege ab 90 €/Monat)' : ''}`,
          '',
          'Kurze Beschreibung meines Vorhabens:',
          ''
        ];

    const bodyText = lines.join('\n');
    lastCalcSummaryText = isEn()
      ? `${catLabel} · ${scopeLabel} | Options: ${optsLine} | Timeline: ${durText} | Orientation: ${budText}`
      : `${catLabel} · ${scopeLabel} | Bausteine: ${optsLine} | Zeitrahmen: ${durText} | Richtwert: ${budText}`;

    if (calcMailto) {
      calcMailto.setAttribute(
        'href',
        `mailto:kontakt@bytewerkstudio.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`
      );
    }

    catBtns.forEach(b => {
      const active = b.dataset.calcCat === calcState.cat;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    scopeBtns.forEach(b => {
      const active = b.dataset.calcScope === calcState.scope;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    optBoxes.forEach(box => {
      const key = box.dataset.calcOpt;
      if (key && key in calcState.opts) box.checked = !!calcState.opts[key];
    });
  }

  catBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      calcState.cat = btn.dataset.calcCat || 'website';
      renderCalc(true);
    });
  });

  scopeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      calcState.scope = btn.dataset.calcScope || 'standard';
      renderCalc(true);
    });
  });

  optBoxes.forEach(box => {
    box.addEventListener('change', () => {
      const key = box.dataset.calcOpt;
      if (!key) return;
      calcState.opts[key] = box.checked;
      renderCalc(true);
    });
  });

  if (calcReset) {
    calcReset.addEventListener('click', () => {
      calcState.cat = 'website';
      calcState.scope = 'standard';
      calcState.opts = { bilingual: false, api: false, seo: false, care: false };
      renderCalc(true);
      toast(T('Rechner zurückgesetzt.', 'Estimator reset.'));
    });
  }

  if (calcCopy) {
    calcCopy.addEventListener('click', () => {
      if (!lastCalcSummaryText) return;
      const done = () => toast(T('Eckdaten kopiert.', 'Summary copied.'));
      if (typeof window.bwCopyText === 'function') {
        window.bwCopyText(lastCalcSummaryText, done);
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastCalcSummaryText).then(done).catch(() => {});
      }
    });
  }

  /* Quick-jump buttons from the 4 service cards straight into the estimator */
  document.querySelectorAll('[data-select-calc]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetCat = btn.dataset.selectCalc;
      if (targetCat && CALC_CATS[targetCat]) {
        calcState.cat = targetCat;
        renderCalc(true);
      }
      const calcEl = document.getElementById('srv-calc');
      if (calcEl) {
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        calcEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  /* ---------- 03 Tool B: Stack- & Ladezeit-Vergleich ---------- */
  const BENCHMARKS = {
    site: {
      tabId: 'bench-tab-site',
      takeawayDe: 'Besucher sehen deine Firmen-Website sofort statt vor einem weißen Bildschirm zu warten — und du sparst dir ständige Plugin-Updates und Cookie-Banner.',
      takeawayEn: 'Visitors see your company website immediately instead of waiting on a blank screen — and you skip endless plugin patches and cookie banners.',
      metrics: [
        {
          nameDe: 'Ladezeit (Mobil 4G)',
          nameEn: 'Load time (Mobile 4G)',
          bwValDe: '0,4 s', bwValEn: '0.4 s', bwPct: 12,
          cmsValDe: '3,2 s', cmsValEn: '3.2 s', cmsPct: 92
        },
        {
          nameDe: 'Skript-Größe (JavaScript)',
          nameEn: 'Script payload (JavaScript)',
          bwValDe: '18 KB', bwValEn: '18 KB', bwPct: 6,
          cmsValDe: '680 KB', cmsValEn: '680 KB', cmsPct: 94
        },
        {
          nameDe: 'Externe Tracker & Plugins',
          nameEn: 'External trackers & plugins',
          bwValDe: '0', bwValEn: '0', bwPct: 4,
          cmsValDe: '14+', cmsValEn: '14+', cmsPct: 88
        },
        {
          nameDe: 'Laufender Wartungsaufwand',
          nameEn: 'Ongoing maintenance effort',
          bwValDe: 'Minimal', bwValEn: 'Minimal', bwPct: 10,
          cmsValDe: 'Hoch (Updates & Patches)', cmsValEn: 'High (updates & patches)', cmsPct: 86
        }
      ]
    },
    shop: {
      tabId: 'bench-tab-shop',
      takeawayDe: 'Bei Produktseiten zählt jede halbe Sekunde bis zum Klick. Ein kompakter Katalog mit klarem Filter lädt auch mobil sofort ohne schweres Shop-Theme.',
      takeawayEn: 'Every half second counts on product pages. A lean catalog with crisp client-side filters loads immediately on mobile without a heavy storefront theme.',
      metrics: [
        {
          nameDe: 'Ladezeit (Mobil 4G)',
          nameEn: 'Load time (Mobile 4G)',
          bwValDe: '0,6 s', bwValEn: '0.6 s', bwPct: 17,
          cmsValDe: '4,1 s', cmsValEn: '4.1 s', cmsPct: 96
        },
        {
          nameDe: 'Skript-Größe (JavaScript)',
          nameEn: 'Script payload (JavaScript)',
          bwValDe: '32 KB', bwValEn: '32 KB', bwPct: 9,
          cmsValDe: '1.150 KB', cmsValEn: '1,150 KB', cmsPct: 98
        },
        {
          nameDe: 'Externe Tracker & Plugins',
          nameEn: 'External trackers & plugins',
          bwValDe: '0', bwValEn: '0', bwPct: 4,
          cmsValDe: '22+', cmsValEn: '22+', cmsPct: 95
        },
        {
          nameDe: 'Laufender Wartungsaufwand',
          nameEn: 'Ongoing maintenance effort',
          bwValDe: 'Gering', bwValEn: 'Low', bwPct: 16,
          cmsValDe: 'Sehr hoch (Theme & Add-ons)', cmsValEn: 'Very high (theme & add-ons)', cmsPct: 94
        }
      ]
    },
    app: {
      tabId: 'bench-tab-app',
      takeawayDe: 'Interne Werkzeuge müssen im Alltag sofort reagieren. Weniger Framework-Ballast bedeutet schnelle Eingaben, stabile Updates und klare Wartbarkeit über Jahre.',
      takeawayEn: 'Internal tools need instant response in daily work. Less framework weight means snappy inputs, predictable updates, and clean maintainability for years.',
      metrics: [
        {
          nameDe: 'Startzeit (Erstaufruf)',
          nameEn: 'Startup time (first load)',
          bwValDe: '0,5 s', bwValEn: '0.5 s', bwPct: 15,
          cmsValDe: '3,6 s', cmsValEn: '3.6 s', cmsPct: 90
        },
        {
          nameDe: 'Skript-Größe (JavaScript)',
          nameEn: 'Script payload (JavaScript)',
          bwValDe: '45 KB', bwValEn: '45 KB', bwPct: 12,
          cmsValDe: '940 KB', cmsValEn: '940 KB', cmsPct: 92
        },
        {
          nameDe: 'Externe Abhängigkeiten',
          nameEn: 'External dependencies',
          bwValDe: '0–2', bwValEn: '0–2', bwPct: 7,
          cmsValDe: '35+', cmsValEn: '35+', cmsPct: 90
        },
        {
          nameDe: 'Laufender Wartungsaufwand',
          nameEn: 'Ongoing maintenance effort',
          bwValDe: 'Planbar & klein', bwValEn: 'Predictable & low', bwPct: 20,
          cmsValDe: 'Hoch (Breaking Upgrades)', cmsValEn: 'High (breaking upgrades)', cmsPct: 88
        }
      ]
    }
  };

  const benchTabs = [...document.querySelectorAll('[data-bench]')];
  const benchPanel = document.getElementById('bench-panel');
  const benchMetricsEl = document.getElementById('bench-metrics');
  const benchTakeawayEl = document.getElementById('bench-takeaway');

  let activeBench = 'site';
  let benchRows = [];

  function buildBenchDom() {
    if (!benchMetricsEl) return;
    benchMetricsEl.textContent = '';
    benchRows = [];

    for (let i = 0; i < 4; i++) {
      const row = document.createElement('div');
      row.className = 'srv-bench-row';

      const label = document.createElement('div');
      label.className = 'srv-bench-label';

      const bars = document.createElement('div');
      bars.className = 'srv-bench-bars';

      // Bytewerk bar line
      const bwLine = document.createElement('div');
      bwLine.className = 'srv-bar-line';
      const bwTrack = document.createElement('div');
      bwTrack.className = 'srv-bar-track';
      const bwFill = document.createElement('div');
      bwFill.className = 'srv-bar-fill srv-bar-fill--bw';
      bwTrack.appendChild(bwFill);
      const bwVal = document.createElement('span');
      bwVal.className = 'srv-bar-val srv-bar-val--bw';
      bwLine.appendChild(bwTrack);
      bwLine.appendChild(bwVal);

      // CMS bar line
      const cmsLine = document.createElement('div');
      cmsLine.className = 'srv-bar-line';
      const cmsTrack = document.createElement('div');
      cmsTrack.className = 'srv-bar-track';
      const cmsFill = document.createElement('div');
      cmsFill.className = 'srv-bar-fill srv-bar-fill--cms';
      cmsTrack.appendChild(cmsFill);
      const cmsVal = document.createElement('span');
      cmsVal.className = 'srv-bar-val';
      cmsLine.appendChild(cmsTrack);
      cmsLine.appendChild(cmsVal);

      bars.appendChild(bwLine);
      bars.appendChild(cmsLine);

      row.appendChild(label);
      row.appendChild(bars);
      benchMetricsEl.appendChild(row);

      benchRows.push({ label, bwFill, bwVal, cmsFill, cmsVal });
    }
  }

  function renderBench() {
    const data = BENCHMARKS[activeBench] || BENCHMARKS.site;

    benchTabs.forEach(tab => {
      const active = tab.dataset.bench === activeBench;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    if (benchPanel) benchPanel.setAttribute('aria-labelledby', data.tabId);
    if (benchTakeawayEl) benchTakeawayEl.textContent = T(data.takeawayDe, data.takeawayEn);

    data.metrics.forEach((m, i) => {
      const r = benchRows[i];
      if (!r) return;
      r.label.textContent = T(m.nameDe, m.nameEn);
      r.bwVal.textContent = T(m.bwValDe, m.bwValEn);
      r.cmsVal.textContent = T(m.cmsValDe, m.cmsValEn);
      r.bwFill.style.setProperty('--bar-w', m.bwPct + '%');
      r.cmsFill.style.setProperty('--bar-w', m.cmsPct + '%');
    });
  }

  function setBench(key, moveFocus) {
    if (!BENCHMARKS[key]) return;
    activeBench = key;
    renderBench();
    if (moveFocus) {
      const activeTab = benchTabs.find(t => t.dataset.bench === key);
      if (activeTab) activeTab.focus();
    }
  }

  benchTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => setBench(tab.dataset.bench, false));
    tab.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight') next = benchTabs[(idx + 1) % benchTabs.length];
      else if (e.key === 'ArrowLeft') next = benchTabs[(idx - 1 + benchTabs.length) % benchTabs.length];
      else if (e.key === 'Home') next = benchTabs[0];
      else if (e.key === 'End') next = benchTabs[benchTabs.length - 1];
      if (!next) return;
      e.preventDefault();
      setBench(next.dataset.bench, true);
    });
  });

  /* ---------- Init & Language Sync ---------- */
  buildBenchDom();
  renderStep(false);
  renderCalc(false);
  renderBench();

  document.addEventListener('bw:lang', () => {
    renderStep(false);
    renderCalc(false);
    renderBench();
  });
})();
