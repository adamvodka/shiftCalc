# ShiftCalc — plan rozwoju

## Ułożona architektura

- `app` koordynuje widoki i wspólny stan, a komponenty UI pozostają w `components`.
- `features` zawiera reguły domenowe. Obliczenia raportowe nie powinny być ukryte w komponentach.
- `services` obsługuje granice systemowe: localStorage, import świąt, eksport i backup.
- `types` przechowuje wspólne kontrakty danych.
- TypeScript pilnuje kształtu danych; Vitest obejmuje reguły, zwłaszcza rozliczenie godzin na granicy miesięcy.

## Etapy

1. **Podgląd i fundamenty** — ukończone: Vite, React, TypeScript, kalendarz, nawigacja, formularz zmiany, przykładowe święta, localStorage, Vitest, ESLint i Prettier.
2. **Model grafiku** — dopracować typy zmiany (start/koniec, przerwy, rodzaje), edycję i usuwanie oraz migracje danych lokalnych.
3. **Silnik czasu pracy** — jawne zasady przypisania zmiany do miesiąca rozpoczęcia, godzin nocnych, przerw, świąt i dni wolnych; testy graniczne i raporty.
4. **Dane świąteczne i raporty** — pobieranie świąt PL z cache i aktualizacją po połączeniu; podsumowania godzin/służb oraz CSV/JSON.
5. **PWA i niezawodność offline** — dopracować aktualizacje service workera, ikony, obsługę braku sieci i kopie zapasowe.
6. **Publikacja** — GitHub Actions buduje `dist` i publikuje na GitHub Pages po pushu do `main`.

## Reguły do uzgodnienia

- Czy zmiana zawsze należy w całości do miesiąca rozpoczęcia? Na przykład 12 godzin 31.01 → 01.02 liczymy w styczniu.
- Czy godziny nocne i praca w święto mają osobne podsumowania?
- Czy zmiana obejmuje przerwy, dyżury, urlopy i inne nieobecności?
- Jakiego formatu eksportu i kopii zapasowej potrzebujesz?

## Święta

Kandydatem na źródło jest `https://date.nager.at/api/v3/PublicHolidays/{rok}/PL`. Dane mają być buforowane lokalnie; przed użyciem w raportach trzeba porównać je z obowiązującą polską ustawą o dniach wolnych od pracy. Aplikacja ma zachować poprzednio pobraną listę offline.
