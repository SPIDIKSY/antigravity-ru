# Инструкция по обновлению русификатора (для агентов и мейнтейнеров)

Перед работой проверь, что локальная ветка синхронизирована с `origin/main` (`git fetch`), чтобы не потерять правки под macOS, `README.md` или предыдущие фиксы.

## 1. Откуда брать оригиналы (Windows)

- `app.asar`: `%LOCALAPPDATA%\Programs\antigravity\resources\app.asar`
- `web_bundle`: встроенный ZIP-архив внутри `%LOCALAPPDATA%\Programs\antigravity\resources\bin\language_server.exe` (ориентир — сигнатура `PK\x03\x04` и файл `index.html`). Распаковывать в `resources\<версия>\web_bundle_ru\`.
- При упаковке `app.asar` через `@electron/asar pack` с `--unpack-dir="node_modules/chrome-devtools-mcp"` генерируемую рядом папку `app.asar.unpacked` в `resources\<версия>\` не оставлять — в репозитории хранится только `resources\<версия>\app.asar`.

## 2. Патчи ядра (`resources\<версия>\app.asar`)

Опираться на актуальный `scripts/patch.js` (универсальные патчи, читающие строки из `web_bundle_ru/core.json`):

0. `dist/i18nCore.js` — загрузчик переводов из `web_bundle_ru/core.json` (с откатом на английский).
1. `dist/languageServer.js` — подключение `web_bundle_ru`.
2. `dist/menu.js` — системное меню, включая `roles` и пункты macOS (`Find`, `Transformations`, `Substitutions`, `Emoji & Symbols` и др.).
3. `dist/tray.js` — счётчик агентов в трее.
4. `dist/main.js` — диалоги выхода и `label: newWindow` (Dock macOS).
5. `dist/updater.js` — отключение фоновых обновлений (`if (!isManual) return;`) и перевод `MenuUpdateStep` / диалога `No updates available`.
6. `dist/loadingOverlay.js` — текст на экране загрузки.
7. `dist/ideInstall/wizardHtml.js` — мастер первоначальной настройки.

После сборки проверять все пропатченные файлы через `node --check`.

## 3. Патчи веб-бандла (`resources\<версия>\web_bundle_ru\`) и языки (`langs\<код>\`)

- **Языковые пакеты (`langs/<код>/`)**:
  - Для `2.37.0`–`2.40.0` (13 языков: `ru`, `zh-CN`, `zh-TW`, `uk`, `be`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`): полный словарь `DICT`, `RULES`, UI-строки, шаблоны промптов и форматтеры.
  - Для `2.41.1+` (18 языков: добавлены `en`, `it`, `vi`, `id`, `th`): веб-интерфейс берётся из встроенного `i18n/<код>.json` (в `2.43.0–2.43.1` — 30 файлов: 29 переводов + `en`) через принудительное включение флага (`dRe` в 2.41.1, `x7e` в 2.42.0, `q7e` в 2.43.0 без реактивного `V6e`, `p6e` в 2.43.1 без `v7e` получают `enabled:!0` и `appConfigLocale` в `main.js`, а автопереключение `post_tos` отключается). DOM-перевод в `i18n-engine.js` (`USE_NATIVE_I18N`) отключён для 15 официальных языков в `2.41.1–2.42.0` и для 17 языков в `2.43.0+` (добавлены `uk` и `pl` — полный DOM-перевод работает только для `be`). Для `ru` в `2.43.1+` дополнительно работает `PLUGIN_DICT` (196 записей в `langs/ru/web.js` через лёгкий `startPluginOverlayObserver` строго на `/customizations*`). `core.json` по-прежнему переводит модули Electron.
- **`i18n-engine.js`**: универсальный движок без зашитых строк конкретного языка (DOM-хуки, `MutationObserver`, «Закреплённые проекты», «Мои промпты», `__ruTranslateMenu`). Проверить, что используемые иконки (`restart_alt` и др.) присутствуют в карте иконок `main.js`.
- **`index.html`**: `lang="ru"`, `<script src="/lang.js"></script>` и `<script src="/i18n-engine.js"></script>` перед `<script src="/main.js"></script>` (для `2.41.1+` сохранять оригинальные `?v=...` хэши в `<script src="/main.js?v=...">`, чтобы работал загрузчик `/i18n/<код>.json`), CSS-правило для `span.capitalize[id^="dropdown-value-"]` и стили цветных упоминаний.
- **`main.js`**:
  - перевод нативного контекстного меню (`__ruTranslateMenu`);
  - атрибуты цветных упоминаний (`data-scope-kind` / `data-scope-name`, `data-context-item`);
  - вызовы `__ruFormatQuestions`, `__ruFormatEmptySearch`, `__ruFormatEmptyList`, `__ruT` без зашитых русских строк;
  - закреплённые проекты (`2.32.1`–`2.37.0`: `__ruPinnedProjects`, `__ruRegisterProjects`, `__ruE3cPin`; `2.38.0+`: нативное закрепление + подборки проектов `__ruProjectCollections`, `__ruTransformSidebarItems`, `__ruPushProjectCollectionMenuItems`, `__ruRenderAddCollectionButton`, вкладки «Код | Чаты» `__ruRenderSidebarModeTabs`);
  - окно контекста, квоты и `/compact` (`2.38.0+`: `__ruRenderContextPopover`, `__ruRenderContextActions`), карточка активности и моделей на главном экране (`2.38.0+`: `__ruRenderHomeActivityCard`, `__ruLsBridge` для `getAllCascadeTrajectories` / `getCascadeTrajectoryGeneratorMetadata`), настройки в `~/.gemini/antigravity/{user_prompts.json,project_collections.json,ru_settings.json}`;
  - менеджер промптов (`__ruRenderPromptsPage`, `__ruRenderPromptQuickButton`, `__ruInsertIntoActiveEditor`, `/customizations/prompts`; следить за переименованием хука роутера: `yn` в `2.43.0` (`xLe`), `xn` в `2.43.1` (`zLe`)).
- Проверить `main.js`, `i18n-engine.js` и все `langs/<код>/web.js` через `node --check` и `node scripts/verify.js <версия>`.

## 4. Скрипты установки и документация

- `install.ps1`: добавить новую версию в `$SupportedVersions`. **Сохранять строго в UTF-8 без BOM**: с BOM ломается `irm ... | iex` в Windows PowerShell 5.1.
- `install.sh` и `install-linux.sh`: добавить версию в `SUPPORTED_VERSIONS`, **сохранять переводы строк `LF`**. На Linux `install-linux.sh` и `helpers/launcher.sh` должны поддерживать оба имени бинарника (`antigravity` и `antigravity-app` с `2.42.0+`), а `grep`-фолбэк в `read_asar_version` — допускать поле `desktopName` между `productName` и `version`.
- `README.md`, `docs/README_RU.md`, `docs/README_ZH_CN.md`, `docs/README_JA.md`: обновлять бейдж версии и список поддерживаемых версий (не раздувая структуру файла; остальные языковые README удалены).

## 5. Обязательная автопроверка перед коммитом и релизом

После сборки новой версии (и перед любым коммитом/публикацией) **обязательно** запустить:

```bash
node scripts/verify.js <версия>
```

Скрипт проверяет все 7 патчей внутри `resources/<версия>/app.asar`, отсутствие `app.asar.unpacked`, синтаксис `main.js` и `i18n-ru.js`, наличие всех 4 групп кастомных функций (`Закреплённые проекты`, `Мои промпты`, цветные упоминания, склонения и контекстное меню), существование всех используемых иконок в `main.js`, отсутствие дубликатов `DICT`/`RULES`, кодировки `install.ps1` (без BOM), `install.sh` и `install-linux.sh` (LF), а также структуру и Unix-права в `antigravity-ru-<версия>.zip`. Если `scripts/verify.js` вернул ненулевой код — релиз публиковать запрещено.

## 6. Публикация на GitHub (оба шага обязательны при релизе версии)

Установщики `install.ps1`, `install.sh` и `install-linux.sh` сначала качают компактный архив нужной версии из **GitHub Releases** (~7–8 МБ), и только при его отсутствии откатываются на полный архив репозитория (`main.zip`, 230+ МБ).

1. Закоммитить и запушить изменения в `main` (`git push origin main`). **Сами архивы `antigravity-ru-*.zip` в `main` не коммитить** (они в `.gitignore` и хранятся только в GitHub Releases).
2. Собрать ZIP-архив через `node scripts/build-release.js <версия>` (структура каталогов строго `resources/<версия>/app.asar` и `resources/<версия>/web_bundle_ru/...` без `langs/` с прямыми слэшами `/` и Unix-правами `0o100644`).
3. Опубликовать релиз `v<версия>` с прикреплённым архивом и пометкой `--latest`:
   ```bash
   gh release create v<версия> antigravity-ru-<версия>.zip --target main --title "Antigravity <версия> — Language Unlocker & Mods (18 Languages)" --latest
   ```
   *(На Windows передавать кириллический `--title` и `--notes-file` в UTF-8 без искажения кодировки консоли.)*
