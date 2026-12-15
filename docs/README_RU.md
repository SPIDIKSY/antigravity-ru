<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity RU — Open Source Localizer" width="100%">

<br><br>

# 🌍 Русификатор и локализатор Antigravity 2

**Разблокировка встроенных языков и полная локализация Google Antigravity 2 (18 языков на `2.41.1+`, 13 языков на `2.37.0–2.40.0`) для Windows, macOS (Intel & Apple Silicon) и Linux (x64 & arm64) одной командой.**

*Установите один раз — переводы сами обновляются внутри IDE, языки переключаются в 1 клик, а обновления программы отслеживаются автоматически.*

[English](../README.md) · **Русский** · [简体中文](README_ZH_CN.md) · [繁體中文](README_ZH_TW.md) · [Українська](README_UK.md) · [Беларуская](README_BE.md) · [Español](README_ES.md) · [Português](README_PT_BR.md) · [Deutsch](README_DE.md) · [Français](README_FR.md) · [日本語](README_JA.md) · [한국어](README_KO.md) · [Türkçe](README_TR.md) · [Polski](README_PL.md)

<br>

[![Antigravity](https://img.shields.io/badge/Antigravity-2.41.1-6366f1?style=for-the-badge&logo=google&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![Languages](https://img.shields.io/badge/Languages-18%20(Auto--Detect)-10b981?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru)
[![Platform](https://img.shields.io/badge/Windows%20%7C%20macOS%20%7C%20Linux-0078D6?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![License](https://img.shields.io/badge/MIT-License-f59e0b?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru/blob/main/LICENSE)

[![Telegram](https://img.shields.io/badge/Telegram-Support%20%26%20Bugs-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/spididyanty)
[![Donate](https://img.shields.io/badge/Support-Donate-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](#support)

</div>

---

<details>
<summary><b>Поддерживаемые версии, языки и режим совместимости</b></summary>
<br>

Поддерживаемые версии: `2.41.1`, `2.40.0`, `2.39.0`, `2.38.0`, `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

- **`2.41.1+` (Разблокировка флагов + дополнения, 18 языков):** Google встроил официальные переводы `i18n/*.json`, но скрыл их за серверным флагом `enable-i18n`. Пакет **принудительно разблокирует встроенный флаг** (`ru`, `en`, `zh-CN`, `zh-TW`, `es`, `pt-BR`, `de`, `fr`, `it`, `ja`, `ko`, `tr`, `vi`, `id`, `th`), оставляет наш DOM-перевод для `uk`, `be`, `pl`, переводит оболочку Electron (меню, трей, диалоги) и добавляет все дополнительные функции.
- **`2.37.0–2.40.0` (Собственный перевод, 13 языков):** устанавливает наш перевод интерфейса и Electron (`ru`, `zh-CN`, `zh-TW`, `uk`, `be`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`) с автоопределением языка системы и `--lang <код>` / `-Lang <код>`.
- **`2.25.0–2.36.0`:** поддерживается только русский (`ru`).

Если ваша версия Antigravity новее указанных выше, запустите установщик с флагом `-Force` / `--force`, чтобы накатить актуальный пакет (`2.41.1`):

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

- **Встроенный менеджер языков и обновлений** — переключайте 18 языков (15 встроенных языков Google + 3 наших пакета на `2.41.1+`), включайте и выключайте отдельные доп. функции (`~/.gemini/antigravity/ru_settings.json`), проверяйте обновления на GitHub или возвращайте оригинальный английский в 1 клик через `Справка → Локализация и обновления…` (Windows/Linux).
- **Помощник восстановления после обновлений** — лёгкий скрипт вне папки программы: при запуске проверяет, не стёрло ли обновление IDE перевод, и предлагает обновление в 1 клик, перенос по совместимости или запуск английской версии.
- **Разделение «Код | Чаты» и подборки проектов** — отдельные вкладки **Код** и **Чаты** в шапке боковой панели (`2.38.0+`), нативное закрепление вместе со сворачиваемыми **подборками проектов** и быстрыми фильтрами (ПКМ по проекту → **Подборка**, сохраняются в `~/.gemini/antigravity/project_collections.json`).
- **Цветные упоминания** — цветовая подсветка `@` и `/` тегов контекста в чате и меню добавления контекста (`2.28.0+`).
- **Мои промпты** — встроенный менеджер промптов в разделе «Настройки ИИ» и кнопка быстрой вставки в поле ввода чата (`2.33.0+`, хранятся в `~/.gemini/antigravity/user_prompts.json`).
- **Экспорт чата в Markdown** — копирование или сохранение любого диалога в `.md` с выбором уровня детализации и меток времени (`2.37.0+`).
- **Колба контекста, квоты и `/compact`** — индикатор заполнения контекста со шкалой и статусом, 5-часовыми/недельными квотами моделей, размером кэша траекторий и кнопкой `/compact` в 1 клик (`2.38.0–2.39.0`; с `2.40.0` используется встроенный индикатор контекста Antigravity с русским переводом).
- **Карточка активности и моделей на главном экране** — GitHub-сетка активности по дням (через встроенный `lsClient` RPC и локальные логи) и статистика расхода токенов/кэша по моделям (`2.38.0+`).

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

Интерактивное меню позволяет подтвердить установку, переключиться между всеми 13 языками или восстановить оригинальные файлы. Чтобы сразу указать язык: `-Lang zh-CN`.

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

<table>
  <tr>
    <td align="center" width="50%"><b>Главное окно</b><br><img src="../screenshots/main-window.png" alt="Главное окно" width="100%"></td>
    <td align="center" width="50%"><b>Настройки локализации и переключатели функций</b><br><img src="../screenshots/localization-settings.png" alt="Настройки локализации и переключатели функций" width="100%"></td>
  </tr>
</table>

<details>
<summary><b>Ещё скриншоты (Активность, Модели, Колба контекста, Подборки, Настройки)</b></summary>
<br>
<table>
  <tr>
    <td align="center" width="50%"><b>График активности</b><br><img src="../screenshots/activity-heatmap.png" alt="График активности" width="100%"></td>
    <td align="center" width="50%"><b>Статистика моделей и квоты</b><br><img src="../screenshots/models-stats.png" alt="Статистика моделей и квоты" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>Окно контекста и /compact</b><br><img src="../screenshots/context-window.png" alt="Окно контекста и /compact" width="100%"></td>
    <td align="center" width="50%"><b>Подборки проектов</b><br><img src="../screenshots/collections.png" alt="Подборки проектов" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>Настройки</b><br><img src="../screenshots/settings-general.png" alt="Настройки" width="100%"></td>
    <td align="center" width="50%"><b>Настройки ИИ и Маркетплейс</b><br><img src="../screenshots/customizations.png" alt="Настройки ИИ и Маркетплейс" width="100%"></td>
  </tr>
</table>
</details>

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

### Как работают автообновления и восстановление

Вам не нужно каждый раз запускать установщик заново при выходе новых переводов или обновлении Antigravity:

- **Автообновление словарей и смена языка (внутри IDE):** сразу после запуска Antigravity встроенный модуль проверяет обновления на GitHub (`versions.json`). Если вышли свежие переводы или фиксы, появится окно обновления прямо внутри программы. Открыть его вручную можно в любой момент через `Справка → Локализация и обновления…` (Windows/Linux) — там же можно переключаться между всеми 13 языками или вернуть английский в 1 клик.
- **Защита при обновлении самой Antigravity:** фоновые тихие обновления IDE отключены, чтобы они неожиданно не снесли перевод. Если вы обновили Antigravity вручную (и новый `app.asar` перезаписал перевод), лёгкий внешний помощник в папке профиля пользователя заметит это при старте и предложит обновиться в 1 клик, перенести текущий перевод по совместимости или запустить английскую версию (пока перевод на месте, помощник закрывается за доли секунды и просто открывает Antigravity).
- **Безопасная проверка и резервная копия:** все скачанные файлы проверяются на корректность синтаксиса перед заменой на диске, а резервная копия оригинального `app.asar` всегда сохранена.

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

Модули патча ядра находятся в `scripts/patch.js` (`dist/i18nCore.js`, `dist/i18nManager.js`, `dist/languageServer.js`, `dist/menu.js`, `dist/tray.js`, `dist/main.js`, `dist/updater.js`, `dist/loadingOverlay.js`, `dist/ideInstall/wizardHtml.js`), автопроверка — в `scripts/verify.js`, сборка релизного архива — в `scripts/build-release.js`, веб-движок — в `resources/<ver>/web_bundle_ru/`, языковые пакеты — в `langs/<code>/`.

</details>

<details>
<summary><b>Частые вопросы (FAQ)</b></summary>
<br>

- **Потеряются ли проекты, чаты или аккаунт?** Нет — пользовательские данные, история и сессии не затрагиваются.
- **Обходит ли это региональные ограничения?** Нет, патч только локализует интерфейс.

</details>

---

<a id="support"></a>
## Поддержать проект

<div align="center">

[![Tribute Telegram](https://img.shields.io/badge/Tribute-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tribute/app?startapp=dVri)
[![Tribute Browser](https://img.shields.io/badge/Tribute-Browser-10b981?style=for-the-badge&logo=heart&logoColor=white)](https://web.tribute.tg/d/Vri)
[![daLink](https://img.shields.io/badge/daLink-Support-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](https://dalink.to/spidiksy)

<br>

<a href="https://dalink.to/spidiksy">
  <img src="../screenshots/donate-qr.png" alt="Support on daLink QR Code" width="220">
</a>

</div>
