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
    [5
