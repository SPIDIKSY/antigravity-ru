<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity RU — Open Source Localizer" width="100%">

<br><br>

# 🌍 Русификатор и локализатор Antigravity 2

**Полная локализация Google Antigravity 2 на 12 языков для Windows, macOS (Intel & Apple Silicon) и Linux (x64 & arm64) одной командой.**

[English](../README.md) · **Русский** · [简体中文](README_ZH_CN.md) · [繁體中文](README_ZH_TW.md) · [Українська](README_UK.md) · [Español](README_ES.md) · [Português](README_PT_BR.md) · [Deutsch](README_DE.md) · [Français](README_FR.md) · [日本語](README_JA.md) · [한국어](README_KO.md) · [Türkçe](README_TR.md) · [Polski](README_PL.md)

<br>

[![Antigravity](https://img.shields.io/badge/Antigravity-2.37.0-6366f1?style=for-the-badge&logo=google&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![Languages](https://img.shields.io/badge/Languages-12%20(Auto--Detect)-10b981?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru)
[![Platform](https://img.shields.io/badge/Windows%20%7C%20macOS%20%7C%20Linux-0078D6?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![License](https://img.shields.io/badge/MIT-License-f59e0b?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru/blob/main/LICENSE)

[![Telegram](https://img.shields.io/badge/Telegram-Support%20%26%20Bugs-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/spididyanty)
[![Tribute Telegram](https://img.shields.io/badge/Tribute-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tribute/app?startapp=dVri)
[![Tribute Web](https://img.shields.io/badge/Tribute-Browser-10b981?style=for-the-badge&logo=heart&logoColor=white)](https://web.tribute.tg/d/Vri)
[![Donate](https://img.shields.io/badge/Support-daLink-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](https://dalink.to/spidiksy)

</div>

---

<details>
<summary><b>Поддерживаемые версии, языки и режим совместимости</b></summary>
<br>

Поддерживаемые версии: `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

Начиная с `2.37.0` поддерживаются **12 языков** (`ru`, `zh-CN`, `zh-TW`, `uk`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`) с автоопределением языка системы и интерактивным меню (а также `--lang <код>` / `-Lang <код>`). Скачивается только движок и выбранный язык. Версии ниже `2.37.0` поддерживают только `ru`.

Если ваша версия Antigravity новее указанных выше, запустите установщик с флагом `-Force` / `--force`, чтобы накатить актуальный пакет (`2.37.0`, возможен частичный перевод новых элементов):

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
<summary><b>Встроенные улучшения (помимо перевода)</b></summary>
<br>

- **Встроенный менеджер языков и обновлений** — переключайте 12 языков, проверяйте обновления на GitHub или возвращайте оригинальный английский в 1 клик через `Справка → Локализация и обновления…` (Windows/Linux).
- **Помощник восстановления после обновлений** — лёгкий скрипт вне папки программы: при запуске проверяет, не стёрло ли обновление IDE перевод, и предлагает обновление в 1 клик, перенос по совместимости или запуск английской версии.
- **Закреплённые проекты** — закрепляйте важные папки в отдельный блок «Закреплённые проекты» через `⋮` или правую кнопку мыши (`2.32.1+`).
- **Цветные упоминания** — цветовая подсветка `@` и `/` тегов контекста в чате и меню добавления контекста (`2.28.0+`).
- **Мои промпты** — встроенный менеджер промптов в разделе «Настройки ИИ» и кнопка быстрой вставки в поле ввода чата (`2.33.0+`).

</details>

<details>
<summary><b>Нашли ошибку или непереведённую строку?</b></summary>
<br>

Создайте **[Issue на GitHub](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** или пришлите скриншот в наш чат Telegram **[t.me/spididyanty](https://t.me/spididyanty)**.

</details>

---

## Быстрая установка

<details>
<summary><b>Windows (PowerShell)</b></summary>
<br>

```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

Интерактивное меню позволяет подтвердить установку, переключиться между всеми 12 языками или восстановить оригинальные файлы. Чтобы сразу указать язык: `-Lang zh-CN`.

</details>

<details>
<summary><b>macOS (Intel <code>x86_64</code> & Apple Silicon <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

Во время установки macOS может запросить разрешение для Terminal на управление другими приложениями — разрешите доступ. Если система блокирует изменение приложения, откройте **Системные настройки → Конфиденциальность и безопасность → Управление приложениями** и включите Terminal.

Установщик может запросить пароль администратора Mac для `sudo` (вводимые символы не отображаются).

</details>

<details>
<summary><b>Linux (<code>x64</code> & <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

Используется официальный архив `.tar.gz` с [antigravity.google/download](https://antigravity.google/download). Если программа распакована в другую папку, передайте путь явно: `... | bash -s -- --app-dir /path/to/Antigravity-x64` (Snap и Flatpak только для чтения и не поддерживаются).

</details>

<details>
<summary><b>Установка через ИИ-агента Antigravity (промпт для самоустановки)</b></summary>
<br>

Вставьте этот промпт в чат агента Antigravity, чтобы агент сам скачал и установил локализацию:

```text
Install the Antigravity 2 localization from https://github.com/SPIDIKSY/antigravity-ru for my OS and system language:
- On Windows, run: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- On Linux, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Report the output and let me know when I can restart Antigravity.
```

</details>

<br>

Установщик автоматически создаёт резервные копии оригинальных файлов перед патчем. Ваши проекты, чаты, API-ключи и аккаунт Google не затрагиваются.

---

## Скриншоты

<div align="center">

### Главное окно
<img src="../screenshots/main-window.png" alt="Main Window" width="90%">

<br><br>

### Настройки
<img src="../screenshots/settings-general.png" alt="Settings" width="90%">

<br><br>

### Настройки ИИ и Маркетплейс
<img src="../screenshots/customizations.png" alt="Customizations & Marketplace" width="90%">

</div>

---

## Что переведено

| Раздел | Описание |
| :--- | :--- |
| **Настройки** | Основные, Приложение, Внешний вид, Модели, Настройки проекта, Браузер. |
| **Чат и Агент** | Меню переписок, ревью, вопросы агента, сводки шагов, тайминги, планы агента. |
| **Расширения и команды** | Маркетплейс, описания плагинов, фильтры, слэш-команды, меню проектов, теги контекста. |
| **Безопасность и Git** | Пресеты прав доступа, правила выполнения команд, MCP, расход токенов, ветки и изменения Git. |
| **Системные меню** | Верхнее меню приложения, трей / Dock, экран загрузки, диалоги выхода и защита от фоновых автообновлений. |

---

## Удаление и обновления

### Вернуть оригинальный английский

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

### После обновления Antigravity

Фоновые автообновления отключены, пока активна локализация. Если вы обновили Antigravity вручную, помощник запуска определит это при старте или можно повторно выполнить команду быстрой установки.

<details>
<summary><b>Ручная установка из Git и структура патча</b></summary>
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

Модули патча ядра находятся в `patch.js` (`dist/i18nCore.js`, `dist/i18nManager.js`, `dist/languageServer.js`, `dist/menu.js`, `dist/tray.js`, `dist/main.js`, `dist/updater.js`, `dist/loadingOverlay.js`, `dist/ideInstall/wizardHtml.js`), веб-движок — в `resources/<ver>/web_bundle_ru/`, языковые пакеты — в `langs/<code>/`.

</details>

<details>
<summary><b>Частые вопросы (FAQ)</b></summary>
<br>

- **Потеряются ли проекты, чаты или аккаунт?** Нет — пользовательские данные, история и сессии не затрагиваются.
- **Обходит ли это региональные ограничения?** Нет, патч только локализует интерфейс.

</details>

---

## Поддержать проект

<div align="center">

[**Поддержать на daLink**](https://dalink.to/spidiksy) · [**Tribute (Telegram)**](https://t.me/tribute/app?startapp=dVri) · [**Tribute (Browser)**](https://web.tribute.tg/d/Vri)

<br>

<a href="https://dalink.to/spidiksy">
  <img src="../screenshots/donate-qr.png" alt="Support on daLink QR Code" width="220">
</a>

</div>
