(function () {
  if (window.__MECEPY_THEMES_LOADED__) return;
  window.__MECEPY_THEMES_LOADED__ = true;

  const STORAGE_KEY = 'mecepy_manual_season';

  // Podpięcie /motywy.css z wymuszeniem odświeżenia cache
  if (!document.querySelector('link[href*="motywy.css"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/motywy.css?v=5';
    document.head.appendChild(link);
  }

  // === 1. OBLICZANIE DATY WIELKANOCY I ŚWIĄT RUCHOMYCH ===
  function getEasterDate(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
  }

  function getDayOfYear(date) {
    const start = new Date(date.getFullYear(), 0, 0);
    return Math.floor((date - start) / 86400000);
  }

  // === 2. KONFIGURACJA 33 MOTYWÓW ===
  const THEMES = {
    swieta: { pl: 'Wesołych Świąt', en: 'Merry Christmas', color: '#f87171', effect: 'snow', deco: 'santaHat' },
    sylwester: { pl: 'Szczęśliwego Nowego Roku', en: 'Happy New Year', color: '#fbbf24', effect: 'fireworks' },
    'trzech-kroli': { pl: 'Święto Trzech Króli', en: 'Epiphany', color: '#fcd34d', effect: 'sparkles', deco: 'crown' },
    'dzien-babci-dziadka': { pl: 'Dzień Babci i Dziadka', en: "Grandparents' Day", color: '#fbbf24', effect: 'sparkles' },
    'dzien-pizzy': { pl: 'Międzynarodowy Dzień Pizzy', en: 'International Pizza Day', color: '#fb923c', effect: null },
    walentynki: { pl: 'Walentynki', en: "Valentine's Day", color: '#fb7185', effect: 'hearts' },
    'dzien-kota': { pl: 'Światowy Dzień Kota', en: 'World Cat Day', color: '#c084fc', effect: null, deco: 'cat' },
    'tlusty-czwartek': { pl: 'Tłusty Czwartek', en: 'Fat Thursday', color: '#f59e0b', effect: 'sparkles' },
    'dzien-kobiet': { pl: 'Dzień Kobiet', en: "Women's Day", color: '#f472b6', effect: 'petals' },
    'dzien-mezczyzn': { pl: 'Dzień Mężczyzn', en: "Men's Day", color: '#60a5fa', effect: null },
    'dzien-pi': { pl: 'Dzień Liczby Pi • 3.14159', en: 'Pi Day • 3.14159', color: '#38bdf8', effect: 'pi' },
    wiosna: { pl: 'Pierwszy dzień wiosny', en: 'First day of spring', color: '#4ade80', effect: 'petals' },
    'prima-aprilis': { pl: 'Prima Aprilis • Nic nie jest przekrzywione', en: "April Fools' • Nothing is tilted", color: '#c084fc', effect: null },
    wielkanoc: { pl: 'Wesołego Alleluja', en: 'Happy Easter', color: '#fde047', effect: 'easter' },
    'dzien-ziemi': { pl: 'Międzynarodowy Dzień Ziemi', en: 'Earth Day', color: '#34d399', effect: 'fireflies' },
    majowka: { pl: 'Majówka', en: 'May Holiday', color: '#ef4444', effect: null },
    'star-wars': { pl: 'May the 4th Be With You', en: 'May the 4th Be With You', color: '#38bdf8', effect: 'meteors' },
    'dzien-matki': { pl: 'Dzień Matki', en: "Mother's Day", color: '#f472b6', effect: 'petals' },
    'dzien-dziecka': { pl: 'Dzień Dziecka', en: "Children's Day", color: '#38bdf8', effect: 'confetti' },
    lato: { pl: 'Pierwszy dzień lata', en: 'First day of summer', color: '#f59e0b', effect: 'fireflies' },
    'dzien-ojca': { pl: 'Dzień Ojca', en: "Father's Day", color: '#60a5fa', effect: null },
    perseidy: { pl: 'Noc Perseidów', en: 'Perseids Night', color: '#818cf8', effect: 'meteors' },
    urodziny: { pl: 'Dziś Mecepy ma urodziny!', en: "It's Mecepy's birthday today!", color: '#fbbf24', effect: 'confetti', deco: 'crown' },
    'dzien-gracza': { pl: 'Dzień Gier Wideo', en: 'Video Games Day', color: '#22d3ee', effect: 'sparkles' },
    programista: { pl: 'Dzień Programisty • 0x100', en: "Programmers' Day • 0x100", color: '#22c55e', effect: 'binary' },
    jesien: { pl: 'Pierwszy dzień jesieni', en: 'First day of autumn', color: '#fb923c', effect: 'leaves' },
    'dzien-chlopaka': { pl: 'Dzień Chłopaka', en: "Boy's Day", color: '#38bdf8', effect: null },
    'dzien-kawy': { pl: 'Międzynarodowy Dzień Kawy', en: 'International Coffee Day', color: '#d97706', effect: null },
    halloween: { pl: 'Halloween', en: 'Halloween', color: '#f97316', effect: 'embers', deco: 'pumpkin' },
    niepodleglosc: { pl: 'Święto Niepodległości', en: 'Independence Day', color: '#ef4444', effect: null },
    'dzien-misia': { pl: 'Światowy Dzień Pluszowego Misia', en: 'Teddy Bear Day', color: '#e09f5a', effect: 'sparkles', deco: 'bear' },
    andrzejki: { pl: 'Andrzejki', en: "St. Andrew's Day", color: '#a78bfa', effect: 'sparkles' },
    'piatek-13': { pl: 'Piątek trzynastego', en: 'Friday the 13th', color: '#dc2626', effect: 'embers' }
  };

  // Minimalistyczne ikonki SVG na narożnik tytułu
  const DECOS = {
    santaHat: `<svg viewBox="0 0 36 36" fill="none"><path d="M5 24 C10 10, 22 6, 30 14 L25 24 Z" fill="#dc2626"/><rect x="3" y="22" width="24" height="5" rx="2.5" fill="#f3f4f6"/><circle cx="31" cy="15" r="3.2" fill="#f3f4f6"/></svg>`,
    pumpkin: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 7 C19 4, 21 4, 22 6" stroke="#4ade80" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="18" cy="20" rx="11" ry="9" fill="#ea580c"/><ellipse cx="18" cy="20" rx="6" ry="9" fill="#f97316"/><polygon points="13,18 16,18 14.5,15.5" fill="#08090c"/><polygon points="20,18 23,18 21.5,15.5" fill="#08090c"/><path d="M13 23 Q18 26 23 23" stroke="#08090c" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    crown: `<svg viewBox="0 0 36 36" fill="none"><path d="M6 25 L4 12 L12 18 L18 8 L24 18 L32 12 L30 25 Z" fill="#fbbf24" stroke="#fde68a" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    bear: `<svg viewBox="0 0 36 36" fill="none"><circle cx="10" cy="11" r="4.5" fill="#92542b"/><circle cx="26" cy="11" r="4.5" fill="#92542b"/><circle cx="10" cy="11" r="2.2" fill="#d99b66"/><circle cx="26" cy="11" r="2.2" fill="#d99b66"/><circle cx="18" cy="19" r="10.5" fill="#a86434"/><ellipse cx="18" cy="22.5" rx="4.6" ry="3.6" fill="#e5b887"/><circle cx="14.2" cy="17.2" r="1.3" fill="#08090c"/><circle cx="21.8" cy="17.2" r="1.3" fill="#08090c"/><ellipse cx="18" cy="21" rx="1.8" ry="1.2" fill="#08090c"/></svg>`,
    cat: `<svg viewBox="0 0 36 36" fill="none"><polygon points="8,16 10,7 16,13" fill="#a855f7"/><polygon points="28,16 26,7 20,13" fill="#a855f7"/><ellipse cx="18" cy="21" rx="10" ry="8.5" fill="#c084fc"/><circle cx="14.5" cy="20" r="1.3" fill="#08090c"/><circle cx="21.5" cy="20" r="1.3" fill="#08090c"/><polygon points="16.5,22.5 19.5,22.5 18,24.2" fill="#08090c"/></svg>`
  };

  // === 3. ROZPOZNAWANIE AKTUALNEGO MOTYWU ===
  function getAutoSeason() {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();

    const easter = getEasterDate(y);
    const todayMid = new Date(y, m - 1, d);
    const diffEaster = Math.round((todayMid - easter) / 86400000);

    if (m === 8 && d === 27) return 'urodziny';
    if (m === 11 && d === 25) return 'dzien-misia';
    if (m === 12 && d >= 1 && d <= 26) return 'swieta';
    if ((m === 12 && d >= 27) || (m === 1 && d === 1)) return 'sylwester';

    if (diffEaster >= -7 && diffEaster <= 1) return 'wielkanoc';
    if (diffEaster === -52) return 'tlusty-czwartek';

    if (m === 10 && d >= 25 && d <= 31) return 'halloween';
    if (m === 2 && (d === 13 || d === 14)) return 'walentynki';
    if (m === 5 && d >= 1 && d <= 3) return 'majowka';

    if (m === 1 && d === 6) return 'trzech-kroli';
    if (m === 1 && (d === 21 || d === 22)) return 'dzien-babci-dziadka';
    if (m === 2 && d === 9) return 'dzien-pizzy';
    if (m === 2 && d === 17) return 'dzien-kota';
    if (m === 3 && d === 8) return 'dzien-kobiet';
    if (m === 3 && d === 10) return 'dzien-mezczyzn';
    if (m === 3 && d === 14) return 'dzien-pi';
    if (m === 3 && (d === 20 || d === 21)) return 'wiosna';
    if (m === 4 && d === 1) return 'prima-aprilis';
    if (m === 4 && d === 22) return 'dzien-ziemi';
    if (m === 5 && d === 4) return 'star-wars';
    if (m === 5 && d === 26) return 'dzien-matki';
    if (m === 6 && d === 1) return 'dzien-dziecka';
    if (m === 6 && d === 21) return 'lato';
    if (m === 6 && d === 23) return 'dzien-ojca';
    if (m === 8 && (d === 12 || d === 13)) return 'perseidy';
    if (getDayOfYear(now) === 256) return 'programista';
    if (m === 9 && d === 12) return 'dzien-gracza';
    if (m === 9 && (d === 22 || d === 23)) return 'jesien';
    if (m === 9 && d === 30) return 'dzien-chlopaka';
    if (m === 10 && d === 1) return 'dzien-kawy';
    if (m === 11 && d === 11) return 'niepodleglosc';
    if (m === 11 && (d === 29 || d === 30)) return 'andrzejki';

    if (d === 13 && now.getDay() === 5) return 'piatek-13';

    return null;
  }

  function detectSeason() {
    const params = new URLSearchParams(window.location.search);
    const forced = params.get('motyw');
    if (forced === 'none') return null;
    if (forced && THEMES[forced]) return forced;

    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved === '__none__') return null;
      if (saved && THEMES[saved]) return saved;
    } catch (e) {}

    return getAutoSeason();
  }

  // === 4. EFEKTY CZĄSTECZEK (z bezpiecznym czyszczeniem przy zmianie motywu) ===
  let effectRafId = null;
  let effectResizeHandler = null;

  function stopEffect() {
    if (effectRafId !== null) {
      cancelAnimationFrame(effectRafId);
      effectRafId = null;
    }
    if (effectResizeHandler) {
      window.removeEventListener('resize', effectResizeHandler);
      effectResizeHandler = null;
    }
    const existing = document.getElementById('seasonCanvas');
    if (existing) existing.remove();
  }

  function startEffect(type) {
    stopEffect();
    if (!type || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'seasonCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:block;';

    const spaceCanvas = document.getElementById('spaceCanvas');
    if (spaceCanvas && spaceCanvas.parentNode) {
      spaceCanvas.parentNode.insertBefore(canvas, spaceCanvas.nextSibling);
    } else {
      document.body.insertBefore(canvas, document.body.firstChild);
    }

    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let items = [];
    let bursts = [];

    function initItems() {
      const count = type === 'snow' ? 60 : type === 'confetti' ? 46 : type === 'binary' || type === 'pi' ? 28 : 34;
      const palette =
        type === 'confetti' ? ['#fbbf24', '#a78bfa', '#60a5fa', '#34d399', '#f472b6'] :
        type === 'petals' ? ['#fbcfe8', '#f9a8d4', '#86efac'] :
        type === 'leaves' ? ['#fb923c', '#f59e0b', '#ea580c'] :
        type === 'easter' ? ['#fde047', '#86efac', '#f9a8d4'] :
        ['#ffffff'];

      items = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.4 + 1.2,
        vx: (Math.random() - 0.5) * 0.7,
        vy: type === 'embers' || type === 'hearts' || type === 'sparkles' ? -(Math.random() * 0.8 + 0.3) : (Math.random() * 1.1 + 0.45),
        alpha: Math.random() * 0.55 + 0.25,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)],
        char: type === 'pi' ? 'π' : (Math.random() > 0.5 ? '1' : '0')
      }));
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = document.documentElement.clientWidth || window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initItems();
    }

    function spawnFirework() {
      const cx = w * (0.15 + Math.random() * 0.7);
      const cy = h * (0.12 + Math.random() * 0.4);
      const colors = ['251,191,36', '244,114,182', '96,165,250', '167,139,250', '255,255,255'];
      const col = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 28; i++) {
        const ang = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.2;
        const spd = 1.2 + Math.random() * 3.2;
        bursts.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, col });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      if (type === 'fireworks') {
        if (Math.random() < 0.025) spawnFirework();
        for (let i = bursts.length - 1; i >= 0; i--) {
          const p = bursts[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.03;
          p.life -= 0.015;
          if (p.life <= 0) {
            bursts.splice(i, 1);
            continue;
          }
          ctx.fillStyle = `rgba(${p.col}, ${p.life * 0.8})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        effectRafId = requestAnimationFrame(draw);
        return;
      }

      if (type === 'meteors') {
        if (Math.random() < 0.06) {
          bursts.push({
            x: Math.random() * w * 1.1,
            y: -15,
            vx: -(6 + Math.random() * 5),
            vy: 8 + Math.random() * 6,
            life: 1
          });
        }
        for (let i = bursts.length - 1; i >= 0; i--) {
          const m = bursts[i];
          m.x += m.vx;
          m.y += m.vy;
          m.life -= 0.018;
          if (m.life <= 0) {
            bursts.splice(i, 1);
            continue;
          }
          ctx.strokeStyle = `rgba(199, 210, 254, ${m.life * 0.75})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x - m.vx * 6, m.y - m.vy * 6);
          ctx.stroke();
        }
        effectRafId = requestAnimationFrame(draw);
        return;
      }

      for (const p of items) {
        p.phase += 0.02;
        p.x += p.vx + Math.sin(p.phase) * 0.35;
        p.y += p.vy;
        p.rot += 0.02;

        if (p.y > h + 12) { p.y = -12; p.x = Math.random() * w; }
        if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
        if (p.x > w + 12) p.x = -12;
        if (p.x < -12) p.x = w + 12;

        if (type === 'snow') {
          ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'embers') {
          ctx.fillStyle = `rgba(249, 115, 22, ${p.alpha * 0.85})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'fireflies' || type === 'sparkles') {
          const glow = 0.2 + (Math.sin(p.phase * 2) + 1) * 0.32;
          ctx.fillStyle = type === 'sparkles' ? `rgba(251, 224, 150, ${glow})` : `rgba(251, 191, 36, ${glow})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'binary' || type === 'pi') {
          ctx.fillStyle = type === 'pi' ? `rgba(56, 189, 248, ${p.alpha * 0.5})` : `rgba(34, 197, 94, ${p.alpha * 0.55})`;
          ctx.font = '13px ui-monospace, monospace';
          ctx.fillText(p.char, p.x, p.y);
        } else if (type === 'hearts') {
          ctx.fillStyle = `rgba(251, 113, 133, ${p.alpha * 0.7})`;
          ctx.font = `${Math.round(p.r * 4.5)}px sans-serif`;
          ctx.fillText('♥', p.x, p.y);
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha * 0.75;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1);
          ctx.restore();
        }
      }

      effectRafId = requestAnimationFrame(draw);
    }

    effectResizeHandler = resize;
    window.addEventListener('resize', resize);
    resize();
    effectRafId = requestAnimationFrame(draw);
  }

  // === 5. AUTOMATYCZNE WYKRYWANIE NAGŁÓWKA I TYTUŁU ===
  function findTargets() {
    let header = document.querySelector('.site-header, .page-header');
    const title = header
      ? header.querySelector('.site-title, .page-title, h1')
      : document.querySelector('.site-title, .page-title, h1');

    if (!header && title && title.parentElement) {
      const parent = title.parentElement;
      const cs = window.getComputedStyle(parent);
      const isHorizontalBar = cs.display.includes('flex') && cs.flexDirection === 'row';
      if (!isHorizontalBar && !parent.classList.contains('topbar') && parent.tagName !== 'NAV' && parent !== document.body) {
        header = parent;
      }
    }

    return { header, title };
  }

  // === 6. NAKŁADANIE / ZMIANA MOTYWU NA ŻYWO ===
  let activeSeason = null;

  function applySeason(season) {
    activeSeason = season && THEMES[season] ? season : null;
    stopEffect();

    document.querySelectorAll('.season-pill, .season-title-deco').forEach((el) => el.remove());
    document.querySelectorAll('.season-header-anchor').forEach((el) => el.classList.remove('season-header-anchor'));
    document.querySelectorAll('.season-title-anchor').forEach((el) => el.classList.remove('season-title-anchor'));

    if (!activeSeason) {
      document.documentElement.removeAttribute('data-season');
      return;
    }

    const cfg = THEMES[activeSeason];
    document.documentElement.setAttribute('data-season', activeSeason);

    const { header, title } = findTargets();

    if (header) {
      header.classList.add('season-header-anchor');
      if (cfg.pl) {
        const pill = document.createElement('div');
        pill.className = 'season-pill';
        pill.dataset.pl = cfg.pl;
        pill.dataset.en = cfg.en;
        const lang = localStorage.getItem('mecepy_lang') || 'pl';
        pill.textContent = lang === 'en' ? cfg.en : cfg.pl;
        header.appendChild(pill);
      }
    }

    if (title) {
      title.classList.add('season-title-anchor');
      if (cfg.deco && DECOS[cfg.deco]) {
        const deco = document.createElement('span');
        deco.className = 'season-title-deco';
        deco.setAttribute('aria-hidden', 'true');
        deco.innerHTML = DECOS[cfg.deco];
        title.appendChild(deco);
      }
    }

    startEffect(cfg.effect);
  }

  // === 7. UKRYTE MENU WYBORU MOTYWU (kod "motyw" na stronie głównej) ===
  function initSecretThemePicker() {
    // Aktywne tylko na stronie głównej
    if (!document.getElementById('projectsGrid')) return;

    let backdrop = null;

    function getCurrentSelectionMode() {
      try {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved === '__none__') return '__none__';
        if (saved && THEMES[saved]) return saved;
      } catch (e) {}
      return '__auto__';
    }

    function updatePickerUI() {
      if (!backdrop) return;
      const mode = getCurrentSelectionMode();
      const lang = localStorage.getItem('mecepy_lang') || 'pl';

      backdrop.querySelectorAll('[data-pl][data-en]').forEach((el) => {
        el.textContent = lang === 'en' ? el.dataset.en : el.dataset.pl;
      });

      backdrop.querySelectorAll('.season-picker-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.pick === mode);
      });
    }

    function selectTheme(choice) {
      try {
        if (choice === '__auto__') {
          sessionStorage.removeItem(STORAGE_KEY);
        } else {
          sessionStorage.setItem(STORAGE_KEY, choice);
        }
      } catch (e) {}

      if (choice === '__auto__') {
        applySeason(getAutoSeason());
      } else if (choice === '__none__') {
        applySeason(null);
      } else {
        applySeason(choice);
      }

      updatePickerUI();
    }

    function buildPicker() {
      if (backdrop) return;

      backdrop = document.createElement('div');
      backdrop.id = 'seasonPickerBackdrop';
      backdrop.className = 'season-picker-backdrop';
      backdrop.innerHTML = `
        <div class="season-picker-modal" role="dialog" aria-modal="true" aria-label="Wybór motywu">
          <div class="season-picker-head">
            <div>
              <div class="season-picker-title" data-pl="Ukryte menu motywów" data-en="Hidden theme picker">Ukryte menu motywów</div>
              <div class="season-picker-sub" data-pl="Wybierz dowolny z 33 motywów sezonowych" data-en="Pick any of the 33 seasonal themes">Wybierz dowolny z 33 motywów sezonowych</div>
            </div>
            <button type="button" class="season-picker-close" id="seasonPickerClose" aria-label="Zamknij">✕</button>
          </div>
          <div class="season-picker-modes">
            <button type="button" class="season-picker-btn" data-pick="__auto__" style="--btn-accent:#34d399;">
              <span class="season-picker-dot"></span>
              <span class="season-picker-name" data-pl="Automatyczny (wg daty)" data-en="Automatic (by date)">Automatyczny (wg daty)</span>
            </button>
            <button type="button" class="season-picker-btn" data-pick="__none__" style="--btn-accent:#a1a6b3;">
              <span class="season-picker-dot"></span>
              <span class="season-picker-name" data-pl="Domyślny (bez motywu)" data-en="Default (no theme)">Domyślny (bez motywu)</span>
            </button>
          </div>
          <div class="season-picker-grid" id="seasonPickerGrid"></div>
          <div class="season-picker-foot" data-pl="Wybrany ręcznie motyw działa do zamknięcia karty przeglądarki • Esc aby zamknąć" data-en="Manual theme stays active until you close this tab • Press Esc to close">
            Wybrany ręcznie motyw działa do zamknięcia karty przeglądarki • Esc aby zamknąć
          </div>
        </div>
      `;

      const grid = backdrop.querySelector('#seasonPickerGrid');
      Object.entries(THEMES).forEach(([key, cfg]) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'season-picker-btn';
        btn.dataset.pick = key;
        btn.style.setProperty('--btn-accent', cfg.color || '#f3f4f6');
        btn.innerHTML = `
          <span class="season-picker-dot"></span>
          <span class="season-picker-name" data-pl="${cfg.pl}" data-en="${cfg.en}">${cfg.pl}</span>
        `;
        grid.appendChild(btn);
      });

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          closePicker();
          return;
        }
        const btn = e.target.closest('.season-picker-btn');
        if (btn) selectTheme(btn.dataset.pick);
      });

      backdrop.querySelector('#seasonPickerClose').addEventListener('click', closePicker);
      document.body.appendChild(backdrop);
    }

    function openPicker() {
      buildPicker();
      updatePickerUI();
      backdrop.classList.add('open');
    }

    function closePicker() {
      if (backdrop) backdrop.classList.remove('open');
    }

    let typedBuffer = '';
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop && backdrop.classList.contains('open')) {
        closePicker();
        return;
      }

      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.target.closest('input, textarea, select') || e.target.isContentEditable) return;

      if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
        typedBuffer = (typedBuffer + e.key.toLowerCase()).slice(-10);
        if (typedBuffer.endsWith('motyw')) {
          typedBuffer = '';
          if (backdrop && backdrop.classList.contains('open')) {
            closePicker();
          } else {
            openPicker();
          }
        }
      }
    });
  }

  // === 8. START ===
  function init() {
    applySeason(detectSeason());
    initSecretThemePicker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
