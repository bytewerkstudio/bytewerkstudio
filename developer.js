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
        if (btn._bwCopyTimer) clearTimeout(btn._bwCopyTimer);
        if (btn._bwBaseDe === undefined) {
          btn._bwBaseDe = btn.dataset.de || btn.textContent;
          btn._bwBaseEn = btn.dataset.en || btn.textContent;
        }
        btn.textContent = T('Kopiert', 'Copied');
        btn._bwCopyTimer = setTimeout(() => {
          btn.textContent = isEn() ? btn._bwBaseEn : btn._bwBaseDe;
          btn._bwCopyTimer = null;
        }, 1500);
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
        if (typeof next.scrollIntoView === 'function') {
          next.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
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

  /* ---------- Tool 2: Liquid Glass Studio ---------- */
  const glassStage = document.getElementById('dev-glass-stage');
  const glassSample = document.getElementById('dev-glass-sample');
  const glassMeta = document.getElementById('dev-glass-meta');
  const glassCssOut = document.getElementById('dev-glass-css');
  const glassCopyBtn = document.getElementById('dev-glass-copy');
  const glassResetBtn = document.getElementById('dev-glass-reset');
  const glassBgBtns = [...document.querySelectorAll('[data-glass-bg]')];
  const glassInputs = {
    blur: document.getElementById('dev-glass-blur'),
    sat: document.getElementById('dev-glass-sat'),
    alpha: document.getElementById('dev-glass-alpha'),
    radius: document.getElementById('dev-glass-radius')
  };
  const glassVals = {
    blur: document.getElementById('dev-glass-blur-val'),
    sat: document.getElementById('dev-glass-sat-val'),
    alpha: document.getElementById('dev-glass-alpha-val'),
    radius: document.getElementById('dev-glass-radius-val')
  };

  const GLASS_DEFAULTS = { blur: 24, sat: 180, alpha: 64, radius: 18, backdrop: 'abstract' };
  let glassBackdrop = GLASS_DEFAULTS.backdrop;
  let lastGlassCss = '';

  function renderLiquidGlass() {
    if (!glassSample || !glassInputs.blur) return;
    const blur = Number(glassInputs.blur.value || GLASS_DEFAULTS.blur);
    const sat = Number(glassInputs.sat.value || GLASS_DEFAULTS.sat);
    const alphaPct = Number(glassInputs.alpha.value || GLASS_DEFAULTS.alpha);
    const radius = Number(glassInputs.radius.value || GLASS_DEFAULTS.radius);
    const alphaDec = (alphaPct / 100).toFixed(2);

    glassSample.style.setProperty('--lg-blur', `${blur}px`);
    glassSample.style.setProperty('--lg-sat', `${sat}%`);
    glassSample.style.setProperty('--lg-alpha', alphaDec);
    glassSample.style.setProperty('--lg-radius', `${radius}px`);

    if (glassStage) glassStage.dataset.backdrop = glassBackdrop;
    if (glassVals.blur) glassVals.blur.textContent = `${blur}px`;
    if (glassVals.sat) glassVals.sat.textContent = `${sat}%`;
    if (glassVals.alpha) glassVals.alpha.textContent = `${alphaPct}%`;
    if (glassVals.radius) glassVals.radius.textContent = `${radius}px`;
    if (glassMeta) {
      glassMeta.textContent = `blur ${blur}px · sat ${sat}% · alpha ${alphaPct}% · r ${radius}px`;
    }

    const isDark = glassBackdrop === 'dark';
    lastGlassCss = isDark
      ? `.liquid-glass {\n  background: rgba(24, 25, 30, ${alphaDec});\n  backdrop-filter: blur(${blur}px) saturate(${sat}%);\n  -webkit-backdrop-filter: blur(${blur}px) saturate(${sat}%);\n  border: 1px solid rgba(255, 255, 255, 0.22);\n  border-radius: ${radius}px;\n  box-shadow:\n    0 18px 44px rgba(0, 0, 0, 0.42),\n    inset 0 1.5px 0 rgba(255, 255, 255, 0.28),\n    inset 0 -1px 0 rgba(0, 0, 0, 0.35);\n}`
      : `.liquid-glass {\n  background: rgba(255, 255, 255, ${alphaDec});\n  backdrop-filter: blur(${blur}px) saturate(${sat}%);\n  -webkit-backdrop-filter: blur(${blur}px) saturate(${sat}%);\n  border: 1px solid rgba(255, 255, 255, 0.78);\n  border-radius: ${radius}px;\n  box-shadow:\n    0 16px 40px rgba(10, 10, 10, 0.12),\n    0 0 0 1px rgba(10, 10, 10, 0.08),\n    inset 0 1.5px 0 rgba(255, 255, 255, 0.94),\n    inset 0 -1px 0 rgba(10, 10, 10, 0.05);\n}`;

    if (glassCssOut) glassCssOut.textContent = lastGlassCss;
  }

  function setGlassBackdrop(mode) {
    glassBackdrop = mode;
    glassBgBtns.forEach(btn => {
      const active = btn.dataset.glassBg === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    renderLiquidGlass();
  }

  Object.values(glassInputs).forEach(el => {
    if (el) el.addEventListener('input', renderLiquidGlass);
  });
  glassBgBtns.forEach(btn => {
    btn.addEventListener('click', () => setGlassBackdrop(btn.dataset.glassBg || 'abstract'));
  });
  if (glassCopyBtn) {
    glassCopyBtn.addEventListener('click', () =>
      copyWithFeedback(lastGlassCss, glassCopyBtn, 'Liquid-Glass-CSS kopiert.', 'Liquid Glass CSS copied.')
    );
  }
  if (glassResetBtn) {
    glassResetBtn.addEventListener('click', () => {
      if (glassInputs.blur) glassInputs.blur.value = String(GLASS_DEFAULTS.blur);
      if (glassInputs.sat) glassInputs.sat.value = String(GLASS_DEFAULTS.sat);
      if (glassInputs.alpha) glassInputs.alpha.value = String(GLASS_DEFAULTS.alpha);
      if (glassInputs.radius) glassInputs.radius.value = String(GLASS_DEFAULTS.radius);
      setGlassBackdrop(GLASS_DEFAULTS.backdrop);
      toast(T('Standardwerte wiederhergestellt.', 'Defaults restored.'));
    });
  }
  renderLiquidGlass();

  /* ---------- Tool 3: WCAG 2.1 Contrast Checker ---------- */
  const ctPreview = document.getElementById('dev-ct-preview');
  const ctRatioEl = document.getElementById('dev-ct-ratio');
  const ctFgPicker = document.getElementById('dev-ct-fg-picker');
  const ctFgHex = document.getElementById('dev-ct-fg-hex');
  const ctBgPicker = document.getElementById('dev-ct-bg-picker');
  const ctBgHex = document.getElementById('dev-ct-bg-hex');
  const ctStatus = document.getElementById('dev-ct-status');
  const ctSwapBtn = document.getElementById('dev-ct-swap');
  const ctCopyBtn = document.getElementById('dev-ct-copy');
  const ctCssOut = document.getElementById('dev-ct-css');
  const ctPresetBtns = [...document.querySelectorAll('[data-ct-fg][data-ct-bg]')];
  const ctBadges = {
    aaNorm: { wrap: document.getElementById('dev-ct-aa-norm'), state: document.getElementById('dev-ct-aa-norm-state'), min: 4.5 },
    aaLarge: { wrap: document.getElementById('dev-ct-aa-large'), state: document.getElementById('dev-ct-aa-large-state'), min: 3.0 },
    aaaNorm: { wrap: document.getElementById('dev-ct-aaa-norm'), state: document.getElementById('dev-ct-aaa-norm-state'), min: 7.0 },
    aaaLarge: { wrap: document.getElementById('dev-ct-aaa-large'), state: document.getElementById('dev-ct-aaa-large-state'), min: 4.5 }
  };

  let ctFg = '#0a0a0a';
  let ctBg = '#ffffff';
  let ctHasError = false;
  let lastContrastCss = '';

  function normalizeHex(raw) {
    const clean = String(raw || '').trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(clean)) {
      return '#' + clean.split('').map(c => c + c).join('').toLowerCase();
    }
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return '#' + clean.toLowerCase();
    }
    return null;
  }

  function channelLuminance(v) {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  }

  function relativeLuminance(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
  }

  function computeContrastRatio(fg, bg) {
    const l1 = relativeLuminance(fg);
    const l2 = relativeLuminance(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function setContrastStatus(hasErr) {
    ctHasError = hasErr;
    if (!ctStatus) return;
    ctStatus.classList.toggle('is-error', hasErr);
    ctStatus.textContent = hasErr
      ? T('Bitte gültigen Hex-Wert eingeben (z. B. #0A0A0A).', 'Please enter a valid hex color (e.g. #0A0A0A).')
      : '';
  }

  function renderContrast(syncInputs) {
    if (!ctPreview) return;
    if (syncInputs) {
      if (ctFgPicker) ctFgPicker.value = ctFg;
      if (ctFgHex) ctFgHex.value = ctFg.toUpperCase();
      if (ctBgPicker) ctBgPicker.value = ctBg;
      if (ctBgHex) ctBgHex.value = ctBg.toUpperCase();
    }

    ctPreview.style.setProperty('--ct-fg', ctFg);
    ctPreview.style.setProperty('--ct-bg', ctBg);

    const ratio = computeContrastRatio(ctFg, ctBg);
    const ratioStr = `${ratio.toFixed(2)} : 1`;
    if (ctRatioEl) ctRatioEl.textContent = ratioStr;

    Object.values(ctBadges).forEach(b => {
      const pass = ratio >= b.min;
      if (b.wrap) {
        b.wrap.classList.toggle('is-pass', pass);
        b.wrap.classList.toggle('is-fail', !pass);
      }
      if (b.state) b.state.textContent = pass ? T('Bestanden', 'Pass') : T('Fehlt', 'Fail');
    });

    const level = ratio >= 7.0 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3.0 ? 'AA Large' : 'Fail';
    lastContrastCss = `color: ${ctFg};\nbackground-color: ${ctBg};\n/* WCAG 2.1: ${ratioStr} (${level}) */`;
    if (ctCssOut) ctCssOut.textContent = lastContrastCss;

    ctPresetBtns.forEach(btn => {
      const match = (btn.dataset.ctFg || '').toLowerCase() === ctFg && (btn.dataset.ctBg || '').toLowerCase() === ctBg;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-pressed', String(match));
    });

    setContrastStatus(ctHasError);
  }

  if (ctFgPicker) {
    ctFgPicker.addEventListener('input', () => {
      const hex = normalizeHex(ctFgPicker.value);
      if (!hex) return;
      ctFg = hex;
      ctHasError = false;
      if (ctFgHex) ctFgHex.value = hex.toUpperCase();
      renderContrast(false);
    });
  }
  if (ctBgPicker) {
    ctBgPicker.addEventListener('input', () => {
      const hex = normalizeHex(ctBgPicker.value);
      if (!hex) return;
      ctBg = hex;
      ctHasError = false;
      if (ctBgHex) ctBgHex.value = hex.toUpperCase();
      renderContrast(false);
    });
  }
  if (ctFgHex) {
    ctFgHex.addEventListener('input', () => {
      const hex = normalizeHex(ctFgHex.value);
      if (hex) {
        ctFg = hex;
        ctHasError = false;
        if (ctFgPicker) ctFgPicker.value = hex;
        renderContrast(false);
      } else {
        setContrastStatus(true);
      }
    });
    ctFgHex.addEventListener('blur', () => {
      ctHasError = false;
      renderContrast(true);
    });
  }
  if (ctBgHex) {
    ctBgHex.addEventListener('input', () => {
      const hex = normalizeHex(ctBgHex.value);
      if (hex) {
        ctBg = hex;
        ctHasError = false;
        if (ctBgPicker) ctBgPicker.value = hex;
        renderContrast(false);
      } else {
        setContrastStatus(true);
      }
    });
    ctBgHex.addEventListener('blur', () => {
      ctHasError = false;
      renderContrast(true);
    });
  }
  if (ctSwapBtn) {
    ctSwapBtn.addEventListener('click', () => {
      const tmp = ctFg;
      ctFg = ctBg;
      ctBg = tmp;
      ctHasError = false;
      renderContrast(true);
    });
  }
  ctPresetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const fg = normalizeHex(btn.dataset.ctFg);
      const bg = normalizeHex(btn.dataset.ctBg);
      if (!fg || !bg) return;
      ctFg = fg;
      ctBg = bg;
      ctHasError = false;
      renderContrast(true);
    });
  });
  if (ctCopyBtn) {
    ctCopyBtn.addEventListener('click', () =>
      copyWithFeedback(lastContrastCss, ctCopyBtn, 'Farb-CSS kopiert.', 'Color CSS copied.')
    );
  }
  renderContrast(true);

  /* ---------- Tool 4: Hash & Base64 (Web Crypto) ---------- */
  const cryptoIn = document.getElementById('dev-crypto-in');
  const b64ModeBtns = [...document.querySelectorAll('[data-b64-mode]')];
  const b64ApplyBtn = document.getElementById('dev-b64-apply');
  const b64Label = document.getElementById('dev-b64-label');
  const b64Out = document.getElementById('dev-b64-out');
  const b64CopyBtn = document.getElementById('dev-b64-copy');
  const b64Status = document.getElementById('dev-b64-status');
  const sha256Out = document.getElementById('dev-sha256-out');
  const sha256CopyBtn = document.getElementById('dev-sha256-copy');
  const sha512Out = document.getElementById('dev-sha512-out');
  const sha512CopyBtn = document.getElementById('dev-sha512-copy');
  const hashStatus = document.getElementById('dev-hash-status');

  const utf8Encoder = typeof TextEncoder === 'function' ? new TextEncoder() : null;
  const utf8Decoder = typeof TextDecoder === 'function' ? new TextDecoder('utf-8', { fatal: true }) : null;

  let b64Mode = 'encode';
  let lastB64Val = '';
  let lastSha256Val = '';
  let lastSha512Val = '';
  let hashJobSeq = 0;

  function utf8ToBase64(str) {
    const bytes = utf8Encoder ? utf8Encoder.encode(str) : new Uint8Array(0);
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToUtf8(raw) {
    const cleaned = String(raw || '').trim().replace(/\s+/g, '');
    if (!cleaned) return '';
    const normalized = cleaned.replace(/-/g, '+').replace(/_/g, '/');
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized) || normalized.length % 4 === 1) {
      throw new Error('INVALID_BASE64');
    }
    const padLen = (4 - (normalized.length % 4)) % 4;
    const bin = atob(normalized + '='.repeat(padLen));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (!utf8Decoder) throw new Error('NO_DECODER');
    return utf8Decoder.decode(bytes);
  }

  async function digestHex(algo, bytes) {
    const buf = await crypto.subtle.digest(algo, bytes);
    return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
  }

  function updateBase64() {
    if (!cryptoIn || !b64Out) return;
    const val = cryptoIn.value;
    if (b64Label) {
      b64Label.textContent = b64Mode === 'encode'
        ? T('Base64-Ausgabe (UTF-8)', 'Base64 output (UTF-8)')
        : T('Dekodierter Text (UTF-8)', 'Decoded text (UTF-8)');
    }

    if (!val) {
      lastB64Val = '';
      b64Out.textContent = '—';
      if (b64Status) {
        b64Status.classList.remove('is-error');
        b64Status.textContent = T('Bereit für Eingabe.', 'Ready for input.');
      }
      return;
    }

    try {
      if (b64Mode === 'encode') {
        lastB64Val = utf8ToBase64(val);
        b64Out.textContent = lastB64Val;
        if (b64Status) {
          b64Status.classList.remove('is-error');
          b64Status.textContent = T(
            `Kodiert · ${lastB64Val.length} Base64-Zeichen`,
            `Encoded · ${lastB64Val.length} Base64 chars`
          );
        }
      } else {
        lastB64Val = base64ToUtf8(val);
        b64Out.textContent = lastB64Val || '—';
        if (b64Status) {
          b64Status.classList.remove('is-error');
          const outBytes = utf8Encoder ? utf8Encoder.encode(lastB64Val).length : lastB64Val.length;
          b64Status.textContent = T(
            `Dekodiert · ${outBytes} UTF-8-Bytes`,
            `Decoded · ${outBytes} UTF-8 bytes`
          );
        }
      }
    } catch (_) {
      lastB64Val = '';
      b64Out.textContent = '—';
      if (b64Status) {
        b64Status.classList.add('is-error');
        b64Status.textContent = T(
          'Ungültige Base64- oder UTF-8-Zeichenkette.',
          'Invalid Base64 or UTF-8 sequence.'
        );
      }
    }
  }

  async function updateHashes() {
    if (!cryptoIn || !sha256Out || !sha512Out) return;
    const job = ++hashJobSeq;
    const text = cryptoIn.value;
    const bytes = utf8Encoder ? utf8Encoder.encode(text) : new Uint8Array(0);

    if (!window.crypto || !window.crypto.subtle) {
      lastSha256Val = '';
      lastSha512Val = '';
      sha256Out.textContent = '—';
      sha512Out.textContent = '—';
      if (hashStatus) {
        hashStatus.classList.add('is-error');
        hashStatus.textContent = T(
          'Web Crypto benötigt HTTPS oder localhost.',
          'Web Crypto requires HTTPS or localhost.'
        );
      }
      return;
    }

    try {
      const [h256, h512] = await Promise.all([
        digestHex('SHA-256', bytes),
        digestHex('SHA-512', bytes)
      ]);
      if (job !== hashJobSeq) return;
      lastSha256Val = h256;
      lastSha512Val = h512;
      sha256Out.textContent = h256;
      sha512Out.textContent = h512;
      if (hashStatus) {
        hashStatus.classList.remove('is-error');
        hashStatus.textContent = T(
          `${bytes.length} UTF-8-Bytes · SHA-256 (64 Zeichen) · SHA-512 (128 Zeichen)`,
          `${bytes.length} UTF-8 bytes · SHA-256 (64 chars) · SHA-512 (128 chars)`
        );
      }
    } catch (_) {
      if (job !== hashJobSeq) return;
      lastSha256Val = '';
      lastSha512Val = '';
      sha256Out.textContent = '—';
      sha512Out.textContent = '—';
      if (hashStatus) {
        hashStatus.classList.add('is-error');
        hashStatus.textContent = T('Hash-Berechnung fehlgeschlagen.', 'Hash calculation failed.');
      }
    }
  }

  function renderCryptoTool() {
    updateBase64();
    updateHashes();
  }

  function setB64Mode(mode) {
    b64Mode = mode === 'decode' ? 'decode' : 'encode';
    b64ModeBtns.forEach(btn => {
      const active = btn.dataset.b64Mode === b64Mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    updateBase64();
  }

  if (cryptoIn) cryptoIn.addEventListener('input', renderCryptoTool);
  b64ModeBtns.forEach(btn => {
    btn.addEventListener('click', () => setB64Mode(btn.dataset.b64Mode));
  });
  if (b64ApplyBtn) {
    b64ApplyBtn.addEventListener('click', () => {
      if (!cryptoIn || !lastB64Val) return;
      cryptoIn.value = lastB64Val;
      setB64Mode(b64Mode === 'encode' ? 'decode' : 'encode');
      updateHashes();
    });
  }
  if (b64CopyBtn) {
    b64CopyBtn.addEventListener('click', () =>
      copyWithFeedback(lastB64Val, b64CopyBtn, 'Base64-Ausgabe kopiert.', 'Base64 output copied.')
    );
  }
  if (sha256CopyBtn) {
    sha256CopyBtn.addEventListener('click', () =>
      copyWithFeedback(lastSha256Val, sha256CopyBtn, 'SHA-256 kopiert.', 'SHA-256 copied.')
    );
  }
  if (sha512CopyBtn) {
    sha512CopyBtn.addEventListener('click', () =>
      copyWithFeedback(lastSha512Val, sha512CopyBtn, 'SHA-512 kopiert.', 'SHA-512 copied.')
    );
  }
  renderCryptoTool();

  /* ---------- Tool 5: CSP Builder ---------- */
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

  /* ---------- Tool 6: JSON Formatter & UUID v4 ---------- */
  const jsonIn = document.getElementById('dev-json-in');
  const jsonStatus = document.getElementById('dev-json-status');
  const jsonPretty = document.getElementById('dev-json-pretty');
  const jsonMin = document.getElementById('dev-json-min');
  const jsonCopy = document.getElementById('dev-json-copy');
  const uuidOut = document.getElementById('dev-uuid-out');
  const uuidGen = document.getElementById('dev-uuid-gen');
  const uuidCopy = document.getElementById('dev-uuid-copy');

  function updateJsonStatus() {
    if (!jsonIn || !jsonStatus) return;
    try {
      JSON.parse(jsonIn.value);
      const bytes = new Blob([jsonIn.value]).size;
      jsonStatus.classList.remove('is-error');
      jsonStatus.textContent = T(`Gültiges JSON · ${bytes} Bytes`, `Valid JSON · ${bytes} bytes`);
    } catch (err) {
      jsonStatus.classList.add('is-error');
      jsonStatus.textContent = T('Syntaxfehler: ', 'Syntax error: ') + err.message;
    }
  }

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
    jsonIn.addEventListener('input', updateJsonStatus);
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
        mailLink.href = `mailto:kontakt@bytewerkstudio.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody)}`;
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
    renderContrast(false);
    renderCryptoTool();
    updateJsonStatus();
    renderBoard();
  });

  renderBoard();
})();
