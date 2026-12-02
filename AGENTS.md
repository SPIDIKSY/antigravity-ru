# Инструкция по обновлению русификатора (для агентов и мейнтейнеров)

Перед работой проверь, что локальная ветка синхронизирована с `origin/main` (`git fetch`), чтобы не потерять правки под macOS, `README.md` или предыдущие фиксы.

## 1. Откуда брать оригиналы (Windows)

- `app.asar`: `%LOCALAPPDATA%\Programs\antigravity\resources\app.asar`
- `web_bundle`: встроенный ZIP-архив внутри `%LOCALAPPDATA%\Programs\antigravity\resources\bin\language_server.exe` (ориентир — сигнатура `PK\x03\x04` и файл `index.html`). Распаковывать в `resources\<версия>\web_bundle_ru\`.
- При упаковке `app.asar` через `@electron/asar pack` с `--unpack-dir="node_modules/chrome-devtools-mcp"` генерируемую рядом папку `app.asar.unpacked` в `resources\<версия>\` не оставлять — в репозитории хранится только `resources\<версия>\app.asar`.

## 2. Патчи ядра (`resources\<версия>\app.asar`)

Опираться на актуальный `patch.js` в корне репозитория (все 7 модулей):

1. `dist/languageServer.js` — подключение `web_bundle_ru`.
2. `dist/menu.js` — системное меню, включая `ROLE_TRANSLATIONS` и пункты macOS (`Find`, `Transformations`, `Substitutions`, `Emoji & Symbols` и др.).
3. `dist/tray.js` — счётчик агентов в трее.
4. `dist/main.js` — диалоги выхода и `label: 'Новое окно'` (Dock macOS).
5. `dist/updater.js` — отключение фоновых обновлений (`if (!isManual) return;`) и перевод `MenuUpdateStep` / диалога `No updates available`.
6. `dist/loadingOverlay.js` — текст на экране загрузки.
7. `dist/ideInstall/wizardHtml.js` — мастер первоначальной настройки.

После сборки проверять все пропатченные файлы через `node --check`.

## 3. Патчи веб-бандла (`resources\<версия>\web_bundle_ru\`)

- **`i18n-ru.js`**: брать за основу словарь `DICT`, `RULES` и JS-хуки из предыдущей актуальной версии (проверяя новые ключи настроек/диалогов в `main.js`). Проверить, что иконки в интерфейсе «Мои промпты» реально присутствуют в карте иконок `main.js` (например, `restart_alt` вместо отсутствующих в новых бандлах имён вроде `settings_backup_restore`).
- **`index.html`**: `lang="ru"`, `<script src="/i18n-ru.js"></script>` перед `<script src="/main.js"></script>`, CSS-правило для `span.capitalize[id^="dropdown-value-"]` и стили цветных упоминаний (`bdi[data-scope-kind=...]`, `span[data-scope-kind=...]`, `[data-context-item=...]`).
- **`main.js`**:
  - перевод нативного контекстного меню (`__ruTranslateMenu`);
  - атрибуты цветных упоминаний (`data-scope-kind` / `data-scope-name` на тегах `<bdi>` в редакторе и блоках сообщений, `data-context-item` на пунктах «Добавить контекст»);
  - русское склонение вопросов (`вопрос` / `вопроса` / `вопросов`) и пустых состояний сайдкаров (`Нет … по запросу`, `Пока нет …`);
  - закреплённые проекты (`__ruPinnedProjects`, раздел `Закреплённые проекты` без дублирования заголовка и с сохранением совместимости с режимами группировки);
  - менеджер промптов (`__ruRenderPromptsPage`, `__ruRenderPromptQuickButton` с передачей компонента подсказки-тултипа, `__ruInsertIntoActiveEditor`, вкладка/маршрут/кнопка в сайдбаре `/customizations/prompts`).
- Проверить `main.js` и `i18n-ru.js` через `node --check`.

## 4. Скрипты установки и документация

- `install.ps1`: добавить новую версию в `$SupportedVersions`. **Сохранять строго в UTF-8 без BOM**: с BOM ломается `irm ... | iex` в Windows PowerShell 5.1.
- `install.sh` и `install-linux.sh`: добавить версию в `SUPPORTED_VERSIONS`, **сохранять переводы строк `LF`**.
- `README.md`: обновить бейдж версии и список поддерживаемых версий (не раздувая структуру файла).

## 5. Обязательная автопроверка перед коммитом и релизом

После сборки новой версии (и перед любым коммитом/публикацией) **обязательно** запустить:

```bash
node verify.js <версия>
```

Скрипт проверяет все 7 патчей внутри `resources/<версия>/app.asar`, отсутствие `app.asar.unpacked`, синтаксис `main.js` и `i18n-ru.js`, наличие всех 4 групп кастомных функций (`Закреплённые проекты`, `Мои промпты`, цветные упоминания, склонения и контекстное меню), существование всех используемых иконок в `main.js`, отсутствие дубликатов `DICT`/`RULES`, кодировки `install.ps1` (без BOM), `install.sh` и `install-linux.sh` (LF), а также структуру и Unix-права в `antigravity-ru-<версия>.zip`. Если `verify.js` вернул ненулевой код — релиз публиковать запрещено.

## 6. Публикация на GitHub (оба шага обязательны при релизе версии)

Установщики `install.ps1`, `install.sh` и `install-linux.sh` сначала качают компактный архив нужной версии из **GitHub Releases** (~7–8 МБ), и только при его отсутствии откатываются на полный архив репозитория (`main.zip`, 230+ МБ).

1. Закоммитить и запушить изменения в `main` (`git push origin main`). **Сами архивы `antigravity-ru-*.zip` в `main` не коммитить** (они в `.gitignore` и хранятся только в GitHub Releases).
2. Собрать ZIP-архив `antigravity-ru-<версия>.zip` со структурой каталогов строго `resources/<версия>/app.asar` и `resources/<версия>/web_bundle_ru/...` с прямыми слэшами `/` в именах записей ZIP (для совместимости `Expand-Archive` на Windows и `unzip` на macOS).
3. Опубликовать релиз `v<версия>` с прикреплённым архивом и пометкой `--latest`:
   ```bash
   gh release create v<версия> antigravity-ru-<версия>.zip --target main --title "Antigravity <версия> — Русская локализация (RU)" --latest
   ```
   *(На Windows передавать кириллический `--title` и `--notes-file` в UTF-8 без искажения кодировки консоли.)*
