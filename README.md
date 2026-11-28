# ShiftCalc

Kalendarz zmianowy rozwijany jako aplikacja webowa i PWA. Interfejs jest po polsku, a docelowo dane grafiku będą przechowywane lokalnie i dostępne bez sieci.

## Uruchomienie

Wymagany Node.js 20 lub nowszy oraz npm.

```sh
npm ci
npm run dev
```

Vite poda adres lokalnego podglądu (zwykle `http://localhost:5173`). Przydatne polecenia:

```sh
npm test          # Vitest
npm run lint      # ESLint
npm run format    # Prettier
npm run build     # kontrola TypeScript i build produkcyjny
npm run preview   # podgląd katalogu dist
```

## Układ projektu

- `src/app` — składanie aplikacji i koordynacja stanu.
- `src/components` — kalendarz, formularz dnia, nawigacja i ustawienia zmian/rotacji.
- `src/features/schedule` — silnik wyliczający grafik z rotacji oraz wyjątków ręcznych.
- `src/features/holidays` — ustawowe święta, odświeżanie API i cache offline.
- `src/features/reports` — miesięczny wymiar i podsumowanie grafiku.
- `src/services/storage` — zapis wersjonowany i migracja poprzedniego formatu.
- `src/types` — współdzielone typy domenowe.
- `public` — pliki statyczne PWA.

W `Ustawienia → Zmiany` można definiować nazwę, kolor i godziny własnych służb. W `Ustawienia → Rotacje` buduje się cykl z tych służb i dni wolnych, a następnie przypisuje go do zakresu dat. Dzień wolny przesuwa cykl, ale nie tworzy oznaczenia w kalendarzu. Ręczne zmiany dnia nadpisują rotację; można je usunąć, by wrócić do wyliczenia cyklu.

Reguła silnika: służba należy do miesiąca rozpoczęcia. Logika i testy znajdują się w `src/features/schedule/scheduleEngine.ts` oraz `scheduleEngine.test.ts`.

Raporty pokazują grafik planowany, pełny etat i miesięczny okres rozliczeniowy. Cała nocna służba rozpoczęta w święto jest przypisywana do tego świątecznego dnia; godziny nie są dzielone o północy. Różnica od normy jest na razie różnicą planu, nie ewidencją nadgodzin.

## GitHub Pages

Workflow w `.github/workflows/pages.yml` buduje aplikację i publikuje `dist` przy pushu do `main`. W repozytorium włącz **Settings → Pages → GitHub Actions**. Dla repozytorium `shiftCalc` ustawiony jest base path `/shiftCalc/` w buildzie Actions.

## Proponowany rytm zmian

Pracuj na krótkich gałęziach `feat/...` i `fix/...`, uruchom przed scaleniem `npm test`, `npm run lint` oraz `npm run build`, a gotowe zmiany scalaj do `main`. Historia zmian zostaje w GitHub; Codex może iterować na plikach i proponować kolejne commity do przeglądu.
