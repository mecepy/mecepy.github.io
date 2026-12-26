# MECEPY — Oficjalna strona główna

Centralny hub webowy skupiający autorskie projekty, gry przeglądarkowe, narzędzia imprezowe, karciankę, informacje o autorze, linki do profili społecznościowych oraz rozbudowany system motywów sezonowych z kalendarzem świąt nietypowych.

**Adres produkcyjny (GitHub Pages):** https://mecepy.github.io/

---

## Zawartość strony głównej (`index.html`)

Strona główna została zaprojektowana jako dwujęzyczny (`PL / EN`), responsywny punkt startowy działający bez zewnętrznych frameworków i bez reklam.

* **Tło i warstwa użytkowa:** animowane tło kosmosu renderowane na `<canvas>` (`#spaceCanvas`), górny pasek narzędziowy z przełącznikiem języka `PL / EN` oraz publicznym przełącznikiem aktywnego motywu sezonowego (`Motyw: WŁ / WYŁ`).
* **Kafle statusu na żywo (3 widżety):**
  * **Czas lokalny** — zegar działający w czasie rzeczywistym z aktualną datą.
  * **Pogoda** — bieżąca temperatura, temperatura odczuwalna, nazwa miejscowości oraz dopasowana ikona SVG.
  * **Statystyki odwiedzin (`TOTAL`)** — licznik łącznej liczby wyświetleń strony.
* **Lewa kolumna — Sekcja „Projekty”:** dynamicznie generowana siatka kafelków z pliku `projekty.js`, prowadząca do aktywnych projektów webowych (m.in. gier przeglądarkowych, karcianki i narzędzi autorskich).
* **Prawa kolumna — Sekcja „Informacje”:** nawigacja do wszystkich podstron w repozytorium (`O mnie`, `Media społecznościowe`, `Kalendarz świąt`) oraz zablokowana pozycja `Portfolio` oznaczona statusem `OFF`.
* **Warstwa techniczna i prawna:** pełne metadane SEO (Open Graph, Twitter Card, dane strukturalne `application/ld+json`, kanoniczny URL, ikona `favicon.svg`), obsługa regulaminu i licencji (`regulamin.js`, `licencja.js`), komunikat `<noscript>` przy wyłączonym JavaScript oraz lekka analityka ruchu (**Umami Cloud** i **GoatCounter**).

---

## Przegląd podstron

* **`o-mnie.html` (O mnie)** — zwięzłe przedstawienie autora, głównych zainteresowań, podejścia do tworzenia projektów oraz zakresu realizowanych prac.
* **`social.html` (Media społecznościowe)** — zestawienie profili w serwisach społecznościowych (z Instagramem jako głównym kanałem kontaktu) wraz z funkcją szybkiego kopiowania nicków jednym kliknięciem.
* **`kalendarz.html` (Kalendarz świąt)** — interaktywny wykaz świąt specjalnych i nietypowych wyposażony w wyszukiwarkę, filtrowanie po miesiącach i typach okazji oraz przycisk **Podgląd** dla każdego motywu.
* **`portfolio.html` (Portfolio — WYŁĄCZONE / `OFF`)** — galeria prac graficznych, ilustracji i fotografii jest obecnie **całkowicie wyłączona** na stronie głównej i **nie jest planowane jej szybkie przywrócenie**. Plik pozostaje w repozytorium w stanie nieaktywnym (odpowiedni link w `index.html` jest zakomentowany i zastąpiony zablokowanym przyciskiem ze statusem `OFF`).

---

## System motywów sezonowych

Za oprawę okolicznościową strony odpowiadają moduły `motywy.js` oraz `motywy.css`:

* **43 pełne motywy specjalne** — automatycznie zmieniają paletę barw, tło, dekoracje nagłówka, ikony przy tytule oraz animacje na `canvas` w zależności od daty (m.in. *Święta*, *Sylwester*, *Urodziny Wojciecha 12.01*, *Dzień Koloru Białego*, *Prima Aprilis*, *Dzień Matrixa*, *Dzień Google 1998*, *Halloween*, *Dzień Misia*).
* **Ponad 100 małych świąt nietypowych** — zachowują standardowy wygląd strony, wyświetlając w nagłówku subtelną etykietę z nazwą aktualnej okazji.
* **Interaktywne akcje i odliczania** — klikalne elementy w nagłówku uruchamiające dedykowane akcje (liczniki, konfetti, odliczania na żywo, efekty dźwiękowe).
* **Publiczny przełącznik `Motyw: WŁ / WYŁ`** — umożliwia każdemu użytkownikowi tymczasowe wyłączenie motywu specjalnego i powrót do domyślnego stylu.
* **Ukryte menu (`motyw`)** — wpisanie słowa `motyw` na klawiaturze na stronie głównej otwiera wyszukiwarkę pozwalającą ręcznie przetestować dowolny motyw w ramach bieżącej sesji karty (`sessionStorage`).

---

## Struktura plików repozytorium

| Plik | Rola w projekcie |
| :--- | :--- |
| `index.html` | Strona główna — widżety na żywo, siatka projektów, nawigacja, metadane SEO i analityka |
| `o-mnie.html` | Podstrona z informacjami o autorze i kierunkach działania |
| `social.html` | Podstrona z linkami do profili społecznościowych i kopiowaniem nicków |
| `kalendarz.html` | Interaktywny kalendarz świąt nietypowych z wyszukiwarką i podglądem motywów |
| `portfolio.html` | Archiwalna podstrona galerii prac (**wyłączona na stronie głównej — status `OFF`**) |
| `style.css` | Główne arkusze stylów, siatka układu, animacje i responsywność (PC / urządzenia mobilne) |
| `motywy.css` | Style 43 motywów specjalnych, nakładek, przełącznika, ukrytego menu oraz kalendarza |
| `projekty.js` | Konfiguracja kafelków renderowanych w sekcji **Projekty** na stronie głównej |
| `skrypty.js` | Animowane tło kosmosu (`canvas`), widżety, przełącznik `PL / EN` i obsługa interfejsu |
| `motywy.js` | Silnik motywów sezonowych (detekcja dat, efekty `canvas`, akcje, odliczania, ukryte menu) |
| `licencja.js` | Moduł prezentacji informacji licencyjnych i ochrony praw autorskich na stronie |
| `regulamin.js` | Moduł regulaminu korzystania ze strony |
| `favicon.svg` | Wektorowa ikona karty przeglądarki |
| `LICENSE` | Pełna treść warunków praw autorskich |

---

## Rozbudowa i utrzymanie

### Dodanie lub aktywacja projektu (`projekty.js`)
1. Otwórz plik `projekty.js`.
2. Zmień właściwość wybranego wpisu z `aktywny: false` na `aktywny: true`, uzupełnij pola `nazwaPL`, `nazwaEN` oraz pełny adres URL w polu `link`.
3. Zapisz zmiany (**Commit changes**) — kafelek pojawi się automatycznie na stronie głównej.

### Dodanie nowego święta lub motywu (`motywy.js` / `motywy.css`)
1. Otwórz plik `motywy.js`.
2. Dla małego święta (etykieta w nagłówku) dodaj wpis do tablicy `MINI_DAYS` w formacie `[miesiąc, dzień, 'Nazwa PL', 'Nazwa EN', '#kolor']`.
3. Dla pełnego motywu zdefiniuj wpis w obiekcie `THEMES`, dodaj warunek daty w `getAutoSelection()` oraz opcjonalne reguły CSS w `motywy.css` pod selektorem `:root[data-season="nazwa"]`.

### Status sekcji Portfolio
Sekcja `Portfolio` pozostaje wyłączona na czas nieokreślony i nie wymaga bieżącej aktualizacji. W razie przyszłej decyzji o jej przywróceniu aktywacja wymaga odkomentowania linku do `portfolio.html` w `index.html` oraz usunięcia zablokowanego przycisku `OFF`.

---

## Technologie i analityka

* **Stack:** czysty HTML5, CSS3, Vanilla JavaScript (ES6+), Canvas 2D oraz ikony SVG — brak kroku budowania, natychmiastowe wdrażanie na GitHub Pages.
* **Analityka:** **Umami Cloud** oraz **GoatCounter** (zliczanie wizyt bez reklam i ciężkich trackerów).

---

## Prawa autorskie

© 2026 Mecepy. Wszelkie prawa zastrzeżone.  
Zakaz kopiowania oraz wykorzystywania plików, grafik i treści w celach komercyjnych i marketingowych. Szczegółowe warunki znajdują się w pliku [`LICENSE`](LICENSE).
