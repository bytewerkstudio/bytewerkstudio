/* ============================================================
   BYTEWERK STUDIO — developer.js
   Zero-login local developer tools, stack code copy, and open
   browser-persisted developer board (100% XSS-safe DOM APIs).
   ============================================================ */

(function () {
  if (!document.getElementById('dev-pw-out')) return;

  const isEn = () => document.documentElement.lang === 'en';
  const T = (de, en) => (isEn() ? en : de);

  function toast(msg) {
    if (typeof window.bwToast === 'function') {
      window.bwToast(msg);
    }
  }

  function copyWithFeedback(text, btn, msgDe, msgEn) {
    if (!text) return;
    const done = () => {
      toast(T(msgDe, msgEn));
      if (btn) {
        const prev = btn.textContent;
        btn.textContent = T('Kopiert', 'Copied');
        setTimeout(() => { btn.textContent = prev; }, 1500);
      }
    };
    if (typeof window.bwCopyText === 'function') {
      window.bwCopyText(text, done);
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => {});
    }
  }

  /* ---------- Accessible Tab Groups (Tools & Code) ---------- */
  function wireTabs(groupName) {
    const tabs = [...document.querySelectorAll(`[data-dev-tab="${groupName}"]`)];
    if (!tabs.length) return;

    function activate(target) {
      tabs.forEach(tab => {
        const active = tab === target;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        if (panel) panel.hidden = !active;
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (e) => {
        let next = null;
        if (e.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (!next) return;
        e.preventDefault();
        activate(next);
        next.focus();
      });
    });
  }

  wireTabs('tool');
  wireTabs('code');

  /* ---------- Tool 1: Cryptographic Password & Entropy ---------- */
  const pwOut = document.getElementById('dev-pw-out');
  const pwLen = document.getElementById('dev-pw-len');
  const pwLenVal = document.getElementById('dev-pw-len-val');
  const pwBits = document.getElementById('dev-pw-bits');
  const pwGrade = document.getElementById('dev-pw-grade');
  const pwBar = document.getElementById('dev-pw-bar');
  const pwGenBtn = document.getElementById('dev-pw-gen');
  const pwCopyBtn = document.getElementById('dev-pw-copy');
  const pwBoxes = {
    upper: document.getElementById('dev-pw-upper'),
    lower: document.getElementById('dev-pw-lower'),
    digits: document.getElementById('dev-pw-digits'),
    symbols: document.getElementById('dev-pw-symbols')
  };

  const CHARSETS = {
    upper: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
    lower: 'abcdefghijkmnopqrstuvwxyz',
    digits: '23456789',
    symbols: '!@#$%^&*-_=+?'
  };

  let lastPassword = '';
  let lastPoolSize = 0;

  function randomInt(max) {
    const arr = new Uint32Array(1);
    const limit = Math.floor(0xffffffff / max) * max;
    let v = 0;
    do {
      crypto.getRandomValues(arr);
      v = arr[0];
    } while (v >= limit);
    return v % max;
  }

  function updatePasswordMeta() {
    const len = Number(pwLen.value || 24);
    if (pwLenVal) pwLenVal.textContent = String(len);
    const bits = lastPoolSize > 1 ? Math.round(len * Math.log2(lastPoolSize)) : 0;
    if (pwBits) pwBits.textContent = `${bits} bit ${T('Entropie', 'entropy')}`;
    let gradeDe = 'Solide';
    let gradeEn = 'Solid';
    if (bits >= 128) { gradeDe = 'Tresor-Niveau'; gradeEn = 'Vault-grade'; }
    else if (bits >= 96) { gradeDe = 'Sehr stark'; gradeEn = 'Very strong'; }
    else if (bits >= 72) { gradeDe = 'Stark'; gradeEn = 'Strong'; }
    if (pwGrade) pwGrade.textContent = T(gradeDe, gradeEn);
    if (pwBar) pwBar.style.width = Math.min(100, Math.max(18, Math.round((bits / 140) * 100))) + '%';
  }

  function generatePassword() {
    const activeSets = [];
    Object.keys(pwBoxes).forEach(k => {
      if (pwBoxes[k] && pwBoxes[k].checked) activeSets.push(CHARSETS[k]);
    });
    if (!activeSets.length) {
      if (pwBoxes.lower) pwBoxes.lower.checked = true;
      activeSets.push(CHARSETS.lower);
    }

    const len = Number(pwLen.value || 24);
    const pool = activeSets.join('');
    lastPoolSize = pool.length;

    const chars = [];
    activeSets.forEach(set => chars.push(set[randomInt(set.length)]));
    while (chars.length < len) chars.push(pool[randomInt(pool.length)]);

    for (let i = chars.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      const tmp = chars[i];
      chars[i] = chars[j];
      chars[j] = tmp;
    }

    lastPassword = chars.join('');
    pwOut.textContent = lastPassword;
    updatePasswordMeta();
  }

  if (pwLen) pwLen.addEventListener('input', generatePassword);
  Object.values(pwBoxes).forEach(box => {
    if (box) box.addEventListener('change', generatePassword);
  });
  if (pwGenBtn) pwGenBtn.addEventListener('click', generatePassword);
  if (pwCopyBtn) {
    pwCopyBtn.addEventListener('click', () => copyWithFeedback(lastPassword, pwCopyBtn, 'Passwort kopiert.', 'Password copied.'));
  }
  generatePassword();

  /* ---------- Tool 2: CSP Builder ---------- */
  const cspOut = document.getElementById('dev-csp-out');
  const cspFlags = {
    fonts: document.getElementById('csp-fonts'),
    inlineStyle: document.getElementById('csp-inline-style'),
    dataImg: document.getElementById('csp-data-img'),
    mailto: document.getElementById('csp-mailto'),
    objects: document.getElementById('csp-objects'),
    upgrade: document.getElementById('csp-upgrade')
  };
  const cspCopyMeta = document.getElementById('dev-csp-copy-meta');
  const cspCopyRaw = document.getElementById('dev-csp-copy-raw');

  function buildCspValue() {
    const parts = [
      "default-src 'self'",
      "script-src 'self'",
      `style-src 'self'${cspFlags.inlineStyle?.checked ? " 'unsafe-inline'" : ''}${cspFlags.fonts?.checked ? ' https://fonts.googleapis.com' : ''}`,
      cspFlags.fonts?.checked ? "font-src 'self' https://fonts.gstatic.com" : "font-src 'self'",
      `img-src 'self'${cspFlags.dataImg?.checked ? ' data:' : ''}`,
      "base-uri 'self'",
      `form-action 'self'${cspFlags.mailto?.checked ? ' mailto:' : ''}`
    ];
    if (cspFlags.objects?.checked) parts.push("object-src 'none'");
    if (cspFlags.upgrade?.checked) parts.push('upgrade-insecure-requests');
    return parts.join('; ');
  }

  function renderCsp() {
    const val = buildCspValue();
    if (cspOut) {
      cspOut.textContent = `<meta http-equiv="Content-Security-Policy" content="${val}">`;
    }
  }

  Object.values(cspFlags).forEach(el => {
    if (el) el.addEventListener('change', renderCsp);
  });
  if (cspCopyMeta) {
    cspCopyMeta.addEventListener('click', () =>
      copyWithFeedback(`<meta http-equiv="Content-Security-Policy" content="${buildCspValue()}">`, cspCopyMeta, 'CSP-Meta-Tag kopiert.', 'CSP meta tag copied.')
    );
  }
  if (cspCopyRaw) {
    cspCopyRaw.addEventListener('click', () =>
      copyWithFeedback(buildCspValue(), cspCopyRaw, 'CSP-Richtlinie kopiert.', 'CSP policy copied.')
    );
  }
  renderCsp();

  /* ---------- Tool 3: JSON Formatter & UUID v4 ---------- */
  const jsonIn = document.getElementById('dev-json-in');
  const jsonStatus = document.getElementById('dev-json-status');
  const jsonPretty = document.getElementById('dev-json-pretty');
  const jsonMin = document.getElementById('dev-json-min');
  const jsonCopy = document.getElementById('dev-json-copy');
  const uuidOut = document.getElementById('dev-uuid-out');
  const uuidGen = document.getElementById('dev-uuid-gen');
  const uuidCopy = document.getElementById('dev-uuid-copy');

  function formatJson(indent) {
    if (!jsonIn || !jsonStatus) return;
    try {
      const parsed = JSON.parse(jsonIn.value);
      const out = JSON.stringify(parsed, null, indent);
      jsonIn.value = out;
      const bytes = new Blob([out]).size;
      jsonStatus.classList.remove('is-error');
      jsonStatus.textContent = T(`Gültiges JSON · ${bytes} Bytes`, `Valid JSON · ${bytes} bytes`);
    } catch (err) {
      jsonStatus.classList.add('is-error');
      jsonStatus.textContent = T('Ungültiges JSON: ', 'Invalid JSON: ') + err.message;
    }
  }

  if (jsonPretty) jsonPretty.addEventListener('click', () => formatJson(2));
  if (jsonMin) jsonMin.addEventListener('click', () => formatJson(0));
  if (jsonCopy) {
    jsonCopy.addEventListener('click', () => copyWithFeedback(jsonIn ? jsonIn.value : '', jsonCopy, 'JSON kopiert.', 'JSON copied.'));
  }
  if (jsonIn) {
    jsonIn.addEventListener('input', () => {
      try {
        JSON.parse(jsonIn.value);
        const bytes = new Blob([jsonIn.value]).size;
        jsonStatus.classList.remove('is-error');
        jsonStatus.textContent = T(`Gültiges JSON · ${bytes} Bytes`, `Valid JSON · ${bytes} bytes`);
      } catch (err) {
        jsonStatus.classList.add('is-error');
        jsonStatus.textContent = T('Syntaxfehler: ', 'Syntax error: ') + err.message;
      }
    });
    formatJson(2);
  }

  function makeUuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function refreshUuid() {
    if (uuidOut) uuidOut.textContent = makeUuid();
  }
  if (uuidGen) uuidGen.addEventListener('click', refreshUuid);
  if (uuidCopy) {
    uuidCopy.addEventListener('click', () => copyWithFeedback(uuidOut ? uuidOut.textContent : '', uuidCopy, 'UUID kopiert.', 'UUID copied.'));
  }
  refreshUuid();

  /* ---------- Section 2: Code Snippets Copy ---------- */
  document.querySelectorAll('[data-code-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.codeCopy);
      if (!target) return;
      copyWithFeedback(target.textContent || '', btn, 'Code kopiert.', 'Code copied.');
    });
  });

  /* ---------- Section 3: Open Developer Board (Zero Sign-In!) ---------- */
  const STORE_KEY = 'bw-dev-board-v1';
  const listEl = document.getElementById('dev-thread-list');
  const searchEl = document.getElementById('dev-search');
  const filterBtns = [...document.querySelectorAll('[data-dev-filter]')];
  const composeToggle = document.getElementById('dev-compose-toggle');
  const composeClose = document.getElementById('dev-compose-close');
  const composePanel = document.getElementById('dev-compose');
  const boardForm = document.getElementById('dev-board-form');

  const TOPIC_LABELS = {
    architecture: { de: 'Architektur', en: 'Architecture' },
    security:     { de: 'Sicherheit',  en: 'Security' },
    ui:           { de: 'CSS / UI',    en: 'CSS / UI' },
    windows:      { de: 'Windows',     en: 'Windows' }
  };

  const SEED_THREADS = [
    {
      id: 'seed-liquid-glass',
      topic: 'ui',
      author: 'Bytewerk Studio',
      date: '2026-12-07',
      titleDe: 'Liquid Glass ohne Kontrastverlust auf hellem Grund',
      titleEn: 'Liquid Glass without losing contrast on a light canvas',
      bodyDe: 'Transluzente Flächen funktionieren auf weißem Untergrund erst dann ruhig, wenn man sie über feine Oberkanten-Highlights (inset 0 1.5px 0 rgba(255,255,255,0.96)), einen zarten 1px-Außenring und weiche Ambient-Schatten modelliert — statt kräftige Farbverläufe dahinter zu legen.',
      bodyEn: 'Translucent surfaces stay calm on white only when sculpted with a bright top specular lip (inset 0 1.5px 0 rgba(255,255,255,0.96)), a delicate 1px outer ring, and soft ambient elevation — instead of loud background gradients.',
      replies: [
        {
          author: 'Bytewerk Studio',
          date: '2026-12-07',
          textDe: 'Wichtig für WCAG AA: --ink-muted bleibt bei #5c5c63, damit Beschriftungen auch auf halbtransparenten Glaskapseln über 5,5:1 Kontrast behalten.',
          textEn: 'Key for WCAG AA: keeping --ink-muted at #5c5c63 guarantees >= 5.5:1 contrast even on semi-transparent glass pills.'
        }
      ]
    },
    {
      id: 'seed-no-login',
      topic: 'architecture',
      author: 'Bytewerk Studio',
      date: '2026-12-07',
      titleDe: 'Warum der Developer-Bereich bewusst ohne Anmeldung auskommt',
      titleEn: 'Why this Developer hub deliberately needs no login',
      bodyDe: 'Entwickler-Werkzeuge, Code-Bausteine und Notizen sollten beim ersten Klick funktionieren. Alles läuft lokal im Browser (Web Crypto + localStorage), es gibt kein Konto, kein Passwort und keine externe Tracking-Datenbank.',
      bodyEn: 'Developer tools, code snippets, and notes should work on the very first click. Everything runs locally in the browser (Web Crypto + localStorage) — no account, no password, and no tracking database.',
      replies: []
    },
    {
      id: 'seed-keyforge',
      topic: 'security',
      author: 'Bytewerk Studio',
      date: '2026-12-01',
      titleDe: 'KeyForge Vault: AES-256-GCM & PBKDF2-SHA256 (600.000 Iterationen)',
      titleEn: 'KeyForge Vault: AES-256-GCM & PBKDF2-SHA256 (600,000 iterations)',
      bodyDe: 'Jede .kfvault-Datei bringt eigenen Salt und zufälligen IV pro Schreibvorgang mit. Dadurch bleibt der Tresor als einzelne Datei portabel und lässt sich ohne Cloud oder Synchronisations-Konto sichern.',
      bodyEn: 'Every .kfvault file carries its own salt and fresh random IV per write, keeping the entire vault portable as a single encrypted file without cloud accounts.',
      replies: []
    },
    {
      id: 'seed-windows-offline',
      topic: 'windows',
      author: 'Bytewerk Studio',
      date: '2026-11-30',
      titleDe: 'Warum wir Windows-Desktop-Apps ohne Abo und ohne Launcher ausliefern',
      titleEn: 'Shipping Windows desktop apps without subscriptions or launchers',
      bodyDe: 'Direkter Installer, lokaler Datenspeicher, Einmalkauf oder kostenlos. Kein Zwangs-Updater im Hintergrund und keine Internetpflicht für lokale Arbeit.',
      bodyEn: 'Direct installer, local storage, one-time purchase or free. No forced background launcher and no internet requirement for local work.',
      replies: []
    }
  ];

  function loadUserState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return { custom: [], repliesById: {} };
      const parsed = JSON.parse(raw);
      return {
        custom: Array.isArray(parsed.custom) ? parsed.custom : [],
        repliesById: parsed.repliesById && typeof parsed.repliesById === 'object' ? parsed.repliesById : {}
      };
    } catch (_) {
      return { custom: [], repliesById: {} };
    }
  }

  function saveUserState(state) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      return true;
    } catch (_) {
      return false;
    }
  }

  let userState = loadUserState();
  let activeTopic = 'all';
  const openIds = { 'seed-liquid-glass': true };

  function todayISO() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
  }

  function getAllThreads() {
    const seeded = SEED_THREADS.map(item => ({
      id: item.id,
      topic: item.topic,
      author: item.author,
      date: item.date,
      local: false,
      title: T(item.titleDe, item.titleEn),
      body: T(item.bodyDe, item.bodyEn),
      replies: [
        ...item.replies.map(r => ({ author: r.author, date: r.date, text: T(r.textDe, r.textEn) })),
        ...(userState.repliesById[item.id] || [])
      ]
    }));

    const custom = userState.custom.map(item => ({
      id: item.id,
      topic: item.topic,
      author: item.author,
      date: item.date,
      local: true,
      title: item.title,
      body: item.body,
      replies: userState.repliesById[item.id] || []
    }));

    return [...custom, ...seeded];
  }

  function renderBoard() {
    if (!listEl) return;
    const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
    const threads = getAllThreads().filter(t => {
      const topicOk = activeTopic === 'all' || t.topic === activeTopic;
      const hay = (t.title + ' ' + t.body + ' ' + t.author + ' ' + t.topic).toLowerCase();
      return topicOk && (!q || hay.includes(q));
    });

    listEl.textContent = '';

    if (!threads.length) {
      const empty = document.createElement('p');
      empty.className = 'shop-empty';
      empty.textContent = T('Keine Beiträge für diesen Filter.', 'No posts match this filter.');
      listEl.appendChild(empty);
      return;
    }

    threads.forEach(thread => {
      const isOpen = !!openIds[thread.id];
      const article = document.createElement('article');
      article.className = 'dev-thread';

      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'dev-thread-trigger';
      trigger.setAttribute('aria-expanded', String(isOpen));

      const main = document.createElement('div');
      main.className = 'dev-thread-main';

      const meta = document.createElement('div');
      meta.className = 'dev-thread-meta';

      const tag = document.createElement('span');
      tag.className = 'dev-tag';
      const labelObj = TOPIC_LABELS[thread.topic] || TOPIC_LABELS.architecture;
      tag.textContent = T(labelObj.de, labelObj.en);
      meta.appendChild(tag);

      if (thread.local) {
        const localBadge = document.createElement('span');
        localBadge.className = 'dev-tag dev-tag--local';
        localBadge.textContent = T('Lokal', 'Local');
        meta.appendChild(localBadge);
      }

      const info = document.createElement('span');
      const replyWord = thread.replies.length === 1 ? T('Antwort', 'reply') : T('Antworten', 'replies');
      info.textContent = `${thread.author} · ${thread.date} · ${thread.replies.length} ${replyWord}`;
      meta.appendChild(info);

      const title = document.createElement('span');
      title.className = 'dev-thread-title';
      title.textContent = thread.title;

      main.appendChild(meta);
      main.appendChild(title);

      const chevron = document.createElement('span');
      chevron.className = 'dev-thread-chevron';
      chevron.textContent = isOpen ? T('Schließen −', 'Hide −') : T('Lesen +', 'Read +');

      trigger.appendChild(main);
      trigger.appendChild(chevron);
      trigger.addEventListener('click', () => {
        openIds[thread.id] = !openIds[thread.id];
        renderBoard();
      });

      article.appendChild(trigger);

      if (isOpen) {
        const bodyWrap = document.createElement('div');
        bodyWrap.className = 'dev-thread-body';

        const p = document.createElement('p');
        p.className = 'dev-thread-text';
        p.textContent = thread.body;
        bodyWrap.appendChild(p);

        if (thread.replies.length) {
          const repliesWrap = document.createElement('div');
          repliesWrap.className = 'dev-replies';
          thread.replies.forEach(rep => {
            const box = document.createElement('div');
            box.className = 'dev-reply';
            const rm = document.createElement('div');
            rm.className = 'dev-reply-meta';
            rm.textContent = `${rep.author} · ${rep.date}`;
            const rt = document.createElement('p');
            rt.className = 'dev-reply-text';
            rt.textContent = rep.text;
            box.appendChild(rm);
            box.appendChild(rt);
            repliesWrap.appendChild(box);
          });
          bodyWrap.appendChild(repliesWrap);
        }

        const replyForm = document.createElement('form');
        replyForm.className = 'dev-reply-form';
        const row = document.createElement('div');
        row.className = 'dev-reply-row';

        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.maxLength = 48;
        nameInput.placeholder = T('Name (optional)', 'Name (optional)');
        nameInput.setAttribute('aria-label', T('Dein Name (optional)', 'Your name (optional)'));

        const msgInput = document.createElement('input');
        msgInput.type = 'text';
        msgInput.required = true;
        msgInput.maxLength = 600;
        msgInput.placeholder = T('Direkt antworten (ohne Anmeldung) …', 'Reply directly (no login)…');
        msgInput.setAttribute('aria-label', T('Antwort schreiben', 'Write a reply'));

        const sendBtn = document.createElement('button');
        sendBtn.type = 'submit';
        sendBtn.className = 'btn btn-ghost btn-sm';
        sendBtn.textContent = T('Antworten', 'Reply');

        row.appendChild(nameInput);
        row.appendChild(msgInput);
        row.appendChild(sendBtn);
        replyForm.appendChild(row);

        replyForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const text = msgInput.value.trim();
          if (!text) { msgInput.focus(); return; }
          const author = nameInput.value.trim() || T('Gast', 'Guest');
          if (!userState.repliesById[thread.id]) userState.repliesById[thread.id] = [];
          userState.repliesById[thread.id].push({ author, date: todayISO(), text });
          saveUserState(userState);
          toast(T('Antwort gespeichert.', 'Reply saved.'));
          renderBoard();
        });

        bodyWrap.appendChild(replyForm);

        const foot = document.createElement('div');
        foot.className = 'dev-thread-foot';

        const mailLink = document.createElement('a');
        mailLink.className = 'text-link text-link--muted';
        const subject = `[Developer] ${thread.title}`;
        const mailBody = `${thread.body}\n\n— ${thread.author}`;
        mailLink.href = `mailto:Haqmalh@icloud.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody)}`;
        mailLink.textContent = T('Per E-Mail an Bytewerk senden →', 'Send to Bytewerk via email →');
        foot.appendChild(mailLink);

        if (thread.local) {
          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'dev-delete-btn';
          delBtn.textContent = T('Lokalen Beitrag entfernen', 'Remove local post');
          delBtn.addEventListener('click', () => {
            userState.custom = userState.custom.filter(c => c.id !== thread.id);
            delete userState.repliesById[thread.id];
            saveUserState(userState);
            toast(T('Beitrag entfernt.', 'Post removed.'));
            renderBoard();
          });
          foot.appendChild(delBtn);
        }

        bodyWrap.appendChild(foot);
        article.appendChild(bodyWrap);
      }

      listEl.appendChild(article);
    });
  }

  function setComposeOpen(open) {
    if (!composePanel || !composeToggle) return;
    composePanel.hidden = !open;
    composeToggle.setAttribute('aria-expanded', String(open));
    if (open) {
      const titleInput = document.getElementById('dev-title');
      if (titleInput) titleInput.focus();
    }
  }

  if (composeToggle) {
    composeToggle.addEventListener('click', () => setComposeOpen(composePanel.hidden));
  }
  if (composeClose) {
    composeClose.addEventListener('click', () => {
      setComposeOpen(false);
      composeToggle.focus();
    });
  }

  if (boardForm) {
    const reqFields = [...boardForm.querySelectorAll('[required]')];
    boardForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstBad = null;
      reqFields.forEach(f => {
        const bad = !f.value.trim();
        const wrap = f.closest('.field');
        if (wrap) wrap.classList.toggle('invalid', bad);
        if (bad) {
          f.setAttribute('aria-invalid', 'true');
          if (!firstBad) firstBad = f;
        } else {
          f.removeAttribute('aria-invalid');
        }
      });
      if (firstBad) { firstBad.focus(); return; }

      const fd = new FormData(boardForm);
      const id = 'local-' + Date.now();
      const post = {
        id,
        topic: String(fd.get('topic') || 'architecture'),
        author: String(fd.get('author') || '').trim() || T('Gast', 'Guest'),
        date: todayISO(),
        title: String(fd.get('title') || '').trim(),
        body: String(fd.get('body') || '').trim()
      };

      userState.custom.unshift(post);
      saveUserState(userState);
      openIds[id] = true;
      activeTopic = 'all';
      if (searchEl) searchEl.value = '';
      filterBtns.forEach(b => {
        const isAll = b.dataset.devFilter === 'all';
        b.classList.toggle('active', isAll);
        b.setAttribute('aria-pressed', String(isAll));
      });

      boardForm.reset();
      setComposeOpen(false);
      renderBoard();
      toast(T('Beitrag ohne Anmeldung veröffentlicht.', 'Post published without sign-in.'));
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeTopic = btn.dataset.devFilter || 'all';
      filterBtns.forEach(b => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderBoard();
    });
  });

  if (searchEl) searchEl.addEventListener('input', renderBoard);

  document.addEventListener('bw:lang', () => {
    updatePasswordMeta();
    renderBoard();
  });

  renderBoard();
})();
