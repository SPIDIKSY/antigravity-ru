<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity RU — Open Source Localizer" width="100%">

<br><br>

# 🌍 Лакалізатар Antigravity 2

**Поўная лакалізацыя Google Antigravity 2 на 18 моў для Windows, macOS (Intel & Apple Silicon) і Linux (x64 & arm64) адной камандай.**

*Усталюйце адзін раз — пераклады самі абнаўляюцца ўнутры IDE, мовы пераключаюцца ў 1 клік, а абнаўленні праграмы адсочваюцца аўтаматычна.*

[English](../README.md) · [Русский](README_RU.md) · [简体中文](README_ZH_CN.md) · [繁體中文](README_ZH_TW.md) · [Українська](README_UK.md) · **Беларуская** · [Español](README_ES.md) · [Português](README_PT_BR.md) · [Deutsch](README_DE.md) · [Français](README_FR.md) · [日本語](README_JA.md) · [한국어](README_KO.md) · [Türkçe](README_TR.md) · [Polski](README_PL.md)

<br>

[![Antigravity](https://img.shields.io/badge/Antigravity-2.38.0-6366f1?style=for-the-badge&logo=google&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![Languages](https://img.shields.io/badge/Languages-18%20(Auto--Detect)-10b981?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru)
[![Platform](https://img.shields.io/badge/Windows%20%7C%20macOS%20%7C%20Linux-0078D6?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![License](https://img.shields.io/badge/MIT-License-f59e0b?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru/blob/main/LICENSE)

[![Telegram](https://img.shields.io/badge/Telegram-Support%20%26%20Bugs-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/spididyanty)
[![Donate](https://img.shields.io/badge/Support-Donate-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](#support)

</div>

---

<details>
<summary><b>Падтрымліваемыя версіі, мовы і рэжым сумяшчальнасці</b></summary>
<br>


> **`2.41.1+` (18 моў):** пакет прымусова разблакуе ўбудаваны сцяг лакалізацыі Google (`enable-i18n`, 15 афіцыйных моў), захоўвае наш DOM-пераклад для `uk`, `be`, `pl`, перакладае абалонку Electron і дадае ўсе дапаўненні. Версіі `2.37.0–2.40.0` усталёўваюць наш уласны пераклад (18 моў).
Падтрымліваемыя версіі: `2.38.0`, `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

Пачынаючы з `2.37.0` падтрымліваюцца **18 моў** (`ru`, `zh-CN`, `zh-TW`, `uk`, `be`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`) з аўтавызначэннем мовы АС і інтэрактыўным меню (або `--lang <код>` / `-Lang <код>`). Спампоўваецца толькі рухавік і выбраная мова. Версіі ніжэй за `2.37.0` падтрымліваюць толькі `ru`.

Калі ваша версія Antigravity навейшая за пазначаныя вышэй, запусціце ўсталёўшчык са сцягам `-Force` / `--force`, каб усталяваць актуальны пакет (`2.38.0`, магчымы частковы пераклад новых элементаў):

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
<summary><b>Убудаваныя магчымасці (акрамя перакладу)</b></summary>
<br>

- **Убудаваны менеджар моў і абнаўленняў** — пераключайце 18 моў, кіруйце асобнымі дадатковымі функцыямі (`~/.gemini/antigravity/ru_settings.json`) або вяртайце англійскую ў 1 клік праз `Даведка → Лакалізацыя і абнаўленні…`.
- **Памочнік аднаўлення пасля абнаўленняў** — лёгкі скрыпт па-за папкай праграмы, які выяўляе скід перакладу пасля абнаўлення IDE.
- **Падзел «Код | Чаты» і падборкі праектаў** — асобныя ўкладкі **Код** і **Чаты** ў бакавой панэлі (`2.38.0+`) і згортваныя **падборкі праектаў** (`~/.gemini/antigravity/project_collections.json`).
- **Каляровыя згадкі** — каляровая падсветка `@` і `/` тэгаў кантэксту (`2.28.0+`).
- **Мае промпты** — бібліятэка промптаў і кнопка хуткай устаўкі (`2.33.0+`, `~/.gemini/antigravity/user_prompts.json`).
- **Экспарт чата ў Markdown** — капіраванне або спампоўка дыялогу ў `.md` (`2.37.0+`).
- **Колба кантэксту, квоты і `/compact`** — індыкатар кантэксту са шкалой, квотамі мадэляў, памерам кэшу і кнопкай `/compact` (`2.38.0+`).
- **Картка актыўнасці і мадэляў** — GitHub-сетка актыўнасці па днях (`lsClient` RPC + логі) і статыстыка мадэляў (`2.38.0+`).

</details>

<details>
<summary><b>Знайшлі памылку або неперакладзены радок?</b></summary>
<br>

Стварыце **[Issue на GitHub](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** або дашліце скрыншот у наш Telegram-чат **[t.me/spididyanty](https://t.me/spididyanty)**.

</details>

---

## Хуткае ўсталяванне

<details>
<summary><b>Windows (PowerShell)</b></summary>
<br>

```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

Інтэрактыўнае меню дазваляе пацвердзіць усталяванне, пераключыцца паміж усімі 18 мовамі або аднавіць арыгінальныя файлы. Каб адразу ўказаць мову: `-Lang be`.

</details>

<details>
<summary><b>macOS (Intel <code>x86_64</code> & Apple Silicon <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

Падчас усталявання macOS можа запытаць дазвол для Terminal на кіраванне іншымі праграмамі — дазвольце доступ. Калі сістэма блакуе змяненне праграмы, адкрыйце **Сістэмныя налады → Прыватнасць і бяспека → Кіраванне праграмамі** і ўключыце Terminal.

Усталёўшчык можа запытаць пароль адміністратара Mac для `sudo` (уведзеныя сімвалы не адлюстроўваюцца).

</details>

<details>
<summary><b>Linux (<code>x64</code> & <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

Выкарыстоўваецца афіцыйны архіў `.tar.gz` з [antigravity.google/download](https://antigravity.google/download). Калі праграма распакавана ў іншую папку, перадайце шлях яўна: `... | bash -s -- --app-dir /path/to/Antigravity-x64` (Snap і Flatpak толькі для чытання і не падтрымліваюцца).

</details>

<details>
<summary><b>Усталяванне праз ШІ-агента Antigravity (промпт для самаўсталявання)</b></summary>
<br>

Устаўце гэты промпт у чат агента Antigravity, каб агент сам спампаваў і ўсталяваў лакалізацыю:

```text
Install the Antigravity 2 localization from https://github.com/SPIDIKSY/antigravity-ru for my OS and system language:
- On Windows, run: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- On Linux, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Report the output and let me know when I can restart Antigravity.
```

</details>

<br>

Усталёўшчык аўтаматычна стварае рэзервовыя копіі арыгінальных файлаў перад патчам. Вашы праекты, чаты, API-ключы і акаўнт Google не закранаюцца.

---

## Скрыншоты

<div align="center">

<table>
  <tr>
    <td align="center" width="50%"><b>Галоўнае акно</b><br><img src="../screenshots/main-window.png" alt="Галоўнае акно" width="100%"></td>
    <td align="center" width="50%"><b>Налады лакалізацыі і пераключальнікі функцый</b><br><img src="../screenshots/localization-settings.png" alt="Налады лакалізацыі і пераключальнікі функцый" width="100%"></td>
  </tr>
</table>

<details>
<summary><b>Яшчэ скрыншоты (Актыўнасць, Мадэлі, Кантэкст, Падборкі, Налады)</b></summary>
<br>
<table>
  <tr>
    <td align="center" width="50%"><b>Графік актыўнасці</b><br><img src="../screenshots/activity-heatmap.png" alt="Графік актыўнасці" width="100%"></td>
    <td align="center" width="50%"><b>Статыстыка мадэляў і квоты</b><br><img src="../screenshots/models-stats.png" alt="Статыстыка мадэляў і квоты" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>Акно кантэксту і /compact</b><br><img src="../screenshots/context-window.png" alt="Акно кантэксту і /compact" width="100%"></td>
    <td align="center" width="50%"><b>Падборкі праектаў</b><br><img src="../screenshots/collections.png" alt="Падборкі праектаў" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>Налады</b><br><img src="../screenshots/settings-general.png" alt="Налады" width="100%"></td>
    <td align="center" width="50%"><b>Налады ШІ і Маркетплэйс</b><br><img src="../screenshots/customizations.png" alt="Налады ШІ і Маркетплэйс" width="100%"></td>
  </tr>
</table>
</details>

</div>

---

## Што лакалізавана

| Раздзел | Апісанне |
| :--- | :--- |
| **Налады** | Асноўныя, Праграма, Выгляд, Мадэлі, Налады праекта, Браўзер. |
| **Чат і Агент** | Меню размоў, рэв'ю, пытанні агента, зводкі крокаў, таймінгі, планы агента. |
| **Пашырэнні і каманды** | Маркетплэйс, апісанні плагінаў, фільтры, слэш-каманды, меню праектаў, тэгі кантэксту. |
| **Бяспека і Git** | Прэсеты правоў доступу, правілы выканання каманд, MCP, выдаткі токенаў, галіны і змены Git. |
| **Сістэмныя меню** | Верхняе меню праграмы, трэй / Dock, экран загрузкі, дыялогі выхаду і абарона ад фонавых аўтаабнаўленняў. |

---

## Выдаленне і абнаўленні

### Вярнуць арыгінальную англійскую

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

### Як працуюць аўтаабнаўленні і аднаўленне

Вам не трэба кожны раз запускаць усталёўшчык наноў пры выхадзе новых перакладаў або абнаўленні Antigravity:

- **Аўтаабнаўленне слоўнікаў і змена мовы (унутры IDE):** пасля запуску Antigravity убудаваны модуль правярае абнаўленні на GitHub (`versions.json`). Калі выйшлі свежыя пераклады або фіксы, з'явіцца акно абнаўлення прама ўнутры праграмы. Адкрыць яго ўручную (і пры жаданні адключыць аўтаправерку пры старце) можна праз `Даведка → Лакалізацыя і абнаўленні…` (Windows/Linux) — там жа пераключаюцца ўсе 18 моў або вяртаецца англійская ў 1 клік.
- **Абарона пры абнаўленні самой Antigravity:** фонавыя ціхія абнаўленні IDE адключаны, каб яны не зламалі інтэрфейс. Калі вы абнавілі Antigravity уручную (і новы `app.asar` перазапісаў пераклад), лёгкі знешні памочнік у папцы профілю карыстальніка заўважыць гэта пры старце і прапануе абнавіцца ў 1 клік, перанесці бягучы пераклад па сумяшчальнасці або запусціць англійскую версію.
- **Бяспечная праверка і рэзервовая копія:** усе спампаваныя файлы правяраюцца на карэктнасць сінтаксісу перад заменай на дыску, а рэзервовая копія арыгінальнага `app.asar` заўсёды захавана.

<details>
<summary><b>Ручное ўсталяванне з Git і структура патча</b></summary>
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

Модулі патча ядра знаходзяцца ў `scripts/patch.js` (`scripts/verify.js`, `scripts/build-release.js`) (`dist/i18nCore.js`, `dist/i18nManager.js`, `dist/languageServer.js`, `dist/menu.js`, `dist/tray.js`, `dist/main.js`, `dist/updater.js`, `dist/loadingOverlay.js`, `dist/ideInstall/wizardHtml.js`), вэб-рухавік — у `resources/<ver>/web_bundle_ru/`, моўныя пакеты — у `langs/<code>/`.

</details>

<details>
<summary><b>Частыя пытанні (FAQ)</b></summary>
<br>

- **Ці згубяцца праекты, чаты або акаўнт?** Не — дадзеныя карыстальніка, гісторыя і сесіі не закранаюцца.
- **Ці абыходзіць гэта рэгіянальныя абмежаванні?** Не, патч толькі лакалізуе інтэрфейс.

</details>

---

<a id="support"></a>
## Падтрымаць праект

<div align="center">

[![Tribute Telegram](https://img.shields.io/badge/Tribute-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tribute/app?startapp=dVri)
[![Tribute Browser](https://img.shields.io/badge/Tribute-Browser-10b981?style=for-the-badge&logo=heart&logoColor=white)](https://web.tribute.tg/d/Vri)
[![daLink](https://img.shields.io/badge/daLink-Support-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](https://dalink.to/spidiksy)

<br>

<a href="https://dalink.to/spidiksy">
  <img src="../screenshots/donate-qr.png" alt="Support on daLink QR Code" width="220">
</a>

</div>
