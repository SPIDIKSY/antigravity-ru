<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity 2 — Разблокировка языков и дополнения" width="100%">

<br><br>

# 🌍 Antigravity 2 — Разблокировка языков и дополнения

**Мы больше не переводим веб-интерфейс Antigravity вручную — мы разблокируем встроенный перевод от самого Google (29 языков + английский) + переводим меню Electron + добавляем полезные моды для Windows, macOS и Linux в одну команду.**

[English](../README.md) · **Русский** · [简体中文](README_ZH_CN.md) · [繁體中文](README_ZH_TW.md) · [Українська](README_UK.md) · [Беларуская](README_BE.md) · [Español](README_ES.md) · [Português](README_PT_BR.md) · [Deutsch](README_DE.md) · [Français](README_FR.md) · [日本語](README_JA.md) · [한국어](README_KO.md) · [Türkçe](README_TR.md) · [Polski](README_PL.md)

<br>

[![Antigravity](https://img.shields.io/badge/Antigravity-2.43.1-6366f1?style=for-the-badge&logo=google&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![Languages](https://img.shields.io/badge/Languages-18%20(Auto--Detect)-10b981?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru)
[![Platform](https://img.shields.io/badge/Windows%20%7C%20macOS%20%7C%20Linux-0078D6?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![License](https://img.shields.io/badge/MIT-License-f59e0b?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru/blob/main/LICENSE)

[![Telegram](https://img.shields.io/badge/Telegram-Support%20%26%20Bugs-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/spididyanty)
[![Donate](https://img.shields.io/badge/Support-Donate-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](#support)

</div>

---

## Как это работает

| Версия Antigravity | Что делает пакет | Языки |
| :--- | :--- | :--- |
| **`2.41.1+`** *(Актуальная)* | **Мы не заменяем перевод Google — мы разблокируем серверный флаг `enable-i18n`** (встроенные переводы на 29 языков + английский = 30 локалей внутри Antigravity; с `2.43.1` Google начал включать флаг на стороне сервера, но в коде он всё ещё `!1`). Наш DOM-перевод оставлен только для `be` (и `uk`/`pl` на `2.41.1–2.42.0`), плюс перевод оболочки Electron (меню, трей, диалоги), описания плагинов (`ru`) и все моды. | **29 встроенных** (+ `en`, всего 30); **18 в меню** (`17` от Google, включая `uk`/`pl` + `be`) |
| **`2.37.0–2.40.0`** | Устанавливает наш полный перевод веб-интерфейса и Electron + все дополнения. | **13 языков** (`ru`, `zh-CN`, `zh-TW`, `uk`, `be`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`) |
| **`2.25.0–2.36.0`** | Устанавливает наш перевод для старых версий. | **1 язык** (`ru`) |

---

## Установка в 1 команду

**Windows (PowerShell):**
```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

**macOS (Intel `x86_64` и Apple Silicon `arm64`, Terminal):**
```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

**Linux (`x64` и `arm64`, Terminal):**
```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

> Скрипт сам определяет язык системы и версию Antigravity, сохраняет резервную копию `app.asar` и не трогает ваши проекты, чаты, ключи API и аккаунт Google. Чтобы выбрать язык принудительно, передайте `-Lang <код>` / `--lang <код>` (например, `-Lang ru` или `--lang en`).

---

## Дополнительные функции (помимо языка)

| Функция | Что добавляет |
| :--- | :--- |
| **Менеджер языков и обновлений в IDE** | Переключение между всеми 18 языками, тумблеры отдельных функций (`~/.gemini/antigravity/ru_settings.json`), проверка обновлений и откат на оригинал в 1 клик через `Справка → Локализация и обновления…`. |
| **Помощник восстановления** | Лёгкий скрипт вне папки IDE: при обновлении программы сам замечает сброс `app.asar` и предлагает восстановить пакет в 1 клик. |
| **Вкладки «Код \| Чаты» и подборки проектов** | Разделение сайдбара на вкладки **Код** и **Чаты**, нативное закрепление + сворачиваемые **подборки проектов** и быстрые фильтры (`project_collections.json`). |
| **Карточка активности и моделей** | Сетка активности по дням в стиле GitHub (через `lsClient` RPC и локальные логи) + статистика токенов/кэша по моделям и квоты на главном экране. |
| **Окно контекста, квоты и `/compact`** | Индикатор контекста с разбивкой токенов, 5-часовыми/недельными квотами, размером кэша траекторий и кнопкой `/compact`. |
| **Мои промпты и экспорт в Markdown** | Менеджер промптов в разделе кастомизаций + кнопка быстрой вставки в чат (`user_prompts.json`), плюс экспорт любого чата в `.md`. |
| **Цветные упоминания и фиксы ввода** | Цветные теги `@` и `/`, вставка длинного текста из буфера как `.txt` с предпросмотром (`pasteAsFile`), вставка файлов `>20 МБ` путём и фикс горячих клавиш на кириллице. |
| **Перевод описаний плагинов (`ru`)** | Словарь `PLUGIN_DICT` (**196** записей: **174** плагина Marketplace + **5** локальных + набор `Google Workspace` + описания каталогов, **10** категорий и заголовки полок); срабатывает только на страницах `/customizations*` (`2.43.1+`). |

---

## Скриншоты

<div align="center">

<table>
  <tr>
    <td align="center" width="50%"><b>Главное окно</b><br><img src="../screenshots/main-window.png" alt="Главное окно" width="100%"></td>
    <td align="center" width="50%"><b>Языки и тумблеры функций</b><br><img src="../screenshots/localization-settings.png" alt="Языки и тумблеры функций" width="100%"></td>
  </tr>
</table>

<details>
<summary><b>Ещё скриншоты (активность, модели, контекст, подборки, настройки)</b></summary>
<br>
<table>
  <tr>
    <td align="center" width="50%"><b>Сетка активности</b><br><img src="../screenshots/activity-heatmap.png" alt="Сетка активности" width="100%"></td>
    <td align="center" width="50%"><b>Статистика моделей и квоты</b><br><img src="../screenshots/models-stats.png" alt="Статистика моделей и квоты" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>Окно контекста и /compact</b><br><img src="../screenshots/context-window.png" alt="Окно контекста и /compact" width="100%"></td>
    <td align="center" width="50%"><b>Подборки проектов</b><br><img src="../screenshots/collections.png" alt="Подборки проектов" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>Настройки</b><br><img src="../screenshots/settings-general.png" alt="Настройки" width="100%"></td>
    <td align="center" width="50%"><b>Кастомизации и магазин</b><br><img src="../screenshots/customizations.png" alt="Кастомизации и магазин" width="100%"></td>
  </tr>
</table>
</details>

</div>

---

## Откат на оригинал

- **Windows (PowerShell):** `& ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Uninstall`
- **macOS (Terminal):** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --uninstall`
- **Linux (Terminal):** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --uninstall`

---

<details>
<summary><b>Поддерживаемые версии и режим совместимости (<code>-Force</code>)</b></summary>
<br>

Поддерживаемые версии: `2.43.1`, `2.43.0`, `2.42.0`, `2.41.1`, `2.40.0`, `2.39.0`, `2.38.0`, `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

Если ваша версия Antigravity новее `2.43.1`, запустите с флагом `-Force` / `--force`:
- **Windows:** `& ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Force`
- **macOS:** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --force`
- **Linux:** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --force`

</details>

<details>
<summary><b>Установка через ИИ-агента Antigravity (промпт)</b></summary>
<br>

```text
Установи Antigravity 2 Language Unlocker & Mods из https://github.com/SPIDIKSY/antigravity-ru для моей ОС и языка системы:
- Windows: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- macOS: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- Linux: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Покажи вывод и скажи, когда можно перезапустить Antigravity.
```

</details>

<details>
<summary><b>Автообновления, нюансы macOS/Linux и ручная установка из Git</b></summary>
<br>

- **Права на macOS:** разрешите доступ Terminal при запросе или включите его в **Системные настройки → Конфиденциальность и безопасность → Управление приложениями**.
- **Linux:** работает с официальным `.tar.gz` с [antigravity.google/download](https://antigravity.google/download) (автоматически находит оба имени бинарника — `antigravity` и `antigravity-app` на `2.42.0+`). Свой путь: `... | bash -s -- --app-dir /path/to/Antigravity-x64` (Snap/Flatpak не поддерживаются).
- **Защита от обновлений IDE:** тихие фоновые обновления отключаются; при ручном обновлении внешний помощник сам предложит восстановить пакет.
- **Ручная установка из Git:**
  ```bash
  git clone https://github.com/SPIDIKSY/antigravity-ru.git
  cd antigravity-ru
  # Windows: powershell -ExecutionPolicy Bypass -Command "& ([scriptblock]::Create((Get-Content install.ps1 -Raw -Encoding UTF8))) -Install -Lang ru"
  # macOS:   ./install.sh --install --lang ru
  # Linux:   ./install-linux.sh --install --lang ru
  ```

</details>

<details>
<summary><b>FAQ и куда писать про баги</b></summary>
<br>

- **Пропадут ли проекты, чаты или аккаунт?** Нет — пользовательские данные, история и сессии не затрагиваются.
- **Обходит ли это региональные ограничения?** Нет — пакет только разблокирует встроенные языки интерфейса и добавляет локальные моды.
- **Нашли баг или непереведённую строку?** Создайте **[Issue на GitHub](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** или напишите в Telegram **[t.me/spididyanty](https://t.me/spididyanty)**.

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
  <img src="../screenshots/donate-qr.png" alt="Поддержать через daLink QR" width="220">
</a>

</div>
