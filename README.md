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

Widok `Zmiany` służy do definiowania nazwy, koloru i godzin własnych służb oraz rotacji. Rotację buduje się z tych służb i dni wolnych, a następnie przypisuje do zakresu dat. Dzień wolny przesuwa cykl, ale nie tworzy oznaczenia w kalendarzu. Ręczne zmiany dnia nadpisują rotację; można je usunąć, by wrócić do wyliczenia cyklu.

Ustawienia aplikacji otwiera zębatka w nagłówku. W kartach `Wygląd` można włączyć tryb ciemny i numery tygodni ISO, a w `Dane i kopie` zarządzać kopiami zapasowymi. Preferencje są zapisywane lokalnie na urządzeniu.

W `Ustawienia → Dane i kopie` można pobrać plik JSON albo wskazać plik do przywrócenia. Import najpierw pokazuje zawartość kopii i wymaga osobnego potwierdzenia. Opcjonalna integracja Google Drive zapisuje jeden widoczny plik `ShiftCalc-backup.json` dopiero po kliknięciu użytkownika; ShiftCalc nie ma własnych kont.

Żeby włączyć Google Drive:

1. W Google Cloud utwórz projekt, włącz Google Drive API i utwórz klienta OAuth typu **Web application**.
2. Dodaj origin aplikacji do autoryzowanych originów JavaScript, na przykład `http://localhost:5173` oraz produkcyjny origin GitHub Pages.
3. W ekranie zgody skonfiguruj aplikację i dodaj swoje konto Google jako testowego użytkownika, jeśli projekt pozostaje w trybie testowym.
4. Skopiuj klient ID do lokalnego `.env` (możesz zacząć od `.env.example`) jako `VITE_GOOGLE_CLIENT_ID` i ustaw tę samą wartość jako zmienną repozytorium GitHub `VITE_GOOGLE_CLIENT_ID` (Settings → Secrets and variables → Actions → Variables). Client ID jest publiczną konfiguracją OAuth, nie sekretem.

W przeglądarce przechowywany jest wyłącznie krótkotrwały token dostępu podczas żądania; nie zapisujemy tokenu odświeżającego ani hasła Google. Zakres Drive jest ograniczony do plików utworzonych lub wskazanych aplikacji (`drive.file`). Produkcyjna aplikacja Google może wymagać przejścia procesu weryfikacji Google.

Przycisk `Udostępnij` w kalendarzu tworzy link tylko do odczytu z migawką wybranego zakresu. Link zawiera służby i święta, nie zawiera raportów, ustawień ani Wysadek. Migawka jest kompaktowo kodowana i kompresowana w fragmencie URL, nie jest wysyłana do serwera GitHub Pages, ale każda osoba mająca link może ją odczytać. Link nie aktualizuje się po zmianie grafiku i nie można go zdalnie unieważnić — po zmianie danych należy utworzyć nowy. Krótkie, czytelne kody udostępniania wymagałyby serwera przechowującego migawki.

Reguła silnika: służba należy do miesiąca rozpoczęcia. Logika i testy znajdują się w `src/features/schedule/scheduleEngine.ts` oraz `scheduleEngine.test.ts`.

Raporty pokazują grafik planowany, pełny etat i miesięczny okres rozliczeniowy. Cała nocna służba rozpoczęta w święto jest przypisywana do tego świątecznego dnia; godziny nie są dzielone o północy. Różnica od normy jest na razie różnicą planu, nie ewidencją nadgodzin.

## GitHub Pages

Workflow w `.github/workflows/pages.yml` buduje aplikację i publikuje `dist` przy pushu do `main`. W repozytorium włącz **Settings → Pages → GitHub Actions**. Dla repozytorium `shiftCalc` ustawiony jest base path `/shiftCalc/` w buildzie Actions.

## Proponowany rytm zmian

Pracuj na krótkich gałęziach `feat/...` i `fix/...`, uruchom przed scaleniem `npm test`, `npm run lint` oraz `npm run build`, a gotowe zmiany scalaj do `main`. Historia zmian zostaje w GitHub; Codex może iterować na plikach i proponować kolejne commity do przeglądu.
