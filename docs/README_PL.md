<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity RU — Open Source Localizer" width="100%">

<br><br>

# 🌍 Lokalizator Antigravity 2

**Pełna lokalizacja Google Antigravity 2 na 13 języków dla Windows, macOS (Intel i Apple Silicon) oraz Linux (x64 i arm64) jednym poleceniem.**

*Zainstaluj raz — tłumaczenia aktualizują się same w IDE, języki przełączasz jednym kliknięciem, a aktualizacje IDE są wykrywane automatycznie.*

[English](../README.md) · [Русский](README_RU.md) · [简体中文](README_ZH_CN.md) · [繁體中文](README_ZH_TW.md) · [Українська](README_UK.md) · [Беларуская](README_BE.md) · [Español](README_ES.md) · [Português](README_PT_BR.md) · [Deutsch](README_DE.md) · [Français](README_FR.md) · [日本語](README_JA.md) · [한국어](README_KO.md) · [Türkçe](README_TR.md) · **Polski**

<br>

[![Antigravity](https://img.shields.io/badge/Antigravity-2.37.0-6366f1?style=for-the-badge&logo=google&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![Languages](https://img.shields.io/badge/Languages-13%20(Auto--Detect)-10b981?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru)
[![Platform](https://img.shields.io/badge/Windows%20%7C%20macOS%20%7C%20Linux-0078D6?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![License](https://img.shields.io/badge/MIT-License-f59e0b?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru/blob/main/LICENSE)

[![Telegram](https://img.shields.io/badge/Telegram-Support%20%26%20Bugs-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/spididyanty)
[![Donate](https://img.shields.io/badge/Support-Donate-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](#support)

</div>

---

<details>
<summary><b>Obsługiwane wersje, języki i tryb zgodności</b></summary>
<br>

Obsługiwane wersje: `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

Od wersji `2.37.0` obsługiwanych jest **13 języków** (`ru`, `zh-CN`, `zh-TW`, `uk`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`) z automatycznym wykrywaniem języka systemu i menu interaktywnym (oraz `--lang <kod>` / `-Lang <kod>`). Pobierany jest wyłącznie silnik i wybrany język. Wersje poniżej `2.37.0` obsługują tylko `ru`.

Jeśli Twoja wersja Antigravity jest nowsza niż wymienione powyżej, uruchom instalator z flagą `-Force` / `--force`, aby zastosować najnowszy pakiet (`2.37.0`, możliwe częściowe tłumaczenie nowych elementów):

- **Windows (PowerShell):**
  ```powershell
  & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Force
  ```
- **macOS (Intel & Apple Silicon, Terminal):**
  ```bash
  curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --force
  ```
- **Linux (`x64` & `arm64`, Terminal):**
  ```bash
  curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --force
  ```

</details>

<details>
<summary><b>Wbudowane dodatki (poza tłumaczeniem)</b></summary>
<br>

- **Wbudowany menedżer języków i aktualizacji** — przełączaj między 13 językami, sprawdzaj aktualizacje na GitHub lub przywróć oryginalny angielski jednym kliknięciem w `Pomoc → Lokalizacja i aktualizacje…` (Windows/Linux).
- **Asystent odzyskiwania po aktualizacji** — lekki skrypt uruchamiający poza folderem aplikacji: przy starcie sprawdza, czy aktualizacja IDE nie nadpisała tłumaczenia, i proponuje aktualizację jednym kliknięciem, przeniesienie zgodności lub uruchomienie wersji angielskiej.
- **Przypięte projekty** — przypinaj ważne foldery do osobnej sekcji za pomocą `⋮` lub prawego przycisku myszy (`2.32.1+`).
- **Kolorowe wzmianki** — oznaczone kolorami tagi kontekstu `@` i `/` w czacie oraz menu „Dodaj kontekst” (`2.28.0+`).
- **Moje prompty** — wbudowany menedżer promptów w Dostosowaniach i przycisk szybkiego wstawiania w pasku wprowadzania czatu (`2.33.0+`).

</details>

<details>
<summary><b>Znalazłeś błąd lub nieprzetłumaczony tekst?</b></summary>
<br>

Otwórz **[Issue na GitHub](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** lub wyślij zrzut ekranu na nasz czat Telegram **[t.me/spididyanty](https://t.me/spididyanty)**.

</details>

---

## Szybka instalacja

<details>
<summary><b>Windows (PowerShell)</b></summary>
<br>

```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

Menu interaktywne pozwala potwierdzić instalację, zmienić język spośród 13 dostępnych lub przywrócić oryginalne pliki. Aby od razu wskazać język: `-Lang pl`.

</details>

<details>
<summary><b>macOS (Intel <code>x86_64</code> & Apple Silicon <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

Podczas instalacji macOS może poprosić o zgodę dla Terminal na sterowanie innymi aplikacjami — zezwól na dostęp. Jeśli system blokuje modyfikację, otwórz **Ustawienia systemowe → Prywatność i ochrona → Zarządzanie aplikacjami** i włącz Terminal.

Instalator może poprosić o hasło administratora Mac dla `sudo` (wpisywane znaki są ukryte).

</details>

<details>
<summary><b>Linux (<code>x64</code> & <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

Używa oficjalnego archiwum `.tar.gz` z [antigravity.google/download](https://antigravity.google/download). Jeśli wypakowano do innego folderu, podaj ścieżkę jawnie: `... | bash -s -- --app-dir /sciezka/do/Antigravity-x64` (pakiety Snap/Flatpak tylko do odczytu nie są obsługiwane).

</details>

<details>
<summary><b>Instalacja przez agenta AI Antigravity (Prompt autoinstalacji)</b></summary>
<br>

Wklej ten prompt do czatu agenta Antigravity, aby automatycznie zainstalował lokalizację:

```text
Install the Antigravity 2 localization from https://github.com/SPIDIKSY/antigravity-ru for my OS and system language:
- On Windows, run: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- On Linux, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Report the output and let me know when I can restart Antigravity.
```

</details>

<br>

Instalator automatycznie tworzy kopie zapasowe oryginalnych plików przed nałożeniem poprawki. Twoje projekty, czaty, klucze API i konto Google pozostają nienaruszone.

---

## Zrzuty ekranu

<div align="center">

### Okno główne
<img src="../screenshots/main-window.png" alt="Main Window" width="90%">

<br><br>

### Ustawienia
<img src="../screenshots/settings-general.png" alt="Settings" width="90%">

<br><br>

### Dostosowania i Rynek
<img src="../screenshots/customizations.png" alt="Customizations & Marketplace" width="90%">

</div>

---

## Co zostało zlokalizowane

| Obszar | Szczegóły |
| :--- | :--- |
| **Ustawienia** | Ogólne, Aplikacja, Wygląd, Modele, Ustawienia projektu, Przeglądarka. |
| **Czat i Agent** | Menu konwersacji, przegląd, pytania agenta, podsumowania kroków, czasy, plany agenta. |
| **Rozszerzenia i Polecenia** | Rynek, opisy wtyczek, filtry, polecenia ukośnika, menu projektów, tagi kontekstu. |
| **Bezpieczeństwo i Git** | Profile uprawnień, kontrola dostępu, MCP, zużycie tokenów, gałęzie i zmiany Git. |
| **Menu systemowe** | Pasek menu aplikacji, zasobnik / Dock, ekran ładowania, okna zamykania i ochrona przed aktualizacjami w tle. |

---

## Odinstalowanie i aktualizacje

### Przywróć oryginalny angielski

**Windows (PowerShell):**
```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Uninstall
```

**macOS (Intel & Apple Silicon, Terminal):**
```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --uninstall
```

**Linux (`x64` & `arm64`, Terminal):**
```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --uninstall
```

### Jak działają automatyczne aktualizacje i odzyskiwanie

Nie musisz instalować lokalizacji od nowa przy każdej aktualizacji tłumaczeń lub nowej wersji Antigravity:

- **Automatyczne aktualizacje tłumaczeń i zmiana języka (w IDE):** po uruchomieniu Antigravity wbudowany moduł sprawdza GitHub (`versions.json`). Gdy pojawią się poprawki, w IDE wyskoczy okno aktualizacji. Możesz je też otworzyć w `Pomoc → Lokalizacja i aktualizacje…` (Windows/Linux), aby przełączać między 13 językami lub wrócić do angielskiego jednym kliknięciem.
- **Ochrona przy aktualizacji Antigravity:** ciche aktualizacje w tle są wyłączone. Jeśli zaktualizujesz Antigravity ręcznie (nadpisując `app.asar`), lekki zewnętrzny asystent w profilu użytkownika wykryje to przy starcie i zaproponuje aktualizację jednym kliknięciem, tryb zgodności lub uruchomienie po angielsku.
- **Bezpieczna walidacja i kopia zapasowa:** każdy pobrany plik jest sprawdzany pod kątem składni przed zapisem na dysku, a kopia oryginalnego `app.asar` jest zawsze zachowana.

<details>
<summary><b>Ręczna instalacja z Git i struktura poprawki</b></summary>
<br>

```bash
git clone https://github.com/SPIDIKSY/antigravity-ru.git
cd antigravity-ru

# Windows (PowerShell)
powershell -ExecutionPolicy Bypass -Command "& ([scriptblock]::Create((Get-Content install.ps1 -Raw -Encoding UTF8))) -Install -Lang ru"
powershell -ExecutionPolicy Bypass -Command "& ([scriptblock]::Create((Get-Content install.ps1 -Raw -Encoding UTF8))) -Uninstall"

# macOS
./install.sh --install --lang ru
./install.sh --uninstall

# Linux
./install-linux.sh --install --lang ru
./install-linux.sh --uninstall
```

Moduły rdzenia poprawki znajdują się w `scripts/patch.js` (`scripts/verify.js`, `scripts/build-release.js`) (`dist/i18nCore.js`, `dist/i18nManager.js`, `dist/languageServer.js`, `dist/menu.js`, `dist/tray.js`, `dist/main.js`, `dist/updater.js`, `dist/loadingOverlay.js`, `dist/ideInstall/wizardHtml.js`), silnik webowy w `resources/<ver>/web_bundle_ru/`, a pakiety językowe w `langs/<code>/`.

</details>

<details>
<summary><b>Najczęstsze pytania (FAQ)</b></summary>
<br>

- **Czy utracę projekty, czaty lub konto?** Nie — dane użytkownika, historia i sesje pozostają nietknięte.
- **Czy to omija ograniczenia regionalne?** Nie, lokalizuje jedynie interfejs użytkownika.

</details>

---

<a id="support"></a>
## Wesprzyj projekt

<div align="center">

[![Tribute Telegram](https://img.shields.io/badge/Tribute-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tribute/app?startapp=dVri)
[![Tribute Browser](https://img.shields.io/badge/Tribute-Browser-10b981?style=for-the-badge&logo=heart&logoColor=white)](https://web.tribute.tg/d/Vri)
[![daLink](https://img.shields.io/badge/daLink-Support-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](https://dalink.to/spidiksy)

<br>

<a href="https://dalink.to/spidiksy">
  <img src="../screenshots/donate-qr.png" alt="Support on daLink QR Code" width="220">
</a>

</div>
