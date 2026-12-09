(function () {
  if (window.__MECEPY_THEMES_LOADED__) return;
  window.__MECEPY_THEMES_LOADED__ = true;

  // Usuń ewentualny stary canvas sezonowy, jeśli został z poprzedniej wersji
  const oldCanvas = document.getElementById('seasonCanvas');
  if (oldCanvas) oldCanvas.remove();

  // Podpięcie /motywy.css jeśli jeszcze nie ma
  if (!document.querySelector('link[href*="motywy.css"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/motywy.css';
    document.head.appendChild(link);
  }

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

  const THEMES = {
    swieta: { pl: 'Wesołych Świąt', en: 'Merry Christmas', deco: 'santaHat' },
    sylwester: { pl: 'Szczęśliwego Nowego Roku', en: 'Happy New Year' },
    'trzech-kroli': { pl: 'Święto Trzech Króli', en: 'Epiphany', deco: 'crown' },
    'dzien-babci-dziadka': { pl: 'Dzień Babci i Dziadka', en: "Grandparents' Day" },
    'dzien-pizzy': { pl: 'Międzynarodowy Dzień Pizzy', en: 'International Pizza Day' },
    walentynki: { pl: 'Walentynki', en: "Valentine's Day" },
    'dzien-kota': { pl: 'Światowy Dzień Kota', en: 'World Cat Day', deco: 'cat' },
    'tlusty-czwartek': { pl: 'Tłusty Czwartek', en: 'Fat Thursday' },
    'dzien-kobiet': { pl: 'Dzień Kobiet', en: "Women's Day" },
    'dzien-mezczyzn': { pl: 'Dzień Mężczyzn', en: "Men's Day" },
    'dzien-pi': { pl: 'Dzień Liczby Pi • 3.14159', en: 'Pi Day • 3.14159' },
    wiosna: { pl: 'Pierwszy dzień wiosny', en: 'First day of spring' },
    'prima-aprilis': { pl: 'Prima Aprilis • Nic nie jest przekrzywione', en: "April Fools' • Nothing is tilted" },
    wielkanoc: { pl: 'Wesołego Alleluja', en: 'Happy Easter' },
    'dzien-ziemi': { pl: 'Międzynarodowy Dzień Ziemi', en: 'Earth Day' },
    majowka: { pl: 'Majówka', en: 'May Holiday' },
    'star-wars': { pl: 'May the 4th Be With You', en: 'May the 4th Be With You' },
    'dzien-matki': { pl: 'Dzień Matki', en: "Mother's Day" },
    'dzien-dziecka': { pl: 'Dzień Dziecka', en: "Children's Day" },
    lato: { pl: 'Pierwszy dzień lata', en: 'First day of summer' },
    'dzien-ojca': { pl: 'Dzień Ojca', en: "Father's Day" },
    perseidy: { pl: 'Noc Perseidów', en: 'Perseids Night' },
    urodziny: { pl: 'Dziś Mecepy ma urodziny!', en: "It's Mecepy's birthday today!", deco: 'crown' },
    'dzien-gracza': { pl: 'Dzień Gier Wideo', en: 'Video Games Day' },
    programista: { pl: 'Dzień Programisty • 0x100', en: "Programmers' Day • 0x100" },
    jesien: { pl: 'Pierwszy dzień jesieni', en: 'First day of autumn' },
    'dzien-chlopaka': { pl: 'Dzień Chłopaka', en: "Boy's Day" },
    'dzien-kawy': { pl: 'Międzynarodowy Dzień Kawy', en: 'International Coffee Day' },
    halloween: { pl: 'Halloween', en: 'Halloween', deco: 'pumpkin' },
    niepodleglosc: { pl: 'Święto Niepodległości', en: 'Independence Day' },
    'dzien-misia': { pl: 'Światowy Dzień Pluszowego Misia', en: 'Teddy Bear Day', deco: 'bear' },
    andrzejki: { pl: 'Andrzejki', en: "St. Andrew's Day" },
    'piatek-13': { pl: 'Piątek trzynastego', en: 'Friday the 13th' }
  };

  const DECOS = {
    santaHat: `<svg viewBox="0 0 36 36" fill="none"><path d="M5 24 C10 10, 22 6, 30 14 L25 24 Z" fill="#dc2626"/><rect x="3" y="22" width="24" height="5" rx="2.5" fill="#f3f4f6"/><circle cx="31" cy="15" r="3.2" fill="#f3f4f6"/></svg>`,
    pumpkin: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 7 C19 4, 21 4, 22 6" stroke="#4ade80" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="18" cy="20" rx="11" ry="9" fill="#ea580c"/><ellipse cx="18" cy="20" rx="6" ry="9" fill="#f97316"/><polygon points="13,18 16,18 14.5,15.5" fill="#08090c"/><polygon points="20,18 23,18 21.5,15.5" fill="#08090c"/><path d="M13 23 Q18 26 23 23" stroke="#08090c" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    crown: `<svg viewBox="0 0 36 36" fill="none"><path d="M6 25 L4 12 L12 18 L18 8 L24 18 L32 12 L30 25 Z" fill="#fbbf24" stroke="#fde68a" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    bear: `<svg viewBox="0 0 36 36" fill="none"><circle cx="10" cy="11" r="4.5" fill="#92542b"/><circle cx="26" cy="11" r="4.5" fill="#92542b"/><circle cx="10" cy="11" r="2.2" fill="#d99b66"/><circle cx="26" cy="11" r="2.2" fill="#d99b66"/><circle cx="18" cy="19" r="10.5" fill="#a86434"/><ellipse cx="18" cy="22.5" rx="4.6" ry="3.6" fill="#e5b887"/><circle cx="14.2" cy="17.2" r="1.3" fill="#08090c"/><circle cx="21.8" cy="17.2" r="1.3" fill="#08090c"/><ellipse cx="18" cy="21" rx="1.8" ry="1.2" fill="#08090c"/></svg>`,
    cat: `<svg viewBox="0 0 36 36" fill="none"><polygon points="8,16 10,7 16,13" fill="#a855f7"/><polygon points="28,16 26,7 20,13" fill="#a855f7"/><ellipse cx="18" cy="21" rx="10" ry="8.5" fill="#c084fc"/><circle cx="14.5" cy="20" r="1.3" fill="#08090c"/><circle cx="21.5" cy="20" r="1.3" fill="#08090c"/><polygon points="16.5,22.5 19.5,22.5 18,24.2" fill="#08090c"/></svg>`
  };

  function detectSeason() {
    const params = new URLSearchParams(window.location.search);
    const forced = params.get('motyw');
    if (forced && THEMES[forced]) return forced;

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

  function applySeason() {
    const season = detectSeason();
    if (!season) return;

    const cfg = THEMES[season];
    document.documentElement.setAttribute('data-season', season);

    const header = document.querySelector('.site-header');
    if (header && cfg.pl && !header.querySelector('.season-pill')) {
      const pill = document.createElement('div');
      pill.className = 'season-pill';
      pill.dataset.pl = cfg.pl;
      pill.dataset.en = cfg.en;
      const lang = localStorage.getItem('mecepy_lang') || 'pl';
      pill.textContent = lang === 'en' ? cfg.en : cfg.pl;
      header.appendChild(pill);
    }

    const title = document.querySelector('.site-title');
    if (title && cfg.deco && DECOS[cfg.deco] && !title.querySelector('.season-title-deco')) {
      const deco = document.createElement('span');
      deco.className = 'season-title-deco';
      deco.setAttribute('aria-hidden', 'true');
      deco.innerHTML = DECOS[cfg.deco];
      title.appendChild(deco);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applySeason);
  } else {
    applySeason();
  }
})();
