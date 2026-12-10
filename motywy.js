(function () {
  if (window.__MECEPY_THEMES_LOADED__) return;
  window.__MECEPY_THEMES_LOADED__ = true;

  const STORAGE_KEY = 'mecepy_manual_season';

  // Podpięcie /motywy.css jeśli ładowane z podstron / innych repozytoriów
  if (!document.querySelector('link[href*="motywy.css"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/motywy.css?v=7';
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

  function notifyToast(msg) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._seasonToastT);
    el._seasonToastT = setTimeout(() => el.classList.remove('show'), 2800);
  }

  // === 2. KONFIGURACJA 33 ROZBUDOWANYCH MOTYWÓW ===
  const THEMES = {
    swieta: { pl: 'Wesołych Świąt', en: 'Merry Christmas', color: '#f87171', effect: 'snow', deco: 'santaHat', headerFx: 'lights', badge: 'Święta' },
    sylwester: { pl: 'Szczęśliwego Nowego Roku', en: 'Happy New Year', color: '#fbbf24', effect: 'fireworks', deco: 'champagne', headerFx: 'goldLine', countdown: true, badge: 'Live' },
    'trzech-kroli': { pl: 'Święto Trzech Króli', en: 'Epiphany', color: '#fcd34d', effect: 'sparkles', deco: 'crown', headerFx: 'mysticStars' },
    'dzien-babci-dziadka': { pl: 'Dzień Babci i Dziadka', en: "Grandparents' Day", color: '#fbbf24', effect: 'sparkles', deco: 'flower', headerFx: 'cozyFrame' },
    'dzien-pizzy': { pl: 'Międzynarodowy Dzień Pizzy', en: 'International Pizza Day', color: '#fb923c', effect: 'triangles', deco: 'pizza', headerFx: 'pizzaLine' },
    walentynki: { pl: 'Walentynki', en: "Valentine's Day", color: '#fb7185', effect: 'hearts', deco: 'heart', headerFx: 'roseLine', overlay: true },
    'dzien-kota': { pl: 'Światowy Dzień Kota', en: 'World Cat Day', color: '#c084fc', effect: 'paws', deco: 'cat', headerFx: 'catEyes' },
    'tlusty-czwartek': { pl: 'Tłusty Czwartek', en: 'Fat Thursday', color: '#f59e0b', effect: 'sugar', deco: 'donut', headerFx: 'glazeLine' },
    'dzien-kobiet': { pl: 'Dzień Kobiet', en: "Women's Day", color: '#f472b6', effect: 'petals', deco: 'tulip', headerFx: 'roseLine' },
    'dzien-mezczyzn': { pl: 'Dzień Mężczyzn', en: "Men's Day", color: '#60a5fa', effect: 'diamonds', deco: 'bowtie', headerFx: 'steelLine' },
    'dzien-pi': { pl: 'Dzień Liczby Pi • 3.14159', en: 'Pi Day • 3.14159', color: '#38bdf8', effect: 'pi', deco: 'pi', headerFx: 'blueprint' },
    wiosna: { pl: 'Pierwszy dzień wiosny', en: 'First day of spring', color: '#4ade80', effect: 'petals', deco: 'sprout', headerFx: 'springLine' },
    'prima-aprilis': { pl: 'Właściciel: Wojciech • Kliknij po pieczątkę', en: 'Owner: Wojciech • Click for stamp', color: '#fbbf24', effect: 'wojciech', deco: 'mustache', headerFx: 'wojciechBanner', wojciechMode: true, aprilJoke: true, badge: 'Wojciech' },
    wielkanoc: { pl: 'Wesołego Alleluja', en: 'Happy Easter', color: '#fde047', effect: 'easter', deco: 'egg', headerFx: 'easterLine' },
    'dzien-ziemi': { pl: 'Międzynarodowy Dzień Ziemi', en: 'Earth Day', color: '#34d399', effect: 'fireflies', deco: 'earth', headerFx: 'aurora' },
    majowka: { pl: 'Majówka', en: 'May Holiday', color: '#ef4444', effect: 'embers', deco: 'flag', headerFx: 'plRibbon' },
    'star-wars': { pl: 'May the 4th Be With You', en: 'May the 4th Be With You', color: '#38bdf8', effect: 'hyperspace', deco: 'starwars', headerFx: 'saber' },
    'dzien-matki': { pl: 'Dzień Matki', en: "Mother's Day", color: '#f472b6', effect: 'hearts', deco: 'tulip', headerFx: 'roseLine' },
    'dzien-dziecka': { pl: 'Dzień Dziecka', en: "Children's Day", color: '#38bdf8', effect: 'balloons', deco: 'balloon', headerFx: 'rainbowLine' },
    lato: { pl: 'Pierwszy dzień lata', en: 'First day of summer', color: '#f59e0b', effect: 'fireflies', deco: 'sun', headerFx: 'sunGlow' },
    'dzien-ojca': { pl: 'Dzień Ojca', en: "Father's Day", color: '#60a5fa', effect: 'sparkles', deco: 'trophy', headerFx: 'goldLine' },
    perseidy: { pl: 'Noc Perseidów', en: 'Perseids Night', color: '#818cf8', effect: 'meteors', deco: 'shootingStar', headerFx: 'mysticStars', overlay: true },
    urodziny: { pl: 'Dziś Mecepy ma urodziny! • Kliknij po konfetti', en: "It's Mecepy's birthday! • Click for confetti", color: '#fbbf24', effect: 'balloonsConfetti', deco: 'crown', headerFx: 'bunting', birthdayBurst: true, badge: '27.08' },
    'dzien-gracza': { pl: 'Dzień Gier Wideo', en: 'Video Games Day', color: '#22d3ee', effect: 'pixels', deco: 'gamepad', headerFx: 'pixelGrid', overlay: true },
    programista: { pl: 'Dzień Programisty • 0x100', en: "Programmers' Day • 0x100", color: '#22c55e', effect: 'binary', deco: 'code', headerFx: 'codeCorner', overlay: true, termCursor: true },
    jesien: { pl: 'Pierwszy dzień jesieni', en: 'First day of autumn', color: '#fb923c', effect: 'leaves', deco: 'leaf', headerFx: 'autumnLine', overlay: true },
    'dzien-chlopaka': { pl: 'Dzień Chłopaka', en: "Boy's Day", color: '#38bdf8', effect: 'sparks', deco: 'bolt', headerFx: 'electricLine' },
    'dzien-kawy': { pl: 'Międzynarodowy Dzień Kawy', en: 'International Coffee Day', color: '#d97706', effect: 'steam', deco: 'coffee', headerFx: 'cozyFrame' },
    halloween: { pl: 'Halloween', en: 'Halloween', color: '#f97316', effect: 'halloween', deco: 'pumpkin', headerFx: 'cobwebs', overlay: true },
    niepodleglosc: { pl: 'Święto Niepodległości', en: 'Independence Day', color: '#ef4444', effect: 'plSparks', deco: 'cockade', headerFx: 'plRibbon' },
    'dzien-misia': { pl: 'Światowy Dzień Pluszowego Misia', en: 'Teddy Bear Day', color: '#e09f5a', effect: 'paws', deco: 'bear', headerFx: 'cozyFrame', badge: 'Miś' },
    andrzejki: { pl: 'Andrzejki', en: "St. Andrew's Day", color: '#a78bfa', effect: 'mystic', deco: 'moonKey', headerFx: 'mysticStars', overlay: true },
    'piatek-13': { pl: 'Piątek trzynastego', en: 'Friday the 13th', color: '#dc2626', effect: 'crimson', deco: 'friday13', headerFx: 'crackCorner', overlay: true }
  };

  // Minimalistyczne ikonki SVG na narożnik tytułu
  const DECOS = {
    santaHat: `<svg viewBox="0 0 36 36" fill="none"><path d="M5 24 C10 10, 22 6, 30 14 L25 24 Z" fill="#dc2626"/><rect x="3" y="22" width="24" height="5" rx="2.5" fill="#f3f4f6"/><circle cx="31" cy="15" r="3.2" fill="#f3f4f6"/></svg>`,
    champagne: `<svg viewBox="0 0 36 36" fill="none"><path d="M13 6 H23 L21 18 C20.6 20.5 15.4 20.5 15 18 Z" fill="#fbbf24" stroke="#fef3c7" stroke-width="1.3"/><line x1="18" y1="20" x2="18" y2="29" stroke="#fde68a" stroke-width="2"/><line x1="13" y1="29" x2="23" y2="29" stroke="#fde68a" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="4" r="1.3" fill="#fef3c7"/><circle cx="21" cy="3" r="1.1" fill="#fbbf24"/></svg>`,
    pumpkin: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 7 C19 4, 21 4, 22 6" stroke="#4ade80" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="18" cy="20" rx="11" ry="9" fill="#ea580c"/><ellipse cx="18" cy="20" rx="6" ry="9" fill="#f97316"/><polygon points="13,18 16,18 14.5,15.5" fill="#08090c"/><polygon points="20,18 23,18 21.5,15.5" fill="#08090c"/><path d="M13 23 Q18 26 23 23" stroke="#08090c" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    crown: `<svg viewBox="0 0 36 36" fill="none"><path d="M6 25 L4 12 L12 18 L18 8 L24 18 L32 12 L30 25 Z" fill="#fbbf24" stroke="#fde68a" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    bear: `<svg viewBox="0 0 36 36" fill="none"><circle cx="10" cy="11" r="4.5" fill="#92542b"/><circle cx="26" cy="11" r="4.5" fill="#92542b"/><circle cx="10" cy="11" r="2.2" fill="#d99b66"/><circle cx="26" cy="11" r="2.2" fill="#d99b66"/><circle cx="18" cy="19" r="10.5" fill="#a86434"/><ellipse cx="18" cy="22.5" rx="4.6" ry="3.6" fill="#e5b887"/><circle cx="14.2" cy="17.2" r="1.3" fill="#08090c"/><circle cx="21.8" cy="17.2" r="1.3" fill="#08090c"/><ellipse cx="18" cy="21" rx="1.8" ry="1.2" fill="#08090c"/></svg>`,
    cat: `<svg viewBox="0 0 36 36" fill="none"><polygon points="8,16 10,7 16,13" fill="#a855f7"/><polygon points="28,16 26,7 20,13" fill="#a855f7"/><ellipse cx="18" cy="21" rx="10" ry="8.5" fill="#c084fc"/><circle cx="14.5" cy="20" r="1.3" fill="#08090c"/><circle cx="21.5" cy="20" r="1.3" fill="#08090c"/><polygon points="16.5,22.5 19.5,22.5 18,24.2" fill="#08090c"/></svg>`,
    egg: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 5 C12 5, 8 14, 8 21 C8 27, 12.5 31, 18 31 C23.5 31, 28 27, 28 21 C28 14, 24 5, 18 5 Z" fill="#fde047"/><path d="M9 19 L13 16 L18 19 L23 16 L27 19" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 24 Q18 27 26 24" stroke="#ec4899" stroke-width="2" stroke-linecap="round"/></svg>`,
    gamepad: `<svg viewBox="0 0 36 36" fill="none"><rect x="4" y="10" width="28" height="16" rx="7" fill="#111827" stroke="#22d3ee" stroke-width="2"/><path d="M10 18 H16 M13 15 V21" stroke="#f3f4f6" stroke-width="2" stroke-linecap="round"/><circle cx="23" cy="16.5" r="1.5" fill="#e879f9"/><circle cx="26" cy="19.5" r="1.5" fill="#22d3ee"/></svg>`,
    mustache: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 19 C15 14, 9 14, 5 19 C8 24, 15 24, 18 20.5 C21 24, 28 24, 31 19 C27 14, 21 14, 18 19 Z" fill="#fbbf24" stroke="#fef3c7" stroke-width="1"/></svg>`,
    pizza: `<svg viewBox="0 0 36 36" fill="none"><path d="M7 9 Q18 4 29 9 L18 31 Z" fill="#f59e0b"/><path d="M6 10 Q18 5 30 10" stroke="#b45309" stroke-width="3.2" stroke-linecap="round"/><circle cx="16" cy="15" r="2.2" fill="#dc2626"/><circle cx="21" cy="18" r="2" fill="#dc2626"/><circle cx="17" cy="23" r="1.8" fill="#dc2626"/></svg>`,
    heart: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 29 C18 29 6 21.5 6 13.5 C6 9.5 9.2 7 12.8 7 C15.2 7 17 8.4 18 10.2 C19 8.4 20.8 7 23.2 7 C26.8 7 30 9.5 30 13.5 C30 21.5 18 29 18 29 Z" fill="#fb7185"/></svg>`,
    donut: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="12" fill="#d97706"/><path d="M7 18 C7 11 12 6 18 6 C24 6 29 11 29 18 C27 20 24 17 21 19 C18 21 15 17 12 19 C9 20 7 18 7 18 Z" fill="#f472b6"/><circle cx="18" cy="18" r="4.2" fill="#08090c"/><circle cx="13" cy="11" r="1.1" fill="#fde047"/><circle cx="23" cy="12" r="1.1" fill="#38bdf8"/><circle cx="18" cy="9" r="1.1" fill="#f3f4f6"/></svg>`,
    tulip: `<svg viewBox="0 0 36 36" fill="none"><line x1="18" y1="20" x2="18" y2="31" stroke="#4ade80" stroke-width="2.4" stroke-linecap="round"/><path d="M18 27 Q12 25 11 21" stroke="#4ade80" stroke-width="2" stroke-linecap="round"/><path d="M11 10 C11 18 14 21 18 21 C22 21 25 18 25 10 L21 14 L18 8 L15 14 Z" fill="#f472b6"/></svg>`,
    bowtie: `<svg viewBox="0 0 36 36" fill="none"><polygon points="6,11 17,18 6,25" fill="#60a5fa"/><polygon points="30,11 19,18 30,25" fill="#60a5fa"/><rect x="15.5" y="14.5" width="5" height="7" rx="1.5" fill="#93c5fd"/></svg>`,
    pi: `<svg viewBox="0 0 36 36" fill="none"><path d="M7 12 H29 M14 12 V27 M23 12 V24 C23 26.5 25 27.5 27.5 26.5" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    sprout: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 30 V16" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round"/><path d="M18 18 C18 11 11 8 7 11 C7 17 12 20 18 18 Z" fill="#4ade80"/><path d="M18 15 C18 9 25 6 29 9 C29 15 24 18 18 15 Z" fill="#86efac"/></svg>`,
    earth: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="11" fill="#0284c7" stroke="#38bdf8" stroke-width="1.4"/><path d="M12 13 Q16 11 19 14 Q22 17 17 20 Q13 21 12 13 Z" fill="#34d399"/><path d="M21 20 Q25 19 26 23 Q23 26 20 24 Z" fill="#34d399"/></svg>`,
    flag: `<svg viewBox="0 0 36 36" fill="none"><line x1="9" y1="7" x2="9" y2="30" stroke="#a1a6b3" stroke-width="2" stroke-linecap="round"/><rect x="10" y="8" width="18" height="6.5" fill="#f3f4f6"/><rect x="10" y="14.5" width="18" height="6.5" fill="#ef4444"/></svg>`,
    starwars: `<svg viewBox="0 0 36 36" fill="none"><line x1="8" y1="28" x2="28" y2="8" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/><line x1="28" y1="28" x2="8" y2="8" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/><line x1="8" y1="28" x2="12" y2="24" stroke="#9ca3af" stroke-width="4" stroke-linecap="round"/><line x1="28" y1="28" x2="24" y2="24" stroke="#9ca3af" stroke-width="4" stroke-linecap="round"/></svg>`,
    balloon: `<svg viewBox="0 0 36 36" fill="none"><ellipse cx="18" cy="14" rx="9" ry="10.5" fill="#38bdf8"/><path d="M18 24.5 Q16 28 19 31" stroke="#a1a6b3" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="14.5" cy="10.5" rx="2" ry="3.2" fill="rgba(255,255,255,0.45)" transform="rotate(-20 14.5 10.5)"/></svg>`,
    sun: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="7" fill="#fbbf24"/><path d="M18 4 V8 M18 28 V32 M4 18 H8 M28 18 H32 M8.2 8.2 L11 11 M25 25 L27.8 27.8 M27.8 8.2 L25 11 M11 25 L8.2 27.8" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    trophy: `<svg viewBox="0 0 36 36" fill="none"><path d="M11 8 H25 V16 C25 20 22 23 18 23 C14 23 11 20 11 16 Z" fill="#fbbf24"/><path d="M11 10 H7 C7 15 9 17 11 17 M25 10 H29 C29 15 27 17 25 17" stroke="#fbbf24" stroke-width="2"/><line x1="18" y1="23" x2="18" y2="28" stroke="#fbbf24" stroke-width="2.4"/><line x1="12" y1="29" x2="24" y2="29" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    shootingStar: `<svg viewBox="0 0 36 36" fill="none"><line x1="6" y1="28" x2="22" y2="12" stroke="#818cf8" stroke-width="2.4" stroke-linecap="round"/><polygon points="24,6 25.8,10.2 30,11 26.8,13.8 27.6,18 24,15.8 20.4,18 21.2,13.8 18,11 22.2,10.2" fill="#e0e7ff"/></svg>`,
    code: `<svg viewBox="0 0 36 36" fill="none"><polyline points="13,11 6,18 13,25" stroke="#22c55e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><polyline points="23,11 30,18 23,25" stroke="#22c55e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><line x1="20" y1="9" x2="16" y2="27" stroke="#86efac" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    leaf: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 6 L21 13 L28 11 L24 18 L29 22 L21 24 L18 29 L15 24 L7 22 L12 18 L8 11 L15 13 Z" fill="#fb923c"/><line x1="18" y1="16" x2="18" y2="32" stroke="#b45309" stroke-width="2" stroke-linecap="round"/></svg>`,
    bolt: `<svg viewBox="0 0 36 36" fill="none"><polygon points="20,5 9,20 17,20 15,31 27,16 19,16" fill="#38bdf8" stroke="#bae6fd" stroke-width="1" stroke-linejoin="round"/></svg>`,
    coffee: `<svg viewBox="0 0 36 36" fill="none"><path d="M9 14 H24 V23 C24 26.5 21 29 16.5 29 C12 29 9 26.5 9 23 Z" fill="#b45309" stroke="#f59e0b" stroke-width="1.5"/><path d="M24 16 H27 C29 16 29.5 22 27 22 H24" stroke="#f59e0b" stroke-width="2"/><path d="M13 10 Q14 7 13 5 M19 10 Q20 7 19 5" stroke="#fde68a" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    cockade: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="11" fill="#ef4444"/><circle cx="18" cy="18" r="6.5" fill="#f3f4f6"/><circle cx="18" cy="18" r="2.5" fill="#ef4444"/></svg>`,
    flower: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="11" r="4.5" fill="#fbbf24"/><circle cx="24.5" cy="15.5" r="4.5" fill="#fbbf24"/><circle cx="22" cy="23" r="4.5" fill="#fbbf24"/><circle cx="14" cy="23" r="4.5" fill="#fbbf24"/><circle cx="11.5" cy="15.5" r="4.5" fill="#fbbf24"/><circle cx="18" cy="17.5" r="4" fill="#f59e0b"/></svg>`,
    moonKey: `<svg viewBox="0 0 36 36" fill="none"><path d="M22 7 C15 7 10 12 10 18.5 C10 25 15 29.5 22 29.5 C18 27 16.5 23 16.5 18.5 C16.5 14 18 10 22 7 Z" fill="#a78bfa"/><circle cx="25" cy="14" r="2" fill="#fde047"/><circle cx="23" cy="21" r="1.2" fill="#e9d5ff"/></svg>`,
    friday13: `<svg viewBox="0 0 36 36" fill="none"><rect x="6" y="7" width="24" height="22" rx="5" fill="#1f090c" stroke="#dc2626" stroke-width="2"/><text x="18" y="23" text-anchor="middle" fill="#ef4444" font-family="ui-monospace,monospace" font-weight="700" font-size="14">13</text></svg>`
  };

  // Dodatkowe dekoracje SVG do wnętrza nagłówka
  const HEADER_FX = {
    lights: () => `
      <svg class="season-lights" viewBox="0 0 600 32" preserveAspectRatio="none" fill="none">
        <path d="M0,4 Q75,18 150,6 T300,6 T450,6 T600,4" stroke="rgba(255,255,255,0.16)" stroke-width="1.2"/>
        <circle class="season-bulb" cx="42" cy="11" r="3.2" fill="#f87171" style="color:#f87171"/>
        <circle class="season-bulb" cx="108" cy="12" r="3.2" fill="#fbbf24" style="color:#fbbf24"/>
        <circle class="season-bulb" cx="178" cy="9" r="3.2" fill="#34d399" style="color:#34d399"/>
        <circle class="season-bulb" cx="246" cy="13" r="3.2" fill="#60a5fa" style="color:#60a5fa"/>
        <circle class="season-bulb" cx="316" cy="9" r="3.2" fill="#f87171" style="color:#f87171"/>
        <circle class="season-bulb" cx="386" cy="13" r="3.2" fill="#fbbf24" style="color:#fbbf24"/>
        <circle class="season-bulb" cx="456" cy="9" r="3.2" fill="#34d399" style="color:#34d399"/>
        <circle class="season-bulb" cx="526" cy="12" r="3.2" fill="#f87171" style="color:#f87171"/>
        <circle class="season-bulb" cx="574" cy="8" r="3" fill="#fbbf24" style="color:#fbbf24"/>
      </svg>`,
    cobwebs: () => {
      const web = `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1">
        <line x1="0" y1="0" x2="78" y2="8"/><line x1="0" y1="0" x2="66" y2="36"/><line x1="0" y1="0" x2="40" y2="66"/><line x1="0" y1="0" x2="10" y2="78"/>
        <path d="M22,2 Q19,11 16,14 Q11,19 3,22"/><path d="M44,4 Q38,20 31,27 Q20,38 6,44"/><path d="M66,7 Q56,30 45,42 Q30,56 9,66"/>
      </svg>`;
      return `<span class="season-cobweb left">${web}</span><span class="season-cobweb right">${web}</span>`;
    },
    bunting: () => `
      <svg class="season-bunting" viewBox="0 0 600 28" preserveAspectRatio="none" fill="none">
        <path d="M0,2 Q150,14 300,4 T600,2" stroke="rgba(251,191,36,0.3)" stroke-width="1"/>
        <polygon points="18,4 38,6 27,20" fill="rgba(251,191,36,0.55)"/>
        <polygon points="56,7 76,9 65,22" fill="rgba(167,139,250,0.55)"/>
        <polygon points="94,9 114,10 104,23" fill="rgba(96,165,250,0.5)"/>
        <polygon points="486,10 506,9 496,23" fill="rgba(96,165,250,0.5)"/>
        <polygon points="524,9 544,7 535,22" fill="rgba(167,139,250,0.55)"/>
        <polygon points="562,6 582,4 573,20" fill="rgba(251,191,36,0.55)"/>
      </svg>`,
    saber: () => `<span class="season-saber"></span>`,
    wojciechBanner: () => `<div class="season-wojciech-ribbon">OFICJALNA STRONA WOJCIECHA • WŁAŚCICIEL: WOJCIECH</div>`,
    plRibbon: () => `<span class="season-pl-ribbon"></span>`,
    cozyFrame: () => `<span class="season-cozy-frame"></span>`,
    aurora: () => `<span class="season-aurora"></span>`,
    sunGlow: () => `<span class="season-sun-arc"></span>`,
    codeCorner: () => `<span class="season-corner-tag">&lt;/&gt; 0x100</span>`,
    blueprint: () => `<span class="season-grid-bg" style="--grid-c1:rgba(56,189,248,0.06);--grid-c2:rgba(56,189,248,0.06);"></span>`,
    pixelGrid: () => `<span class="season-grid-bg" style="--grid-c1:rgba(34,211,238,0.055);--grid-c2:rgba(232,121,249,0.055);"></span>`,
    catEyes: () => `
      <svg class="season-cat-eyes" viewBox="0 0 40 16" fill="none">
        <path d="M2 8 Q9 2 16 8 Q9 14 2 8 Z" fill="#fbbf24"/>
        <ellipse cx="9" cy="8" rx="1.5" ry="4" fill="#08090c"/>
        <path d="M24 8 Q31 2 38 8 Q31 14 24 8 Z" fill="#fbbf24"/>
        <ellipse cx="31" cy="8" rx="1.5" ry="4" fill="#08090c"/>
      </svg>`,
    crackCorner: () => `
      <svg class="season-crack" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.2">
        <polyline points="80,0 62,16 68,28 50,42 54,58"/>
        <polyline points="62,16 42,14 28,24"/>
        <polyline points="68,28 76,46"/>
      </svg>`,
    mysticStars: () => `
      <svg class="season-mystic-stars" viewBox="0 0 600 120" preserveAspectRatio="none" fill="none">
        <circle cx="36" cy="26" r="1.8" fill="#fde68a"/><circle cx="72" cy="54" r="1.2" fill="#c4b5fd"/>
        <circle cx="54" cy="92" r="1.5" fill="#fde68a"/><circle cx="564" cy="28" r="1.8" fill="#fde68a"/>
        <circle cx="526" cy="58" r="1.2" fill="#c4b5fd"/><circle cx="548" cy="94" r="1.5" fill="#fde68a"/>
      </svg>`,
    goldLine: () => `<span class="season-top-line" style="background:linear-gradient(90deg,transparent,rgba(253,224,71,0.85),transparent);"></span>`,
    roseLine: () => `<span class="season-top-line" style="background:linear-gradient(90deg,transparent,rgba(244,114,182,0.8),transparent);"></span>`,
    steelLine: () => `<span class="season-top-line" style="background:linear-gradient(90deg,transparent,rgba(96,165,250,0.8),transparent);"></span>`,
    springLine: () => `<span class="season-top-line" style="background:linear-gradient(90deg,transparent,#4ade80,#f9a8d4,transparent);"></span>`,
    easterLine: () => `<span class="season-top-line" style="background:linear-gradient(90deg,transparent,#fde047 30%,#86efac 55%,#f9a8d4 78%,transparent);"></span>`,
    rainbowLine: () => `<span class="season-top-line" style="background:linear-gradient(90deg,#38bdf8,#a78bfa,#f472b6,#fbbf24,#34d399);"></span>`,
    pizzaLine: () => `<span class="season-top-line" style="background:repeating-linear-gradient(90deg,#ef4444 0 18px,#fbbf24 18px 36px);opacity:0.65;"></span>`,
    glazeLine: () => `<span class="season-top-line" style="background:linear-gradient(90deg,transparent,#f59e0b 25%,#f472b6 50%,#fbbf24 75%,transparent);"></span>`,
    autumnLine: () => `<span class="season-top-line" style="background:linear-gradient(90deg,transparent,#ea580c,#fbbf24,#b45309,transparent);"></span>`,
    electricLine: () => `<span class="season-top-line" style="background:linear-gradient(90deg,transparent,#38bdf8,#bae6fd,#38bdf8,transparent);box-shadow:0 0 10px rgba(56,189,248,0.65);"></span>`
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

  // === 4. PRZEJĘCIE STRONY PRZEZ WOJCIECHA (PRIMA APRILIS) Z PEŁNYM PRZYWRACANIEM ===
  let wojciechRestores = [];

  function saveAndSwapEl(el, newPL, newEN) {
    if (!el) return;
    const lang = localStorage.getItem('mecepy_lang') || 'pl';
    const hasPl = el.hasAttribute('data-pl');
    const hasEn = el.hasAttribute('data-en');
    const origPl = hasPl ? el.getAttribute('data-pl') : null;
    const origEn = hasEn ? el.getAttribute('data-en') : null;
    const origText = el.textContent;

    wojciechRestores.push(() => {
      if (hasPl) el.setAttribute('data-pl', origPl);
      if (hasEn) el.setAttribute('data-en', origEn);
      el.textContent = origText;
    });

    if (hasPl) el.setAttribute('data-pl', newPL);
    if (hasEn) el.setAttribute('data-en', newEN || newPL);
    el.textContent = lang === 'en' ? (newEN || newPL) : newPL;
  }

  function restoreWojciechTakeover() {
    for (let i = wojciechRestores.length - 1; i >= 0; i--) {
      try { wojciechRestores[i](); } catch (e) {}
    }
    wojciechRestores = [];
  }

  function applyWojciechTakeover() {
    restoreWojciechTakeover();

    // 1. Tytuł karty przeglądarki
    const origDocTitle = document.title;
    wojciechRestores.push(() => { document.title = origDocTitle; });
    if (/mecepy/i.test(origDocTitle)) {
      document.title = origDocTitle.replace(/mecepy/gi, 'WOJCIECH');
    } else {
      document.title = `${origDocTitle} — WOJCIECH`;
    }

    // 2. Główny nagłówek (tytuł + podtytuł)
    const { title } = findTargets();
    if (title) {
      const origTxt = title.textContent;
      wojciechRestores.push(() => { title.textContent = origTxt; });
      if (/mecepy/i.test(origTxt)) {
        title.textContent = origTxt.replace(/mecepy/gi, 'WOJCIECH');
      } else {
        title.textContent = `${origTxt.trim()} WOJCIECHA`;
      }
    }

    const subtitle = document.querySelector('.site-subtitle, .page-subtitle');
    if (subtitle) {
      saveAndSwapEl(
        subtitle,
        'Oficjalna strona Wojciecha. Projekty Wojciecha, narzędzia Wojciecha i genialne pomysły Wojciecha w jednym miejscu.',
        "Wojciech's official website. Wojciech's projects, Wojciech's tools, and Wojciech's brilliant ideas in one place."
      );
    }

    // 3. Kafelki statusu, nagłówki sekcji i nawigacja
    const exactSwaps = {
      'Czas lokalny': ['Czas Wojciecha', "Wojciech's time"],
      'Local time': ['Czas Wojciecha', "Wojciech's time"],
      'Statystyki': ['Fani Wojciecha', "Wojciech's fans"],
      'Statistics': ['Fani Wojciecha', "Wojciech's fans"],
      'Odwiedziny strony': ['Wizyty u Wojciecha', "Visits to Wojciech"],
      'Page visits': ['Wizyty u Wojciecha', "Visits to Wojciech"],
      'Projekty': ['Projekty Wojciecha', "Wojciech's Projects"],
      'Projects': ['Projekty Wojciecha', "Wojciech's Projects"],
      'Informacje': ['O Wojciechu', 'About Wojciech'],
      'Information': ['O Wojciechu', 'About Wojciech'],
      'O mnie': ['O Wojciechu', 'About Wojciech'],
      'About me': ['O Wojciechu', 'About Wojciech'],
      'Media społecznościowe': ['Sociale Wojciecha', "Wojciech's Socials"],
      'Social media': ['Sociale Wojciecha', "Wojciech's Socials"],
      'Portfolio': ['Dzieła Wojciecha', "Wojciech's Masterpieces"],
      'Krótko o tym, co kręci mnie najbardziej i jak działam': [
        'Wszystko, co powinieneś wiedzieć o Wojciechu i potędze Wojciecha',
        'Everything you need to know about Wojciech'
      ],
      'Instagram jako główny kontakt oraz pozostałe profile': [
        'Napisz bezpośrednio do Wojciecha (Wojciech zawsze odpisuje)',
        'Contact Wojciech directly on his profiles'
      ]
    };

    document.querySelectorAll('.widget-label, .widget-sub, .panel-label, .nav-card-title, .nav-card-sub').forEach((el) => {
      if (el.closest('#seasonPickerBackdrop')) return;
      const key = (el.getAttribute('data-pl') || el.textContent || '').trim();
      if (exactSwaps[key]) {
        saveAndSwapEl(el, exactSwaps[key][0], exactSwaps[key][1]);
      }
    });

    // 4. Stopka
    const footerSpan = document.querySelector('.footer-inner span');
    if (footerSpan) {
      saveAndSwapEl(
        footerSpan,
        '© 2026 Wojciech • Wszelkie prawa należą wyłącznie do Wojciecha. Kopiowanie jakichkolwiek treści bez osobistej zgody Wojciecha surowo zabronione przez Wojciecha.',
        '© 2026 Wojciech • All rights belong exclusively to Wojciech. Copying anything without Wojciech’s personal approval is strictly prohibited.'
      );
    }

    // 5. Pozostałe teksty na stronie zawierające "Mecepy"
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent) continue;
      if (parent.closest('#seasonPickerBackdrop, script, style, .season-injected')) continue;
      if (/mecepy/i.test(node.nodeValue)) textNodes.push(node);
    }
    textNodes.forEach((tn) => {
      const orig = tn.nodeValue;
      wojciechRestores.push(() => { tn.nodeValue = orig; });
      tn.nodeValue = orig
        .replace(/MECEPY/g, 'WOJCIECH')
        .replace(/Mecepy/g, 'Wojciech')
        .replace(/mecepy/gi, 'wojciech');
    });
  }

  // === 5. EFEKTY CZĄSTECZEK W TLE ===
  let effectRafId = null;
  let effectResizeHandler = null;
  let triggerExtraBurst = null;

  function stopEffect() {
    if (effectRafId !== null) {
      cancelAnimationFrame(effectRafId);
      effectRafId = null;
    }
    if (effectResizeHandler) {
      window.removeEventListener('resize', effectResizeHandler);
      effectResizeHandler = null;
    }
    triggerExtraBurst = null;
    const existing = document.getElementById('seasonCanvas');
    if (existing) existing.remove();
  }

  function drawVectorHeart(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(-size, -size * 0.4, -size * 0.5, -size * 1.25, 0, -size * 0.45);
    ctx.bezierCurveTo(size * 0.5, -size * 1.25, size, -size * 0.4, 0, size * 0.3);
    ctx.fill();
    ctx.restore();
  }

  function drawVectorPaw(ctx, x, y, size, rot, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, size * 0.25, size * 0.65, size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const toes = [[-size * 0.65, -size * 0.35], [0, -size * 0.6], [size * 0.65, -size * 0.35]];
    for (const [tx, ty] of toes) {
      ctx.beginPath();
      ctx.arc(tx, ty, size * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawVectorBat(ctx, x, y, size, flap, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    const wingY = Math.sin(flap) * size * 0.45;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-size * 0.6, -size * 0.7 + wingY, -size * 1.4, wingY);
    ctx.quadraticCurveTo(-size * 0.7, size * 0.25, -size * 0.3, size * 0.15);
    ctx.lineTo(0, size * 0.32);
    ctx.lineTo(size * 0.3, size * 0.15);
    ctx.quadraticCurveTo(size * 0.7, size * 0.25, size * 1.4, wingY);
    ctx.quadraticCurveTo(size * 0.6, -size * 0.7 + wingY, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  function drawBalloon(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y + size * 1.15);
    ctx.quadraticCurveTo(x - 4, y + size * 2, x + 2, y + size * 2.7);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, size * 0.85, size * 1.12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.ellipse(x - size * 0.28, y - size * 0.35, size * 0.18, size * 0.34, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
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
    let extras = [];

    const PI_CHARS = ['π', '3.14', '∞', '∑', '159'];
    const WOJ_TEXTS = ['WOJCIECH', '100% WOJCIECH', '© WOJCIECH', 'SZEF WOJCIECH'];

    function initItems() {
      const count =
        type === 'snow' ? 75 :
        type === 'sugar' ? 60 :
        type === 'confetti' || type === 'balloonsConfetti' ? 48 :
        type === 'hyperspace' ? 55 :
        type === 'wojciech' ? 16 :
        type === 'balloons' ? 14 :
        type === 'steam' ? 22 :
        type === 'binary' || type === 'pi' ? 32 :
        36;

      const palette =
        type === 'confetti' || type === 'balloonsConfetti' || type === 'balloons'
          ? ['#fbbf24', '#a78bfa', '#60a5fa', '#34d399', '#f472b6'] :
        type === 'petals' ? ['#fbcfe8', '#f9a8d4', '#86efac'] :
        type === 'leaves' ? ['#fb923c', '#f59e0b', '#ea580c'] :
        type === 'easter' ? ['#fde047', '#86efac', '#f9a8d4'] :
        type === 'pixels' ? ['#22d3ee', '#e879f9', '#818cf8', '#34d399'] :
        type === 'triangles' ? ['#f59e0b', '#fb923c', '#ef4444'] :
        type === 'plSparks' ? ['#ffffff', '#ef4444'] :
        type === 'mystic' ? ['#a78bfa', '#fde68a', '#c084fc'] :
        ['#ffffff'];

      const risingTypes = new Set([
        'halloween', 'crimson', 'embers', 'hearts', 'sparkles',
        'paws', 'pixels', 'balloons', 'steam', 'sparks', 'plSparks', 'mystic', 'diamonds'
      ]);

      items = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: type === 'snow' ? (Math.random() < 0.16 ? Math.random() * 3.2 + 2.4 : Math.random() * 2 + 0.9) :
           type === 'balloons' ? (9 + Math.random() * 7) :
           type === 'steam' ? (10 + Math.random() * 14) :
           (Math.random() * 2.4 + 1.2),
        vx: (Math.random() - 0.5) * 0.7,
        vy: risingTypes.has(type) ? -(Math.random() * 0.8 + 0.3) : (Math.random() * 1.1 + 0.4),
        alpha: Math.random() * 0.55 + 0.22,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)],
        char: type === 'pi' ? PI_CHARS[Math.floor(Math.random() * PI_CHARS.length)] :
              type === 'wojciech' ? WOJ_TEXTS[Math.floor(Math.random() * WOJ_TEXTS.length)] :
              (Math.random() > 0.85 ? '0x' : (Math.random() > 0.5 ? '1' : '0')),
        z: Math.random() * 1 + 0.1
      }));

      extras = [];
      if (type === 'halloween') {
        extras = Array.from({ length: 5 }, () => ({
          x: Math.random() * w,
          y: h * (0.08 + Math.random() * 0.42),
          vx: (Math.random() > 0.5 ? 1 : -1) * (0.7 + Math.random() * 0.9),
          size: 7 + Math.random() * 5,
          flap: Math.random() * Math.PI * 2
        }));
      } else if (type === 'paws') {
        extras = Array.from({ length: 10 }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          vy: -(0.28 + Math.random() * 0.35),
          size: 7 + Math.random() * 5,
          rot: (Math.random() - 0.5) * 0.9,
          phase: Math.random() * Math.PI * 2
        }));
      } else if (type === 'balloonsConfetti') {
        extras = Array.from({ length: 10 }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          vy: -(0.35 + Math.random() * 0.45),
          size: 9 + Math.random() * 6,
          phase: Math.random() * Math.PI * 2,
          color: palette[Math.floor(Math.random() * palette.length)]
        }));
      }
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
      const cx = w * (0.14 + Math.random() * 0.72);
      const cy = h * (0.1 + Math.random() * 0.42);
      const colors = ['251,191,36', '244,114,182', '96,165,250', '167,139,250', '254,243,199'];
      const col = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 34; i++) {
        const ang = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.18;
        const spd = 1.1 + Math.random() * 3.6;
        bursts.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, col, kind: 'fw' });
      }
    }

    function spawnConfettiBurst(cx, cy) {
      const colors = ['#fbbf24', '#a78bfa', '#60a5fa', '#34d399', '#f472b6', '#fde047'];
      for (let i = 0; i < 48; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2 + Math.random() * 6;
        bursts.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 2.2,
          life: 1,
          rot: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)],
          kind: 'cf'
        });
      }
    }

    triggerExtraBurst = (x, y) => spawnConfettiBurst(x ?? w / 2, y ?? h * 0.25);

    function draw() {
      ctx.clearRect(0, 0, w, h);

      if (type === 'fireworks') {
        if (Math.random() < 0.032) spawnFirework();
        for (let i = bursts.length - 1; i >= 0; i--) {
          const p = bursts[i];
          const px = p.x;
          const py = p.y;
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.985;
          p.vy = p.vy * 0.985 + 0.032;
          p.life -= 0.014;
          if (p.life <= 0) { bursts.splice(i, 1); continue; }
          ctx.strokeStyle = `rgba(${p.col}, ${p.life * 0.85})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
        effectRafId = requestAnimationFrame(draw);
        return;
      }

      if (type === 'hyperspace') {
        const cx = w / 2;
        const cy = h / 2;
        for (const s of items) {
          const dx = s.x - cx;
          const dy = s.y - cy;
          s.x += dx * 0.028 * s.z;
          s.y += dy * 0.028 * s.z;
          if (s.x < 0 || s.x > w || s.y < 0 || s.y > h || (Math.abs(dx) < 2 && Math.abs(dy) < 2)) {
            s.x = cx + (Math.random() - 0.5) * w * 0.45;
            s.y = cy + (Math.random() - 0.5) * h * 0.45;
            s.z = Math.random() * 0.9 + 0.2;
          }
          ctx.strokeStyle = `rgba(186, 230, 253, ${s.alpha * 0.55})`;
          ctx.lineWidth = s.r * 0.55;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - dx * 0.055, s.y - dy * 0.055);
          ctx.stroke();
        }
        effectRafId = requestAnimationFrame(draw);
        return;
      }

      if (type === 'meteors') {
        if (Math.random() < 0.068) {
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
          if (m.life <= 0) { bursts.splice(i, 1); continue; }
          ctx.strokeStyle = `rgba(199, 210, 254, ${m.life * 0.8})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x - m.vx * 6, m.y - m.vy * 6);
          ctx.stroke();
        }
        effectRafId = requestAnimationFrame(draw);
        return;
      }

      // Główne cząsteczki
      for (const p of items) {
        p.phase += 0.02;
        p.x += p.vx + Math.sin(p.phase) * 0.35;
        p.y += p.vy;
        p.rot += 0.025;

        const pad = type === 'balloons' || type === 'steam' || type === 'wojciech' ? 50 : 14;
        if (p.y > h + pad) { p.y = -pad; p.x = Math.random() * w; }
        if (p.y < -pad) { p.y = h + pad; p.x = Math.random() * w; }
        if (p.x > w + pad) p.x = -pad;
        if (p.x < -pad) p.x = w + pad;

        if (type === 'snow' || type === 'sugar') {
          ctx.fillStyle = type === 'sugar' ? `rgba(255, 248, 230, ${p.alpha * 0.85})` : `rgba(240, 248, 255, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, type === 'sugar' ? p.r * 0.72 : p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'halloween' || type === 'embers') {
          ctx.fillStyle = `rgba(249, 115, 22, ${p.alpha * 0.85})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'crimson') {
          ctx.fillStyle = `rgba(220, 38, 38, ${p.alpha * 0.82})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.95, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'sparks') {
          ctx.fillStyle = `rgba(56, 189, 248, ${p.alpha * 0.8})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'plSparks' || type === 'mystic') {
          const glow = 0.2 + (Math.sin(p.phase * 2) + 1) * 0.34;
          ctx.globalAlpha = glow;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 1.05, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        } else if (type === 'fireflies' || type === 'sparkles' || type === 'paws') {
          const glow = 0.18 + (Math.sin(p.phase * 2) + 1) * 0.3;
          ctx.fillStyle = type === 'paws' ? `rgba(224, 159, 90, ${glow})` : (type === 'sparkles' ? `rgba(251, 224, 150, ${glow})` : `rgba(251, 191, 36, ${glow})`);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'binary' || type === 'pi') {
          ctx.fillStyle = type === 'pi' ? `rgba(56, 189, 248, ${p.alpha * 0.55})` : `rgba(34, 197, 94, ${p.alpha * 0.6})`;
          ctx.font = '13px ui-monospace, monospace';
          ctx.fillText(p.char, p.x, p.y);
        } else if (type === 'wojciech') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.sin(p.phase) * 0.14);
          ctx.fillStyle = `rgba(251, 191, 36, ${p.alpha * 0.22})`;
          ctx.font = '600 12px Inter, sans-serif';
          ctx.fillText(p.char, 0, 0);
          ctx.restore();
        } else if (type === 'hearts') {
          drawVectorHeart(ctx, p.x, p.y, p.r * 2.4, `rgba(251, 113, 133, ${p.alpha * 0.65})`);
        } else if (type === 'balloons') {
          drawBalloon(ctx, p.x, p.y, p.r, p.color, p.alpha * 0.42);
        } else if (type === 'steam') {
          const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
          grad.addColorStop(0, `rgba(245, 208, 160, ${p.alpha * 0.16})`);
          grad.addColorStop(1, 'rgba(245, 208, 160, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (type === 'pixels') {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha * 0.65;
          const sz = Math.round(p.r * 2.1);
          ctx.fillRect(Math.round(p.x), Math.round(p.y), sz, sz);
          ctx.globalAlpha = 1;
        } else if (type === 'diamonds') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.PI / 4 + p.rot * 0.3);
          ctx.globalAlpha = p.alpha * 0.45;
          ctx.strokeStyle = '#60a5fa';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(-p.r, -p.r, p.r * 2, p.r * 2);
          ctx.restore();
        } else if (type === 'triangles') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha * 0.55;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.r * 1.6);
          ctx.lineTo(p.r * 1.3, p.r * 1.2);
          ctx.lineTo(-p.r * 1.3, p.r * 1.2);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha * 0.78;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1);
          ctx.restore();
        }
      }

      // Dodatkowe obiekty (nietoperze, łapki, balony urodzinowe)
      if (type === 'halloween') {
        for (const b of extras) {
          b.x += b.vx;
          b.flap += 0.14;
          b.y += Math.sin(b.flap * 0.4) * 0.45;
          if (b.x < -30) b.x = w + 30;
          if (b.x > w + 30) b.x = -30;
          drawVectorBat(ctx, b.x, b.y, b.size, b.flap, 'rgba(168, 85, 247, 0.24)');
        }
      } else if (type === 'paws') {
        const pawCol = document.documentElement.getAttribute('data-season') === 'dzien-kota'
          ? 'rgba(192, 132, 252, 0.24)'
          : 'rgba(224, 159, 90, 0.24)';
        for (const pw of extras) {
          pw.phase += 0.015;
          pw.y += pw.vy;
          pw.x += Math.sin(pw.phase) * 0.3;
          if (pw.y < -25) { pw.y = h + 25; pw.x = Math.random() * w; }
          drawVectorPaw(ctx, pw.x, pw.y, pw.size, pw.rot, pawCol);
        }
      } else if (type === 'balloonsConfetti') {
        for (const bl of extras) {
          bl.phase += 0.018;
          bl.y += bl.vy;
          bl.x += Math.sin(bl.phase) * 0.35;
          if (bl.y < -45) { bl.y = h + 45; bl.x = Math.random() * w; }
          drawBalloon(ctx, bl.x, bl.y, bl.size, bl.color, 0.34);
        }
      }

      // Wystrzały konfetti na żądanie
      for (let i = bursts.length - 1; i >= 0; i--) {
        const c = bursts[i];
        if (c.kind !== 'cf') continue;
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.09;
        c.vx *= 0.985;
        c.rot += 0.12;
        c.life -= 0.014;
        if (c.life <= 0) { bursts.splice(i, 1); continue; }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.globalAlpha = c.life;
        ctx.fillStyle = c.color;
        ctx.fillRect(-3.5, -2, 7, 4);
        ctx.restore();
      }

      effectRafId = requestAnimationFrame(draw);
    }

    effectResizeHandler = resize;
    window.addEventListener('resize', resize);
    resize();
    effectRafId = requestAnimationFrame(draw);
  }

  // === 6. AUTOMATYCZNE WYKRYWANIE NAGŁÓWKA I TYTUŁU ===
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

  // === 7. NAKŁADANIE / ZMIANA MOTYWU NA ŻYWO ===
  let seasonTimers = [];

  function cleanupSeasonDOM() {
    seasonTimers.forEach((id) => clearInterval(id));
    seasonTimers = [];
    restoreWojciechTakeover();
    document.querySelectorAll('.season-injected').forEach((el) => el.remove());
    document.querySelectorAll('.season-header-anchor').forEach((el) => el.classList.remove('season-header-anchor'));
    document.querySelectorAll('.season-title-anchor').forEach((el) => {
      el.classList.remove('season-title-anchor', 'april-flip');
    });
  }

  function formatNewYearCountdown(lang) {
    const now = new Date();
    if (now.getMonth() === 0 && now.getDate() === 1) {
      const y = now.getFullYear();
      return lang === 'en' ? `Happy New Year ${y}!` : `Szczęśliwego Nowego Roku ${y}!`;
    }
    const nextYear = now.getFullYear() + 1;
    const target = new Date(nextYear, 0, 1, 0, 0, 0);
    const diff = Math.max(0, Math.floor((target - now) / 1000));
    const days = Math.floor(diff / 86400);
    const hrs = Math.floor((diff % 86400) / 3600).toString().padStart(2, '0');
    const mins = Math.floor((diff % 3600) / 60).toString().padStart(2, '0');
    const secs = (diff % 60).toString().padStart(2, '0');
    const prefix = lang === 'en' ? `Until ${nextYear}` : `Do ${nextYear}`;
    return `${prefix}: ${days}d ${hrs}:${mins}:${secs}`;
  }

  function applySeason(season) {
    const active = season && THEMES[season] ? season : null;
    stopEffect();
    cleanupSeasonDOM();

    if (!active) {
      document.documentElement.removeAttribute('data-season');
      return;
    }

    const cfg = THEMES[active];
    document.documentElement.setAttribute('data-season', active);

    // Przejęcie strony przez Wojciecha na Prima Aprilis (przed wstrzyknięciem dekoracji)
    if (cfg.wojciechMode) {
      applyWojciechTakeover();
    }

    if (cfg.overlay) {
      const ov = document.createElement('div');
      ov.className = 'season-screen-overlay season-injected';
      ov.setAttribute('aria-hidden', 'true');
      document.body.appendChild(ov);
    }

    const { header, title } = findTargets();
    const lang = localStorage.getItem('mecepy_lang') || 'pl';

    if (header) {
      header.classList.add('season-header-anchor');

      if (cfg.headerFx && HEADER_FX[cfg.headerFx]) {
        const clip = document.createElement('div');
        clip.className = 'season-header-clip season-injected';
        clip.setAttribute('aria-hidden', 'true');
        clip.innerHTML = HEADER_FX[cfg.headerFx]();
        header.insertBefore(clip, header.firstChild);
      }

      if (cfg.pl) {
        const pill = document.createElement('div');
        pill.className = 'season-pill season-injected';

        if (cfg.countdown) {
          const updateCountdown = () => {
            const curLang = localStorage.getItem('mecepy_lang') || 'pl';
            pill.textContent = formatNewYearCountdown(curLang);
          };
          updateCountdown();
          seasonTimers.push(setInterval(updateCountdown, 1000));
        } else {
          pill.dataset.pl = cfg.pl;
          pill.dataset.en = cfg.en;
          pill.textContent = lang === 'en' ? cfg.en : cfg.pl;
        }

        if (cfg.birthdayBurst) {
          pill.classList.add('interactive');
          pill.addEventListener('click', (e) => {
            if (triggerExtraBurst) triggerExtraBurst(e.clientX, e.clientY);
          });
        }

        if (cfg.aprilJoke && title) {
          pill.classList.add('interactive');
          pill.addEventListener('click', (e) => {
            title.classList.add('april-flip');
            if (triggerExtraBurst) triggerExtraBurst(e.clientX, e.clientY);
            const curLang = localStorage.getItem('mecepy_lang') || 'pl';
            notifyToast(curLang === 'en' ? 'Officially approved by Wojciech!' : 'Zatwierdzone osobiście przez Wojciecha!');
            setTimeout(() => title.classList.remove('april-flip'), 2400);
          });
        }

        header.appendChild(pill);
      }
    }

    if (title) {
      title.classList.add('season-title-anchor');

      if (cfg.deco && DECOS[cfg.deco]) {
        const deco = document.createElement('span');
        deco.className = 'season-title-deco season-injected';
        deco.setAttribute('aria-hidden', 'true');
        deco.innerHTML = DECOS[cfg.deco];
        title.appendChild(deco);
      }

      if (cfg.termCursor) {
        const cur = document.createElement('span');
        cur.className = 'season-term-cursor season-injected';
        cur.setAttribute('aria-hidden', 'true');
        cur.textContent = '_';
        title.appendChild(cur);
      }
    }

    startEffect(cfg.effect);
  }

  // === 8. UKRYTE MENU WYBORU MOTYWU (kod "motyw" na stronie głównej) ===
  function initSecretThemePicker() {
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
              <div class="season-picker-sub" data-pl="Wszystkie 33 motywy z własnymi ikonami, detalami i efektami" data-en="All 33 themes with custom icons, accents and effects">Wszystkie 33 motywy z własnymi ikonami, detalami i efektami</div>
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
          <div class="season-picker-foot" data-pl="Wybrany ręcznie motyw działa do zamknięcia karty • Esc aby zamknąć" data-en="Manual theme stays active until you close this tab • Press Esc to close">
            Wybrany ręcznie motyw działa do zamknięcia karty • Esc aby zamknąć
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
        const shortPL = key === 'prima-aprilis' ? 'Prima Aprilis (Wojciech)' : cfg.pl.split(' • ')[0];
        const shortEN = key === 'prima-aprilis' ? "April Fools' (Wojciech)" : cfg.en.split(' • ')[0];
        btn.innerHTML = `
          <span class="season-picker-dot"></span>
          <span class="season-picker-name" data-pl="${shortPL}" data-en="${shortEN}">${shortPL}</span>
          ${cfg.badge ? `<span class="season-picker-tag">${cfg.badge}</span>` : ''}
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

  // === 9. START ===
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
