(function () {
  // === 1. IKONY SVG DO PROJEKTÓW (INTERAKTYWNE I ANIMOWANE) ===
  const ICONS = {
    cards: `<svg viewBox="0 0 24 24">
      <rect class="ico-cards-back" x="8" y="5" width="11" height="15" rx="2"/>
      <g class="ico-cards-front">
        <rect class="ico-cards-fill" x="4.5" y="3.5" width="11" height="15" rx="2"/>
        <path class="ico-cards-heart" d="M10 9.6c-.7-.9-2.2-.4-2.2.7 0 1.2 2.2 2.4 2.2 2.4s2.2-1.2 2.2-2.4c0-1.1-1.5-1.6-2.2-.7Z"/>
      </g>
    </svg>`,

    tools: `<svg viewBox="0 0 24 24">
      <line x1="4" y1="7" x2="20" y2="7"/>
      <circle class="ico-tools-k1" cx="9" cy="7" r="2"/>
      <line x1="4" y1="12" x2="20" y2="12"/>
      <circle class="ico-tools-k2" cx="15" cy="12" r="2"/>
      <line x1="4" y1="17" x2="20" y2="17"/>
      <circle class="ico-tools-k3" cx="10" cy="17" r="2"/>
    </svg>`,

    gamepad: `<svg viewBox="0 0 24 24">
      <g class="ico-pad-body">
        <rect x="2" y="6" width="20" height="12" rx="4"/>
        <line x1="6" y1="12" x2="10" y2="12"/>
        <line x1="8" y1="10" x2="8" y2="14"/>
        <circle class="ico-pad-b1" cx="15.5" cy="10.8" r="1"/>
        <circle class="ico-pad-b2" cx="18" cy="13.2" r="1"/>
      </g>
    </svg>`,

    arcade: `<svg viewBox="0 0 24 24">
      <g class="ico-arcade-stick">
        <line x1="9" y1="15" x2="9" y2="9.2"/>
        <circle class="ico-arcade-ball" cx="9" cy="6.6" r="2.6"/>
      </g>
      <path class="ico-arcade-btn1" d="M13.6 15v-1.7a1.1 1.1 0 0 1 2.2 0V15"/>
      <path class="ico-arcade-btn2" d="M17.1 15v-1.7a1.1 1.1 0 0 1 2.2 0V15"/>
      <rect x="3" y="15" width="18" height="5" rx="2"/>
      <circle class="ico-arcade-led" cx="6.2" cy="17.5" r="0.8"/>
    </svg>`,

    vault: `<svg viewBox="0 0 24 24">
      <rect x="3" y="3" width="18" height="18" rx="3"/>
      <line x1="3" y1="8" x2="5.2" y2="8"/>
      <line x1="3" y1="16" x2="5.2" y2="16"/>
      <g class="ico-vault-wheel">
        <circle cx="12.5" cy="12" r="4"/>
        <line x1="12.5" y1="6.4" x2="12.5" y2="8.8"/>
        <line x1="12.5" y1="15.2" x2="12.5" y2="17.6"/>
        <line x1="6.9" y1="12" x2="9.3" y2="12"/>
        <line x1="15.7" y1="12" x2="18.1" y2="12"/>
      </g>
      <circle class="ico-vault-core" cx="12.5" cy="12" r="1.2"/>
    </svg>`,

    cocktail: `<svg viewBox="0 0 24 24">
      <g class="ico-cocktail-glass">
        <path class="ico-cocktail-liquid" d="M7.6 7.8h8.8L12 13.1Z"/>
        <path d="M5 4.5h14l-7 9-7-9Z"/>
        <line x1="12" y1="13.5" x2="12" y2="20.5"/>
        <line x1="8.5" y1="20.5" x2="15.5" y2="20.5"/>
        <path class="ico-cocktail-garnish" d="M16.8 4.4a2.6 2.6 0 1 1 2 4.1"/>
      </g>
      <circle class="ico-cocktail-b1" cx="10.2" cy="6.2" r="0.75"/>
      <circle class="ico-cocktail-b2" cx="13.5" cy="4.2" r="0.85"/>
      <circle class="ico-cocktail-b3" cx="11.8" cy="2.6" r="0.65"/>
    </svg>`,

    flipper: `<svg viewBox="0 0 24 24">
      <path class="ico-flipper-w1" d="M9.4 4.6Q12 2.9 14.6 4.6"/>
      <path class="ico-flipper-w2" d="M7.3 2.7Q12 .2 16.7 2.7"/>
      <g class="ico-flipper-body">
        <rect x="2" y="6.8" width="20" height="10.8" rx="2.8"/>
        <circle class="ico-flipper-led" cx="3.85" cy="9.4" r="0.7"/>
        <rect class="ico-flipper-screen-bg" x="5.7" y="8.9" width="8" height="6.6" rx="1"/>
        <rect x="5.7" y="8.9" width="8" height="6.6" rx="1"/>
        <polyline class="ico-flipper-cursor" points="7.3 10.9 8.9 12.2 7.3 13.5"/>
        <line class="ico-flipper-dash" x1="10" y1="13.4" x2="12.1" y2="13.4"/>
        <circle class="ico-flipper-dpad" cx="17.85" cy="12.2" r="2.25"/>
        <circle class="ico-flipper-ok" cx="17.85" cy="12.2" r="0.8"/>
      </g>
    </svg>`,

    lock: `<svg viewBox="0 0 24 24">
      <path class="ico-lock-shackle" d="M8 11V7a4 4 0 0 1 8 0v4"/>
      <rect x="5" y="11" width="14" height="10" rx="2"/>
    </svg>`,

    code: `<svg viewBox="0 0 24 24">
      <polyline class="ico-code-l" points="8 6 2 12 8 18"/>
      <polyline class="ico-code-r" points="16 18 22 12 16 6"/>
      <line class="ico-code-slash" x1="13.8" y1="5" x2="10.2" y2="19"/>
    </svg>`,

    wrench: `<svg viewBox="0 0 24 24">
      <path class="ico-wrench-body" d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-5.6 5.6a1.5 1.5 0 0 0 2.1 2.1l5.6-5.6a4 4 0 0 0 5.4-5.4l-2.1 2.1-2.1-2.1 2.1-2.1Z"/>
    </svg>`,

    sparkles: `<svg viewBox="0 0 24 24">
      <path class="ico-sparkle-1" d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z"/>
      <path class="ico-sparkle-2" d="M18.5 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"/>
    </svg>`
  };

  // === 2. POWIADOMIENIE (TOAST) ===
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  // === 3. JĘZYK (PL / EN) ===
  let currentLang = localStorage.getItem('mecepy_lang') || 'pl';
  let lastWeatherState = null;
  let hexClockMode = false;

  function t(pl, en) {
    return currentLang === 'en' ? en : pl;
  }

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('mecepy_lang', lang);
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-pl][data-en]').forEach((el) => {
      el.textContent = lang === 'en' ? el.dataset.en : el.dataset.pl;
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    renderProjects();
    updateClock();
    if (lastWeatherState) renderWeather(lastWeatherState);
  }

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
  });

  // === 4. RENDEROWANIE PROJEKTÓW Z projekty.js (AUTO-ROZROST + 1 POLE „W PRZYGOTOWANIU”) ===
  function isGenericPlaceholder(item) {
    if (!item || item.aktywny || item.link) return false;
    const pl = String(item.nazwaPL || '').trim().toLowerCase();
    return pl === '' || pl === 'wkrótce' || pl === 'wkrotce' || pl === 'w przygotowaniu';
  }

  function renderProjects() {
    const grid = document.getElementById('projectsGrid');
    if (!grid || !Array.isArray(window.PROJEKTY)) return;

    grid.innerHTML = '';

    // Pomijamy ewentualny stary, pusty ręczny wpis „Wkrótce”, bo zastępuje go automatyczny kafelek
    const items = window.PROJEKTY.filter((item) => item && !isGenericPlaceholder(item));
    const statusText = currentLang === 'en' ? 'In progress' : 'W przygotowaniu';

    items.forEach((item) => {
      const name = currentLang === 'en' ? (item.nazwaEN || item.nazwaPL) : item.nazwaPL;
      const iconKey = ICONS[item.ikona] ? item.ikona : 'lock';
      const iconSvg = ICONS[iconKey];

      if (item.aktywny && item.link) {
        const a = document.createElement('a');
        a.className = 'project-tile active';
        a.dataset.icon = iconKey;
        a.href = item.link;
        a.innerHTML = `
          <span class="tile-icon">${iconSvg}</span>
          <span class="tile-name">${name}</span>
        `;
        grid.appendChild(a);
      } else {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'project-tile soon';
        btn.dataset.icon = iconKey;
        btn.innerHTML = `
          <span class="tile-icon">${iconSvg}</span>
          <span class="tile-name">${name}</span>
          <span class="tile-meta">${statusText}</span>
        `;
        btn.addEventListener('click', () => {
          showToast(t('Ten projekt jest obecnie w przygotowaniu.', 'This project is currently in progress.'));
        });
        grid.appendChild(btn);
      }
    });

    // Zawsze dokładnie 1 automatyczne pole „W przygotowaniu” domykające równo ostatni rząd (PC: 3 kol., mobile: 2 kol.)
    const desktopSpan = 3 - (items.length % 3); // 1, 2 lub 3
    const mobileSpan = 2 - (items.length % 2);  // 1 lub 2

    const soonBtn = document.createElement('button');
    soonBtn.type = 'button';
    soonBtn.className = `project-tile soon soon-auto span-d-${desktopSpan} span-m-${mobileSpan}`;
    soonBtn.dataset.icon = 'sparkles';
    soonBtn.innerHTML = `
      <span class="tile-icon">${ICONS.sparkles}</span>
      <span class="tile-copy">
        <span class="tile-name">${statusText}</span>
        <span class="tile-meta">${t('Kolejne projekty w planach', 'More projects in the works')}</span>
      </span>
    `;
    soonBtn.addEventListener('click', () => {
      showToast(t('Kolejne projekty są już w planach — strona jest cały czas rozwijana!', 'More projects are already planned — the site is continuously growing!'));
    });

    grid.dataset.count = String(items.length);
    grid.appendChild(soonBtn);
  }

  // === 5. KOPIOWANIE NICKU (na podstronie social.html) ===
  document.querySelectorAll('[data-copy]').forEach((el) => {
    el.addEventListener('click', async () => {
      const value = el.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(t(`Skopiowano: ${value}`, `Copied: ${value}`));
      } catch (e) {
        showToast(value);
      }
    });
  });

  // === 5b. WYŁĄCZONE ZAKŁADKI (np. Portfolio OFF) ===
  document.querySelectorAll('[data-soon-pl]').forEach((el) => {
    el.addEventListener('click', () => {
      showToast(
        currentLang === 'en'
          ? (el.dataset.soonEn || 'This section is currently disabled.')
          : el.dataset.soonPl
      );
    });
  });

  // === 6. FILTRY I POWIĘKSZANIE PRAC (na podstronie portfolio.html) ===
  const filterBtns = document.querySelectorAll('.filter-btn');
  const workCards = document.querySelectorAll('.work-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      workCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const lbImg = document.getElementById('lightboxImg');
    const lbCap = document.getElementById('lightboxCaption');
    const lbClose = document.getElementById('lightboxClose');

    document.querySelectorAll('.work-thumb').forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const img = thumb.querySelector('img');
        if (!img) return;
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lbCap.textContent = thumb.dataset.caption || img.alt || '';
        lightbox.classList.add('open');
      });
    });

    const closeLb = () => lightbox.classList.remove('open');
    lbClose.addEventListener('click', closeLb);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLb();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLb();
    });
  }

  // === 7. ZEGAR NA ŻYWO (1 klik = % dnia i roku, 3 kliknięcia = tryb HEX) ===
  function updateClock() {
    const clockEl = document.getElementById('liveClock');
    const dateEl = document.getElementById('liveDate');
    if (!clockEl || !dateEl) return;

    const now = new Date();
    const locale = currentLang === 'en' ? 'en-GB' : 'pl-PL';

    if (hexClockMode) {
      const hh = now.getHours().toString(16).toUpperCase().padStart(2, '0');
      const mm = now.getMinutes().toString(16).toUpperCase().padStart(2, '0');
      const ss = now.getSeconds().toString(16).toUpperCase().padStart(2, '0');
      clockEl.textContent = `0x${hh}:${mm}:${ss}`;
      dateEl.textContent = t('Tryb HEX (kliknij 3× aby wrócić)', 'HEX mode (click 3× to exit)');
    } else {
      clockEl.textContent = now.toLocaleTimeString(locale, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      dateEl.textContent = now.toLocaleDateString(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    }
  }

  const clockEl = document.getElementById('liveClock');
  if (clockEl) {
    updateClock();
    setInterval(updateClock, 1000);

    const clockCard = clockEl.closest('.widget-card');
    if (clockCard) {
      clockCard.style.cursor = 'pointer';
      let clockClicks = 0;
      let clockTimer = null;

      clockCard.addEventListener('click', () => {
        clockClicks++;
        clearTimeout(clockTimer);

        if (clockClicks >= 3) {
          clockClicks = 0;
          hexClockMode = !hexClockMode;
          updateClock();
          showToast(hexClockMode ? t('Zegar HEX aktywowany.', 'HEX clock activated.') : t('Powrót do zwykłego zegara.', 'Back to normal clock.'));
          return;
        }

        clockTimer = setTimeout(() => {
          if (clockClicks === 1) {
            const now = new Date();
            const dayPct = (((now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()) / 86400) * 100).toFixed(1);
            const yearStart = new Date(now.getFullYear(), 0, 1);
            const yearEnd = new Date(now.getFullYear() + 1, 0, 1);
            const yearPct = (((now - yearStart) / (yearEnd - yearStart)) * 100).toFixed(1);
            showToast(t(`Minęło ${dayPct}% dnia • ${yearPct}% roku`, `${dayPct}% of day • ${yearPct}% of year passed`));
          }
          clockClicks = 0;
        }, 320);
      });
    }
  }

  // === 8. POGODA (Open-Meteo + kliknięcie = wilgotność i wiatr) ===
  function describeWeatherCode(code) {
    if (code === 0) return { pl: 'Bezchmurnie', en: 'Clear sky', icon: 'sun' };
    if ([1, 2, 3].includes(code)) return { pl: 'Pochmurno', en: 'Cloudy', icon: 'cloud' };
    if ([45, 48].includes(code)) return { pl: 'Mgła', en: 'Fog', icon: 'cloud' };
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return { pl: 'Deszcz', en: 'Rain', icon: 'rain' };
    if ([71, 73, 75, 77, 85, 86].includes(code)) return { pl: 'Śnieg', en: 'Snow', icon: 'snow' };
    if ([95, 96, 99].includes(code)) return { pl: 'Burza', en: 'Storm', icon: 'storm' };
    return { pl: 'Zmiennie', en: 'Variable', icon: 'cloud' };
  }

  const WEATHER_ICONS = {
    sun: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`,
    cloud: `<svg viewBox="0 0 24 24"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`,
    rain: `<svg viewBox="0 0 24 24"><path d="M17.5 15H9a6 6 0 1 1 5.7-7.8h2.8a4 4 0 1 1 0 7.8Z"/><line x1="9" y1="19" x2="8" y2="22"/><line x1="13" y1="19" x2="12" y2="22"/><line x1="17" y1="19" x2="16" y2="22"/></svg>`,
    snow: `<svg viewBox="0 0 24 24"><path d="M17.5 15H9a6 6 0 1 1 5.7-7.8h2.8a4 4 0 1 1 0 7.8Z"/><circle cx="9" cy="19.5" r="0.8"/><circle cx="13" cy="20.5" r="0.8"/><circle cx="17" cy="19.5" r="0.8"/></svg>`,
    storm: `<svg viewBox="0 0 24 24"><path d="M17.5 15H9a6 6 0 1 1 5.7-7.8h2.8a4 4 0 1 1 0 7.8Z"/><polyline points="13 15 10.5 19 13.5 19 11 23"/></svg>`
  };

  function renderWeather(state) {
    const tempEl = document.getElementById('weatherTemp');
    const metaEl = document.getElementById('weatherMeta');
    const cityEl = document.getElementById('weatherCity');
    const feelsEl = document.getElementById('weatherFeels');
    const iconEl = document.getElementById('weatherIcon');
    if (!tempEl || !metaEl) return;

    const info = describeWeatherCode(state.code);
    tempEl.textContent = `${Math.round(state.temp)}°C`;
    metaEl.textContent = currentLang === 'en' ? info.en : info.pl;
    if (cityEl) cityEl.textContent = state.city;
    if (feelsEl && typeof state.feels === 'number') {
      feelsEl.textContent = `${currentLang === 'en' ? 'Feels' : 'Odcz.'} ${Math.round(state.feels)}°`;
    }
    if (iconEl && WEATHER_ICONS[info.icon]) {
      iconEl.innerHTML = WEATHER_ICONS[info.icon];
    }
  }

  async function initWeather() {
    const tempEl = document.getElementById('weatherTemp');
    if (!tempEl) return;

    const weatherCard = tempEl.closest('.widget-card');
    if (weatherCard) {
      weatherCard.style.cursor = 'pointer';
      weatherCard.addEventListener('click', () => {
        if (!lastWeatherState) return;
        showToast(
          t(
            `${lastWeatherState.city} • Wilgotność: ${lastWeatherState.humidity}% • Wiatr: ${Math.round(lastWeatherState.wind)} km/h`,
            `${lastWeatherState.city} • Humidity: ${lastWeatherState.humidity}% • Wind: ${Math.round(lastWeatherState.wind)} km/h`
          )
        );
      });
    }

    let lat = 50.3772;
    let lon = 18.9447;
    let city = 'Piekary Śląskie';

    try {
      const geoRes = await fetch('https://get.geojs.io/v1/ip/geo.json');
      if (geoRes.ok) {
        const geo = await geoRes.json();
        const parsedLat = parseFloat(geo.latitude);
        const parsedLon = parseFloat(geo.longitude);
        if (!isNaN(parsedLat) && !isNaN(parsedLon) && geo.city) {
          lat = parsedLat;
          lon = parsedLon;
          city = geo.city;
        }
      }
    } catch (e) {}

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Weather error');
      const data = await res.json();
      if (data && data.current) {
        lastWeatherState = {
          temp: data.current.temperature_2m,
          feels: data.current.apparent_temperature,
          humidity: data.current.relative_humidity_2m,
          wind: data.current.wind_speed_10m,
          code: data.current.weather_code,
          city
        };
        renderWeather(lastWeatherState);
      }
    } catch (e) {
      const metaEl = document.getElementById('weatherMeta');
      if (metaEl) metaEl.textContent = t('Brak danych pogodowych', 'Weather unavailable');
    }
  }

  // === 9. LICZNIK ODWIEDZIN (GoatCounter + kliknięcie = Twoje własne wizyty) ===
  function initVisitCounter() {
    const countEl = document.getElementById('visitCount');
    if (!countEl) return;

    const myVisits = (parseInt(localStorage.getItem('mecepy_my_visits') || '0', 10) || 0) + 1;
    localStorage.setItem('mecepy_my_visits', String(myVisits));

    const visitCard = countEl.closest('.widget-card');
    if (visitCard) {
      visitCard.style.cursor = 'pointer';
      visitCard.addEventListener('click', () => {
        showToast(t(`To Twoja ${myVisits}. wizyta na tej stronie.`, `This is your visit #${myVisits} on this page.`));
      });
    }

    const gcScript = document.querySelector('script[data-goatcounter]');
    if (!gcScript) return;
    const gcUrl = gcScript.getAttribute('data-goatcounter') || '';
    if (!gcUrl) return;

    const base = gcUrl.replace(/\/count\/?$/, '');
    const endpoints = [
      `${base}/counter/%2F.json`,
      `${base}/counter/TOTAL.json`
    ];

    async function tryEndpoint(url) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) return null;
        const data = await res.json();
        if (data && typeof data.count === 'string' && data.count.trim() !== '') {
          return data.count.trim();
        }
        return null;
      } catch (e) {
        return null;
      }
    }

    async function fetchCount() {
      for (const ep of endpoints) {
        const val = await tryEndpoint(ep);
        if (val !== null) {
          countEl.textContent = val;
          return;
        }
      }
    }

    setTimeout(fetchCount, 1200);
  }

  // === 10. TŁO KOSMOSU + INTERAKCJE (Meteory, Czarna Dziura, Warp, Iskry) ===
  const spaceFX = {
    triggerMeteorShower: () => {},
    triggerBurst: () => {},
    setWarp: () => {}
  };

  function initSpace() {
    const canvas = document.getElementById('spaceCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let stars = [];
    let meteors = [];
    let sparks = [];
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    let pointerX = 0;
    let pointerY = 0;

    let meteorShowerUntil = 0;
    let warpUntil = 0;
    let blackHoleActive = false;
    let blackHoleTimer = null;

    const SPARK_COLORS = ['226, 232, 245', '96, 165, 250', '167, 139, 250', '52, 211, 153'];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(180, Math.max(70, Math.floor((width * height) / 9500)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.15 + 0.35,
        depth: Math.random() * 0.8 + 0.2,
        baseAlpha: Math.random() * 0.55 + 0.15,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.008 + 0.003,
        driftY: -(Math.random() * 0.08 + 0.02)
      }));
    }

    function spawnMeteor(fromTopOnly = false) {
      const startX = Math.random() * width * 1.15;
      const startY = fromTopOnly ? -20 : Math.random() * height * 0.45;
      const speed = 11 + Math.random() * 9;
      const angle = (Math.PI * 0.68) + (Math.random() * 0.14);
      meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: 75 + Math.random() * 95,
        life: 1,
        decay: 0.015 + Math.random() * 0.012
      });
    }

    function spawnBurst(cx, cy, count = 38) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.6 + Math.random() * 5;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 1.2 + Math.random() * 1.5,
          life: 1,
          color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)]
        });
      }
    }

    function scheduleRandomMeteor() {
      const delay = 10000 + Math.random() * 12000;
      setTimeout(() => {
        if (!document.hidden && !reducedMotion) spawnMeteor(false);
        scheduleRandomMeteor();
      }, delay);
    }
    scheduleRandomMeteor();

    spaceFX.triggerMeteorShower = () => {
      meteorShowerUntil = performance.now() + 7000;
      for (let i = 0; i < 6; i++) spawnMeteor(true);
      showToast(t('Deszcz meteorów!', 'Meteor shower!'));
    };

    spaceFX.triggerBurst = (cx, cy) => {
      spawnBurst(cx ?? width / 2, cy ?? height * 0.22, 40);
    };

    spaceFX.setWarp = (ms) => {
      warpUntil = performance.now() + ms;
      showToast(t('Skok w nadprzestrzeń!', 'Warp speed engaged!'));
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      targetX = (e.clientX / window.innerWidth - 0.5) * 18;
      targetY = (e.clientY / window.innerHeight - 0.5) * 18;
    });

    function startHold(x, y, target) {
      if (target.closest('a, button, input, textarea, select, .widget-card')) return;
      pointerX = x;
      pointerY = y;
      blackHoleTimer = setTimeout(() => {
        blackHoleActive = true;
      }, 380);
    }

    const stopHold = () => {
      clearTimeout(blackHoleTimer);
      blackHoleActive = false;
    };

    document.addEventListener('mousedown', (e) => {
      if (e.button === 0) startHold(e.clientX, e.clientY, e.target);
    });
    document.addEventListener('mouseup', stopHold);
    document.addEventListener('mouseleave', stopHold);

    document.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        startHold(e.touches[0].clientX, e.touches[0].clientY, e.target);
      }
    }, { passive: true });
    document.addEventListener('touchmove', (e) => {
      if (blackHoleActive && e.touches.length === 1) {
        pointerX = e.touches[0].clientX;
        pointerY = e.touches[0].clientY;
      }
    }, { passive: true });
    document.addEventListener('touchend', stopHold);
    document.addEventListener('touchcancel', stopHold);

    function draw(now) {
      const isWarp = now < warpUntil;
      ctx.clearRect(0, 0, width, height);
      mouseX += (targetX - mouseX) * 0.04;
      mouseY += (targetY - mouseY) * 0.04;

      if (now < meteorShowerUntil && Math.random() < 0.24) {
        spawnMeteor(true);
      }

      const cx = width / 2;
      const cy = height / 2;

      for (const s of stars) {
        if (!reducedMotion) {
          s.phase += s.speed;
          if (isWarp) {
            const dx = s.x - cx;
            const dy = s.y - cy;
            s.x += dx * 0.075 * s.depth;
            s.y += dy * 0.075 * s.depth;
            if (s.x < 0 || s.x > width || s.y < 0 || s.y > height) {
              s.x = cx + (Math.random() - 0.5) * width * 0.3;
              s.y = cy + (Math.random() - 0.5) * height * 0.3;
            }
          } else if (blackHoleActive) {
            const dx = pointerX - s.x;
            const dy = pointerY - s.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 260 && dist > 6) {
              s.x += (dx / dist) * (4.2 * (1 - dist / 260));
              s.y += (dy / dist) * (4.2 * (1 - dist / 260));
            }
          } else {
            s.y += s.driftY;
            if (s.y < -5) {
              s.y = height + 5;
              s.x = Math.random() * width;
            }
          }
        }

        const twinkle = Math.sin(s.phase) * 0.22;
        const alpha = Math.max(0.08, Math.min(0.88, s.baseAlpha + twinkle));
        const px = s.x - mouseX * s.depth;
        const py = s.y - mouseY * s.depth;

        if (isWarp) {
          ctx.strokeStyle = `rgba(226, 232, 245, ${alpha})`;
          ctx.lineWidth = s.r * 1.1;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - (s.x - cx) * 0.08, py - (s.y - cy) * 0.08);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(226, 232, 245, ${alpha})`;
          ctx.beginPath();
          ctx.arc(px, py, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (blackHoleActive) {
        const grad = ctx.createRadialGradient(pointerX, pointerY, 4, pointerX, pointerY, 44);
        grad.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
        grad.addColorStop(0.5, 'rgba(96, 165, 250, 0.25)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pointerX, pointerY, 44, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life -= m.decay;
        if (m.life <= 0 || m.x < -200 || m.y > height + 200) {
          meteors.splice(i, 1);
          continue;
        }
        const tailX = m.x - (m.vx / 14) * m.len;
        const tailY = m.y - (m.vy / 14) * m.len;
        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${m.life})`);
        grad.addColorStop(0.35, `rgba(186, 210, 255, ${m.life * 0.55})`);
        grad.addColorStop(1, 'rgba(186, 210, 255, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.97;
        p.life -= 0.018;
        if (p.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(${p.color}, ${p.life})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) requestAnimationFrame(draw);
    }

    resize();
    requestAnimationFrame(draw);
  }

  // === 11. UKRYTE ELEMENTY NA BOKACH DLA PROPORCJI > 16:9 ===
  function initUltrawideSecrets() {
    if (document.getElementById('ultrawideLayer')) return;

    const layer = document.createElement('div');
    layer.id = 'ultrawideLayer';
    layer.className = 'ultrawide-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = `
      <div class="uw-side uw-left">
        <button type="button" class="uw-art" id="uwPlanetBtn" title="Planeta">
          <svg viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="18"/>
            <ellipse cx="40" cy="40" rx="34" ry="10" transform="rotate(-18 40 40)"/>
            <circle cx="34" cy="34" r="2.2"/>
            <circle cx="46" cy="45" r="1.4"/>
          </svg>
        </button>
        <span class="uw-tag" data-pl="SEKTOR > 16:9" data-en="SECTOR > 16:9">SEKTOR > 16:9</span>
        <p class="uw-text" data-pl="Masz szeroki ekran albo właśnie oddaliłeś stronę." data-en="Nice ultrawide screen, or you just zoomed out.">Masz szeroki ekran albo właśnie oddaliłeś stronę.</p>
      </div>

      <div class="uw-side uw-right">
        <button type="button" class="uw-art" id="uwSatBtn" title="Satelita">
          <svg viewBox="0 0 80 80">
            <rect x="33" y="33" width="14" height="14" rx="2" transform="rotate(-25 40 40)"/>
            <rect x="12" y="35" width="16" height="10" rx="1" transform="rotate(-25 40 40)"/>
            <rect x="52" y="35" width="16" height="10" rx="1" transform="rotate(-25 40 40)"/>
            <line x1="28" y1="40" x2="33" y2="40" transform="rotate(-25 40 40)"/>
            <line x1="47" y1="40" x2="52" y2="40" transform="rotate(-25 40 40)"/>
            <line x1="40" y1="47" x2="40" y2="57" transform="rotate(-25 40 40)"/>
            <circle class="uw-blink" cx="44" cy="56" r="2.5"/>
          </svg>
        </button>
        <span class="uw-coords">50.3772° N, 18.9447° E</span>
        <p class="uw-text" data-pl="Poza 16:9 zaczyna się głęboki kosmos." data-en="Beyond 16:9 lies deep space.">Poza 16:9 zaczyna się głęboki kosmos.</p>
      </div>
    `;

    document.body.appendChild(layer);

    const planetBtn = document.getElementById('uwPlanetBtn');
    const satBtn = document.getElementById('uwSatBtn');

    if (planetBtn) {
      planetBtn.addEventListener('click', (e) => {
        spaceFX.triggerBurst(e.clientX, e.clientY);
        showToast(t('Odkryto ukrytą planetę na krawędzi ekranu!', 'Hidden planet discovered at the edge of the screen!'));
      });
    }

    if (satBtn) {
      satBtn.addEventListener('click', () => {
        spaceFX.triggerMeteorShower();
      });
    }
  }

  // === 12. PROSTE INTERAKCJE I CIEKAWOSTKI (PC + TELEFON) ===
  function initInteractions() {
    document.addEventListener('dblclick', (e) => {
      if (e.target.closest('a, button, input, textarea, select, .panel, .widget-card, .site-header, .site-footer')) return;
      spaceFX.triggerMeteorShower();
    });

    const titleEl = document.querySelector('.site-title');
    if (titleEl) {
      titleEl.style.cursor = 'pointer';
      let titleClicks = 0;
      let titleTimer = null;
      titleEl.addEventListener('click', (e) => {
        titleClicks++;
        clearTimeout(titleTimer);
        titleTimer = setTimeout(() => { titleClicks = 0; }, 1200);
        if (titleClicks >= 5) {
          titleClicks = 0;
          titleEl.classList.remove('glitch-active');
          void titleEl.offsetWidth;
          titleEl.classList.add('glitch-active');
          spaceFX.triggerBurst(e.clientX, e.clientY);
          showToast(t('Znalazłeś ukryty glitch!', 'You found a hidden glitch!'));
        }
      });
    }

    const footerEl = document.querySelector('.site-footer');
    if (footerEl) {
      let footerClicks = 0;
      let footerTimer = null;
      footerEl.addEventListener('click', () => {
        footerClicks++;
        clearTimeout(footerTimer);
        footerTimer = setTimeout(() => { footerClicks = 0; }, 900);
        if (footerClicks >= 3) {
          footerClicks = 0;
          spaceFX.setWarp(3200);
        }
      });
    }
  }

  // === 13. AUTOMATYCZNE ŁADOWANIE MOTYWÓW NA WSZYSTKICH PODSTRONACH ===
  function initGlobalThemes() {
    if (window.__MECEPY_THEMES_LOADED__ || document.querySelector('script[src*="motywy.js"]')) return;
    const s = document.createElement('script');
    s.src = '/motywy.js';
    s.defer = true;
    document.body.appendChild(s);
  }

  // Start
  initUltrawideSecrets();
  applyLanguage(currentLang);
  initWeather();
  initVisitCounter();
  initSpace();
  initInteractions();
  initGlobalThemes();
})();
