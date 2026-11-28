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
- `src/components` — elementy interfejsu niezależne od reguł biznesowych.
- `src/features` — logika domenowa grafiku, świąt, czasu pracy i raportów.
- `src/services` — integracje techniczne: lokalny zapis, API i backup.
- `src/types` — współdzielone typy domenowe.
- `public` — pliki statyczne PWA.

Reguła silnika: służba należy do miesiąca rozpoczęcia. Obliczenia znajdują się w `src/features/schedule/shiftCalculations.ts`, a przykładowy przypadek 31 stycznia → 1 lutego ma test Vitest.

## GitHub Pages

Workflow w `.github/workflows/pages.yml` buduje aplikację i publikuje `dist` przy pushu do `main`. W repozytorium włącz **Settings → Pages → GitHub Actions**. Dla repozytorium `shiftCalc` ustawiony jest base path `/shiftCalc/` w buildzie Actions.

## Proponowany rytm zmian

Pracuj na krótkich gałęziach `feat/...` i `fix/...`, uruchom przed scaleniem `npm test`, `npm run lint` oraz `npm run build`, a gotowe zmiany scalaj do `main`. Historia zmian zostaje w GitHub; Codex może iterować na plikach i proponować kolejne commity do przeglądu.
