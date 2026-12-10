(function () {
  if (window.__MECEPY_THEMES_LOADED__) return;
  window.__MECEPY_THEMES_LOADED__ = true;

  const MANUAL_KEY = 'mecepy_manual_season';
  const DISABLED_KEY = 'mecepy_themes_disabled';

  if (!document.querySelector('link[href*="motywy.css"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/motywy.css?v=10';
    document.head.appendChild(link);
  }

  // === 1. POMOCNICZE FUNKCJE DAT, DŹWIĘKÓW I TOASTÓW ===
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
    el._seasonToastT = setTimeout(() => el.classList.remove('show'), 3000);
  }

  let sfxCtx = null;
  function playNotes(notes, wave = 'sine') {
    try {
      if (!sfxCtx) sfxCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (sfxCtx.state === 'suspended') sfxCtx.resume();
      const now = sfxCtx.currentTime;
      notes.forEach(([freq, offset, dur]) => {
        const osc = sfxCtx.createOscillator();
        const gain = sfxCtx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now + offset);
        gain.gain.setValueAtTime(0.06, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
        osc.connect(gain);
        gain.connect(sfxCtx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + dur);
      });
    } catch (e) {}
  }

  // === 2. 43 PEŁNE MOTYWY SPECJALNE ===
  const THEMES = {
    swieta: { pl: 'Wesołych Świąt • Kliknij po śnieżycę', en: 'Merry Christmas • Click for snowstorm', menuPL: 'Święta Bożego Narodzenia', menuEN: 'Christmas', dateLabel: '01–26.12', month: 12, day: 24, color: '#f87171', effect: 'snow', deco: 'santaHat', headerFx: 'lights', countdown: 'xmas', interactive: 'snowstorm', badge: 'Święta' },
    sylwester: { pl: 'Szczęśliwego Nowego Roku', en: 'Happy New Year', menuPL: 'Sylwester i Nowy Rok', menuEN: 'New Year', dateLabel: '27.12–01.01', month: 12, day: 31, color: '#fbbf24', effect: 'fireworks', deco: 'champagne', headerFx: 'goldLine', countdown: 'newyear', interactive: 'firework', badge: 'Live' },
    'trzech-kroli': { pl: 'Święto Trzech Króli', en: 'Epiphany', dateLabel: '06.01', month: 1, day: 6, color: '#fcd34d', effect: 'sparkles', deco: 'crown', headerFx: 'mysticStars' },
    'urodziny-wojciecha': { pl: 'Dziś urodziny Wojciecha! • Kliknij po konfetti', en: "Wojciech's Birthday! • Click for confetti", menuPL: 'Urodziny Wojciecha', menuEN: "Wojciech's Birthday", dateLabel: '12.01', month: 1, day: 12, color: '#fbbf24', effect: 'wojciechBday', deco: 'wojciechCrown', headerFx: 'wojciechBanner', wojciechMode: true, interactive: 'wojciechBday', badge: '12.01' },
    'dzien-babci-dziadka': { pl: 'Dzień Babci i Dziadka', en: "Grandparents' Day", dateLabel: '21–22.01', month: 1, day: 21, color: '#fbbf24', effect: 'sparkles', deco: 'flower', headerFx: 'cozyFrame' },
    'dzien-bieli': { pl: 'Dzień Koloru Białego • Kliknij po Flashbang', en: 'White Color Day • Click for Flashbang', menuPL: 'Dzień Koloru Białego', menuEN: 'White Color Day', dateLabel: '02.02', month: 2, day: 2, color: '#e2e8f0', effect: 'snow', deco: 'whiteCube', headerFx: 'cozyFrame', interactive: 'flashbang', badge: 'Biały' },
    'dzien-pizzy': { pl: 'Dzień Pizzy • Kliknij po kawałek', en: 'Pizza Day • Click for a slice', menuPL: 'Międzynarodowy Dzień Pizzy', menuEN: 'International Pizza Day', dateLabel: '09.02', month: 2, day: 9, color: '#fb923c', effect: 'triangles', deco: 'pizza', headerFx: 'pizzaLine', interactive: 'counterPizza' },
    walentynki: { pl: 'Walentynki • Kliknij po deszcz serc', en: "Valentine's Day • Click for hearts", menuPL: 'Walentynki', menuEN: "Valentine's Day", dateLabel: '13–14.02', month: 2, day: 14, color: '#fb7185', effect: 'hearts', deco: 'heart', headerFx: 'roseLine', overlay: true, interactive: 'heartsBurst' },
    'dzien-kota': { pl: 'Światowy Dzień Kota • Kliknij: Miau', en: 'World Cat Day • Click: Meow', menuPL: 'Światowy Dzień Kota', menuEN: 'World Cat Day', dateLabel: '17.02', month: 2, day: 17, color: '#c084fc', effect: 'paws', deco: 'cat', headerFx: 'catEyes', interactive: 'meow' },
    'tlusty-czwartek': { pl: 'Tłusty Czwartek • Zjedz pączka', en: 'Fat Thursday • Eat a donut', menuPL: 'Tłusty Czwartek (ruchome)', menuEN: 'Fat Thursday', dateLabel: 'Ruchome', month: 2, day: 20, color: '#f59e0b', effect: 'sugar', deco: 'donut', headerFx: 'glazeLine', interactive: 'counterDonut' },
    'dzien-kobiet': { pl: 'Dzień Kobiet', en: "Women's Day", dateLabel: '08.03', month: 3, day: 8, color: '#f472b6', effect: 'petals', deco: 'tulip', headerFx: 'roseLine' },
    'dzien-mezczyzn': { pl: 'Dzień Mężczyzn', en: "Men's Day", dateLabel: '10.03', month: 3, day: 10, color: '#60a5fa', effect: 'diamonds', deco: 'bowtie', headerFx: 'steelLine' },
    'dzien-pi': { pl: 'Dzień Liczby Pi • Kliknij po kolejną cyfrę', en: 'Pi Day • Click for next digit', menuPL: 'Dzień Liczby Pi (3.14)', menuEN: 'Pi Day (3.14)', dateLabel: '14.03', month: 3, day: 14, color: '#38bdf8', effect: 'pi', deco: 'pi', headerFx: 'blueprint', interactive: 'piDigits' },
    wiosna: { pl: 'Pierwszy dzień wiosny', en: 'First day of spring', dateLabel: '20–21.03', month: 3, day: 20, color: '#4ade80', effect: 'petals', deco: 'sprout', headerFx: 'springLine' },
    'dzien-matrixa': { pl: 'Dzień Matrixa • Wybierz pigułkę', en: 'Matrix Day • Choose your pill', menuPL: 'Dzień Matrixa', menuEN: 'Matrix Day', dateLabel: '31.03', month: 3, day: 31, color: '#00ff41', effect: 'matrix', deco: 'code', headerFx: 'codeCorner', overlay: true, termCursor: true, interactive: 'matrixPill', badge: 'Matrix' },
    'prima-aprilis': { pl: 'PRIMA APRILIS • ABSOLUTNIE NIE KLIKAJ', en: "APRIL FOOLS' • DO NOT CLICK", menuPL: 'Prima Aprilis (Chaos)', menuEN: "April Fools' (Chaos)", dateLabel: '01.04', month: 4, day: 1, color: '#a3e635', effect: 'april', deco: 'goofy', headerFx: 'aprilBanner', aprilMode: true, countdown: 'midnight', badge: 'Crazy' },
    wielkanoc: { pl: 'Wesołego Alleluja • Szukaj pisanki', en: 'Happy Easter • Hunt an egg', menuPL: 'Wielkanoc (ruchome)', menuEN: 'Easter', dateLabel: 'Ruchome', month: 4, day: 10, color: '#fde047', effect: 'easter', deco: 'egg', headerFx: 'easterLine', interactive: 'eggHunt' },
    'dzien-kosmosu': { pl: 'Dzień Kosmonautyki • Odpal rakietę', en: 'Space Flight Day • Launch rocket', menuPL: 'Dzień Kosmonautyki', menuEN: 'Space Flight Day', dateLabel: '12.04', month: 4, day: 12, color: '#60a5fa', effect: 'meteors', deco: 'rocket', headerFx: 'mysticStars', interactive: 'spaceLaunch', badge: 'Kosmos' },
    'dzien-ziemi': { pl: 'Międzynarodowy Dzień Ziemi', en: 'Earth Day', dateLabel: '22.04', month: 4, day: 22, color: '#34d399', effect: 'fireflies', deco: 'earth', headerFx: 'aurora' },
    'dzien-ksiazki': { pl: 'Światowy Dzień Książki • Losuj cytat', en: 'World Book Day • Random quote', menuPL: 'Światowy Dzień Książki', menuEN: 'World Book Day', dateLabel: '23.04', month: 4, day: 23, color: '#e5c07b', effect: 'sparkles', deco: 'book', headerFx: 'cozyFrame', interactive: 'bookQuote' },
    majowka: { pl: 'Majówka • Rozpal grilla', en: 'May Holiday • Fire up the grill', menuPL: 'Majówka', menuEN: 'May Holiday', dateLabel: '01–03.05', month: 5, day: 1, color: '#ef4444', effect: 'embers', deco: 'flag', headerFx: 'plRibbon', interactive: 'grill' },
    'star-wars': { pl: 'May the 4th • Zmień stronę Mocy', en: 'May the 4th • Switch Force side', menuPL: 'Dzień Gwiezdnych Wojen', menuEN: 'Star Wars Day', dateLabel: '04.05', month: 5, day: 4, color: '#38bdf8', effect: 'hyperspace', deco: 'starwars', headerFx: 'saber', interactive: 'forceSide', badge: 'Moc' },
    'dzien-matki': { pl: 'Dzień Matki', en: "Mother's Day", dateLabel: '26.05', month: 5, day: 26, color: '#f472b6', effect: 'hearts', deco: 'tulip', headerFx: 'roseLine' },
    'dzien-dziecka': { pl: 'Dzień Dziecka • Wypuść balony', en: "Children's Day • Release balloons", menuPL: 'Dzień Dziecka', menuEN: "Children's Day", dateLabel: '01.06', month: 6, day: 1, color: '#38bdf8', effect: 'balloons', deco: 'balloon', headerFx: 'rainbowLine', interactive: 'confetti' },
    lato: { pl: 'Pierwszy dzień lata', en: 'First day of summer', dateLabel: '21.06', month: 6, day: 21, color: '#f59e0b', effect: 'fireflies', deco: 'sun', headerFx: 'sunGlow' },
    'dzien-ojca': { pl: 'Dzień Ojca', en: "Father's Day", dateLabel: '23.06', month: 6, day: 23, color: '#60a5fa', effect: 'sparkles', deco: 'trophy', headerFx: 'goldLine' },
    'dzien-czekolady': { pl: 'Dzień Czekolady • Zjedz kostkę', en: 'Chocolate Day • Eat a square', menuPL: 'Światowy Dzień Czekolady', menuEN: 'World Chocolate Day', dateLabel: '07.07', month: 7, day: 7, color: '#d97706', effect: 'sparkles', deco: 'choco', headerFx: 'cozyFrame', interactive: 'counterChoco' },
    perseidy: { pl: 'Noc Perseidów • Pomyśl życzenie', en: 'Perseids Night • Make a wish', menuPL: 'Noc Perseidów', menuEN: 'Perseids Night', dateLabel: '12–13.08', month: 8, day: 12, color: '#818cf8', effect: 'meteors', deco: 'shootingStar', headerFx: 'mysticStars', overlay: true, interactive: 'wish' },
    urodziny: { pl: 'Dziś Mecepy ma urodziny! • Kliknij po konfetti', en: "Mecepy's Birthday! • Click for confetti", menuPL: 'Urodziny Mecepy', menuEN: "Mecepy's Birthday", dateLabel: '27.08', month: 8, day: 27, color: '#fbbf24', effect: 'balloonsConfetti', deco: 'crown', headerFx: 'bunting', countdown: 'midnight', interactive: 'mecepyBday', badge: '27.08' },
    'dzien-gracza': { pl: 'Dzień Gier Wideo • +100 XP', en: 'Video Games Day • +100 XP', menuPL: 'Dzień Gier Wideo', menuEN: 'Video Games Day', dateLabel: '12.09', month: 9, day: 12, color: '#22d3ee', effect: 'pixels', deco: 'gamepad', headerFx: 'pixelGrid', overlay: true, interactive: 'levelUp', badge: 'XP' },
    programista: { pl: 'Dzień Programisty • Kliknij po żart IT', en: "Programmers' Day • Click for dev joke", menuPL: 'Dzień Programisty (0x100)', menuEN: "Programmers' Day", dateLabel: '13.09', month: 9, day: 13, color: '#22c55e', effect: 'binary', deco: 'code', headerFx: 'codeCorner', overlay: true, termCursor: true, interactive: 'devJoke' },
    jesien: { pl: 'Pierwszy dzień jesieni', en: 'First day of autumn', dateLabel: '22–23.09', month: 9, day: 22, color: '#fb923c', effect: 'leaves', deco: 'leaf', headerFx: 'autumnLine', overlay: true },
    'dzien-komiksu': { pl: 'Dzień Komiksu • Kliknij: POW!', en: 'Comic Book Day • Click: POW!', menuPL: 'Dzień Komiksu', menuEN: 'Comic Book Day', dateLabel: '25.09', month: 9, day: 25, color: '#facc15', effect: 'comic', deco: 'comicStar', headerFx: 'pizzaLine', interactive: 'comicPow', badge: 'Komiks' },
    'dzien-google': { pl: 'Dzień Google • Styl 1998', en: 'Google Day • 1998 Retro Style', menuPL: 'Dzień Google (1998)', menuEN: 'Google Day (1998)', dateLabel: '27.09', month: 9, day: 27, color: '#2563eb', effect: null, googleRetro: true, badge: '1998' },
    'dzien-chlopaka': { pl: 'Dzień Chłopaka', en: "Boy's Day", dateLabel: '30.09', month: 9, day: 30, color: '#38bdf8', effect: 'sparks', deco: 'bolt', headerFx: 'electricLine' },
    'dzien-kawy': { pl: 'Dzień Kawy • Dolej espresso', en: 'Coffee Day • Pour espresso', menuPL: 'Międzynarodowy Dzień Kawy', menuEN: 'International Coffee Day', dateLabel: '01.10', month: 10, day: 1, color: '#d97706', effect: 'steam', deco: 'coffee', headerFx: 'cozyFrame', interactive: 'counterCoffee' },
    halloween: { pl: 'Halloween • Kliknij: Cukierek albo psikus', en: 'Halloween • Click: Trick or treat', menuPL: 'Halloween', menuEN: 'Halloween', dateLabel: '25–31.10', month: 10, day: 31, color: '#f97316', effect: 'halloween', deco: 'pumpkin', headerFx: 'cobwebs', overlay: true, countdown: 'halloween', interactive: 'trickOrTreat', badge: 'Spooky' },
    niepodleglosc: { pl: 'Święto Niepodległości', en: 'Independence Day', dateLabel: '11.11', month: 11, day: 11, color: '#ef4444', effect: 'plSparks', deco: 'cockade', headerFx: 'plRibbon' },
    'dzien-muzyki': { pl: 'Światowy Dzień Muzyki • Zagraj bit', en: 'Music Day • Play synth', menuPL: 'Światowy Dzień Muzyki', menuEN: 'World Music Day', dateLabel: '22.11', month: 11, day: 22, color: '#ec4899', effect: 'notes', deco: 'music', headerFx: 'equalizer', interactive: 'playMusic', badge: 'Audio' },
    'dzien-misia': { pl: 'Dzień Pluszowego Misia • Przytul misia', en: 'Teddy Bear Day • Hug the bear', menuPL: 'Dzień Pluszowego Misia', menuEN: 'Teddy Bear Day', dateLabel: '25.11', month: 11, day: 25, color: '#e09f5a', effect: 'paws', deco: 'bear', headerFx: 'cozyFrame', interactive: 'hugBear', badge: 'Miś' },
    andrzejki: { pl: 'Andrzejki • Wylosuj wróżbę', en: "St. Andrew's • Draw a fortune", menuPL: 'Andrzejki', menuEN: "St. Andrew's Day", dateLabel: '29–30.11', month: 11, day: 29, color: '#a78bfa', effect: 'mystic', deco: 'moonKey', headerFx: 'mysticStars', overlay: true, interactive: 'fortune' },
    'najdluzsza-noc': { pl: 'Najdłuższa noc w roku', en: 'Longest night of the year', dateLabel: '21.12', month: 12, day: 21, color: '#94a3b8', effect: 'meteors', deco: 'moonKey', headerFx: 'mysticStars', badge: 'Noc' },
    'piatek-13': { pl: 'Piątek trzynastego • Sprawdź szczęście', en: 'Friday the 13th • Test your luck', menuPL: 'Piątek 13-tego', menuEN: 'Friday the 13th', dateLabel: 'Pt 13.', month: 0, day: 13, color: '#dc2626', effect: 'crimson', deco: 'friday13', headerFx: 'crackCorner', overlay: true, interactive: 'fridayLuck' }
  };

  // === 3. PONAD 100 MAŁYCH ŚWIĄT NIETYPOWYCH (STANDARDOWY MOTYW + NAPIS) ===
  // Format: [miesiąc, dzień, 'Nazwa PL', 'Nazwa EN', 'Kolor akcentu pigułki']
  const MINI_DAYS = [
    [1, 2, 'Światowy Dzień Introwertyka', 'World Introvert Day', '#94a3b8'],
    [1, 3, 'Dzień Słomki do Picia', 'Drinking Straw Day', '#38bdf8'],
    [1, 4, 'Światowy Dzień Braille’a', 'World Braille Day', '#a78bfa'],
    [1, 7, 'Dzień Dziwaka', 'Weirdo Day', '#c084fc'],
    [1, 8, 'Dzień Obrotu Ziemi', "Earth's Rotation Day", '#60a5fa'],
    [1, 10, 'Dzień Obniżania Kosztów Energii', 'Cut Your Energy Costs Day', '#34d399'],
    [1, 11, 'Dzień Wegetarian', 'Vegetarian Day', '#4ade80'],
    [1, 14, 'Dzień Ukrytej Miłości', 'Hidden Love Day', '#fb7185'],
    [1, 15, 'Dzień Wikipedii', 'Wikipedia Day', '#cbd5e1'],
    [1, 16, 'Dzień Pikantnych Potraw', 'Spicy Food Day', '#ef4444'],
    [1, 18, 'Dzień Kubusia Puchatka', 'Winnie the Pooh Day', '#fbbf24'],
    [1, 19, 'Dzień Popcornu', 'Popcorn Day', '#fde047'],
    [1, 20, 'Dzień Wiedzy o Pingwinach', 'Penguin Awareness Day', '#7dd3fc'],
    [1, 23, 'Dzień Pisma Ręcznego', 'Handwriting Day', '#e2e8f0'],
    [1, 25, 'Dzień Kryptologii', 'Cryptology Day', '#22c55e'],
    [1, 28, 'Międzynarodowy Dzień LEGO', 'International LEGO Day', '#facc15'],
    [1, 29, 'Dzień Składanki i Łamigłówki', 'National Puzzle Day', '#818cf8'],
    [1, 31, 'Dzień Zebry', 'International Zebra Day', '#f8fafc'],

    [2, 1, 'Dzień Zmiany Hasła', 'Change Your Password Day', '#22c55e'],
    [2, 3, 'Dzień Ciasta Marchewkowego', 'Carrot Cake Day', '#fb923c'],
    [2, 5, 'Światowy Dzień Nutelli', 'World Nutella Day', '#b45309'],
    [2, 6, 'Dzień Boba Marleya', 'Bob Marley Day', '#facc15'],
    [2, 7, 'Dzień Bezpiecznego Internetu', 'Safer Internet Day', '#38bdf8'],
    [2, 11, 'Dzień Dokarmiania Zwierzyny Leśnej', 'Feed the Wildlife Day', '#4ade80'],
    [2, 12, 'Dzień Darwina', 'Darwin Day', '#34d399'],
    [2, 15, 'Dzień Singla', "Singles' Day", '#a78bfa'],
    [2, 18, 'Dzień Baterii', 'Battery Day', '#22d3ee'],
    [2, 20, 'Dzień Miłośników Zwierząt', 'Love Your Pet Day', '#f472b6'],
    [2, 22, 'Dzień Myśli Braterskiej', 'World Thinking Day', '#60a5fa'],
    [2, 24, 'Dzień Niespodziewanego Całusa', 'Unexpected Kiss Day', '#fb7185'],
    [2, 26, 'Dzień Dinozaura', 'Dinosaur Day', '#4ade80'],
    [2, 27, 'Dzień Niedźwiedzia Polarnego', 'Polar Bear Day', '#bae6fd'],

    [3, 1, 'Dzień Piegów', 'Freckles Day', '#fb923c'],
    [3, 3, 'Światowy Dzień Dzikiej Przyrody', 'World Wildlife Day', '#34d399'],
    [3, 5, 'Dzień Teściowej', "Mother-in-Law's Day", '#f472b6'],
    [3, 6, 'Europejski Dzień Logopedy', 'Speech Therapy Day', '#60a5fa'],
    [3, 9, 'Dzień DJ-a', 'World DJ Day', '#ec4899'],
    [3, 11, 'Dzień Sołtysa', 'Village Head Day', '#fbbf24'],
    [3, 12, 'Dzień Matematyki', 'Mathematics Day', '#38bdf8'],
    [3, 15, 'Światowy Dzień Snu', 'World Sleep Day', '#818cf8'],
    [3, 17, 'Dzień Świętego Patryka', "St. Patrick's Day", '#22c55e'],
    [3, 19, 'Dzień Wędkarza', "Angler's Day", '#38bdf8'],
    [3, 22, 'Światowy Dzień Wody', 'World Water Day', '#0ea5e9'],
    [3, 25, 'Dzień Czytania Tolkiena', 'Tolkien Reading Day', '#e5c07b'],
    [3, 27, 'Międzynarodowy Dzień Teatru', 'World Theatre Day', '#f43f5e'],
    [3, 29, 'Dzień Metalu', 'Metal Day', '#94a3b8'],

    [4, 2, 'Światowy Dzień Świadomości Autyzmu', 'Autism Awareness Day', '#3b82f6'],
    [4, 4, 'Dzień Marchewki', 'International Carrot Day', '#f97316'],
    [4, 6, 'Dzień Sportu', 'International Day of Sport', '#22c55e'],
    [4, 7, 'Światowy Dzień Zdrowia', 'World Health Day', '#34d399'],
    [4, 10, 'Dzień Rodzeństwa', 'Siblings Day', '#fbbf24'],
    [4, 14, 'Dzień Patrzenia w Niebo', 'Look Up at the Sky Day', '#7dd3fc'],
    [4, 15, 'Światowy Dzień Sztuki', 'World Art Day', '#e879f9'],
    [4, 18, 'Dzień Krótkofalowca', 'World Amateur Radio Day', '#38bdf8'],
    [4, 20, 'Dzień Języka Chińskiego', 'Chinese Language Day', '#ef4444'],
    [4, 25, 'Światowy Dzień Pingwina', 'World Penguin Day', '#bae6fd'],
    [4, 29, 'Międzynarodowy Dzień Tańca', 'International Dance Day', '#ec4899'],

    [5, 5, 'Dzień Bez Makijażu', 'No Makeup Day', '#f472b6'],
    [5, 8, 'Dzień Bibliotekarza', "Librarian's Day", '#e5c07b'],
    [5, 9, 'Dzień Europy', 'Europe Day', '#3b82f6'],
    [5, 11, 'Dzień Bez Śmiecenia', 'No Littering Day', '#34d399'],
    [5, 15, 'Dzień Polskiej Niezapominajki', 'Forget-Me-Not Day', '#60a5fa'],
    [5, 17, 'Światowy Dzień Telekomunikacji', 'World Telecommunication Day', '#22d3ee'],
    [5, 20, 'Światowy Dzień Pszczół', 'World Bee Day', '#facc15'],
    [5, 21, 'Dzień Kosmosu (USA)', 'National Space Day', '#818cf8'],
    [5, 23, 'Światowy Dzień Żółwia', 'World Turtle Day', '#4ade80'],
    [5, 25, 'Dzień Ręcznika (Autostopem przez Galaktykę)', 'Towel Day', '#38bdf8'],
    [5, 28, 'Światowy Dzień Hamburgera', 'International Burger Day', '#f59e0b'],
    [5, 30, 'Dzień Bez Stanika / Dzień Rodzicielstwa Zastępczego', 'May 30 Special Day', '#f472b6'],

    [6, 3, 'Światowy Dzień Roweru', 'World Bicycle Day', '#22c55e'],
    [6, 5, 'Światowy Dzień Ochrony Środowiska', 'World Environment Day', '#34d399'],
    [6, 8, 'Światowy Dzień Oceanów', 'World Oceans Day', '#0ea5e9'],
    [6, 9, 'Dzień Przyjaciela', 'Friends Day', '#fbbf24'],
    [6, 12, 'Dzień Stylisty Paznokci', 'Nail Stylist Day', '#f472b6'],
    [6, 15, 'Światowy Dzień Wiatru', 'Global Wind Day', '#bae6fd'],
    [6, 18, 'Międzynarodowy Dzień Sushi', 'International Sushi Day', '#fb7185'],
    [6, 20, 'Dzień Uchodźcy', 'World Refugee Day', '#60a5fa'],
    [6, 24, 'Dzień Przytulania', 'Hug Day', '#fbbf24'],
    [6, 27, 'Światowy Dzień Rybołówstwa', 'World Fisheries Day', '#38bdf8'],
    [6, 30, 'Światowy Dzień Asteroid', 'Asteroid Day', '#818cf8'],

    [7, 1, 'Dzień Psa', 'Dog Day', '#e09f5a'],
    [7, 2, 'Światowy Dzień UFO', 'World UFO Day', '#22c55e'],
    [7, 6, 'Światowy Dzień Pocałunku', 'International Kissing Day', '#fb7185'],
    [7, 10, 'Dzień Nikoli Tesli', 'Nikola Tesla Day', '#38bdf8'],
    [7, 13, 'Dzień Frytek', 'French Fry Day', '#facc15'],
    [7, 17, 'Światowy Dzień Emoji', 'World Emoji Day', '#fbbf24'],
    [7, 20, 'Międzynarodowy Dzień Szachów', 'International Chess Day', '#e2e8f0'],
    [7, 24, 'Dzień Policjanta', 'Police Day', '#3b82f6'],
    [7, 29, 'Dzień Tygrysa', 'International Tiger Day', '#f97316'],
    [7, 30, 'Międzynarodowy Dzień Przyjaźni', 'International Friendship Day', '#34d399'],

    [8, 1, 'Dzień Światowej Sieci WWW', 'World Wide Web Day', '#38bdf8'],
    [8, 4, 'Dzień Pszczółki Mai / Dzień Piwa', 'Beer Day', '#f59e0b'],
    [8, 8, 'Wielki Dzień Pszczół', 'Great Bee Day', '#facc15'],
    [8, 10, 'Światowy Dzień Lwa', 'World Lion Day', '#f59e0b'],
    [8, 13, 'Międzynarodowy Dzień Leworęcznych', 'Left-Handers Day', '#a78bfa'],
    [8, 19, 'Światowy Dzień Fotografii', 'World Photography Day', '#cbd5e1'],
    [8, 20, 'Światowy Dzień Komara', 'World Mosquito Day', '#94a3b8'],
    [8, 26, 'Międzynarodowy Dzień Psa', 'International Dog Day', '#e09f5a'],
    [8, 31, 'Dzień Bloga', 'Blog Day', '#60a5fa'],

    [9, 1, 'Początek Roku Szkolnego', 'Back to School', '#fbbf24'],
    [9, 4, 'Dzień Makadamii', 'Macadamia Nut Day', '#d97706'],
    [9, 8, 'Dzień Dobrych Wiadomości', 'Good News Day', '#34d399'],
    [9, 15, 'Dzień Kropki', 'International Dot Day', '#ec4899'],
    [9, 19, 'Dzień Mówienia jak Pirat', 'Talk Like a Pirate Day', '#f97316'],
    [9, 21, 'Międzynarodowy Dzień Pokoju', 'International Day of Peace', '#bae6fd'],
    [9, 26, 'Europejski Dzień Języków', 'European Day of Languages', '#60a5fa'],
    [9, 28, 'Światowy Dzień Jabłka', 'World Apple Day', '#ef4444'],

    [10, 2, 'Dzień Anioła Stróża', 'Guardian Angel Day', '#e2e8f0'],
    [10, 4, 'Światowy Dzień Zwierząt', 'World Animal Day', '#4ade80'],
    [10, 5, 'Światowy Dzień Nauczyciela', 'World Teachers Day', '#60a5fa'],
    [10, 7, 'Światowy Dzień Uśmiechu', 'World Smile Day', '#facc15'],
    [10, 10, 'Światowy Dzień Drzewa', 'Arbor Day', '#22c55e'],
    [10, 14, 'Dzień Edukacji Narodowej', 'National Education Day', '#fbbf24'],
    [10, 16, 'Światowy Dzień Chleba', 'World Bread Day', '#d97706'],
    [10, 20, 'Światowy Dzień Statystyki', 'World Statistics Day', '#38bdf8'],
    [10, 24, 'Dzień Origami', 'World Origami Day', '#f472b6'],

    [11, 1, 'Wszystkich Świętych', "All Saints' Day", '#fbbf24'],
    [11, 3, 'Dzień Kanapki', 'Sandwich Day', '#f59e0b'],
    [11, 5, 'Dzień Postaci z Bajek', 'Cartoon Characters Day', '#38bdf8'],
    [11, 8, 'Dzień Zdrowego Śniadania', 'Healthy Breakfast Day', '#4ade80'],
    [11, 10, 'Dzień Jeża', 'Hedgehog Day', '#e09f5a'],
    [11, 13, 'Światowy Dzień Dobroci', 'World Kindness Day', '#fb7185'],
    [11, 16, 'Międzynarodowy Dzień Tolerancji', 'Day for Tolerance', '#a78bfa'],
    [11, 17, 'Dzień Czarnego Kota', 'Black Cat Day', '#94a3b8'],
    [11, 19, 'Międzynarodowy Dzień Mężczyzn', "International Men's Day", '#60a5fa'],
    [11, 21, 'Światowy Dzień Życzliwości', 'World Hello Day', '#facc15'],
    [11, 24, 'Dzień Buraka', 'Beetroot Day', '#e11d48'],
    [11, 28, 'Dzień Pocałunku (jesienny)', 'November Kiss Day', '#fb7185']
  ];

  // === 4. IKONY SVG PRZY TYTULE ===
  const DECOS = {
    santaHat: `<svg viewBox="0 0 36 36" fill="none"><path d="M5 24 C10 10, 22 6, 30 14 L25 24 Z" fill="#dc2626"/><rect x="3" y="22" width="24" height="5" rx="2.5" fill="#f3f4f6"/><circle cx="31" cy="15" r="3.2" fill="#f3f4f6"/></svg>`,
    champagne: `<svg viewBox="0 0 36 36" fill="none"><path d="M13 6 H23 L21 18 C20.6 20.5 15.4 20.5 15 18 Z" fill="#fbbf24" stroke="#fef3c7" stroke-width="1.3"/><line x1="18" y1="20" x2="18" y2="29" stroke="#fde68a" stroke-width="2"/><line x1="13" y1="29" x2="23" y2="29" stroke="#fde68a" stroke-width="2" stroke-linecap="round"/></svg>`,
    pumpkin: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 7 C19 4, 21 4, 22 6" stroke="#4ade80" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="18" cy="20" rx="11" ry="9" fill="#ea580c"/><ellipse cx="18" cy="20" rx="6" ry="9" fill="#f97316"/><polygon points="13,18 16,18 14.5,15.5" fill="#08090c"/><polygon points="20,18 23,18 21.5,15.5" fill="#08090c"/><path d="M13 23 Q18 26 23 23" stroke="#08090c" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    crown: `<svg viewBox="0 0 36 36" fill="none"><path d="M6 25 L4 12 L12 18 L18 8 L24 18 L32 12 L30 25 Z" fill="#fbbf24" stroke="#fde68a" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    wojciechCrown: `<svg viewBox="0 0 36 36" fill="none"><path d="M7 19 L5 9 L12 14 L18 5 L24 14 L31 9 L29 19 Z" fill="#fbbf24" stroke="#fde68a" stroke-width="1.1" stroke-linejoin="round"/><path d="M18 25 C15 21.5, 10 21.5, 6 25.5 C9 29.5, 15 29, 18 26.5 C21 29, 27 29.5, 30 25.5 C26 21.5, 21 21.5, 18 25 Z" fill="#c084fc" stroke="#f3e8ff" stroke-width="0.9"/></svg>`,
    goofy: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="11.5" fill="#a3e635" stroke="#ecfccb" stroke-width="1.2"/><circle cx="13.5" cy="15" r="3" fill="#ffffff"/><circle cx="22.5" cy="16" r="2.3" fill="#ffffff"/><circle cx="14.5" cy="14.3" r="1.2" fill="#08090c"/><circle cx="21.6" cy="16.8" r="1.1" fill="#08090c"/><path d="M12 22.5 Q18 27 24 21.5" stroke="#08090c" stroke-width="2" stroke-linecap="round"/><path d="M18.5 24.5 Q20 28.5 22 26.5 Q22.5 24.5 20.5 23.5" fill="#f43f5e"/></svg>`,
    whiteCube: `<svg viewBox="0 0 36 36" fill="none"><polygon points="18,6 29,12 18,18 7,12" fill="#ffffff" stroke="#0f172a" stroke-width="1.4"/><polygon points="7,12 18,18 18,30 7,24" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.4"/><polygon points="29,12 18,18 18,30 29,24" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.4"/></svg>`,
    bear: `<svg viewBox="0 0 36 36" fill="none"><circle cx="10" cy="11" r="4.5" fill="#92542b"/><circle cx="26" cy="11" r="4.5" fill="#92542b"/><circle cx="10" cy="11" r="2.2" fill="#d99b66"/><circle cx="26" cy="11" r="2.2" fill="#d99b66"/><circle cx="18" cy="19" r="10.5" fill="#a86434"/><ellipse cx="18" cy="22.5" rx="4.6" ry="3.6" fill="#e5b887"/><circle cx="14.2" cy="17.2" r="1.3" fill="#08090c"/><circle cx="21.8" cy="17.2" r="1.3" fill="#08090c"/><ellipse cx="18" cy="21" rx="1.8" ry="1.2" fill="#08090c"/></svg>`,
    cat: `<svg viewBox="0 0 36 36" fill="none"><polygon points="8,16 10,7 16,13" fill="#a855f7"/><polygon points="28,16 26,7 20,13" fill="#a855f7"/><ellipse cx="18" cy="21" rx="10" ry="8.5" fill="#c084fc"/><circle cx="14.5" cy="20" r="1.3" fill="#08090c"/><circle cx="21.5" cy="20" r="1.3" fill="#08090c"/><polygon points="16.5,22.5 19.5,22.5 18,24.2" fill="#08090c"/></svg>`,
    egg: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 5 C12 5, 8 14, 8 21 C8 27, 12.5 31, 18 31 C23.5 31, 28 27, 28 21 C28 14, 24 5, 18 5 Z" fill="#fde047"/><path d="M9 19 L13 16 L18 19 L23 16 L27 19" stroke="#16a34a" stroke-width="2"/><path d="M10 24 Q18 27 26 24" stroke="#ec4899" stroke-width="2" stroke-linecap="round"/></svg>`,
    gamepad: `<svg viewBox="0 0 36 36" fill="none"><rect x="4" y="10" width="28" height="16" rx="7" fill="#111827" stroke="#22d3ee" stroke-width="2"/><path d="M10 18 H16 M13 15 V21" stroke="#f3f4f6" stroke-width="2" stroke-linecap="round"/><circle cx="23" cy="16.5" r="1.5" fill="#e879f9"/><circle cx="26" cy="19.5" r="1.5" fill="#22d3ee"/></svg>`,
    pizza: `<svg viewBox="0 0 36 36" fill="none"><path d="M7 9 Q18 4 29 9 L18 31 Z" fill="#f59e0b"/><path d="M6 10 Q18 5 30 10" stroke="#b45309" stroke-width="3.2" stroke-linecap="round"/><circle cx="16" cy="15" r="2.2" fill="#dc2626"/><circle cx="21" cy="18" r="2" fill="#dc2626"/><circle cx="17" cy="23" r="1.8" fill="#dc2626"/></svg>`,
    heart: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 29 C18 29 6 21.5 6 13.5 C6 9.5 9.2 7 12.8 7 C15.2 7 17 8.4 18 10.2 C19 8.4 20.8 7 23.2 7 C26.8 7 30 9.5 30 13.5 C30 21.5 18 29 18 29 Z" fill="#fb7185"/></svg>`,
    donut: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="12" fill="#d97706"/><path d="M7 18 C7 11 12 6 18 6 C24 6 29 11 29 18 C27 20 24 17 21 19 C18 21 15 17 12 19 C9 20 7 18 7 18 Z" fill="#f472b6"/><circle cx="18" cy="18" r="4.2" fill="#08090c"/></svg>`,
    tulip: `<svg viewBox="0 0 36 36" fill="none"><line x1="18" y1="20" x2="18" y2="31" stroke="#4ade80" stroke-width="2.4" stroke-linecap="round"/><path d="M11 10 C11 18 14 21 18 21 C22 21 25 18 25 10 L21 14 L18 8 L15 14 Z" fill="#f472b6"/></svg>`,
    bowtie: `<svg viewBox="0 0 36 36" fill="none"><polygon points="6,11 17,18 6,25" fill="#60a5fa"/><polygon points="30,11 19,18 30,25" fill="#60a5fa"/><rect x="15.5" y="14.5" width="5" height="7" rx="1.5" fill="#93c5fd"/></svg>`,
    pi: `<svg viewBox="0 0 36 36" fill="none"><path d="M7 12 H29 M14 12 V27 M23 12 V24 C23 26.5 25 27.5 27.5 26.5" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/></svg>`,
    sprout: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 30 V16" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round"/><path d="M18 18 C18 11 11 8 7 11 C7 17 12 20 18 18 Z" fill="#4ade80"/><path d="M18 15 C18 9 25 6 29 9 C29 15 24 18 18 15 Z" fill="#86efac"/></svg>`,
    earth: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="11" fill="#0284c7" stroke="#38bdf8" stroke-width="1.4"/><path d="M12 13 Q16 11 19 14 Q22 17 17 20 Q13 21 12 13 Z" fill="#34d399"/><path d="M21 20 Q25 19 26 23 Q23 26 20 24 Z" fill="#34d399"/></svg>`,
    flag: `<svg viewBox="0 0 36 36" fill="none"><line x1="9" y1="7" x2="9" y2="30" stroke="#a1a6b3" stroke-width="2" stroke-linecap="round"/><rect x="10" y="8" width="18" height="6.5" fill="#f3f4f6"/><rect x="10" y="14.5" width="18" height="6.5" fill="#ef4444"/></svg>`,
    starwars: `<svg viewBox="0 0 36 36" fill="none"><line x1="8" y1="28" x2="28" y2="8" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/><line x1="28" y1="28" x2="8" y2="8" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/></svg>`,
    balloon: `<svg viewBox="0 0 36 36" fill="none"><ellipse cx="18" cy="14" rx="9" ry="10.5" fill="#38bdf8"/><path d="M18 24.5 Q16 28 19 31" stroke="#a1a6b3" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    sun: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="7" fill="#fbbf24"/><path d="M18 4 V8 M18 28 V32 M4 18 H8 M28 18 H32 M8.2 8.2 L11 11 M25 25 L27.8 27.8 M27.8 8.2 L25 11 M11 25 L8.2 27.8" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    trophy: `<svg viewBox="0 0 36 36" fill="none"><path d="M11 8 H25 V16 C25 20 22 23 18 23 C14 23 11 20 11 16 Z" fill="#fbbf24"/><line x1="18" y1="23" x2="18" y2="28" stroke="#fbbf24" stroke-width="2.4"/><line x1="12" y1="29" x2="24" y2="29" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    shootingStar: `<svg viewBox="0 0 36 36" fill="none"><line x1="6" y1="28" x2="22" y2="12" stroke="#818cf8" stroke-width="2.4" stroke-linecap="round"/><polygon points="24,6 25.8,10.2 30,11 26.8,13.8 27.6,18 24,15.8 20.4,18 21.2,13.8 18,11 22.2,10.2" fill="#e0e7ff"/></svg>`,
    code: `<svg viewBox="0 0 36 36" fill="none"><polyline points="13,11 6,18 13,25" stroke="#22c55e" stroke-width="2.6" stroke-linecap="round"/><polyline points="23,11 30,18 23,25" stroke="#22c55e" stroke-width="2.6" stroke-linecap="round"/><line x1="20" y1="9" x2="16" y2="27" stroke="#86efac" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    leaf: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 6 L21 13 L28 11 L24 18 L29 22 L21 24 L18 29 L15 24 L7 22 L12 18 L8 11 L15 13 Z" fill="#fb923c"/><line x1="18" y1="16" x2="18" y2="32" stroke="#b45309" stroke-width="2" stroke-linecap="round"/></svg>`,
    bolt: `<svg viewBox="0 0 36 36" fill="none"><polygon points="20,5 9,20 17,20 15,31 27,16 19,16" fill="#38bdf8" stroke="#bae6fd" stroke-width="1" stroke-linejoin="round"/></svg>`,
    coffee: `<svg viewBox="0 0 36 36" fill="none"><path d="M9 14 H24 V23 C24 26.5 21 29 16.5 29 C12 29 9 26.5 9 23 Z" fill="#b45309" stroke="#f59e0b" stroke-width="1.5"/><path d="M24 16 H27 C29 16 29.5 22 27 22 H24" stroke="#f59e0b" stroke-width="2"/><path d="M13 10 Q14 7 13 5 M19 10 Q20 7 19 5" stroke="#fde68a" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    cockade: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="11" fill="#ef4444"/><circle cx="18" cy="18" r="6.5" fill="#f3f4f6"/><circle cx="18" cy="18" r="2.5" fill="#ef4444"/></svg>`,
    flower: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="11" r="4.5" fill="#fbbf24"/><circle cx="24.5" cy="15.5" r="4.5" fill="#fbbf24"/><circle cx="22" cy="23" r="4.5" fill="#fbbf24"/><circle cx="14" cy="23" r="4.5" fill="#fbbf24"/><circle cx="11.5" cy="15.5" r="4.5" fill="#fbbf24"/><circle cx="18" cy="17.5" r="4" fill="#f59e0b"/></svg>`,
    moonKey: `<svg viewBox="0 0 36 36" fill="none"><path d="M22 7 C15 7 10 12 10 18.5 C10 25 15 29.5 22 29.5 C18 27 16.5 23 16.5 18.5 C16.5 14 18 10 22 7 Z" fill="#a78bfa"/><circle cx="25" cy="14" r="2" fill="#fde047"/></svg>`,
    friday13: `<svg viewBox="0 0 36 36" fill="none"><rect x="6" y="7" width="24" height="22" rx="5" fill="#1f090c" stroke="#dc2626" stroke-width="2"/><text x="18" y="23" text-anchor="middle" fill="#ef4444" font-family="ui-monospace,monospace" font-weight="700" font-size="14">13</text></svg>`,
    rocket: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 5 C23 10 24 18 22 25 H14 C12 18 13 10 18 5 Z" fill="#e2e8f0" stroke="#60a5fa" stroke-width="1.3"/><circle cx="18" cy="15" r="2.5" fill="#38bdf8"/><polygon points="14,22 9,27 14,26" fill="#ef4444"/><polygon points="22,22 27,27 22,26" fill="#ef4444"/><path d="M16 26 L18 32 L20 26 Z" fill="#fbbf24"/></svg>`,
    book: `<svg viewBox="0 0 36 36" fill="none"><path d="M6 10 Q12 8 18 11 Q24 8 30 10 V27 Q24 25 18 28 Q12 25 6 27 Z" fill="#e5c07b" stroke="#78350f" stroke-width="1.4"/><line x1="18" y1="11" x2="18" y2="28" stroke="#78350f" stroke-width="1.4"/></svg>`,
    choco: `<svg viewBox="0 0 36 36" fill="none"><rect x="8" y="6" width="20" height="24" rx="2.5" fill="#7c2d12" stroke="#d97706" stroke-width="1.4"/><line x1="18" y1="6" x2="18" y2="30" stroke="#431407" stroke-width="1.5"/><line x1="8" y1="14" x2="28" y2="14" stroke="#431407" stroke-width="1.5"/><line x1="8" y1="22" x2="28" y2="22" stroke="#431407" stroke-width="1.5"/></svg>`,
    comicStar: `<svg viewBox="0 0 36 36" fill="none"><polygon points="18,4 22,12 31,9 26,17 33,24 23,24 21,32 16,25 7,28 11,19 4,13 13,12" fill="#facc15" stroke="#ef4444" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    music: `<svg viewBox="0 0 36 36" fill="none"><path d="M14 25 V10 L27 7 V22" stroke="#ec4899" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="11" cy="25" r="3.5" fill="#ec4899"/><circle cx="24" cy="22" r="3.5" fill="#8b5cf6"/></svg>`
  };

  // === 5. DEKORACJE NAGŁÓWKA ===
  const BUNTING_SVG = (extraClass = '') => `
    <svg class="season-bunting ${extraClass}" viewBox="0 0 600 28" preserveAspectRatio="none" fill="none">
      <path d="M0,2 Q150,14 300,4 T600,2" stroke="rgba(251,191,36,0.3)" stroke-width="1"/>
      <polygon points="18,4 38,6 27,20" fill="rgba(251,191,36,0.55)"/>
      <polygon points="56,7 76,9 65,22" fill="rgba(167,139,250,0.55)"/>
      <polygon points="94,9 114,10 104,23" fill="rgba(96,165,250,0.5)"/>
      <polygon points="486,10 506,9 496,23" fill="rgba(96,165,250,0.5)"/>
      <polygon points="524,9 544,7 535,22" fill="rgba(167,139,250,0.55)"/>
      <polygon points="562,6 582,4 573,20" fill="rgba(251,191,36,0.55)"/>
    </svg>`;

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
      const web = `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1"><line x1="0" y1="0" x2="78" y2="8"/><line x1="0" y1="0" x2="66" y2="36"/><line x1="0" y1="0" x2="40" y2="66"/><line x1="0" y1="0" x2="10" y2="78"/><path d="M22,2 Q19,11 16,14 Q11,19 3,22"/><path d="M44,4 Q38,20 31,27 Q20,38 6,44"/><path d="M66,7 Q56,30 45,42 Q30,56 9,66"/></svg>`;
      return `<span class="season-cobweb left">${web}</span><span class="season-cobweb right">${web}</span>`;
    },
    bunting: () => BUNTING_SVG(),
    wojciechBanner: () => `<div class="season-wojciech-ribbon">12 STYCZNIA • URODZINY WOJCIECHA • WŁAŚCICIEL: WOJCIECH</div>${BUNTING_SVG('below-ribbon')}`,
    aprilBanner: () => `<div class="season-april-ribbon">UWAGA • TRYB EKSPERYMENTALNY • GRAWITACJA NIESTABILNA</div>`,
    saber: () => `<span class="season-saber"></span>`,
    plRibbon: () => `<span class="season-pl-ribbon"></span>`,
    cozyFrame: () => `<span class="season-cozy-frame"></span>`,
    aurora: () => `<span class="season-aurora"></span>`,
    sunGlow: () => `<span class="season-sun-arc"></span>`,
    codeCorner: () => `<span class="season-corner-tag">&lt;/&gt; 0x100</span>`,
    blueprint: () => `<span class="season-grid-bg" style="--grid-c1:rgba(56,189,248,0.06);--grid-c2:rgba(56,189,248,0.06);"></span>`,
    pixelGrid: () => `<span class="season-grid-bg" style="--grid-c1:rgba(34,211,238,0.055);--grid-c2:rgba(232,121,249,0.055);"></span>`,
    equalizer: () => `<div class="season-eq-bars">${'<span></span>'.repeat(16)}</div>`,
    catEyes: () => `<svg class="season-cat-eyes" viewBox="0 0 40 16" fill="none"><path d="M2 8 Q9 2 16 8 Q9 14 2 8 Z" fill="#fbbf24"/><ellipse cx="9" cy="8" rx="1.5" ry="4" fill="#08090c"/><path d="M24 8 Q31 2 38 8 Q31 14 24 8 Z" fill="#fbbf24"/><ellipse cx="31" cy="8" rx="1.5" ry="4" fill="#08090c"/></svg>`,
    crackCorner: () => `<svg class="season-crack" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.2"><polyline points="80,0 62,16 68,28 50,42 54,58"/><polyline points="62,16 42,14 28,24"/><polyline points="68,28 76,46"/></svg>`,
    mysticStars: () => `<svg class="season-mystic-stars" viewBox="0 0 600 120" preserveAspectRatio="none" fill="none"><circle cx="36" cy="26" r="1.8" fill="#fde68a"/><circle cx="72" cy="54" r="1.2" fill="#c4b5fd"/><circle cx="564" cy="28" r="1.8" fill="#fde68a"/><circle cx="526" cy="58" r="1.2" fill="#c4b5fd"/></svg>`,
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

  // === 6. ROZPOZNAWANIE DATY (43 GŁÓWNE + 100+ MINI-ŚWIĄT) ===
  function getAutoSelection() {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();

    const easter = getEasterDate(y);
    const todayMid = new Date(y, m - 1, d);
    const diffEaster = Math.round((todayMid - easter) / 86400000);

    // 1. Najwyższy priorytet
    if (m === 8 && d === 27) return { key: 'urodziny' };
    if (m === 1 && d === 12) return { key: 'urodziny-wojciecha' };
    if (m === 11 && d === 25) return { key: 'dzien-misia' };
    if (m === 12 && d >= 1 && d <= 26) return { key: 'swieta' };
    if ((m === 12 && d >= 27) || (m === 1 && d === 1)) return { key: 'sylwester' };

    // 2. Ruchome
    if (diffEaster >= -7 && diffEaster <= 1) return { key: 'wielkanoc' };
    if (diffEaster === -52) return { key: 'tlusty-czwartek' };

    // 3. Większe okazje
    if (m === 10 && d >= 25 && d <= 31) return { key: 'halloween' };
    if (m === 2 && (d === 13 || d === 14)) return { key: 'walentynki' };
    if (m === 5 && d >= 1 && d <= 3) return { key: 'majowka' };

    // 4. Pojedyncze motywy specjalne
    if (m === 1 && d === 6) return { key: 'trzech-kroli' };
    if (m === 1 && (d === 21 || d === 22)) return { key: 'dzien-babci-dziadka' };
    if (m === 2 && d === 2) return { key: 'dzien-bieli' };
    if (m === 2 && d === 9) return { key: 'dzien-pizzy' };
    if (m === 2 && d === 17) return { key: 'dzien-kota' };
    if (m === 3 && d === 8) return { key: 'dzien-kobiet' };
    if (m === 3 && d === 10) return { key: 'dzien-mezczyzn' };
    if (m === 3 && d === 14) return { key: 'dzien-pi' };
    if (m === 3 && (d === 20 || d === 21)) return { key: 'wiosna' };
    if (m === 3 && d === 31) return { key: 'dzien-matrixa' };
    if (m === 4 && d === 1) return { key: 'prima-aprilis' };
    if (m === 4 && d === 12) return { key: 'dzien-kosmosu' };
    if (m === 4 && d === 22) return { key: 'dzien-ziemi' };
    if (m === 4 && d === 23) return { key: 'dzien-ksiazki' };
    if (m === 5 && d === 4) return { key: 'star-wars' };
    if (m === 5 && d === 26) return { key: 'dzien-matki' };
    if (m === 6 && d === 1) return { key: 'dzien-dziecka' };
    if (m === 6 && d === 21) return { key: 'lato' };
    if (m === 6 && d === 23) return { key: 'dzien-ojca' };
    if (m === 7 && d === 7) return { key: 'dzien-czekolady' };
    if (m === 8 && (d === 12 || d === 13)) return { key: 'perseidy' };
    if (getDayOfYear(now) === 256) return { key: 'programista' };
    if (m === 9 && d === 12) return { key: 'dzien-gracza' };
    if (m === 9 && (d === 22 || d === 23)) return { key: 'jesien' };
    if (m === 9 && d === 25) return { key: 'dzien-komiksu' };
    if (m === 9 && d === 27) return { key: 'dzien-google' };
    if (m === 9 && d === 30) return { key: 'dzien-chlopaka' };
    if (m === 10 && d === 1) return { key: 'dzien-kawy' };
    if (m === 11 && d === 11) return { key: 'niepodleglosc' };
    if (m === 11 && d === 22) return { key: 'dzien-muzyki' };
    if (m === 11 && (d === 29 || d === 30)) return { key: 'andrzejki' };

    // 5. Piątek 13-tego
    if (d === 13 && now.getDay() === 5) return { key: 'piatek-13' };

    // 6. Małe święta nietypowe (standardowy wygląd + napis)
    const mini = MINI_DAYS.find(([mm, dd]) => mm === m && dd === d);
    if (mini) {
      return { key: 'mini-dzien', mini: { pl: mini[2], en: mini[3], color: mini[4] } };
    }

    return { key: null };
  }

  function isUserDisabled() {
    try { return localStorage.getItem(DISABLED_KEY) === '1'; } catch (e) { return false; }
  }

  function setUserDisabled(off) {
    try {
      if (off) localStorage.setItem(DISABLED_KEY, '1');
      else localStorage.removeItem(DISABLED_KEY);
    } catch (e) {}
  }

  function resolveCurrentSelection() {
    const params = new URLSearchParams(window.location.search);
    const forced = params.get('motyw');
    if (forced === 'none') return { key: null };
    if (forced && THEMES[forced]) return { key: forced };

    if (isUserDisabled()) return { key: null, disabledByUser: true };

    try {
      const saved = sessionStorage.getItem(MANUAL_KEY);
      if (saved === '__none__') return { key: null };
      if (saved && saved.startsWith('mini:')) {
        const parts = saved.slice(5).split('-');
        const mm = parseInt(parts[0], 10);
        const dd = parseInt(parts[1], 10);
        const found = MINI_DAYS.find(([m, d]) => m === mm && d === dd);
        if (found) return { key: 'mini-dzien', mini: { pl: found[2], en: found[3], color: found[4] } };
      }
      if (saved && THEMES[saved]) return { key: saved };
    } catch (e) {}

    return getAutoSelection();
  }

  // === 7. ODWRACALNE PODMIANY TEKSTÓW I STYLÓW ===
  let textRestores = [];

  function saveAndSwapEl(el, newPL, newEN) {
    if (!el) return;
    const lang = localStorage.getItem('mecepy_lang') || 'pl';
    const hasPl = el.hasAttribute('data-pl');
    const hasEn = el.hasAttribute('data-en');
    const origPl = hasPl ? el.getAttribute('data-pl') : null;
    const origEn = hasEn ? el.getAttribute('data-en') : null;
    const origText = el.textContent;

    textRestores.push(() => {
      const curLang = localStorage.getItem('mecepy_lang') || 'pl';
      if (hasPl) el.setAttribute('data-pl', origPl);
      if (hasEn) el.setAttribute('data-en', origEn);
      el.textContent = (hasPl && hasEn) ? (curLang === 'en' ? origEn : origPl) : origText;
    });

    if (hasPl) el.setAttribute('data-pl', newPL);
    if (hasEn) el.setAttribute('data-en', newEN || newPL);
    el.textContent = lang === 'en' ? (newEN || newPL) : newPL;
  }

  function restoreTextTakeover() {
    for (let i = textRestores.length - 1; i >= 0; i--) {
      try { textRestores[i](); } catch (e) {}
    }
    textRestores = [];
  }

  // Przejęcie całej strony na Urodziny Wojciecha (12 stycznia)
  function applyWojciechTakeover() {
    restoreTextTakeover();

    const origDocTitle = document.title;
    textRestores.push(() => { document.title = origDocTitle; });
    document.title = /mecepy/i.test(origDocTitle)
      ? origDocTitle.replace(/mecepy/gi, 'WOJCIECH') + ' • Urodziny!'
      : `${origDocTitle} — Urodziny WOJCIECHA`;

    const { title } = findTargets();
    if (title) {
      const origTxt = title.textContent;
      textRestores.push(() => { title.textContent = origTxt; });
      title.textContent = /mecepy/i.test(origTxt)
        ? origTxt.replace(/mecepy/gi, 'WOJCIECH')
        : `${origTxt.trim()} WOJCIECHA`;
    }

    const subtitle = document.querySelector('.site-subtitle, .page-subtitle');
    if (subtitle) {
      saveAndSwapEl(
        subtitle,
        '12 stycznia — urodziny Wojciecha! Dziś cała strona, projekty Wojciecha, narzędzia Wojciecha i cały internet należą do Wojciecha.',
        "January 12 — Wojciech's birthday! Today the entire site, Wojciech's projects, and tools belong to Wojciech."
      );
    }

    const exactSwaps = {
      'Czas lokalny': ['Czas Wojciecha', "Wojciech's time"],
      'Statystyki': ['Fani Wojciecha', "Wojciech's fans"],
      'Odwiedziny strony': ['Życzenia dla Wojciecha', 'Wishes for Wojciech'],
      'Projekty': ['Projekty Wojciecha', "Wojciech's Projects"],
      'Informacje': ['Wszystko o Wojciechu', 'All about Wojciech'],
      'O mnie': ['O Wojciechu', 'About Wojciech'],
      'Media społecznościowe': ['Sociale Wojciecha', "Wojciech's Socials"],
      'Portfolio': ['Dzieła Wojciecha', "Wojciech's Masterpieces"],
      'Kalendarz świąt': ['Kalendarz Wojciecha', "Wojciech's Calendar"]
    };

    document.querySelectorAll('.widget-label, .widget-sub, .panel-label, .nav-card-title').forEach((el) => {
      if (el.closest('#seasonPickerBackdrop')) return;
      const key = (el.getAttribute('data-pl') || el.textContent || '').trim();
      if (exactSwaps[key]) saveAndSwapEl(el, exactSwaps[key][0], exactSwaps[key][1]);
    });

    const footerSpan = document.querySelector('.footer-inner span');
    if (footerSpan) {
      saveAndSwapEl(
        footerSpan,
        '© 2026 Wojciech • Urodzinowe wydanie specjalne. Wszelkie prawa i cały tort należą wyłącznie do Wojciecha.',
        '© 2026 Wojciech • Special Birthday Edition. All rights and the birthday cake belong exclusively to Wojciech.'
      );
    }

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) {
      const p = n.parentElement;
      if (!p || p.closest('#seasonPickerBackdrop, script, style, .season-injected')) continue;
      if (/mecepy/i.test(n.nodeValue)) nodes.push(n);
    }
    nodes.forEach((tn) => {
      const orig = tn.nodeValue;
      textRestores.push(() => { tn.nodeValue = orig; });
      tn.nodeValue = orig.replace(/MECEPY/g, 'WOJCIECH').replace(/Mecepy/g, 'Wojciech').replace(/mecepy/gi, 'wojciech');
    });
  }

  // Zabawne podmiany na szalone Prima Aprilis (BEZ Wojciecha)
  function applyPrimaAprilisTexts() {
    restoreTextTakeover();

    const subtitle = document.querySelector('.site-subtitle, .page-subtitle');
    if (subtitle) {
      saveAndSwapEl(
        subtitle,
        'System wykrył 0% powagi. Wszystko jest idealnie prosto (nie patrz na krawędzie).',
        'System detected 0% seriousness. Everything is completely straight (do not look at the edges).'
      );
    }

    const aprilSwaps = {
      'Czas lokalny': ['Czas (chyba)', 'Time (probably)'],
      'Statystyki': ['Tajne statystyki', 'Top secret stats'],
      'Odwiedziny strony': ['Odwiedziny (na słowo honoru)', 'Visits (trust me bro)'],
      'Projekty': ['Tajne eksperymenty', 'Secret experiments'],
      'Informacje': ['Podejrzane informacje', 'Suspicious info']
    };

    document.querySelectorAll('.widget-label, .widget-sub, .panel-label').forEach((el) => {
      if (el.closest('#seasonPickerBackdrop')) return;
      const key = (el.getAttribute('data-pl') || el.textContent || '').trim();
      if (aprilSwaps[key]) saveAndSwapEl(el, aprilSwaps[key][0], aprilSwaps[key][1]);
    });
  }

  // Retro 1998 Google-style logo & wyszukiwarka
  function applyGoogle1998(header, title) {
    if (title) {
      const origHTML = title.innerHTML;
      const raw = title.textContent.trim();
      textRestores.push(() => { title.innerHTML = origHTML; });
      const colors = ['#1849c6', '#dc2626', '#eab308', '#1849c6', '#16a34a', '#dc2626'];
      const colored = raw.split('').map((ch, i) => `<span style="color:${colors[i % colors.length]}">${ch}</span>`).join('');
      title.innerHTML = `${colored}<sup style="font-size:0.3em;color:#555;margin-left:4px;">BETA 1998</sup>`;
    }

    if (header) {
      const box = document.createElement('form');
      box.className = 'season-retro-search season-injected';
      box.innerHTML = `
        <input type="text" id="retroSearchInput" placeholder="Wpisz frazę (np. projekty, karty, narzędzia)..." autocomplete="off" />
        <div class="season-retro-btns">
          <button type="submit">Szukaj w Mecepy 1998</button>
          <button type="button" id="retroLuckyBtn">Szczęśliwy traf</button>
        </div>
      `;
      box.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = (box.querySelector('#retroSearchInput').value || '').trim();
        if (!q) {
          notifyToast('Znaleziono 1998 wyników dla pustego zapytania.');
          return;
        }
        window.open(`https://www.google.com/search?q=${encodeURIComponent(q)}`, '_blank', 'noopener');
      });
      box.querySelector('#retroLuckyBtn').addEventListener('click', () => {
        const facts = [
          '1998: Pierwszy serwer Google stał w obudowie z klocków LEGO.',
          'Szczęśliwy traf: Dziś zyskujesz +56 kbps prędkości modemu!',
          'Indeksowanie Internetu (1998): 25 000 000 stron gotowe.',
          'Wskazówka 1998: Nie podnoś słuchawki telefonu, bo rozłączy internet!'
        ];
        notifyToast(facts[Math.floor(Math.random() * facts.length)]);
      });
      header.appendChild(box);
    }
  }

  // === 8. EFEKTY CZĄSTECZEK W TLE ===
  let effectRafId = null;
  let effectResizeHandler = null;
  let triggerExtraBurst = null;
  let boostEffectFn = null;
  let matrixColor = '#00ff41';

  function stopEffect() {
    if (effectRafId !== null) { cancelAnimationFrame(effectRafId); effectRafId = null; }
    if (effectResizeHandler) { window.removeEventListener('resize', effectResizeHandler); effectResizeHandler = null; }
    triggerExtraBurst = null;
    boostEffectFn = null;
    const existing = document.getElementById('seasonCanvas');
    if (existing) existing.remove();
  }

  function drawVectorHeart(ctx, x, y, size, color) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(-size, -size * 0.4, -size * 0.5, -size * 1.25, 0, -size * 0.45);
    ctx.bezierCurveTo(size * 0.5, -size * 1.25, size, -size * 0.4, 0, size * 0.3);
    ctx.fill(); ctx.restore();
  }

  function drawVectorPaw(ctx, x, y, size, rot, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(0, size * 0.25, size * 0.65, size * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    for (const [tx, ty] of [[-size * 0.65, -size * 0.35], [0, -size * 0.6], [size * 0.65, -size * 0.35]]) {
      ctx.beginPath(); ctx.arc(tx, ty, size * 0.25, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawVectorBat(ctx, x, y, size, flap, color) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = color;
    const wy = Math.sin(flap) * size * 0.45;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-size * 0.6, -size * 0.7 + wy, -size * 1.4, wy);
    ctx.quadraticCurveTo(-size * 0.7, size * 0.25, -size * 0.3, size * 0.15);
    ctx.lineTo(0, size * 0.32); ctx.lineTo(size * 0.3, size * 0.15);
    ctx.quadraticCurveTo(size * 0.7, size * 0.25, size * 1.4, wy);
    ctx.quadraticCurveTo(size * 0.6, -size * 0.7 + wy, 0, 0);
    ctx.fill(); ctx.restore();
  }

  function drawBalloon(ctx, x, y, size, color, alpha) {
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, y + size * 1.15); ctx.quadraticCurveTo(x - 4, y + size * 2, x + 2, y + size * 2.7); ctx.stroke();
    ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, size * 0.85, size * 1.12, 0, 0, Math.PI * 2); ctx.fill();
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
    if (spaceCanvas && spaceCanvas.parentNode) spaceCanvas.parentNode.insertBefore(canvas, spaceCanvas.nextSibling);
    else document.body.insertBefore(canvas, document.body.firstChild);

    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, items = [], bursts = [], extras = [], speedMult = 1;

    const PI_CHARS = ['π', '3.14', '∞', '∑', '159'];
    const WOJ_TEXTS = ['WOJCIECH', 'STO LAT WOJCIECH!', '12.01 • WOJCIECH', '© WOJCIECH'];
    const APRIL_TEXTS = ['404', '?!', 'XD', 'BUG', '418', 'ERR'];
    const COMIC_TEXTS = ['POW!', 'BAM!', 'ZAP!', 'BOOM!', 'KAPOW!'];
    const NOTES_CHARS = ['♪', '♫', '♬', '♩'];
    const MATRIX_CHARS = 'アイウエオカキクケコ0123456789ABCDEF'.split('');

    function initItems() {
      const count =
        type === 'snow' ? 75 :
        type === 'matrix' ? 58 :
        type === 'sugar' ? 60 :
        type === 'confetti' || type === 'balloonsConfetti' || type === 'wojciechBday' ? 46 :
        type === 'hyperspace' ? 55 :
        type === 'april' || type === 'comic' ? 18 :
        type === 'balloons' ? 14 :
        type === 'steam' ? 22 : 34;

      const palette =
        type === 'confetti' || type === 'balloonsConfetti' || type === 'balloons' || type === 'wojciechBday'
          ? ['#fbbf24', '#a78bfa', '#60a5fa', '#34d399', '#f472b6'] :
        type === 'petals' ? ['#fbcfe8', '#f9a8d4', '#86efac'] :
        type === 'leaves' ? ['#fb923c', '#f59e0b', '#ea580c'] :
        type === 'easter' ? ['#fde047', '#86efac', '#f9a8d4'] :
        type === 'pixels' ? ['#22d3ee', '#e879f9', '#818cf8', '#34d399'] :
        type === 'triangles' ? ['#f59e0b', '#fb923c', '#ef4444'] :
        type === 'plSparks' ? ['#ffffff', '#ef4444'] :
        type === 'mystic' ? ['#a78bfa', '#fde68a', '#c084fc'] :
        type === 'april' ? ['#a3e635', '#f43f5e', '#facc15'] :
        type === 'comic' ? ['#facc15', '#ef4444', '#38bdf8'] :
        type === 'notes' ? ['#ec4899', '#8b5cf6', '#38bdf8'] : ['#ffffff'];

      const risingTypes = new Set([
        'halloween', 'crimson', 'embers', 'hearts', 'sparkles', 'paws', 'pixels',
        'balloons', 'steam', 'sparks', 'plSparks', 'mystic', 'diamonds', 'april', 'notes', 'comic'
      ]);

      items = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: type === 'snow' ? (Math.random() < 0.16 ? Math.random() * 3.2 + 2.4 : Math.random() * 2 + 0.9) :
           type === 'balloons' ? (9 + Math.random() * 7) :
           type === 'steam' ? (10 + Math.random() * 14) : (Math.random() * 2.4 + 1.2),
        vx: (Math.random() - 0.5) * 0.7,
        vy: type === 'matrix' ? (2.2 + Math.random() * 2.6) :
            risingTypes.has(type) ? -(Math.random() * 0.8 + 0.3) : (Math.random() * 1.1 + 0.4),
        alpha: Math.random() * 0.55 + 0.22,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)],
        char: type === 'pi' ? PI_CHARS[Math.floor(Math.random() * PI_CHARS.length)] :
              type === 'april' ? APRIL_TEXTS[Math.floor(Math.random() * APRIL_TEXTS.length)] :
              type === 'comic' ? COMIC_TEXTS[Math.floor(Math.random() * COMIC_TEXTS.length)] :
              type === 'notes' ? NOTES_CHARS[Math.floor(Math.random() * NOTES_CHARS.length)] :
              type === 'matrix' ? MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)] :
              (Math.random() > 0.85 ? '0x' : (Math.random() > 0.5 ? '1' : '0')),
        z: Math.random() * 1 + 0.1
      }));

      extras = [];
      if (type === 'halloween') {
        extras = Array.from({ length: 6 }, () => ({
          x: Math.random() * w, y: h * (0.08 + Math.random() * 0.44),
          vx: (Math.random() > 0.5 ? 1 : -1) * (0.8 + Math.random() * 1.1),
          size: 7 + Math.random() * 5, flap: Math.random() * Math.PI * 2
        }));
      } else if (type === 'paws') {
        extras = Array.from({ length: 10 }, () => ({
          x: Math.random() * w, y: Math.random() * h,
          vy: -(0.28 + Math.random() * 0.35), size: 7 + Math.random() * 5,
          rot: (Math.random() - 0.5) * 0.9, phase: Math.random() * Math.PI * 2
        }));
      } else if (type === 'balloonsConfetti') {
        extras = Array.from({ length: 10 }, () => ({
          x: Math.random() * w, y: Math.random() * h,
          vy: -(0.35 + Math.random() * 0.45), size: 9 + Math.random() * 6,
          phase: Math.random() * Math.PI * 2, color: palette[Math.floor(Math.random() * palette.length)], kind: 'balloon'
        }));
      } else if (type === 'wojciechBday') {
        for (let i = 0; i < 8; i++) {
          extras.push({ x: Math.random() * w, y: Math.random() * h, vy: -(0.35 + Math.random() * 0.4), size: 9 + Math.random() * 6, phase: Math.random() * Math.PI * 2, color: palette[Math.floor(Math.random() * palette.length)], kind: 'balloon' });
        }
        for (let i = 0; i < 12; i++) {
          extras.push({ x: Math.random() * w, y: Math.random() * h, vy: -(0.25 + Math.random() * 0.35), phase: Math.random() * Math.PI * 2, text: WOJ_TEXTS[i % WOJ_TEXTS.length], kind: 'label' });
        }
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

    function spawnFirework(cx, cy) {
      const x = cx ?? w * (0.14 + Math.random() * 0.72);
      const y = cy ?? h * (0.1 + Math.random() * 0.42);
      const colors = ['251,191,36', '244,114,182', '96,165,250', '167,139,250', '254,243,199'];
      const col = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 34; i++) {
        const ang = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.18;
        const spd = 1.1 + Math.random() * 3.6;
        bursts.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, col, kind: 'fw' });
      }
    }

    function spawnConfettiBurst(cx, cy, customColors) {
      const colors = customColors || ['#fbbf24', '#a78bfa', '#60a5fa', '#34d399', '#f472b6', '#a3e635'];
      for (let i = 0; i < 52; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2 + Math.random() * 6.4;
        bursts.push({
          x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 2.2,
          life: 1, rot: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)], kind: 'cf'
        });
      }
    }

    triggerExtraBurst = (x, y, mode) => {
      if (mode === 'fw') spawnFirework(x, y);
      else if (mode === 'hearts') spawnConfettiBurst(x ?? w / 2, y ?? h * 0.25, ['#fb7185', '#f43f5e', '#f472b6', '#fda4af']);
      else spawnConfettiBurst(x ?? w / 2, y ?? h * 0.25);
    };

    boostEffectFn = () => {
      speedMult = 3.2;
      setTimeout(() => { speedMult = 1; }, 3500);
    };

    function draw() {
      ctx.clearRect(0, 0, w, h);

      if (type === 'fireworks') {
        if (Math.random() < 0.032) spawnFirework();
        for (let i = bursts.length - 1; i >= 0; i--) {
          const p = bursts[i];
          const px = p.x, py = p.y;
          p.x += p.vx; p.y += p.vy; p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.032; p.life -= 0.014;
          if (p.life <= 0) { bursts.splice(i, 1); continue; }
          ctx.strokeStyle = `rgba(${p.col}, ${p.life * 0.85})`;
          ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(p.x, p.y); ctx.stroke();
        }
        effectRafId = requestAnimationFrame(draw);
        return;
      }

      if (type === 'hyperspace') {
        const cx = w / 2, cy = h / 2;
        for (const s of items) {
          const dx = s.x - cx, dy = s.y - cy;
          s.x += dx * 0.028 * s.z * speedMult;
          s.y += dy * 0.028 * s.z * speedMult;
          if (s.x < 0 || s.x > w || s.y < 0 || s.y > h || (Math.abs(dx) < 2 && Math.abs(dy) < 2)) {
            s.x = cx + (Math.random() - 0.5) * w * 0.45;
            s.y = cy + (Math.random() - 0.5) * h * 0.45;
            s.z = Math.random() * 0.9 + 0.2;
          }
          ctx.strokeStyle = `rgba(186, 230, 253, ${s.alpha * 0.55})`;
          ctx.lineWidth = s.r * 0.55; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - dx * 0.06, s.y - dy * 0.06); ctx.stroke();
        }
        effectRafId = requestAnimationFrame(draw);
        return;
      }

      if (type === 'meteors') {
        if (Math.random() < 0.075 * speedMult) {
          bursts.push({ x: Math.random() * w * 1.1, y: -15, vx: -(6 + Math.random() * 5), vy: 8 + Math.random() * 6, life: 1, kind: 'mt' });
        }
        for (let i = bursts.length - 1; i >= 0; i--) {
          const m = bursts[i];
          if (m.kind === 'cf') continue;
          m.x += m.vx; m.y += m.vy; m.life -= 0.018;
          if (m.life <= 0) { bursts.splice(i, 1); continue; }
          ctx.strokeStyle = `rgba(199, 210, 254, ${m.life * 0.8})`;
          ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 6, m.y - m.vy * 6); ctx.stroke();
        }
      } else {
        for (const p of items) {
          p.phase += 0.02;
          p.x += (p.vx + Math.sin(p.phase) * 0.35) * (type === 'matrix' ? 0 : speedMult);
          p.y += p.vy * speedMult;
          p.rot += 0.025;

          const pad = (type === 'balloons' || type === 'steam' || type === 'april' || type === 'comic') ? 55 : 14;
          if (p.y > h + pad) { p.y = -pad; p.x = Math.random() * w; }
          if (p.y < -pad) { p.y = h + pad; p.x = Math.random() * w; }
          if (p.x > w + pad) p.x = -pad;
          if (p.x < -pad) p.x = w + pad;

          if (type === 'snow' || type === 'sugar') {
            const isWhiteTheme = document.documentElement.getAttribute('data-season') === 'dzien-bieli';
            ctx.fillStyle = isWhiteTheme ? `rgba(148, 163, 184, ${p.alpha * 0.6})` : (type === 'sugar' ? `rgba(255, 248, 230, ${p.alpha * 0.85})` : `rgba(240, 248, 255, ${p.alpha})`);
            ctx.beginPath(); ctx.arc(p.x, p.y, type === 'sugar' ? p.r * 0.72 : p.r, 0, Math.PI * 2); ctx.fill();
          } else if (type === 'halloween' || type === 'embers') {
            ctx.fillStyle = `rgba(249, 115, 22, ${p.alpha * 0.85})`;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2); ctx.fill();
          } else if (type === 'crimson') {
            ctx.fillStyle = `rgba(220, 38, 38, ${p.alpha * 0.82})`;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.95, 0, Math.PI * 2); ctx.fill();
          } else if (type === 'sparks') {
            ctx.fillStyle = `rgba(56, 189, 248, ${p.alpha * 0.8})`;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2); ctx.fill();
          } else if (type === 'plSparks' || type === 'mystic') {
            ctx.globalAlpha = 0.2 + (Math.sin(p.phase * 2) + 1) * 0.34;
            ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.05, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 1;
          } else if (type === 'fireflies' || type === 'sparkles' || type === 'paws') {
            const glow = 0.18 + (Math.sin(p.phase * 2) + 1) * 0.3;
            ctx.fillStyle = type === 'paws' ? `rgba(224, 159, 90, ${glow})` : `rgba(251, 224, 150, ${glow})`;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2); ctx.fill();
          } else if (type === 'matrix') {
            if (Math.random() < 0.06) p.char = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
            ctx.globalAlpha = p.alpha * 0.78;
            ctx.fillStyle = matrixColor;
            ctx.font = '14px ui-monospace, monospace';
            ctx.fillText(p.char, p.x, p.y);
            ctx.globalAlpha = 1;
          } else if (type === 'binary' || type === 'pi') {
            ctx.fillStyle = type === 'pi' ? `rgba(56, 189, 248, ${p.alpha * 0.55})` : `rgba(34, 197, 94, ${p.alpha * 0.6})`;
            ctx.font = '13px ui-monospace, monospace'; ctx.fillText(p.char, p.x, p.y);
          } else if (type === 'april' || type === 'comic' || type === 'notes') {
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.phase) * 0.24);
            ctx.globalAlpha = p.alpha * (type === 'notes' ? 0.58 : 0.42);
            ctx.fillStyle = p.color;
            ctx.font = type === 'notes' ? '600 18px sans-serif' : '700 13px ui-monospace, monospace';
            ctx.fillText(p.char, 0, 0); ctx.restore();
          } else if (type === 'hearts') {
            drawVectorHeart(ctx, p.x, p.y, p.r * 2.4, `rgba(251, 113, 133, ${p.alpha * 0.65})`);
          } else if (type === 'balloons') {
            drawBalloon(ctx, p.x, p.y, p.r, p.color, p.alpha * 0.42);
          } else if (type === 'steam') {
            const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
            g.addColorStop(0, `rgba(245, 208, 160, ${p.alpha * 0.16})`);
            g.addColorStop(1, 'rgba(245, 208, 160, 0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          } else if (type === 'pixels') {
            ctx.fillStyle = p.color; ctx.globalAlpha = p.alpha * 0.65;
            const sz = Math.round(p.r * 2.1); ctx.fillRect(Math.round(p.x), Math.round(p.y), sz, sz);
            ctx.globalAlpha = 1;
          } else if (type === 'diamonds') {
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.PI / 4 + p.rot * 0.3);
            ctx.globalAlpha = p.alpha * 0.45; ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 1.2;
            ctx.strokeRect(-p.r, -p.r, p.r * 2, p.r * 2); ctx.restore();
          } else if (type === 'triangles') {
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            ctx.globalAlpha = p.alpha * 0.55; ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.moveTo(0, -p.r * 1.6); ctx.lineTo(p.r * 1.3, p.r * 1.2); ctx.lineTo(-p.r * 1.3, p.r * 1.2); ctx.closePath(); ctx.fill();
            ctx.restore();
          } else {
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            ctx.globalAlpha = p.alpha * 0.78; ctx.fillStyle = p.color;
            ctx.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1); ctx.restore();
          }
        }
      }

      if (type === 'halloween') {
        for (const b of extras) {
          b.x += b.vx * speedMult; b.flap += 0.14; b.y += Math.sin(b.flap * 0.4) * 0.45;
          if (b.x < -30) b.x = w + 30; if (b.x > w + 30) b.x = -30;
          drawVectorBat(ctx, b.x, b.y, b.size, b.flap, 'rgba(168, 85, 247, 0.28)');
        }
      } else if (type === 'paws') {
        const pawCol = document.documentElement.getAttribute('data-season') === 'dzien-kota' ? 'rgba(192, 132, 252, 0.25)' : 'rgba(224, 159, 90, 0.25)';
        for (const pw of extras) {
          pw.phase += 0.015; pw.y += pw.vy * speedMult; pw.x += Math.sin(pw.phase) * 0.3;
          if (pw.y < -25) { pw.y = h + 25; pw.x = Math.random() * w; }
          drawVectorPaw(ctx, pw.x, pw.y, pw.size, pw.rot, pawCol);
        }
      } else if (type === 'balloonsConfetti' || type === 'wojciechBday') {
        for (const ex of extras) {
          ex.phase += 0.018; ex.y += ex.vy; ex.x += Math.sin(ex.phase) * 0.35;
          if (ex.y < -45) { ex.y = h + 45; ex.x = Math.random() * w; }
          if (ex.kind === 'balloon') drawBalloon(ctx, ex.x, ex.y, ex.size, ex.color, 0.34);
          else if (ex.kind === 'label') {
            ctx.save(); ctx.translate(ex.x, ex.y); ctx.rotate(Math.sin(ex.phase) * 0.12);
            ctx.fillStyle = 'rgba(251, 191, 36, 0.2)'; ctx.font = '600 12px Inter, sans-serif';
            ctx.fillText(ex.text, 0, 0); ctx.restore();
          }
        }
      }

      // Wystrzały konfetti na żądanie
      for (let i = bursts.length - 1; i >= 0; i--) {
        const c = bursts[i];
        if (c.kind !== 'cf') continue;
        c.x += c.vx; c.y += c.vy; c.vy += 0.09; c.vx *= 0.985; c.rot += 0.12; c.life -= 0.014;
        if (c.life <= 0) { bursts.splice(i, 1); continue; }
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
        ctx.globalAlpha = c.life; ctx.fillStyle = c.color;
        ctx.fillRect(-3.5, -2, 7, 4); ctx.restore();
      }

      effectRafId = requestAnimationFrame(draw);
    }

    effectResizeHandler = resize;
    window.addEventListener('resize', resize);
    resize();
    effectRafId = requestAnimationFrame(draw);
  }

  // === 9. ODLICZANIA NA ŻYWO ===
  function formatCountdown(kind, lang) {
    const now = new Date();
    const y = now.getFullYear();
    let target, prefixPL, prefixEN, donePL, doneEN;

    if (kind === 'newyear') {
      if (now.getMonth() === 0 && now.getDate() === 1) return lang === 'en' ? `Happy New Year ${y}!` : `Szczęśliwego Nowego Roku ${y}!`;
      target = new Date(y + 1, 0, 1, 0, 0, 0);
      prefixPL = `Do ${y + 1}`; prefixEN = `Until ${y + 1}`;
    } else if (kind === 'xmas') {
      target = new Date(y, 11, 24, 18, 0, 0);
      if (now >= target) return lang === 'en' ? 'Merry Christmas!' : 'Wesołych Świąt!';
      prefixPL = 'Do Wigilii'; prefixEN = 'Until Christmas Eve';
    } else if (kind === 'halloween') {
      target = new Date(y, 9, 31, 20, 0, 0);
      if (now >= target) return lang === 'en' ? 'Spooky Night!' : 'Strasznej nocy!';
      prefixPL = 'Do nocy Halloween'; prefixEN = 'Until Halloween Night';
    } else {
      target = new Date(y, now.getMonth(), now.getDate() + 1, 0, 0, 0);
      prefixPL = 'Koniec dnia za'; prefixEN = 'Day ends in';
    }

    const diff = Math.max(0, Math.floor((target - now) / 1000));
    const days = Math.floor(diff / 86400);
    const hrs = Math.floor((diff % 86400) / 3600).toString().padStart(2, '0');
    const mins = Math.floor((diff % 3600) / 60).toString().padStart(2, '0');
    const secs = (diff % 60).toString().padStart(2, '0');
    const prefix = lang === 'en' ? prefixEN : prefixPL;
    return days > 0 ? `${prefix}: ${days}d ${hrs}:${mins}:${secs}` : `${prefix}: ${hrs}:${mins}:${secs}`;
  }

  // === 10. INTERAKTYWNE AKCJE PIGUŁEK ===
  function attachInteraction(pill, cfg, title) {
    const state = { count: 0, toggled: false };

    if (cfg.aprilMode) {
      pill.classList.add('interactive');
      const jokesPL = [
        'Błąd 418: Jestem czajnikiem.',
        'System naprawy grawitacji: 99%... (zawiesił się).',
        'Twoja myszka waży teraz 4 kg.',
        'Kursor złożył wypowiedzenie w trybie natychmiastowym.'
      ];
      pill.addEventListener('click', (e) => {
        state.count++;
        const wrap = document.querySelector('.page-wrap, .app');
        if (triggerExtraBurst) triggerExtraBurst(e.clientX, e.clientY);
        playNotes([[300 + state.count * 40, 0, 0.09], [220, 0.08, 0.12]], 'sawtooth');

        if (state.count === 1) {
          if (wrap) wrap.classList.add('april-tilt');
          pill.textContent = 'SERIO, NIE KLIKAJ DRUGI RAZ';
          notifyToast('Mówiłem, żeby nie klikać! Przekrzywiłeś stronę!');
        } else if (state.count === 2) {
          if (wrap) {
            wrap.classList.remove('april-tilt');
            wrap.classList.add('april-quake');
            seasonTimeouts.push(setTimeout(() => wrap.classList.remove('april-quake'), 2100));
          }
          document.documentElement.classList.add('april-comic-mode');
          pill.textContent = 'O NIE, COMIC SANS! NIE KLIKAJ!';
          notifyToast('TRZĘSIENIE ZIEMI + TRYB COMIC SANS AKTYWNY!');
        } else if (state.count === 3) {
          if (wrap) {
            wrap.classList.add('april-gravity-flip');
            seasonTimeouts.push(setTimeout(() => wrap.classList.remove('april-gravity-flip'), 3200));
          }
          pill.textContent = 'GRAWITACJA ZEPSUTA • KLIKNIJ JESZCZE RAZ';
          notifyToast('Gratulacje, odwróciłeś grawitację na 3 sekundy!');
        } else if (state.count === 4) {
          if (wrap) {
            wrap.classList.add('april-mirror');
            seasonTimeouts.push(setTimeout(() => wrap.classList.remove('april-mirror'), 2800));
          }
          document.documentElement.classList.add('april-invert-mode');
          pill.textContent = 'TRYB LUSTRZANY + ODWRÓCONE KOLORY';
          notifyToast('Wszystko poszło w lustro! Kolejne kliknięcie resetuje chaos.');
        } else if (state.count === 5) {
          document.documentElement.classList.remove('april-comic-mode', 'april-invert-mode');
          if (wrap) wrap.classList.remove('april-tilt', 'april-mirror', 'april-gravity-flip');
          pill.textContent = 'PRIMA APRILIS • NAPRAWIONE (CHYBA)';
          notifyToast('Dobra, posprzątane... ale możesz zepsuć jeszcze raz!');
          state.count = 0;
        } else {
          if (title) { title.classList.remove('april-spin'); void title.offsetWidth; title.classList.add('april-spin'); }
          notifyToast(jokesPL[state.count % jokesPL.length]);
        }
      });
      return;
    }

    if (!cfg.interactive) return;
    pill.classList.add('interactive');

    pill.addEventListener('click', (e) => {
      state.count++;
      const x = e.clientX, y = e.clientY;

      switch (cfg.interactive) {
        case 'snowstorm':
          if (boostEffectFn) boostEffectFn();
          notifyToast('Śnieżyca włączona na chwilę!');
          break;
        case 'firework':
          if (triggerExtraBurst) triggerExtraBurst(x, y, 'fw');
          playNotes([[520, 0, 0.07], [780, 0.06, 0.12]], 'triangle');
          break;
        case 'wojciechBday':
          if (triggerExtraBurst) triggerExtraBurst(x, y);
          playNotes([[523, 0, 0.1], [659, 0.1, 0.1], [784, 0.2, 0.16]], 'triangle');
          notifyToast(`Sto lat, Wojciech! Życzenia #${state.count} zatwierdzone przez Wojciecha!`);
          break;
        case 'mecepyBday':
          if (triggerExtraBurst) triggerExtraBurst(x, y);
          playNotes([[523, 0, 0.1], [659, 0.1, 0.1], [784, 0.2, 0.18]], 'triangle');
          notifyToast(`Dzięki! To już ${state.count}. salwa urodzinowego konfetti!`);
          break;
        case 'flashbang':
          notifyToast('Ostrzeżenie: Załóż okulary przeciwsłoneczne! (100% bieli)');
          break;
        case 'counterPizza':
          notifyToast(`Zjedzono kawałków pizzy: ${state.count} 🍕`);
          break;
        case 'counterDonut':
          notifyToast(`Zjedzono pączków: ${state.count} (+${state.count * 350} kcal)`);
          break;
        case 'counterCoffee':
          notifyToast(`Wypito filiżanek espresso: ${state.count} ☕`);
          break;
        case 'counterChoco':
          notifyToast(`Zjedzono kostek czekolady: ${state.count} 🍫`);
          break;
        case 'heartsBurst':
          if (triggerExtraBurst) triggerExtraBurst(x, y, 'hearts');
          notifyToast('Wysłano dawkę serduszek ♥');
          break;
        case 'meow':
          playNotes([[680, 0, 0.1], [540, 0.1, 0.16]], 'sine');
          notifyToast(['Miau!', 'Mrrr...', 'Kotek domaga się głaskania.'][state.count % 3]);
          break;
        case 'piDigits': {
          const pi = '3.1415926535897932384626433832795028841971';
          notifyToast(`π = ${pi.slice(0, Math.min(pi.length, 4 + state.count * 2))}...`);
          break;
        }
        case 'matrixPill':
          state.toggled = !state.toggled;
          matrixColor = state.toggled ? '#ef4444' : '#00ff41';
          document.documentElement.style.setProperty('--season-accent', matrixColor);
          document.documentElement.style.setProperty('--live', matrixColor);
          notifyToast(state.toggled ? 'Wybrałeś czerwoną pigułkę. Witaj w prawdziwym świecie.' : 'Wybrałeś niebieską pigułkę. Powrót do symulacji.');
          break;
        case 'eggHunt': {
          const colors = ['złotą', 'szmaragdową', 'fioletową', 'tęczową', 'kosmiczną'];
          if (triggerExtraBurst) triggerExtraBurst(x, y);
          notifyToast(`Znalazłeś ${colors[state.count % colors.length]} pisankę! (${state.count} w koszyku)`);
          break;
        }
        case 'spaceLaunch':
          if (boostEffectFn) boostEffectFn();
          playNotes([[220, 0, 0.12], [330, 0.1, 0.12], [440, 0.2, 0.2]], 'sawtooth');
          notifyToast('3... 2... 1... START RAKIETY! 🚀');
          break;
        case 'bookQuote': {
          const q = [
            '„Czytanie dobrych książek jest niczym rozmowa z najwspanialszymi ludźmi.”',
            '„Kto czyta książki, żyje podwójnie.” — Umberto Eco',
            '„Pokój bez książek jest jak ciało bez duszy.”'
          ];
          notifyToast(q[state.count % q.length]);
          break;
        }
        case 'grill':
          if (boostEffectFn) boostEffectFn();
          notifyToast(`Kiełbaska #${state.count} wrzucona na ruszt!`);
          break;
        case 'forceSide': {
          state.toggled = !state.toggled;
          const col = state.toggled ? '#ef4444' : '#38bdf8';
          document.documentElement.style.setProperty('--season-accent', col);
          document.documentElement.style.setProperty('--live', col);
          playNotes(state.toggled ? [[180, 0, 0.2]] : [[420, 0, 0.16]], 'sawtooth');
          notifyToast(state.toggled ? 'Przeszedłeś na Ciemną Stronę Mocy!' : 'Powrót na Jasną Stronę Mocy!');
          break;
        }
        case 'confetti':
          if (triggerExtraBurst) triggerExtraBurst(x, y);
          break;
        case 'wish':
          if (boostEffectFn) boostEffectFn();
          notifyToast('Życzenie wysłane w kosmos ✨');
          break;
        case 'levelUp':
          playNotes([[523, 0, 0.08], [659, 0.08, 0.08], [784, 0.16, 0.08], [1046, 0.24, 0.18]], 'square');
          notifyToast(`LEVEL UP! Masz już ${state.count * 100} XP (Poziom ${state.count + 1})`);
          break;
        case 'devJoke': {
          const dj = [
            'Dlaczego programiści mylą Halloween z Bożym Narodzeniem? Bo OCT 31 == DEC 25.',
            'U mnie działa! (Status: 200 OK)',
            '99 bugów w kodzie... naprawiasz jednego, zostaje 127 bugów w kodzie.'
          ];
          notifyToast(dj[state.count % dj.length]);
          break;
        }
        case 'comicPow':
          if (triggerExtraBurst) triggerExtraBurst(x, y);
          notifyToast(['POW! 💥', 'BAM! ⚡', 'ZAP! ✨', 'KAPOW!'][state.count % 4]);
          break;
        case 'trickOrTreat':
          if (boostEffectFn) boostEffectFn();
          notifyToast(Math.random() > 0.45 ? 'Cukierek! 🍬 (+1 do zapasów)' : 'Psikus! 👻 Nietoperze przyspieszyły!');
          break;
        case 'playMusic':
          playNotes([[261.6, 0, 0.14], [329.6, 0.14, 0.14], [392, 0.28, 0.14], [523.2, 0.42, 0.24]], 'triangle');
          notifyToast('♫ Gramy retro synth! ♫');
          break;
        case 'hugBear':
          if (triggerExtraBurst) triggerExtraBurst(x, y, ['#e09f5a', '#fbbf24', '#fde68a']);
          notifyToast(`Przytulono misia! Licznik przytuleń: ${state.count} 🐻`);
          break;
        case 'fortune': {
          const f = [
            'Wróżba: Czeka Cię niespodziewany sukces w projekcie!',
            'Wróżba: Wkrótce trafisz na genialny pomysł o 2 w nocy.',
            'Wróżba: Zero błędów w kodzie przez najbliższy tydzień!',
            'Wróżba: Nadchodzi bardzo dobra wiadomość.'
          ];
          notifyToast(f[Math.floor(Math.random() * f.length)]);
          break;
        }
        case 'fridayLuck': {
          const r = Math.floor(Math.random() * 101);
          notifyToast(`Twój poziom szczęścia na Piątek 13-tego: ${r}%`);
          break;
        }
      }
    });
  }

  // === 11. PUBLICZNY PRZEŁĄCZNIK MOTYWU (DLA WSZYSTKICH) ===
  function ensurePublicToggle(hasAnyThemeAvailable) {
    const bar = document.querySelector('.utility-bar, .topbar');
    if (!bar) return;

    let btn = document.getElementById('seasonPublicToggle');
    if (!hasAnyThemeAvailable && !isUserDisabled()) {
      if (btn) btn.remove();
      return;
    }

    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'seasonPublicToggle';
      btn.className = 'season-toggle-btn';
      btn.addEventListener('click', () => {
        const nextOff = !isUserDisabled();
        setUserDisabled(nextOff);
        if (nextOff) {
          applySelection({ key: null, disabledByUser: true });
          notifyToast('Motyw sezonowy wyłączony — tryb podstawowy.');
        } else {
          applySelection(resolveCurrentSelection());
          notifyToast('Motyw sezonowy włączony.');
        }
      });

      const langSw = bar.querySelector('.lang-switcher');
      const actions = bar.querySelector('.icon-actions');
      if (langSw) bar.insertBefore(btn, langSw);
      else if (actions) actions.insertBefore(btn, actions.firstChild);
      else bar.appendChild(btn);
    }

    const off = isUserDisabled();
    const lang = localStorage.getItem('mecepy_lang') || 'pl';
    btn.classList.toggle('is-off', off);
    btn.innerHTML = `<span class="season-toggle-dot"></span><span>${
      off
        ? (lang === 'en' ? 'Theme: OFF' : 'Motyw: WYŁ')
        : (lang === 'en' ? 'Theme: ON' : 'Motyw: WŁ')
    }</span>`;
  }

  // === 12. NAKŁADANIE I CZYSZCZENIE MOTYWU ===
  let seasonIntervals = [];
  let seasonTimeouts = [];

  function findTargets() {
    let header = document.querySelector('.site-header, .page-header');
    const title = header
      ? header.querySelector('.site-title, .page-title, h1')
      : document.querySelector('.site-title, .page-title, h1');

    if (!header && title && title.parentElement) {
      const parent = title.parentElement;
      const cs = window.getComputedStyle(parent);
      const isRow = cs.display.includes('flex') && cs.flexDirection === 'row';
      if (!isRow && !parent.classList.contains('topbar') && parent.tagName !== 'NAV' && parent !== document.body) {
        header = parent;
      }
    }
    return { header, title };
  }

  function cleanupSeasonDOM() {
    seasonIntervals.forEach((id) => clearInterval(id));
    seasonIntervals = [];
    seasonTimeouts.forEach((id) => clearTimeout(id));
    seasonTimeouts = [];
    matrixColor = '#00ff41';

    document.documentElement.classList.remove('april-comic-mode', 'april-invert-mode');
    document.documentElement.style.removeProperty('--season-accent');
    document.documentElement.style.removeProperty('--live');
    document.documentElement.style.removeProperty('--mini-color');

    document.querySelectorAll('.season-injected').forEach((el) => el.remove());
    document.querySelectorAll('.season-header-anchor').forEach((el) => el.classList.remove('season-header-anchor'));
    document.querySelectorAll('.season-title-anchor').forEach((el) => el.classList.remove('season-title-anchor', 'april-spin'));
    document.querySelectorAll('.page-wrap, .app').forEach((el) => {
      el.classList.remove('april-tilt', 'april-gravity-flip', 'april-mirror', 'april-quake');
    });
    restoreTextTakeover();
  }

  function applySelection(sel) {
    stopEffect();
    cleanupSeasonDOM();

    const key = sel && sel.key ? sel.key : null;
    const autoHasSomething = !!getAutoSelection().key || !!sessionStorage.getItem(MANUAL_KEY);
    ensurePublicToggle(autoHasSomething || !!key);

    if (!key) {
      document.documentElement.removeAttribute('data-season');
      return;
    }

    const { header, title } = findTargets();
    const lang = localStorage.getItem('mecepy_lang') || 'pl';

    // Małe święto nietypowe (standardowy wygląd + napis)
    if (key === 'mini-dzien' && sel.mini) {
      document.documentElement.setAttribute('data-season', 'mini-dzien');
      document.documentElement.style.setProperty('--mini-color', sel.mini.color || '#93c5fd');
      if (header) {
        const row = document.createElement('div');
        row.className = 'season-pill-row season-injected';
        const pill = document.createElement('div');
        pill.className = 'season-pill interactive';
        pill.dataset.pl = `Dziś: ${sel.mini.pl}`;
        pill.dataset.en = `Today: ${sel.mini.en}`;
        pill.textContent = lang === 'en' ? `Today: ${sel.mini.en}` : `Dziś: ${sel.mini.pl}`;
        pill.addEventListener('click', () => {
          notifyToast(lang === 'en' ? `Unusual holiday: ${sel.mini.en}` : `Święto nietypowe: ${sel.mini.pl}`);
        });
        row.appendChild(pill);
        header.appendChild(row);
      }
      return;
    }

    const cfg = THEMES[key];
    if (!cfg) {
      document.documentElement.removeAttribute('data-season');
      return;
    }

    document.documentElement.setAttribute('data-season', key);

    if (cfg.wojciechMode) applyWojciechTakeover();
    else if (cfg.aprilMode) applyPrimaAprilisTexts();
    else if (cfg.googleRetro) applyGoogle1998(header, title);

    if (cfg.overlay) {
      const ov = document.createElement('div');
      ov.className = 'season-screen-overlay season-injected';
      ov.setAttribute('aria-hidden', 'true');
      document.body.appendChild(ov);
    }

    if (header) {
      header.classList.add('season-header-anchor');

      if (cfg.headerFx && HEADER_FX[cfg.headerFx]) {
        const clip = document.createElement('div');
        clip.className = 'season-header-clip season-injected';
        clip.setAttribute('aria-hidden', 'true');
        clip.innerHTML = HEADER_FX[cfg.headerFx]();
        header.insertBefore(clip, header.firstChild);
      }

      const row = document.createElement('div');
      row.className = 'season-pill-row season-injected';

      if (cfg.pl) {
        const pill = document.createElement('div');
        pill.className = 'season-pill';
        pill.dataset.pl = cfg.pl;
        pill.dataset.en = cfg.en;
        pill.textContent = lang === 'en' ? cfg.en : cfg.pl;
        attachInteraction(pill, cfg, title);
        row.appendChild(pill);
      }

      if (cfg.countdown) {
        const cd = document.createElement('div');
        cd.className = 'season-pill countdown-pill';
        const tick = () => {
          const curLang = localStorage.getItem('mecepy_lang') || 'pl';
          cd.textContent = formatCountdown(cfg.countdown, curLang);
        };
        tick();
        seasonIntervals.push(setInterval(tick, 1000));
        row.appendChild(cd);
      }

      if (row.children.length > 0) header.appendChild(row);
    }

    if (title && !cfg.googleRetro) {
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

  // === 13. UKRYTE MENU WYBORU MOTYWU ("motyw" NA STRONIE GŁÓWNEJ) ===
  function initSecretThemePicker() {
    if (!document.getElementById('projectsGrid')) return;

    let backdrop = null;

    function getCurrentMode() {
      try {
        const saved = sessionStorage.getItem(MANUAL_KEY);
        if (saved === '__none__') return '__none__';
        if (saved && THEMES[saved]) return saved;
      } catch (e) {}
      return '__auto__';
    }

    function updatePickerUI() {
      if (!backdrop) return;
      const mode = getCurrentMode();
      backdrop.querySelectorAll('.season-picker-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.pick === mode);
      });
    }

    function selectTheme(choice) {
      setUserDisabled(false);
      try {
        if (choice === '__auto__') sessionStorage.removeItem(MANUAL_KEY);
        else sessionStorage.setItem(MANUAL_KEY, choice);
      } catch (e) {}

      if (choice === '__auto__') applySelection(getAutoSelection());
      else if (choice === '__none__') applySelection({ key: null });
      else applySelection({ key: choice });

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
              <div class="season-picker-title">Ukryte menu motywów (${Object.keys(THEMES).length} specjalnych)</div>
              <div class="season-picker-sub">Plus ${MINI_DAYS.length} świąt nietypowych w Kalendarzu Świąt</div>
            </div>
            <button type="button" class="season-picker-close" id="seasonPickerClose" aria-label="Zamknij">✕</button>
          </div>
          <div class="season-picker-search-wrap">
            <input type="text" class="season-picker-search" id="seasonPickerSearch" placeholder="Szukaj motywu (np. Google, biały, Wojciech, Matrix, Miś)..." />
          </div>
          <div class="season-picker-modes">
            <button type="button" class="season-picker-btn" data-pick="__auto__" style="--btn-accent:#34d399;">
              <span class="season-picker-dot"></span>
              <span class="season-picker-name">Automatyczny (wg daty)</span>
            </button>
            <button type="button" class="season-picker-btn" data-pick="__none__" style="--btn-accent:#a1a6b3;">
              <span class="season-picker-dot"></span>
              <span class="season-picker-name">Domyślny (czysty kosmos)</span>
            </button>
          </div>
          <div class="season-picker-grid" id="seasonPickerGrid"></div>
          <div class="season-picker-foot">Wybrany motyw działa na całej stronie do zamknięcia karty • Esc aby zamknąć</div>
        </div>
      `;

      const grid = backdrop.querySelector('#seasonPickerGrid');
      const search = backdrop.querySelector('#seasonPickerSearch');

      function renderList(filterText = '') {
        const q = filterText.trim().toLowerCase();
        grid.innerHTML = '';
        Object.entries(THEMES).forEach(([key, cfg]) => {
          const label = cfg.menuPL || cfg.pl.split(' • ')[0];
          if (q && !label.toLowerCase().includes(q) && !key.includes(q)) return;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'season-picker-btn';
          btn.dataset.pick = key;
          btn.style.setProperty('--btn-accent', cfg.color || '#f3f4f6');
          btn.innerHTML = `
            <span class="season-picker-dot"></span>
            <span class="season-picker-name">${label}</span>
            ${cfg.badge ? `<span class="season-picker-tag">${cfg.badge}</span>` : ''}
          `;
          grid.appendChild(btn);
        });
        updatePickerUI();
      }

      search.addEventListener('input', () => renderList(search.value));

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) { closePicker(); return; }
        const btn = e.target.closest('.season-picker-btn');
        if (btn) selectTheme(btn.dataset.pick);
      });

      backdrop.querySelector('#seasonPickerClose').addEventListener('click', closePicker);
      document.body.appendChild(backdrop);
      renderList();
    }

    function openPicker() {
      buildPicker();
      updatePickerUI();
      backdrop.classList.add('open');
      const s = backdrop.querySelector('#seasonPickerSearch');
      if (s) { s.value = ''; s.dispatchEvent(new Event('input')); }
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
          if (backdrop && backdrop.classList.contains('open')) closePicker();
          else openPicker();
        }
      }
    });
  }

  // === 14. PUBLICZNE API DLA PODSTRONY kalendarz.html ===
  window.MECEPY_THEMES = {
    THEMES,
    MINI_DAYS,
    previewSpecial(key) {
      setUserDisabled(false);
      try { sessionStorage.setItem(MANUAL_KEY, key); } catch (e) {}
      applySelection({ key });
    },
    previewMini(month, day) {
      const found = MINI_DAYS.find(([m, d]) => m === month && d === day);
      if (!found) return;
      setUserDisabled(false);
      try { sessionStorage.setItem(MANUAL_KEY, `mini:${month}-${day}`); } catch (e) {}
      applySelection({ key: 'mini-dzien', mini: { pl: found[2], en: found[3], color: found[4] } });
    },
    resetAuto() {
      setUserDisabled(false);
      try { sessionStorage.removeItem(MANUAL_KEY); } catch (e) {}
      applySelection(getAutoSelection());
    },
    getCalendarEntries() {
      const entries = [];
      Object.entries(THEMES).forEach(([key, cfg]) => {
        entries.push({
          type: 'special',
          key,
          month: cfg.month,
          day: cfg.day,
          dateLabel: cfg.dateLabel,
          pl: cfg.menuPL || cfg.pl.split(' • ')[0],
          en: cfg.menuEN || cfg.en.split(' • ')[0],
          color: cfg.color,
          interactive: !!(cfg.interactive || cfg.aprilMode || cfg.googleRetro || cfg.countdown),
          badge: cfg.badge || (cfg.interactive ? 'Interaktywny' : 'Motyw')
        });
      });
      MINI_DAYS.forEach(([m, d, pl, en, color]) => {
        const dd = String(d).padStart(2, '0');
        const mm = String(m).padStart(2, '0');
        entries.push({
          type: 'mini',
          month: m,
          day: d,
          dateLabel: `${dd}.${mm}`,
          pl,
          en,
          color,
          interactive: false,
          badge: 'Napis'
        });
      });
      entries.sort((a, b) => (a.month - b.month) || (a.day - b.day));
      return entries;
    }
  };

  // === 15. START ===
  function init() {
    applySelection(resolveCurrentSelection());
    initSecretThemePicker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
