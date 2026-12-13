/* ==========================================================================
   MECEPY — Okienko akceptacji regulaminu i praw autorskich (pierwsza wizyta)
   Plik: /regulamin.js
   Podpięcie w index.html przed </body>:
   <script src="regulamin.js?v=2" defer></script>
   (na podstronach w innych repozytoriach: <script src="/regulamin.js?v=2" defer></script>)
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'mecepy_terms_accepted_v1';
  const DECLINE_URL = 'https://www.google.com';

  const COPY = {
    pl: {
      badge: 'Regulamin i prawa autorskie',
      title: 'Zanim skorzystasz ze strony MECEPY',
      lead: 'Aby przejść dalej, zapoznaj się z krótkimi zasadami korzystania ze strony i zaakceptuj je.',
      points: [
        {
          heading: '1. Prawa autorskie i zakaz kopiowania',
          text: 'Cała zawartość strony mecepy.github.io oraz wszystkich jej podstron — w tym kod źródłowy, projekt wizualny, układy, grafiki, teksty, dźwięki i mechaniki — jest własnością autora (Mecepy) i podlega ochronie prawnej (Wszelkie prawa zastrzeżone). Zabrania się kopiowania, powielania, przerabiania, publikowania jako własne oraz wykorzystywania jakichkolwiek plików lub treści w celach komercyjnych, reklamowych czy marketingowych bez wyraźnej zgody autora.'
        },
        {
          heading: '2. Publiczna widoczność plików na GitHubie',
          text: 'Pliki źródłowe strony są widoczne w publicznym repozytorium GitHub wyłącznie dlatego, że wymaga tego technicznie darmowy hosting GitHub Pages. Publiczny dostęp do podglądu plików nie oznacza zgody na ich pobieranie, kopiowanie, modyfikowanie ani używanie we własnych projektach — wszystkie prawa autorskie pozostają w pełni zastrzeżone.'
        },
        {
          heading: '3. Wymóg włączonych skryptów i rezygnacja z blokerów',
          text: 'Strona mecepy.github.io oraz jej podstrony wymagają włączonej obsługi JavaScript i wszystkich lokalnych skryptów do prawidłowego działania (ładowania projektów, motywów, gier, licencji oraz zapisywania ustawień). Akceptując ten regulamin, wyrażasz zgodę na działanie skryptów strony oraz zobowiązujesz się nie używać blokerów skryptów w tej domenie. Próba blokowania wymaganych skryptów lub pamięci lokalnej powoduje automatyczne zresetowanie akceptacji regulaminu i zablokowanie dostępu do strony.'
        },
        {
          heading: '4. Dozwolony użytek osobisty',
          text: 'Strona, gry oraz narzędzia są udostępniane bezpłatnie wyłącznie do prywatnego, niekomercyjnego korzystania w przeglądarce. Zabronione jest podejmowanie działań utrudniających działanie strony lub naruszających bezpieczeństwo innych użytkowników.'
        },
        {
          heading: '5. Prywatność i dane lokalne',
          text: 'Strona jest wolna od reklam i nie sprzedaje danych użytkowników. Ustawienia (w tym akceptacja tego regulaminu, motywy i konfiguracja gier) są zapisywane wyłącznie lokalnie w Twojej przeglądarce (localStorage), a statystyki odwiedzin są anonimowe.'
        },
        {
          heading: '6. Odpowiedzialność i zmiany',
          text: 'Korzystasz ze strony na własną odpowiedzialność. Autor zastrzega sobie prawo do zmiany, czasowego wyłączenia lub usunięcia dowolnych projektów i funkcji bez wcześniejszego powiadomienia.'
        }
      ],
      declineBtn: 'Nie akceptuję',
      acceptBtn: 'Akceptuję i wchodzę'
    },
    en: {
      badge: 'Terms & Copyright',
      title: 'Before using MECEPY',
      lead: 'Please review and accept the basic terms of use before continuing to the website.',
      points: [
        {
          heading: '1. Copyright & No Copying',
          text: 'All content on mecepy.github.io and its subpages — including source code, visual design, layouts, graphics, text, audio, and mechanics — belongs to the author (Mecepy) and is protected by copyright (All Rights Reserved). Copying, reproducing, modifying, redistributing, or using any files or assets for commercial or marketing purposes without explicit permission is strictly prohibited.'
        },
        {
          heading: '2. Public Files on GitHub',
          text: 'The website files are stored in a public GitHub repository solely because free GitHub Pages hosting requires repositories to be public. Public visibility of these files does not grant any license or permission to copy, reuse, or incorporate them into other projects — all rights remain reserved.'
        },
        {
          heading: '3. Required Scripts & No Script Blockers',
          text: 'The website mecepy.github.io and its subpages require JavaScript and all local scripts to function properly (loading projects, themes, games, license verification, and saving preferences). By accepting these terms, you agree to allow the site’s scripts to run and commit not to use script blockers on this domain. Blocking required scripts or local storage will automatically reset your acceptance and restrict access to the website.'
        },
        {
          heading: '4. Personal Non-Commercial Use',
          text: 'This website, its games, and tools are provided free of charge strictly for personal, non-commercial browser use.'
        },
        {
          heading: '5. Privacy & Local Storage',
          text: 'This site contains no ads and does not sell user data. Preferences (such as terms acceptance, themes, and game settings) are stored locally in your browser (localStorage), and visit counts are anonymous.'
        },
        {
          heading: '6. Disclaimer & Changes',
          text: 'You use this website at your own discretion. The author reserves the right to modify, suspend, or remove any content or features at any time.'
        }
      ],
      declineBtn: 'I do not accept',
      acceptBtn: 'Accept & continue'
    }
  };

  function isAccepted() {
    try {
      return global.localStorage.getItem(STORAGE_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function saveAccepted() {
    try {
      global.localStorage.setItem(STORAGE_KEY, '1');
    } catch (e) {}
  }

  function getLang() {
    const activeBtn = document.querySelector('.lang-btn.active[data-lang]');
    if (activeBtn && activeBtn.dataset.lang) {
      return activeBtn.dataset.lang.toLowerCase().startsWith('en') ? 'en' : 'pl';
    }
    const htmlLang = (document.documentElement.lang || 'pl').toLowerCase();
    return htmlLang.startsWith('en') ? 'en' : 'pl';
  }

  function injectStyles() {
    if (document.getElementById('mecepy-terms-style')) return;

    const style = document.createElement('style');
    style.id = 'mecepy-terms-style';
    style.textContent = `
      html.mecepy-terms-lock,
      body.mecepy-terms-lock {
        overflow: hidden !important;
      }
      .mecepy-terms-backdrop {
        position: fixed;
        inset: 0;
        z-index: 150;
        background: rgba(4, 5, 9, 0.88);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 14px;
        font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        animation: mecepyTermsFadeIn 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .mecepy-terms-backdrop.is-closing {
        opacity: 0;
        transition: opacity 0.2s ease;
        pointer-events: none;
      }
      .mecepy-terms-modal {
        width: 100%;
        max-width: 540px;
        max-height: 88dvh;
        background: #0f1117;
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-top-color: var(--season-border, rgba(255, 255, 255, 0.22));
        border-radius: 18px;
        padding: 20px;
        color: #f3f4f6;
        display: flex;
        flex-direction: column;
        gap: 14px;
        box-shadow: 0 30px 70px -20px rgba(0, 0, 0, 0.95), inset 0 1px 0 rgba(255, 255, 255, 0.06);
        animation: mecepyTermsPop 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .mecepy-terms-head {
        display: flex;
        flex-direction: column;
        gap: 6px;
        flex-shrink: 0;
      }
      .mecepy-terms-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        width: fit-content;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.045);
        border: 1px solid var(--season-border, rgba(255, 255, 255, 0.14));
        color: var(--season-color, #e5e7eb);
        font-size: 0.7rem;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .mecepy-terms-badge svg {
        width: 12px;
        height: 12px;
        stroke: currentColor;
        stroke-width: 2;
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .mecepy-terms-title {
        font-size: 1.14rem;
        font-weight: 700;
        color: #f3f4f6;
        line-height: 1.3;
        margin: 0;
      }
      .mecepy-terms-lead {
        font-size: 0.82rem;
        color: #a1a7b5;
        line-height: 1.45;
        margin: 0;
      }
      .mecepy-terms-scroll {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        background: rgba(6, 7, 11, 0.74);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .mecepy-terms-item h3 {
        font-size: 0.8rem;
        font-weight: 600;
        color: #f3f4f6;
        margin: 0 0 4px 0;
      }
      .mecepy-terms-item p {
        font-size: 0.77rem;
        color: #a1a7b5;
        line-height: 1.5;
        margin: 0;
      }
      .mecepy-terms-actions {
        display: grid;
        grid-template-columns: 1fr 1.35fr;
        gap: 9px;
        flex-shrink: 0;
        padding-top: 2px;
      }
      .mecepy-terms-btn {
        padding: 12px 14px;
        border-radius: 10px;
        font-family: inherit;
        font-size: 0.84rem;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.14s ease, background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
      }
      .mecepy-terms-btn:active {
        transform: scale(0.98);
      }
      .mecepy-terms-decline {
        background: rgba(239, 68, 68, 0.08);
        border: 1px solid rgba(239, 68, 68, 0.34);
        color: #fca5a5;
      }
      .mecepy-terms-decline:hover {
        background: rgba(239, 68, 68, 0.18);
        border-color: rgba(239, 68, 68, 0.65);
        color: #ffffff;
      }
      .mecepy-terms-accept {
        background: #f3f4f6;
        border: 1px solid #f3f4f6;
        color: #07080c;
        font-weight: 700;
      }
      .mecepy-terms-accept:hover {
        background: #ffffff;
      }
      @media (max-width: 480px) {
        .mecepy-terms-modal {
          padding: 16px;
          gap: 12px;
          max-height: 90dvh;
        }
        .mecepy-terms-actions {
          grid-template-columns: 1fr;
        }
        .mecepy-terms-accept {
          order: -1;
        }
      }
      @keyframes mecepyTermsFadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes mecepyTermsPop {
        from { opacity: 0; transform: translateY(10px) scale(0.97); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      html.anim-off .mecepy-terms-backdrop,
      html.anim-off .mecepy-terms-modal {
        animation: none !important;
      }
    `;
    document.head.appendChild(style);
  }

  function openTermsModal(force) {
    if (!force && isAccepted()) return;
    if (document.getElementById('mecepyTermsModal')) return;

    injectStyles();

    const lang = getLang();
    const t = COPY[lang] || COPY.pl;

    const backdrop = document.createElement('div');
    backdrop.id = 'mecepyTermsModal';
    backdrop.className = 'mecepy-terms-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'mecepyTermsTitle');

    const pointsHtml = t.points.map((item) => `
      <div class="mecepy-terms-item">
        <h3>${item.heading}</h3>
        <p>${item.text}</p>
      </div>
    `).join('');

    backdrop.innerHTML = `
      <div class="mecepy-terms-modal">
        <div class="mecepy-terms-head">
          <span class="mecepy-terms-badge">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              <polyline points="9 12 11 14 15 10"></polyline>
            </svg>
            <span>${t.badge}</span>
          </span>
          <h2 id="mecepyTermsTitle" class="mecepy-terms-title">${t.title}</h2>
          <p class="mecepy-terms-lead">${t.lead}</p>
        </div>

        <div class="mecepy-terms-scroll" tabindex="0">
          ${pointsHtml}
        </div>

        <div class="mecepy-terms-actions">
          <button type="button" id="btnMecepyTermsDecline" class="mecepy-terms-btn mecepy-terms-decline">${t.declineBtn}</button>
          <button type="button" id="btnMecepyTermsAccept" class="mecepy-terms-btn mecepy-terms-accept">${t.acceptBtn}</button>
        </div>
      </div>
    `;

    document.documentElement.classList.add('mecepy-terms-lock');
    document.body.classList.add('mecepy-terms-lock');
    document.body.appendChild(backdrop);

    const btnAccept = backdrop.querySelector('#btnMecepyTermsAccept');
    const btnDecline = backdrop.querySelector('#btnMecepyTermsDecline');

    function closeModal() {
      document.documentElement.classList.remove('mecepy-terms-lock');
      document.body.classList.remove('mecepy-terms-lock');
      backdrop.classList.add('is-closing');
      setTimeout(() => {
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
      }, 200);
    }

    btnAccept.addEventListener('click', () => {
      saveAccepted();
      closeModal();
    });

    btnDecline.addEventListener('click', () => {
      global.location.replace(DECLINE_URL);
    });
  }

  function boot() {
    if (!isAccepted()) {
      openTermsModal(false);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  global.MecepyTerms = {
    open: () => openTermsModal(true),
    isAccepted,
    reset: () => {
      try { global.localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    }
  };
})(window);
