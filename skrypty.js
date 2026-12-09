(function () {
  // === 1. IKONY SVG DO PROJEKTÓW ===
  const ICONS = {
    cards: `<svg viewBox="0 0 24 24"><rect x="5" y="3" width="11" height="16" rx="2"/><path d="M9 19h8a2 2 0 0 0 2-2V7"/><path d="M10.5 9.5c-.8-1-2.5-.5-2.5.8 0 1.4 2.5 2.7 2.5 2.7S13 11.7 13 10.3c0-1.3-1.7-1.8-2.5-.8Z"/></svg>`,
    tools: `<svg viewBox="0 0 24 24"><line x1="4" y1="7" x2="20" y2="7"/><circle cx="9" cy="7" r="2"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="10" cy="17" r="2"/></svg>`,
    lock: `<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
    code: `<svg viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    wrench: `<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-5.6 5.6a1.5 1.5 0 0 0 2.1 2.1l5.6-5.6a4 4 0 0 0 5.4-5.4l-2.1 2.1-2.1-2.1 2.1-2.1Z"/></svg>`,
    gamepad: `<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="4"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="16" cy="11" r="1"/><circle cx="18" cy="13" r="1"/></svg>`,
    sparkles: `<svg viewBox="0 0 24 24"><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z"/><path d="M18.5 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"/></svg>`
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
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  // === 3. JĘZYK (PL / EN) ===
  let currentLang = localStorage.getItem('mecepy_lang') || 'pl';
  let lastWeatherState = null;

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

  // === 4. RENDEROWANIE PROJEKTÓW Z projekty.js ===
  function renderProjects() {
    const grid = document.getElementById('projectsGrid');
    if (!grid || !Array.isArray(window.PROJEKTY)) return;

    grid.innerHTML = '';
    window.PROJEKTY.forEach((item) => {
      const name = currentLang === 'en' ? (item.nazwaEN || item.nazwaPL) : item.nazwaPL;
      const iconSvg = ICONS[item.ikona] || ICONS.lock;

      if (item.aktywny && item.link) {
        const a = document.createElement('a');
        a.className = 'project-tile active';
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
        const statusText = currentLang === 'en' ? 'In progress' : 'W przygotowaniu';
        btn.innerHTML = `
          <span class="tile-icon">${iconSvg}</span>
          <span class="tile-name">${name}</span>
          ${item.nazwaPL !== 'Wkrótce' ? `<span class="tile-meta">${statusText}</span>` : ''}
        `;
        btn.addEventListener('click', () => {
          showToast(
            currentLang === 'en'
              ? 'This project is currently in progress.'
              : 'Ten projekt jest obecnie w przygotowaniu.'
          );
        });
        grid.appendChild(btn);
      }
    });
  }

  // === 5. KOPIOWANIE NICKU (na podstronie social.html) ===
  document.querySelectorAll('[data-copy]').forEach((el) => {
    el.addEventListener('click', async () => {
      const value = el.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(
          currentLang === 'en'
            ? `Copied: ${value}`
            : `Skopiowano: ${value}`
        );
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

  // === 7. ZEGAR NA ŻYWO ===
  function updateClock() {
    const clockEl = document.getElementById('liveClock');
    const dateEl = document.getElementById('liveDate');
    if (!clockEl || !dateEl) return;

    const now = new Date();
    const locale = currentLang === 'en' ? 'en-GB' : 'pl-PL';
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

  if (document.getElementById('liveClock')) {
    updateClock();
    setInterval(updateClock, 1000);
  }

  // === 8. POGODA (Open-Meteo + wykrywanie miasta po IP / zapasowo Piekary Śląskie) ===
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
    if (!document.getElementById('weatherTemp')) return;

    // Domyślna lokalizacja zapasowa: Piekary Śląskie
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
    } catch (e) {
      // Zostajemy przy Piekarach Śląskich
    }

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Weather error');
      const data = await res.json();
      if (data && data.current) {
        lastWeatherState = {
          temp: data.current.temperature_2m,
          feels: data.current.apparent_temperature,
          code: data.current.weather_code,
          city
        };
        renderWeather(lastWeatherState);
      }
    } catch (e) {
      const metaEl = document.getElementById('weatherMeta');
      if (metaEl) metaEl.textContent = currentLang === 'en' ? 'Weather unavailable' : 'Brak danych pogodowych';
    }
  }

  // === 9. LICZNIK ODWIEDZIN (GoatCounter) ===
  async function initVisitCounter() {
    const countEl = document.getElementById('visitCount');
    if (!countEl) return;

    const gcScript = document.querySelector('script[data-goatcounter]');
    if (!gcScript) return;
    const gcUrl = gcScript.getAttribute('data-goatcounter') || '';
    if (!gcUrl) return;

    const base = gcUrl.replace(/\/count\/?$/, '');
    try {
      const res = await fetch(`${base}/counter/TOTAL.json`);
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.count) {
        countEl.textContent = data.count;
      }
    } catch (e) {
      // Jeśli bloker reklam zablokuje GoatCounter, zostaje dyskretna kreska "—"
    }
  }

  // === 10. SUBTELNE TŁO KOSMOSU (CANVAS) ===
  function initSpace() {
    const canvas = document.getElementById('spaceCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let stars = [];
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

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

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 18;
      targetY = (e.clientY / window.innerHeight - 0.5) * 18;
    });

    function draw() {
      ctx.clearRect(0, 0, width, height);
      mouseX += (targetX - mouseX) * 0.04;
      mouseY += (targetY - mouseY) * 0.04;

      for (const s of stars) {
        if (!reducedMotion) {
          s.phase += s.speed;
          s.y += s.driftY;
          if (s.y < -5) {
            s.y = height + 5;
            s.x = Math.random() * width;
          }
        }
        const twinkle = Math.sin(s.phase) * 0.22;
        const alpha = Math.max(0.08, Math.min(0.85, s.baseAlpha + twinkle));
        const px = s.x - mouseX * s.depth;
        const py = s.y - mouseY * s.depth;

        ctx.fillStyle = `rgba(226, 232, 245, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) requestAnimationFrame(draw);
    }

    resize();
    draw();
  }

  // Start
  applyLanguage(currentLang);
  initWeather();
  initVisitCounter();
  initSpace();
})();
