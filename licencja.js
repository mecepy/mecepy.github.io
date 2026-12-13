/* ==========================================================================
   MECEPY — Automatyczna stopka praw autorskich i weryfikacja licencji (PL/EN)
   Plik: /licencja.js
   Podpięcie na stronie głównej: <script src="licencja.js?v=2" defer></script>
   Podpięcie na podstronach:     <script src="/licencja.js?v=2" defer></script>
   ========================================================================== */
(function (global) {
  'use strict';

  const CONFIG = {
    owner: 'Mecepy',
    domain: 'mecepy.github.io',
    startYear: 2026,
    minVerifyMs: 1800,
    maxVerifyMs: 2600
  };

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function getDateInfo() {
    const now = new Date();
    const year = now.getFullYear();
    const day = pad2(now.getDate());
    const month = pad2(now.getMonth() + 1);
    const yearRange = year > CONFIG.startYear ? `${CONFIG.startYear}–${year}` : String(year);
    return {
      year,
      yearRange,
      fullDate: `${day}.${month}.${year}`
    };
  }

  function getLang() {
    const activeBtn = document.querySelector('.lang-btn.active[data-lang]');
    if (activeBtn && activeBtn.dataset.lang) {
      return activeBtn.dataset.lang.toLowerCase().startsWith('en') ? 'en' : 'pl';
    }
    const htmlLang = (document.documentElement.lang || 'pl').toLowerCase();
    return htmlLang.startsWith('en') ? 'en' : 'pl';
  }

  function prefersReducedOrOff() {
    const html = document.documentElement;
    if (html.classList.contains('anim-off') || html.classList.contains('anim-reduced')) return true;
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function injectStyles() {
    if (document.getElementById('mecepy-license-style')) return;

    const style = document.createElement('style');
    style.id = 'mecepy-license-style';
    style.textContent = `
      .mecepy-lic-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        width: 100%;
        margin-top: 10px;
      }
      .mecepy-lic-pill {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 4px 11px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid var(--border, rgba(255, 255, 255, 0.09));
        color: var(--text-secondary, #a1a7b5);
        font-family: inherit;
        font-size: 0.72rem;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        line-height: 1.25;
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
        transition: background 0.3s ease, border-color 0.3s ease, color 0.3s ease, box-shadow 0.3s ease;
      }
      .mecepy-lic-pill:hover {
        border-color: var(--season-border, rgba(255, 255, 255, 0.22));
        background: rgba(255, 255, 255, 0.06);
      }
      .mecepy-lic-pill.is-verified {
        background: rgba(16, 185, 129, 0.075);
        border-color: rgba(16, 185, 129, 0.34);
        color: #a7f3d0;
      }
      .mecepy-lic-pill.is-verified:hover {
        background: rgba(16, 185, 129, 0.13);
        border-color: rgba(16, 185, 129, 0.52);
        box-shadow: 0 0 18px -8px rgba(16, 185, 129, 0.45);
      }
      .mecepy-lic-icon {
        width: 13px;
        height: 13px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .mecepy-lic-icon svg {
        width: 13px;
        height: 13px;
        display: block;
      }
      .mecepy-lic-spin {
        animation: mecepyLicSpin 0.85s linear infinite;
      }
      .mecepy-lic-check {
        color: #10b981;
        animation: mecepyLicPop 0.35s cubic-bezier(0.34, 1.48, 0.64, 1) both;
      }
      .mecepy-lic-details {
        display: none;
        max-width: 560px;
        padding: 8px 13px;
        border-radius: 10px;
        background: rgba(12, 14, 20, 0.88);
        border: 1px solid var(--season-border, rgba(255, 255, 255, 0.12));
        color: var(--text-secondary, #a1a7b5);
        font-size: 0.72rem;
        line-height: 1.48;
        text-align: center;
      }
      .mecepy-lic-details.open {
        display: block;
        animation: mecepyLicFade 0.22s ease both;
      }
      .mecepy-lic-details strong {
        color: var(--text, #f3f4f6);
        font-weight: 600;
      }
      @keyframes mecepyLicSpin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      @keyframes mecepyLicPop {
        0% { opacity: 0; transform: scale(0.6); }
        100% { opacity: 1; transform: scale(1); }
      }
      @keyframes mecepyLicFade {
        from { opacity: 0; transform: translateY(-3px); }
        to { opacity: 1; transform: translateY(0); }
      }
      html.anim-off .mecepy-lic-spin,
      html.anim-off .mecepy-lic-check,
      html.anim-off .mecepy-lic-details.open {
        animation: none !important;
      }
    `;
    document.head.appendChild(style);
  }

  function getSpinnerSVG() {
    return `
      <svg class="mecepy-lic-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" opacity="0.22"></circle>
        <path d="M12 3a9 9 0 0 1 9 9"></path>
      </svg>
    `;
  }

  function getVerifiedSVG() {
    return `
      <svg class="mecepy-lic-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
        <polyline points="9 12 11 14 15 10"></polyline>
      </svg>
    `;
  }

  function findFooterTarget() {
    return (
      document.querySelector('.site-footer .footer-inner') ||
      document.querySelector('footer .footer-inner') ||
      document.querySelector('.site-footer') ||
      document.querySelector('footer')
    );
  }

  function updateCopyrightYears(container, dateInfo) {
    const yearRegex = /©\s*\d{4}(?:\s*[–-]\s*\d{4})?/;
    const replacement = `© ${dateInfo.yearRange}`;

    // Aktualizacja roku w atrybutach dwujęzycznych (data-pl / data-en)
    container.querySelectorAll('[data-pl], [data-en]').forEach((el) => {
      ['data-pl', 'data-en'].forEach((attr) => {
        const val = el.getAttribute(attr);
        if (val && val.includes('©')) {
          el.setAttribute(attr, val.replace(yearRegex, replacement));
        }
      });
    });

    // Aktualizacja roku w widocznym tekście stopki
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement && node.parentElement.closest('.mecepy-lic-wrap')) continue;
      if (node.nodeValue && node.nodeValue.includes('©')) {
        node.nodeValue = node.nodeValue.replace(yearRegex, replacement);
      }
    }
  }

  function mountLicenseFooter() {
    const target = findFooterTarget();
    if (!target || target.dataset.mecepyLicenseMounted === '1') return;
    target.dataset.mecepyLicenseMounted = '1';

    injectStyles();

    let isVerified = false;
    updateCopyrightYears(target, getDateInfo());

    const wrap = document.createElement('div');
    wrap.className = 'mecepy-lic-wrap';

    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'mecepy-lic-pill is-loading';
    pill.setAttribute('aria-expanded', 'false');

    const iconSpan = document.createElement('span');
    iconSpan.className = 'mecepy-lic-icon';
    iconSpan.innerHTML = getSpinnerSVG();

    const textSpan = document.createElement('span');
    textSpan.className = 'mecepy-lic-text';

    pill.appendChild(iconSpan);
    pill.appendChild(textSpan);

    const details = document.createElement('div');
    details.className = 'mecepy-lic-details';
    details.setAttribute('role', 'status');

    function renderText() {
      const lang = getLang();
      const info = getDateInfo();
      updateCopyrightYears(target, info);

      if (!isVerified) {
        textSpan.textContent = lang === 'en' ? 'Verifying license...' : 'Weryfikacja licencji...';
        pill.title = lang === 'en' ? 'Checking copyright status' : 'Sprawdzanie statusu praw autorskich';
        return;
      }

      textSpan.textContent = lang === 'en'
        ? `License active • ${info.fullDate}`
        : `Licencja aktywna • ${info.fullDate}`;
      pill.title = lang === 'en'
        ? 'Click to view license details'
        : 'Kliknij, aby zobaczyć szczegóły licencji';

      details.innerHTML = lang === 'en'
        ? `<strong>Copyright active</strong> as of <strong>${info.fullDate}</strong> (year ${info.year}). Owner: <strong>${CONFIG.owner}</strong> (${CONFIG.domain}) — code, visual design, and assets protected under repository license.`
        : `<strong>Prawa autorskie aktualne</strong> na dzień <strong>${info.fullDate}</strong> (rok ${info.year}). Właściciel: <strong>${CONFIG.owner}</strong> (${CONFIG.domain}) — kod, projekt wizualny i materiały chronione licencją repozytorium.`;
    }

    function markVerified() {
      isVerified = true;
      pill.classList.remove('is-loading');
      pill.classList.add('is-verified');
      iconSpan.innerHTML = getVerifiedSVG();
      renderText();
    }

    renderText();

    // Blokada propagacji — kliknięcie pigułki nie uruchamia easter egga stopki
    pill.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!isVerified) return;
      const isOpen = details.classList.toggle('open');
      pill.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    details.addEventListener('click', (e) => e.stopPropagation());

    wrap.appendChild(pill);
    wrap.appendChild(details);
    target.appendChild(wrap);

    // Synchronizacja z przełącznikiem PL / EN
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => setTimeout(renderText, 15));
    });
    if (typeof MutationObserver !== 'undefined') {
      const langObs = new MutationObserver(() => renderText());
      langObs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }

    // Czas weryfikacji: ~1.8–2.6 s (przy anim-off / reduced niemal od razu)
    const delayMs = prefersReducedOrOff()
      ? 250
      : Math.floor(CONFIG.minVerifyMs + Math.random() * (CONFIG.maxVerifyMs - CONFIG.minVerifyMs));

    setTimeout(markVerified, delayMs);

    // Automatyczne odświeżenie daty i roku o północy
    function scheduleMidnightRefresh() {
      const now = new Date();
      const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 2);
      const msToMidnight = Math.max(1000, nextMidnight.getTime() - now.getTime());
      setTimeout(() => {
        renderText();
        scheduleMidnightRefresh();
      }, msToMidnight);
    }
    scheduleMidnightRefresh();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountLicenseFooter);
  } else {
    mountLicenseFooter();
  }

  global.MecepyLicense = {
    refresh: mountLicenseFooter,
    getDateInfo
  };
})(window);
