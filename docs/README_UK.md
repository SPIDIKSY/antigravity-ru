<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity RU — Open Source Localizer" width="100%">

<br><br>

# 🌍 Локалізатор Antigravity 2

**Повна локалізація Google Antigravity 2 на 13 мов для Windows, macOS (Intel & Apple Silicon) та Linux (x64 & arm64) однією командою.**

*Встановіть один раз — переклади самі оновлюються всередині IDE, мови перемикаються в 1 клік, а оновлення програми відстежуються автоматично.*

[English](../README.md) · [Русский](README_RU.md) · [简体中文](README_ZH_CN.md) · [繁體中文](README_ZH_TW.md) · **Українська** · [Беларуская](README_BE.md) · [Español](README_ES.md) · [Português](README_PT_BR.md) · [Deutsch](README_DE.md) · [Français](README_FR.md) · [日本語](README_JA.md) · [한국어](README_KO.md) · [Türkçe](README_TR.md) · [Polski](README_PL.md)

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
<summary><b>Підтримувані версії, мови та режим сумісності</b></summary>
<br>

Підтримувані версії: `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

Починаючи з `2.37.0` підтримуються **13 мов** (`ru`, `zh-CN`, `zh-TW`, `uk`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`) з автовизначенням мови ОС та інтерактивним меню (або `--lang <код>` / `-Lang <код>`). Завантажується лише рушій і вибрана мова. Версії нижче `2.37.0` підтримують лише `ru`.

Якщо ваша версія Antigravity новіша за вказані вище, запустіть інсталятор із прапорцем `-Force` / `--force`, щоб встановити актуальний пакет (`2.37.0`, можливий частковий переклад нових елементів):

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
<summary><b>Вбудовані можливості (окрім перекладу)</b></summary>
<br>

- **Вбудований менеджер мов і оновлень** — перемикайте 13 мов, перевіряйте оновлення на GitHub або повертайте оригінальну англійську в 1 клік через `Довідка → Локалізація та оновлення…` (Windows/Linux).
- **Помічник відновлення після оновлень** — легкий скрипт поза папкою програми: під час запуску перевіряє, чи не стерло оновлення IDE локалізацію, та пропонує оновлення в 1 клік, перенесення за сумісністю або запуск англійської версії.
- **Закріплені проєкти** — закріплюйте важливі папки в окремий розділ «Закріплені проєкти» через `⋮` або праву кнопку миші (`2.32.1+`).
- **Кольорові згадки** — кольорове підсвічування `@` та `/` тегів контексту в чаті й меню додавання контексту (`2.28.0+`).
- **Мої промпти** — вбудований менеджер промптів у Налаштуваннях та кнопка швидкого вставлення в полі вводу чату (`2.33.0+`).

</details>

<details>
<summary><b>Знайшли помилку або неперекладений рядок?</b></summary>
<br>

Створіть **[Issue на GitHub](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** або надішліть скриншот у наш Telegram-чат **[t.me/spididyanty](https://t.me/spididyanty)**.

</details>

---

## Швидке встановлення

<details>
<summary><b>Windows (PowerShell)</b></summary>
<br>

```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

Інтерактивне меню дозволяє підтвердити встановлення, перемкнутися між усіма 13 мовами або відновити оригінальні файли. Щоб указати мову одразу: `-Lang uk`.

</details>

<details>
<summary><b>macOS (Intel <code>x86_64</code> & Apple Silicon <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

Під час встановлення macOS може запитати дозвіл для Terminal на керування іншими програмами — дозвольте доступ. Якщо система блокує зміну програми, відкрийте **Системні параметри → Приватність і безпека → Керування програмами** й увімкніть Terminal.

Інсталятор може запросити пароль адміністратора Mac для `sudo` (введені символи приховані).

</details>

<details>
<summary><b>Linux (<code>x64</code> & <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

Використовується офіційний архів `.tar.gz` з [antigravity.google/download](https://antigravity.google/download). Якщо програму розпаковано в іншу папку, передайте шлях явно: `... | bash -s -- --app-dir /path/to/Antigravity-x64` (Snap і Flatpak лише для читання та не підтримуються).

</details>

<details>
<summary><b>Встановлення через ШІ-агента Antigravity (промпт самовстановлення)</b></summary>
<br>

Вставте цей промпт у чат агента Antigravity, щоб агент автоматично встановив локалізацію:

```text
Install the Antigravity 2 localization from https://github.com/SPIDIKSY/antigravity-ru for my OS and system language:
- On Windows, run: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- On Linux, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Report the output and let me know when I can restart Antigravity.
```

</details>

<br>

Інсталятор автоматично створює резервні копії оригінальних файлів перед патчем. Ваші проєкти, чати, API-ключі та обліковий запис Google не зачіпаються.

---

## Скриншоти

<div align="center">

### Головне вікно
<img src="../screenshots/main-window.png" alt="Main Window" width="90%">

<br><br>

### Налаштування
<img src="../screenshots/settings-general.png" alt="Settings" width="90%">

<br><br>

### Налаштування ШІ та Маркетплейс
<img src="../screenshots/customizations.png" alt="Customizations & Marketplace" width="90%">

</div>

---

## Що локалізовано

| Розділ | Опис |
| :--- | :--- |
| **Налаштування** | Загальні, Програма, Зовнішній вигляд, Моделі, Налаштування проєкту, Браузер. |
| **Чат і Агент** | Меню розмов, рев'ю, запитання агента, зведення кроків, таймінги, плани агента. |
| **Розширення та команди** | Маркетплейс, описи плагінів, фільтри, слеш-команди, меню проєктів, теги контексту. |
| **Безпека та Git** | Пресети дозволів, контроль доступу, MCP, витрата токенів, гілки та зміни Git. |
| **Системні меню** | Рядок меню програми, трей / Dock, екран завантаження, діалоги виходу та захист від фонових автооновлень. |

---

## Видалення та оновлення

### Повернути оригінальну англійську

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

### Як працюють автооновлення та відновлення

Вам не потрібно щоразу перевстановлювати локалізацію вручну після виходу нових перекладів або оновлення Antigravity:

- **Автооновлення словників і зміна мови (всередині IDE):** після запуску Antigravity вбудований модуль перевіряє GitHub (`versions.json`). Якщо з'явилися нові переклади або виправлення, вікно оновлення з'явиться прямо в IDE. Відкрити його вручну можна через `Довідка → Локалізація та оновлення…` (Windows/Linux) — там же перемикаються всі 13 мов або повертається англійська в 1 клік.
- **Захист при оновленні самої Antigravity:** фонові тихі оновлення IDE вимкнені, щоб не зламати інтерфейс. Якщо ви оновили Antigravity вручну (і новий `app.asar` стер переклад), легкий зовнішній помічник у профілі користувача виявить це при запуску й запропонує оновлення в 1 клік, режим сумісності або запуск оригіналу.
- **Безпечна перевірка та резервна копія:** кожен завантажений файл проходить перевірку синтаксису перед заміною на диску, а резервна копія оригінального `app.asar` завжди збережена.

<details>
<summary><b>Ручне встановлення з Git та структура патча</b></summary>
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

Модулі патча ядра знаходяться в `scripts/patch.js` (`scripts/verify.js`, `scripts/build-release.js`) (`dist/i18nCore.js`, `dist/i18nManager.js`, `dist/languageServer.js`, `dist/menu.js`, `dist/tray.js`, `dist/main.js`, `dist/updater.js`, `dist/loadingOverlay.js`, `dist/ideInstall/wizardHtml.js`), вебінтерфейс — у `resources/<ver>/web_bundle_ru/`, мовні пакети — в `langs/<code>/`.

</details>

<details>
<summary><b>Часті запитання (FAQ)</b></summary>
<br>

- **Чи втрачу я проєкти, чати або акаунт?** Ні — дані користувача, історія та сесії залишаються недоторканими.
- **Чи обходить це регіональні обмеження?** Ні, патч лише локалізує інтерфейс.

</details>

---

<a id="support"></a>
## Підтримати проєкт

<div align="center">

[![Tribute Telegram](https://img.shields.io/badge/Tribute-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tribute/app?startapp=dVri)
[![Tribute Browser](https://img.shields.io/badge/Tribute-Browser-10b981?style=for-the-badge&logo=heart&logoColor=white)](https://web.tribute.tg/d/Vri)
[![daLink](https://img.shields.io/badge/daLink-Support-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](https://dalink.to/spidiksy)

<br>

<a href="https://dalink.to/spidiksy">
  <img src="../screenshots/donate-qr.png" alt="Support on daLink QR Code" width="220">
</a>

</div>
