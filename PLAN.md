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
3. **Raporty planu** — ukończone: zaplanowane godziny, liczba i rodzaj służb, zmiany w weekend/święto, pełny etat oraz miesięczny wymiar. Raport oznacza różnicę jako nadwyżkę/niedobór planu, nie potwierdzone nadgodziny.
4. **Bilans rzeczywistego czasu** — dodać potwierdzanie przepracowanych godzin, jeżeli raport ma pokazywać faktyczne nadgodziny, a nie prognozę z grafiku.
5. **Wysadka / odbiór nadgodzin** — osobny wpis odbioru czasu, nie definicja zmiany. Wskazuje datę oraz służbę zdjętą z planu i zmniejsza dostępne saldo o pełną długość tej służby. Implementować po ustaleniu ewidencji faktycznej pracy i salda.
6. **Dane świąteczne i eksport** — ukończone wstępnie: ustawowa lista lokalna, odświeżanie API i cache offline; dalej dopracować eksport CSV/JSON.
7. **PWA i niezawodność offline** — dopracować aktualizacje service workera, ikony, obsługę braku sieci i kopie zapasowe.
8. **Publikacja** — GitHub Actions buduje `dist` i publikuje na GitHub Pages po pushu do `main`.

## Reguły do uzgodnienia

- Czy raport ma w przyszłości obejmować potwierdzanie rzeczywiście przepracowanych godzin, czy pozostać podsumowaniem grafiku?
- Czy zmiana obejmuje przerwy, dyżury, urlopy i inne nieobecności?
- Jakiego formatu eksportu i kopii zapasowej potrzebujesz?

## Święta

Kandydatem na źródło jest `https://nagerholidays.com/api/v4/Holidays/PL/{rok}`. Dane mają być buforowane lokalnie; przed użyciem w raportach trzeba porównać je z obowiązującą polską ustawą o dniach wolnych od pracy. Aplikacja ma zachować poprzednio pobraną listę offline.

Cała zmiana jest przypisywana do daty rozpoczęcia: zmiana 19:00–07:00 rozpoczęta 24 grudnia daje 12 godzin świątecznych, a zmiana rozpoczęta 31 stycznia obciąża styczeń. Nie dzielimy służby o północy ani przy zmianie miesiąca.
