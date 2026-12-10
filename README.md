# MECEPY

Główna strona internetowa łącząca moje projekty webowe, informacje o mnie, linki do mediów społecznościowych, portfolio graficzne oraz system motywów sezonowych z kalendarzem świąt nietypowych.

👉 **Strona na żywo:** https://mecepy.github.io/

---

## Struktura projektu

| Plik | Rola |
| :--- | :--- |
| `index.html` | Strona główna — widżety na żywo (czas, pogoda, odwiedziny), wybór projektów oraz przejście do podstron |
| `kalendarz.html` | Kalendarz świąt nietypowych z wyszukiwarką, filtrami miesięcy/typów i podglądem każdego motywu |
| `o-mnie.html` | Podstrona z informacjami o mnie i zakresem działań |
| `social.html` | Podstrona z linkami do profili i szybkim kopiowaniem nicków |
| `portfolio.html` | Galeria prac graficznych, ilustracji i fotografii z filtrami oraz podglądem |
| `style.css` | Wspólne style, kolorystyka, animacje i skalowanie (PC / telefon) |
| `motywy.css` | Style 43 motywów specjalnych, nakładek, publicznego przełącznika, ukrytego menu oraz kalendarza |
| `projekty.js` | Konfiguracja kafelków w sekcji **Projekty** na stronie głównej |
| `skrypty.js` | Animowane tło kosmosu, przełącznik języka `PL / EN`, kopiowanie i podgląd prac |
| `motywy.js` | Silnik motywów sezonowych (wykrywanie dat, efekty `canvas`, interakcje, odliczania i ukryte menu) |
| `LICENSE` | Warunki praw autorskich i zakaz użycia komercyjnego |

---

## Motywy sezonowe i kalendarz świąt

* **43 pełne motywy specjalne** — automatycznie zmieniają kolorystykę, tło, dekoracje nagłówka, ikony przy tytule i animacje na `canvas` (m.in. *Święta*, *Sylwester*, *Urodziny Wojciecha 12.01*, *Dzień Koloru Białego*, *Prima Aprilis*, *Dzień Matrixa*, *Dzień Google 1998*, *Halloween*, *Dzień Misia*).
* **Ponad 100 małych świąt nietypowych** — zachowują standardowy wygląd strony i wyświetlają etykietę z nazwą aktualnego święta.
* **Interaktywne akcje i odliczania** — klikalne pigułki w nagłówku (liczniki, konfetti, odliczania na żywo, efekty dźwiękowe).
* **Publiczny przełącznik `Motyw: WŁ / WYŁ`** — dostępny na górnym pasku dla każdego odwiedzającego, pozwala wrócić do domyślnego wyglądu.
* **Ukryte menu (`motyw`)** — wpisanie słowa `motyw` na klawiaturze na stronie głównej otwiera wyszukiwarkę i ręczny wybór dowolnego motywu na czas bieżącej karty przeglądarki (`sessionStorage`).
* **Kalendarz świąt (`kalendarz.html`)** — pełna lista okazji z wyszukiwarką, podziałem na miesiące i przyciskiem **Podgląd**.

---

## Jak rozbudowywać stronę

### Dodanie nowego projektu (lewa kolumna)
1. Otwórz plik `projekty.js`.
2. Zmień wybrane pole z `aktywny: false` na `aktywny: true`, wpisz nazwę (`nazwaPL`, `nazwaEN`) oraz pełny adres w polu `link`.
3. Zapisz zmiany (**Commit changes**) — kafelek odblokuje się automatycznie.

### Dodanie nowego święta lub motywu
1. Otwórz plik `motywy.js`.
2. Dla małego święta (sam napis w nagłówku) dopisz wiersz w tablicy `MINI_DAYS` w formacie `[miesiąc, dzień, 'Nazwa PL', 'Nazwa EN', '#kolor']`.
3. Dla pełnego motywu dodaj wpis w obiekcie `THEMES`, warunek daty w `getAutoSelection()` oraz ewentualne style w `motywy.css` pod selektorem `:root[data-season="nazwa"]`.

### Dodanie nowej pracy w Portfolio
1. Wrzuć plik graficzny (np. `.webp` lub `.jpg`) do folderu `prace/`.
2. W pliku `portfolio.html` skopiuj jeden blok `<article class="work-card">...</article>`, ustaw kategorię (`grafika`, `ilustracja` lub `foto`) i podmień ścieżkę w `<img src="prace/nazwa.jpg" ... />`.
3. Dla cięższych materiałów (np. duże PDF-y, archiwa, filmy) wklej link z Dysku Google w element `<a class="work-link" href="...">`.

---

## Prawa autorskie

© 2026 Mecepy. Wszelkie prawa zastrzeżone.  
Zakaz kopiowania oraz wykorzystywania plików, grafik i treści w celach komercyjnych i marketingowych. Szczegóły znajdują się w pliku [`LICENSE`](LICENSE).
