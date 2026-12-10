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
    if (getDayOfYear(now) ===
