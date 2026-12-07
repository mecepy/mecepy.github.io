# MECEPY

Główna strona internetowa łącząca moje projekty webowe, informacje o mnie, linki do mediów społecznościowych oraz portfolio graficzne.

👉 **Strona na żywo:** https://mecepy.github.io/

---

## Struktura projektu

| Plik | Rola |
| :--- | :--- |
| `index.html` | Strona główna — wybór projektów oraz przejście do podstron informacyjnych |
| `o-mnie.html` | Podstrona z informacjami o mnie i zakresem działań |
| `social.html` | Podstrona z linkami do profili i szybkim kopiowaniem nicków |
| `portfolio.html` | Galeria prac graficznych, ilustracji i fotografii z filtrami oraz podglądem |
| `style.css` | Wspólne style, kolorystyka, animacje i skalowanie (PC / telefon) |
| `projekty.js` | Konfiguracja kafelków w sekcji **Projekty** na stronie głównej |
| `skrypty.js` | Animowane tło kosmosu, przełącznik języka `PL / EN`, kopiowanie i podgląd prac |
| `LICENSE` | Warunki praw autorskich i zakaz użycia komercyjnego |

---

## Jak rozbudowywać stronę

### Dodanie nowego projektu (lewa kolumna)
1. Otwórz plik `projekty.js`.
2. Zmień wybrane pole z `aktywny: false` na `aktywny: true`, wpisz nazwę (`nazwaPL`, `nazwaEN`) oraz pełny adres w polu `link`.
3. Zapisz zmiany (**Commit changes**) — kafelek odblokuje się automatycznie.

### Dodanie nowej pracy w Portfolio
1. Wrzuć plik graficzny (np. `.webp` lub `.jpg`) do folderu `prace/`.
2. W pliku `portfolio.html` skopiuj jeden blok `<article class="work-card">...</article>`, ustaw kategorię (`grafika`, `ilustracja` lub `foto`) i podmień ścieżkę w `<img src="prace/nazwa.jpg" ... />`.
3. Dla cięższych materiałów (np. duże PDF-y, archiwa, filmy) wklej link z Dysku Google w element `<a class="work-link" href="...">`.

---

## Prawa autorskie

© 2026 Mecepy. Wszelkie prawa zastrzeżone.  
Zakaz kopiowania oraz wykorzystywania plików, grafik i treści w celach komercyjnych i marketingowych. Szczegóły znajdują się w pliku [`LICENSE`](LICENSE).
