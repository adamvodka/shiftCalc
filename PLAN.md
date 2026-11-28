# ShiftCalc — plan rozwoju

## Ułożona architektura

- `app` koordynuje widoki i wspólny stan, a komponenty UI pozostają w `components`.
- `features` zawiera reguły domenowe. Obliczenia raportowe nie powinny być ukryte w komponentach.
- `services` obsługuje granice systemowe: localStorage, import świąt, eksport i backup.
- `types` przechowuje wspólne kontrakty danych.
- TypeScript pilnuje kształtu danych; Vitest obejmuje reguły, zwłaszcza rozliczenie godzin na granicy miesięcy.

## Etapy

1. **Podgląd i fundamenty** — ukończone: Vite, React, TypeScript, kalendarz, PWA, testy, lint i formatowanie.
2. **Model grafiku i interakcje** — ukończone: własne definicje zmian, edycja dnia, cykle z dniami wolnymi, przypisanie rotacji do zakresu, wykrywanie nakładających się rotacji, ręczne wyjątki i wybór roku/miesiąca.
3. **Dopracowanie reguł czasu pracy** — przerwy, dyżury, nieobecności, nocne godziny i szczególne zasady rozliczeń; poszerzenie testów granicznych.
4. **Dane świąteczne i raporty** — pobieranie świąt PL z cache i aktualizacją po połączeniu; podsumowania, CSV/JSON.
5. **PWA i niezawodność offline** — dopracować aktualizacje service workera, ikony, obsługę braku sieci i kopie zapasowe.
6. **Publikacja** — GitHub Actions buduje `dist` i publikuje na GitHub Pages po pushu do `main`.

## Reguły do uzgodnienia

- Czy zmiana zawsze należy w całości do miesiąca rozpoczęcia? Na przykład 12 godzin 31.01 → 01.02 liczymy w styczniu.
- Czy godziny nocne i praca w święto mają osobne podsumowania?
- Czy zmiana obejmuje przerwy, dyżury, urlopy i inne nieobecności?
- Jakiego formatu eksportu i kopii zapasowej potrzebujesz?

## Święta

Kandydatem na źródło jest `https://date.nager.at/api/v3/PublicHolidays/{rok}/PL`. Dane mają być buforowane lokalnie; przed użyciem w raportach trzeba porównać je z obowiązującą polską ustawą o dniach wolnych od pracy. Aplikacja ma zachować poprzednio pobraną listę offline.
