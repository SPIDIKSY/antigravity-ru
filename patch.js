/**
 * Google Antigravity 2.0 — Electron Core Patcher (Open Source)
 * Репозиторий: https://github.com/SPIDIKSY/antigravity-ru
 * 
 * Данный скрипт демонстрирует и применяет прозрачные патчи к распакованному
 * ядру app.asar Google Antigravity 2.0:
 * 
 * 1. languageServer.js  — подключение интерфейсного бандла web_bundle_ru
 * 2. menu.js            — рекурсивный перевод системного меню окна
 * 3. tray.js            — перевод контекстного меню и подсказок трея
 * 4. main.js            — перевод диалогов подтверждения выхода
 * 5. updater.js         — отключение фонового затирания русификации
 * 6. loadingOverlay.js  — перевод экрана предзагрузки («Загрузка Antigravity...»)
 * 7. wizardHtml.js      — перевод мастера первоначальной настройки
 */

const fs = require('fs');
const path = require('path');

function patchExtractedAsar(extractedDir) {
  if (!fs.existsSync(extractedDir)) {
    console.error(`[-] Ошибка: каталог не найден: ${extractedDir}`);
    process.exit(1);
  }

  console.log(`[*] Применение открытых патчей к ядру Antigravity 2.0: ${extractedDir}`);

  // 1. languageServer.js: перенаправление web_bundle на web_bundle_ru
  const lsPath = path.join(extractedDir, 'dist/languageServer.js');
  if (fs.existsSync(lsPath)) {
    let ls = fs.readFileSync(lsPath, 'utf8');
    const idx = ls.indexOf("'--enable_sidecars',");
    if (idx !== -1 && !ls.includes('web_bundle_ru')) {
      const closeBracket = ls.indexOf('];', idx);
      if (closeBracket !== -1) {
        ls = ls.slice(0, closeBracket + 2) + `
        const customWebBundlePath = electron_1.app.isPackaged
            ? path_1.default.join(process.resourcesPath, 'web_bundle_ru')
            : path_1.default.join(__dirname, '..', 'resources', 'web_bundle_ru');
        if (fs.existsSync(customWebBundlePath)) {
          args.push(\`--web_bundle_path=\${customWebBundlePath}\`);
        }` + ls.slice(closeBracket + 2);
        fs.writeFileSync(lsPath, ls, 'utf8');
        console.log('[+] dist/languageServer.js успешно пропатчен');
      }
    }
  }

  // 2. menu.js: рекурсивный перевод нативного меню Electron
  const menuPath = path.join(extractedDir, 'dist/menu.js');
  if (fs.existsSync(menuPath)) {
    let menu = fs.readFileSync(menuPath, 'utf8');
    menu = menu.replace("label: 'New Window'", "label: 'Новое окно'");
    menu = menu.replace("label: 'Docs'", "label: 'Документация'");
    menu = menu.replace("label: 'Connect to WSL'", "label: 'Подключиться к WSL'");
    menu = menu.replace("label: 'Reopen Locally'", "label: 'Переоткрыть локально'");
    menu = menu.replace(
      'const submenuItem = appMenu.items.find((item) => item.label === submenuLabel);',
      "const submenuItem = appMenu.items.find((item) => item.label === submenuLabel || (submenuLabel === 'File' && item.label === 'Файл') || (submenuLabel === 'Help' && item.label === 'Справка'));"
    );

    const menuHook26 = '(0, debugConsole_1.configureDebugConsoleMenu)(menu);';
    const menuHook25 = 'hideDevTools(menu);';
    const activeHook = menu.includes(menuHook26) ? menuHook26 : (menu.includes(menuHook25) ? menuHook25 : null);

    if (activeHook && !menu.includes('MENU_TRANSLATIONS')) {
      const menuRepl = `${activeHook}
    const MENU_TRANSLATIONS = {
        'File': 'Файл',
        'Edit': 'Правка',
        'View': 'Вид',
        'Window': 'Окно',
        'Help': 'Справка',
        'Undo': 'Отменить',
        'Redo': 'Повторить',
        'Cut': 'Вырезать',
        'Copy': 'Копировать',
        'Paste': 'Вставить',
        'Paste and Match Style': 'Вставить с сохранением стиля',
        'Select All': 'Выделить всё',
        'Delete': 'Удалить',
        'Find': 'Найти',
        'Speech': 'Речь',
        'Start Speaking': 'Начать воспроизведение',
        'Stop Speaking': 'Остановить воспроизведение',
        'Transformations': 'Преобразования',
        'Make Upper Case': 'ПРОПИСНЫЕ',
        'Make Lower Case': 'строчные',
        'Capitalize': 'С Заглавной',
        'Substitutions': 'Замены',
        'Show Substitutions': 'Показать замены',
        'Smart Copy/Paste': 'Смарт-копирование/вставка',
        'Smart Quotes': 'Смарт-кавычки',
        'Smart Dashes': 'Смарт-тире',
        'Text Replacement': 'Замена текста',
        'Start Dictation…': 'Начать диктовку…',
        'Emoji & Symbols': 'Эмодзи и символы',
        'Reload': 'Перезагрузить',
        'Force Reload': 'Принудительная перезагрузка',
        'Toggle Developer Tools': 'Инструменты разработчика',
        'Toggle Full Screen': 'Полноэкранный режим',
        'Actual Size': 'Реальный размер',
        'Reset Zoom': 'Сбросить масштаб',
        'Zoom In': 'Увеличить',
        'Zoom Out': 'Уменьшить',
        'Minimize': 'Свернуть',
        'Maximize': 'Развернуть',
        'Unmaximize': 'Восстановить',
        'Zoom': 'Масштабировать',
        'Close': 'Закрыть',
        'Close Window': 'Закрыть окно',
        'Bring All to Front': 'Все окна — на передний план',
        'Services': 'Службы',
        'Hide Others': 'Скрыть остальные',
        'Show All': 'Показать все',
        'Quit': 'Выход'
    };
    const ROLE_TRANSLATIONS = {
        'about': \`О программе \${electron_1.app.getName()}\`,
        'hide': \`Скрыть \${electron_1.app.getName()}\`,
        'hideothers': 'Скрыть остальные',
        'unhide': 'Показать все',
        'quit': \`Завершить \${electron_1.app.getName()}\`,
        'services': 'Службы',
        'front': 'Все окна — на передний план'
    };
    function translateMenuItems(items) {
        if (!items) return;
        items.forEach(item => {
            const role = item.role ? item.role.toLowerCase() : '';
            if (role && ROLE_TRANSLATIONS[role]) {
                item.label = ROLE_TRANSLATIONS[role];
            } else if (item.label && MENU_TRANSLATIONS[item.label]) {
                item.label = MENU_TRANSLATIONS[item.label];
            }
            if (item.submenu && item.submenu.items) {
                translateMenuItems(item.submenu.items);
            }
        });
    }
    translateMenuItems(menu.items);`;

      menu = menu.replace(activeHook, menuRepl);
      fs.writeFileSync(menuPath, menu, 'utf8');
      console.log('[+] dist/menu.js успешно пропатчен');
    }
  }

  // 3. tray.js: системный трей
  const trayPath = path.join(extractedDir, 'dist/tray.js');
  if (fs.existsSync(trayPath)) {
    let tray = fs.readFileSync(trayPath, 'utf8');
    const trayTarget = "' running'";
    if (tray.includes(trayTarget) && !tray.includes('Запущено агентов')) {
      const lineStart = tray.lastIndexOf('(count > 0', tray.indexOf(trayTarget));
      const lineEnd = tray.indexOf("' running'", lineStart) + "' running'".length;
      if (lineStart !== -1 && lineEnd !== -1) {
        tray = tray.slice(0, lineStart) + "(count > 0 ? `Запущено агентов: ${count}` : 'Нет запущенных агентов')" + tray.slice(lineEnd);
        fs.writeFileSync(trayPath, tray, 'utf8');
        console.log('[+] dist/tray.js успешно пропатчен');
      }
    }
  }

  // 4. main.js: диалоги выхода и Dock-меню macOS
  const mainPath = path.join(extractedDir, 'dist/main.js');
  if (fs.existsSync(mainPath)) {
    let main = fs.readFileSync(mainPath, 'utf8');
    main = main.replace("label: 'New Window'", "label: 'Новое окно'");
    main = main.replace("label: 'No agents running'", "label: 'Нет запущенных агентов'");
    main = main.replace("label: `Open ${electron_1.app.getName()}`", "label: `Открыть ${electron_1.app.getName()}`");
    main = main.replace("label: 'Quit'", "label: 'Выход'");
    main = main.replace("buttons: ['Cancel', 'Quit']", "buttons: ['Отмена', 'Выход']");
    main = main.replace("title: 'Confirm Quit'", "title: 'Подтверждение выхода'");
    main = main.replace("message: 'Are you sure you want to quit?'", "message: 'Вы действительно хотите выйти?'");
    main = main.replace("detail: 'All running agents will be stopped.'", "detail: 'Все запущенные агенты будут остановлены.'");
    main = main.replace("detail: 'There may be agents or background tasks running.'", "detail: 'Возможно, есть работающие агенты или фоновые задачи.'");
    fs.writeFileSync(mainPath, main, 'utf8');
    console.log('[+] dist/main.js успешно пропатчен');
  }

  // 5. updater.js: отключение фонового автообновления и перевод меню/диалогов
  const updaterPath = path.join(extractedDir, 'dist/updater.js');
  if (fs.existsSync(updaterPath)) {
    let upd = fs.readFileSync(updaterPath, 'utf8');
    const updFn = 'function checkForUpdates(isManual = false) {';
    if (upd.includes(updFn) && !upd.includes('if (!isManual) return;')) {
      upd = upd.replace(updFn, 'function checkForUpdates(isManual = false) {\n    if (!isManual) return;');
    }
    upd = upd.replace('MenuUpdateStep["CheckForUpdates"] = "Check for Updates";', 'MenuUpdateStep["CheckForUpdates"] = "Проверить обновления";');
    upd = upd.replace('MenuUpdateStep["CheckingForUpdates"] = "Checking for Updates...";', 'MenuUpdateStep["CheckingForUpdates"] = "Проверка обновлений...";');
    upd = upd.replace('MenuUpdateStep["DownloadingUpdate"] = "Downloading Update...";', 'MenuUpdateStep["DownloadingUpdate"] = "Загрузка обновления...";');
    upd = upd.replace('MenuUpdateStep["RestartToUpdate"] = "Restart to Update";', 'MenuUpdateStep["RestartToUpdate"] = "Перезапустить для обновления";');
    upd = upd.replace("title: 'Check for Updates',", "title: 'Проверка обновлений',");
    upd = upd.replace("message: 'No updates available',", "message: 'Обновлений нет',");
    fs.writeFileSync(updaterPath, upd, 'utf8');
    console.log('[+] dist/updater.js успешно пропатчен');
  }

  // 6. loadingOverlay.js: экран предзагрузки
  const overlayPath = path.join(extractedDir, 'dist/loadingOverlay.js');
  if (fs.existsSync(overlayPath)) {
    let overlay = fs.readFileSync(overlayPath, 'utf8');
    overlay = overlay
      .replace("minimize: 'Minimize'", "minimize: 'Свернуть'")
      .replace("maximize: 'Maximize'", "maximize: 'Развернуть'")
      .replace("close: 'Close'", "close: 'Закрыть'");
    if (overlay.includes('Loading Antigravity...')) {
      overlay = overlay.replace('Loading Antigravity...', 'Загрузка Antigravity...');
    } else if (!overlay.includes('Загрузка Antigravity...')) {
      const svgIdx = overlay.lastIndexOf('</svg>');
      if (svgIdx !== -1) {
        overlay = overlay.slice(0, svgIdx + 6)
          + '\n  <div style="margin-top: 16px; font-size: 13px; font-family: system-ui, sans-serif; opacity: 0.7;">Загрузка Antigravity...</div>'
          + overlay.slice(svgIdx + 6);
      }
    }
    fs.writeFileSync(overlayPath, overlay, 'utf8');
    console.log('[+] dist/loadingOverlay.js успешно пропатчен');
  }

  // 7. wizardHtml.js: мастер первоначальной настройки
  const wizPath = path.join(extractedDir, 'dist/ideInstall/wizardHtml.js');
  if (fs.existsSync(wizPath)) {
    let wiz = fs.readFileSync(wizPath, 'utf8');
    wiz = wiz.replace('Install Antigravity', 'Установка Antigravity');
    wiz = wiz.replace('Installing...', 'Установка...');
    wiz = wiz.replace('Installation complete', 'Установка завершена');
    wiz = wiz.replace('<title>Welcome to Antigravity</title>', '<title>Добро пожаловать в Antigravity</title>');
    wiz = wiz.replace('Setting up…', 'Настройка…');
    wiz = wiz.replace('<h1>Welcome to the new Antigravity!</h1>', '<h1>Добро пожаловать в новый Antigravity!</h1>');
    wiz = wiz.replace(
      "Antigravity has been redesigned to put agents first with new capabilities. If you'd still like a code editor, you can download it as a separate app named <b>Antigravity IDE</b>.",
      'Antigravity был обновлён с фокусом на возможности агентов. Если вам по-прежнему нужен редактор кода, вы можете скачать его отдельно как <b>Antigravity IDE</b>.'
    );
    wiz = wiz.replace('<span>Download the Antigravity IDE</span>', '<span>Загрузить Antigravity IDE</span>');
    wiz = wiz.replace('Explore the new Antigravity', 'Попробовать новый Antigravity');
    fs.writeFileSync(wizPath, wiz, 'utf8');
    console.log('[+] dist/ideInstall/wizardHtml.js успешно пропатчен');
  }

  console.log('[✓] Все патчи для Google Antigravity 2.0 успешно применены!');
}

if (require.main === module) {
  const targetDir = process.argv[2];
  if (!targetDir) {
    console.log('Использование: node patch.js <путь_к_распакованному_app_asar>');
    process.exit(1);
  }
  patchExtractedAsar(targetDir);
}

module.exports = { patchExtractedAsar };
