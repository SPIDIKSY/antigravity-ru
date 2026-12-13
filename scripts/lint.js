#!/usr/bin/env node
/**
 * Линтер контрактов врезок, утечек памяти и консистентности локализации Antigravity.
 * Использование:
 *   node scripts/lint.js 2.40.0
 *   node scripts/lint.js 2.39.0 2.40.0
 */

const fs = require('fs');
const crypto = require('crypto');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const EXPECTED_LANGS = ['ru', 'zh-CN', 'zh-TW', 'uk', 'be', 'es', 'pt-BR', 'de', 'fr', 'ja', 'ko', 'tr', 'pl'];

function isAtLeast(ver, majMin) {
  const [maj, min] = ver.split('.').map(Number);
  const [tMaj, tMin] = majMin.split('.').map(Number);
  return maj > tMaj || (maj === tMaj && min >= tMin);
}

function lintMainJs(ver, errors) {
  const mainPath = path.join(ROOT, 'resources', ver, 'web_bundle_ru', 'main.js');
  if (!fs.existsSync(mainPath)) {
    errors.push(`Отсутствует ${path.relative(ROOT, mainPath)}`);
    return;
  }
  const m = fs.readFileSync(mainPath, 'utf8');

  if (/[а-яА-ЯёЁ]/.test(m)) {
    errors.push(`В ${ver}/main.js обнаружена зашитая кириллица`);
  }

  // 1. Проверка навигационного хука в __ruRenderPromptQuickButton и __ruRenderPromptsPage
  for (const fnName of ['__ruRenderPromptQuickButton', '__ruRenderPromptsPage']) {
    const re = new RegExp(`window\\.${fnName}\\(([^)]+)\\)`);
    const match = m.match(re);
    if (!match) {
      errors.push(`В ${ver}/main.js не найден вызов ${fnName}`);
      continue;
    }
    const args = match[1].split(',').map((s) => s.trim());
    const navArg = args[3];
    if (!navArg) {
      errors.push(`В ${ver}/main.js у ${fnName} отсутствует 4-й аргумент (useNavigate)`);
      continue;
    }
    const fnDefIdx = m.indexOf(`function ${navArg}(`);
    const fnDef = fnDefIdx !== -1 ? m.slice(fnDefIdx, fnDefIdx + 200) : '';
    if (!fnDef.includes('.navigate(')) {
      errors.push(`В ${ver}/main.js 4-й аргумент ${fnName} (${navArg}) не является хуком навигации (.navigate)`);
    }
  }

  // 2. Подборки проектов должны быть внутри customHeaderRenderer (useCallback), а не в виртуализаторе (после translateY)
  for (const hook of ['__ruRenderCollectionsBar', '__ruRenderCollectionHeader', '__ruRenderCollectionEmpty']) {
    const idx = m.indexOf(hook);
    if (idx === -1) {
      errors.push(`В ${ver}/main.js отсутствует ${hook}`);
      continue;
    }
    const before = m.slice(Math.max(0, idx - 600), idx);
    if (before.includes('translateY(') && !before.includes('useCallback')) {
      errors.push(`В ${ver}/main.js хук ${hook} вставлен в виртуализатор вместо customHeaderRenderer`);
    }
    if (!before.includes('useCallback')) {
      errors.push(`В ${ver}/main.js хук ${hook} должен находиться внутри customHeaderRenderer (useCallback)`);
    }
  }

  // 3. __ruLsBridge должен инициализироваться рядом с setRemoteControlSummariesEnabled, а не в getDiagnostics
  const lsIdx = m.indexOf('__ruLsBridge=');
  if (lsIdx === -1) {
    errors.push(`В ${ver}/main.js отсутствует инициализация __ruLsBridge`);
  } else {
    const lsWin = m.slice(Math.max(0, lsIdx - 600), Math.min(m.length, lsIdx + 400));
    if (!lsWin.includes('setRemoteControlSummariesEnabled')) {
      errors.push(`В ${ver}/main.js __ruLsBridge должен инициализироваться при старте lsClient (рядом с setRemoteControlSummariesEnabled)`);
    }
    if (lsWin.includes('getDebugDiagnostics')) {
      errors.push(`В ${ver}/main.js __ruLsBridge ошибочно помещён внутрь getDiagnostics`);
    }
  }

  // 4. Вкладка prompts в Customizations: если используется switch для подписей вкладок, должен быть case "prompts"
  const tabsIdx = m.indexOf('tab:"prompts",to:"/customizations/prompts"');
  if (tabsIdx === -1) {
    errors.push(`В ${ver}/main.js отсутствует вкладка tab:"prompts"`);
  } else {
    const tabCompWin = m.slice(tabsIdx, tabsIdx + 600);
    if (tabCompWin.includes('switch(') && !tabCompWin.includes('case "prompts":')) {
      errors.push(`В ${ver}/main.js компонент вкладок Customizations использует switch, но не содержит case "prompts":`);
    }
  }

  // 5. Индикатор контекста (__ruRenderContextPopover) — до 2.40 (в 2.40 нативный)
  if (!isAtLeast(ver, '2.40')) {
    const popIdx = m.indexOf('__ruRenderContextPopover');
    if (popIdx === -1) {
      errors.push(`В ${ver}/main.js отсутствует __ruRenderContextPopover`);
    } else {
      const popBefore = m.slice(Math.max(0, popIdx - 700), popIdx);
      if (popBefore.includes('if(!a)return null')) {
        errors.push(`В ${ver}/main.js перед __ruRenderContextPopover есть ранний выход if(!a)return null (прячет индикатор на 0%)`);
      }
      if (!popBefore.includes('h,"%"') && !popBefore.includes('${h}%')) {
        errors.push(`В ${ver}/main.js в кнопке индикатора контекста отсутствует отображение процентов (h,"%")`);
      }
      if (!popBefore.includes('scrollable:!1')) {
        errors.push(`В ${ver}/main.js поповер контекста должен иметь scrollable:!1`);
      }
      if (isAtLeast(ver, '2.39') && !popBefore.includes('!w-auto')) {
        errors.push(`В ${ver}/main.js поповер контекста должен иметь !w-auto`);
      }
    }
    if (!m.includes('isEnabled("contextIndicator"))&&d?')) {
      errors.push(`В ${ver}/main.js пропс contextUsageIndicator должен зависеть напрямую от isEnabled("contextIndicator"))&&d? (без скрытого feature-флага)`);
    }
  }
  if (isAtLeast(ver, '2.39') && !m.includes('a.key.charCodeAt(0)>127')) {
    errors.push(`В ${ver}/main.js отсутствует фикс горячих клавиш для нелатинских раскладок (Lk -> Hk(a.code))`);
  }
  if (isAtLeast(ver, '2.39')) {
    for (const hook of [
      '__ruTryPasteAsTextFile',
      '__ruShouldInsertLargeFileAsPath',
      '__ruInsertFilePathsFallback',
      '__ruCanPreviewTextMedia',
      '__ruRenderTextPreviewModal',
    ]) {
      if (!m.includes(hook)) {
        errors.push(`В ${ver}/main.js отсутствует хук ${hook}`);
      }
    }
  }

  // 6. Подборки проектов: передача _ruProjectId в меню проекта
  if (!m.includes('_ruProjectId:')) {
    errors.push(`В ${ver}/main.js отсутствует передача _ruProjectId: в меню проекта для __ruPushProjectCollectionMenuItems`);
  }

  // 7. Кнопка сайдбара prompts-sidebar-button должна быть обёрнута в (P||f==="sidebar")&&
  const sideBtnIdx = m.indexOf('"prompts-sidebar-button"');
  if (sideBtnIdx === -1) {
    errors.push(`В ${ver}/main.js отсутствует prompts-sidebar-button`);
  } else {
    const sideBefore = m.slice(Math.max(0, sideBtnIdx - 700), sideBtnIdx);
    if (!/\([A-Za-z_$][\w$]*\|\|f==="sidebar"\)&&/.test(sideBefore)) {
      errors.push(`В ${ver}/main.js prompts-sidebar-button не обёрнут в условие (<pluginsFlag>||f==="sidebar")&&`);
    }
  }

  // 8. Цветные упоминания: 4 <bdi> с data-scope-kind и data-scope-name
  const kindCount = (m.match(/data-scope-kind/g) || []).length;
  const nameCount = (m.match(/data-scope-name/g) || []).length;
  if (kindCount < 4 || nameCount < 4) {
    errors.push(`В ${ver}/main.js должно быть >= 4 пар data-scope-kind/data-scope-name (найдено ${kindCount}/${nameCount})`);
  }

  // 9. Проверка отсутствия отладочных console.log в __ru-врезках
  for (const match of m.matchAll(/__ru[A-Za-z0-9_]+[^;\n]{0,200}console\.log\(/g)) {
    errors.push(`В ${ver}/main.js обнаружен отладочный console.log рядом с врезкой: ${match[0].slice(0, 80)}`);
  }
}

function lintEngine(ver, errors) {
  const engPath = path.join(ROOT, 'resources', ver, 'web_bundle_ru', 'i18n-engine.js');
  if (!fs.existsSync(engPath)) {
    errors.push(`Отсутствует ${path.relative(ROOT, engPath)}`);
    return;
  }
  const src = fs.readFileSync(engPath, 'utf8');

  // Проверка парности addEventListener / removeEventListener в useEffect
  const lines = src.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (!/\buseEffect\s*\(/.test(lines[i])) continue;
    // Извлекаем тело useEffect до закрытия блока с аналогичным отступом
    const indent = (lines[i].match(/^(\s*)/) || ['', ''])[1];
    let block = lines[i] + '\n';
    let j = i + 1;
    while (j < lines.length && j < i + 120) {
      block += lines[j] + '\n';
      if (lines[j].startsWith(indent + '}') || lines[j].trim() === '}, []);' || /^\s*\},\s*\[/.test(lines[j])) {
        if (lines[j].indexOf(indent) === 0 && lines[j].length <= indent.length + 25) break;
      }
      j++;
    }
    const adds = (block.match(/addEventListener\s*\(/g) || []).length;
    const rems = (block.match(/removeEventListener\s*\(/g) || []).length;
    if (adds > rems) {
      errors.push(`В ${ver}/i18n-engine.js:${i + 1} в useEffect addEventListener (${adds}) > removeEventListener (${rems}) — возможна утечка памяти`);
    }
  }

  // Проверка парности setInterval / clearInterval
  const intervals = (src.match(/\bsetInterval\s*\(/g) || []).length;
  const clearIntervals = (src.match(/\bclearInterval\s*\(/g) || []).length;
  if (intervals > clearIntervals) {
    errors.push(`В ${ver}/i18n-engine.js setInterval (${intervals}) > clearInterval (${clearIntervals})`);
  }

  // Проверка парности URL.createObjectURL / URL.revokeObjectURL
  const createObjUrl = (src.match(/URL\.createObjectURL\s*\(/g) || []).length;
  const revokeObjUrl = (src.match(/URL\.revokeObjectURL\s*\(/g) || []).length;
  if (createObjUrl > revokeObjUrl) {
    errors.push(`В ${ver}/i18n-engine.js URL.createObjectURL (${createObjUrl}) > URL.revokeObjectURL (${revokeObjUrl})`);
  }

  // Проверка MutationObserver: ровно 1, на уровне модуля, и не вызывает setState
  const observers = (src.match(/new\s+MutationObserver\s*\(/g) || []).length;
  if (observers !== 1) {
    errors.push(`В ${ver}/i18n-engine.js ожидается ровно 1 MutationObserver (найдено ${observers})`);
  }

  // Проверка, что IPC-подписки вызываются не чаще 1 раза
  for (const ipcFn of ['onPromptsChanged', 'onCollectionsChanged', 'onSettingsChanged', 'onUpdateStatus']) {
    const calls = (src.match(new RegExp(`antigravityI18n\\.${ipcFn}\\(`, 'g')) || []).length;
    if (calls > 1) {
      errors.push(`В ${ver}/i18n-engine.js IPC-подписка ${ipcFn} вызывается ${calls} раз (ожидается <= 1 на уровне модуля)`);
    }
  }

  // Runtime-тест вкладок Код | Чаты для версий с __ruTransformSidebarItems (2.38.0+)
  if (src.includes('__ruTransformSidebarItems')) {
    try {
      const sb = {
        console: { log() {}, warn() {}, error() {} },
        Set, Map, WeakMap, RegExp, Math, Array, Object, JSON, Number, String, Boolean, Error,
        parseInt, parseFloat, encodeURIComponent, decodeURIComponent, setTimeout, clearTimeout,
        Blob: class { constructor(parts) { this.size = Buffer.byteLength((parts || []).join(''), 'utf8'); } },
        File: class { constructor(parts, name, opts) { this.name = name; this.type = (opts && opts.type) || ''; this.size = Buffer.byteLength((parts || []).join(''), 'utf8'); } },
        Node: { ELEMENT_NODE: 1, TEXT_NODE: 3 },
        localStorage: { getItem() { return null; }, setItem() {} },
        location: { hash: '' },
        document: {
          readyState: 'complete',
          documentElement: { lang: '' },
          body: { tagName: 'BODY', childNodes: [] },
          createTreeWalker() { return { nextNode() { return null; } }; },
          addEventListener() {},
        },
        MutationObserver: class { observe() {} },
      };
      sb.window = sb;
      sb.self = sb;
      vm.runInNewContext(src, sb);

      const sampleItems = [
        { type: 'section-header', id: 'main-section-header', title: 'Projects', isCollapsed: false },
        { type: 'header', id: 'header-proj1' },
        { type: 'row', id: 'chat-p1', cascadeId: 'chat-p1', folderId: 'proj1', groupId: 'proj1' },
        { type: 'spacer', id: 'spacer-section-standalone' },
        { type: 'section-header', id: 'section-standalone', sectionId: 'standalone', title: 'Conversations' },
        { type: 'row', id: 'chat-s1', cascadeId: 'chat-s1', groupId: 'standalone' },
      ];
      const projSet = new Set(['proj1']);
      const pinSet = new Set();

      for (const gb of ['project', 'status']) {
        sb.window.__ruSettings.set({ sidebarModeSplit: true, sidebarMode: 'code' });
        const codeOut = sb.window.__ruTransformSidebarItems(sampleItems, 'sidebar', gb, pinSet, projSet);
        if (codeOut.some((it) => it && (it.id === 'section-standalone' || it.id === 'chat-s1'))) {
          errors.push(`В ${ver}/i18n-engine.js в режиме Code (groupBy=${gb}) диалоги standalone не вырезаются`);
        }
        sb.window.__ruSettings.set({ sidebarModeSplit: true, sidebarMode: 'chats' });
        const chatsOut = sb.window.__ruTransformSidebarItems(sampleItems, 'sidebar', gb, pinSet, projSet);
        if (!chatsOut.some((it) => it && it.id === 'chat-s1') || chatsOut.some((it) => it && it.id === 'chat-p1')) {
          errors.push(`В ${ver}/i18n-engine.js в режиме Chats (groupBy=${gb}) неверная фильтрация списка`);
        }
      }

      if (typeof sb.window.__ruTryPasteAsTextFile === 'function') {
        let pastedItem = null;
        const onPaste = (item) => { pastedItem = item; };
        sb.window.__ruSettings.set({ pasteAsFile: true });
        if (sb.window.__ruTryPasteAsTextFile('line1\nline2', onPaste) !== false || pastedItem !== null) {
          errors.push(`В ${ver}/i18n-engine.js __ruTryPasteAsTextFile сработал на коротком тексте`);
        }
        const longText = Array.from({ length: 20 }, (_, i) => `line ${i + 1}`).join('\n');
        if (sb.window.__ruTryPasteAsTextFile(longText, onPaste) !== true || !pastedItem || pastedItem.getAsFile().name !== 'pasted-1.txt' || pastedItem.getAsFile().type !== 'text/plain') {
          errors.push(`В ${ver}/i18n-engine.js __ruTryPasteAsTextFile не прикрепил длинный текст как pasted-1.txt`);
        }
        sb.window.__ruSettings.set({ pasteAsFile: false });
        if (sb.window.__ruTryPasteAsTextFile(longText, onPaste) !== false) {
          errors.push(`В ${ver}/i18n-engine.js __ruTryPasteAsTextFile проигнорировал выключенную настройку pasteAsFile`);
        }
        sb.window.__ruSettings.set({ pasteAsFile: true });
      }

      if (typeof sb.window.__ruShouldInsertLargeFileAsPath === 'function') {
        sb.window.__ruSettings.set({ largeFileAsPath: true });
        if (sb.window.__ruShouldInsertLargeFileAsPath({ size: 10 * 1024 * 1024 }) !== false) {
          errors.push(`В ${ver}/i18n-engine.js __ruShouldInsertLargeFileAsPath вернул true для файла 10 МБ`);
        }
        if (sb.window.__ruShouldInsertLargeFileAsPath({ size: 25 * 1024 * 1024 }) !== true) {
          errors.push(`В ${ver}/i18n-engine.js __ruShouldInsertLargeFileAsPath вернул false для файла 25 МБ`);
        }
        sb.window.__ruSettings.set({ largeFileAsPath: false });
        if (sb.window.__ruShouldInsertLargeFileAsPath({ size: 25 * 1024 * 1024 }) !== false) {
          errors.push(`В ${ver}/i18n-engine.js __ruShouldInsertLargeFileAsPath проигнорировал выключенную настройку largeFileAsPath`);
        }
        sb.window.__ruSettings.set({ largeFileAsPath: true });
      }

      if (typeof sb.window.__ruCanPreviewTextMedia === 'function') {
        if (sb.window.__ruCanPreviewTextMedia({ mimeType: 'text/plain', description: 'pasted-1.txt' }) !== true ||
            sb.window.__ruCanPreviewTextMedia({ mimeType: 'application/json', description: 'data.json' }) !== true ||
            sb.window.__ruCanPreviewTextMedia({ mimeType: 'image/png', description: 'pic.png' }) !== false ||
            sb.window.__ruCanPreviewTextMedia({ mimeType: 'application/pdf', description: 'doc.pdf' }) !== false) {
          errors.push(`В ${ver}/i18n-engine.js __ruCanPreviewTextMedia неверно классифицирует типы вложений`);
        }
      }
    } catch (err) {
      errors.push(`Ошибка runtime-теста Код | Чаты в ${ver}/i18n-engine.js: ${err.message}`);
    }
  }
}

function lintHtmlAndCss(ver, errors) {
  const htmlPath = path.join(ROOT, 'resources', ver, 'web_bundle_ru', 'index.html');
  if (!fs.existsSync(htmlPath)) {
    errors.push(`Отсутствует ${path.relative(ROOT, htmlPath)}`);
    return;
  }
  const html = fs.readFileSync(htmlPath, 'utf8');
  if (!html.includes('lang="ru"')) errors.push(`В ${ver}/index.html не задан lang="ru"`);
  if (!html.includes('colorScheme')) errors.push(`В ${ver}/index.html отсутствует anti-flash скрипт colorScheme`);
  if (isAtLeast(ver, '2.39') && !html.includes('/prism_bundle.js')) {
    errors.push(`В ${ver}/index.html отсутствует /prism_bundle.js`);
  }
  if (isAtLeast(ver, '2.39') && !isAtLeast(ver, '2.40') && !html.includes('[data-popover-popup]:has([data-ru-ctx-panel])')) {
    errors.push(`В ${ver}/index.html отсутствует CSS-правило [data-popover-popup]:has([data-ru-ctx-panel])`);
  }

  const requiredSelectors = [
    'data-scope-kind',
    'data-context-item',
    'data-ru-popover',
    ...(isAtLeast(ver, '2.40') ? [] : ['data-ru-ctx-panel', 'data-ru-ctx-tube']),
    'data-ru-home-card',
    'data-ru-mode-tabs',
    'data-ru-collections-bar',
  ];
  for (const sel of requiredSelectors) {
    if (!html.includes(sel)) {
      errors.push(`В ${ver}/index.html отсутствуют CSS-стили для [${sel}]`);
    }
  }
}

function flattenObj(obj, prefix = '', out = new Map()) {
  if (!obj || typeof obj !== 'object') return out;
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) flattenObj(v, p, out);
    else out.set(p, v);
  }
  return out;
}

function extractPlaceholders(str) {
  return [...String(str || '').matchAll(/\{[A-Za-z0-9_]+\}/g)].map((m) => m[0]).sort();
}

function loadWebLang(code) {
  const webPath = path.join(ROOT, 'langs', code, 'web.js');
  const src = fs.readFileSync(webPath, 'utf8');
  const sb = { window: {}, self: {}, console, Set, Map, RegExp, Object, Array, String, Number, Boolean, Math, JSON };
  sb.window = sb;
  sb.self = sb;
  vm.runInNewContext(src, sb);
  return { src, lang: sb.window.__AGY_LANG || {} };
}

function checkDictDuplicates(src, code, errors) {
  const rulesPos = src.indexOf('const RULES = [');
  if (rulesPos === -1) return;
  const dictPart = src.slice(0, rulesPos);
  const seen = new Set();
  const dups = [];
  for (const m of dictPart.matchAll(/^[ \t]*"((?:[^"\\]|\\.)+)"\s*:/gm)) {
    if (seen.has(m[1])) dups.push(m[1]);
    else seen.add(m[1]);
  }
  if (dups.length > 0) {
    errors.push(`В langs/${code}/web.js найдены дубликаты ключей DICT (${dups.length}): ${dups.slice(0, 3).join(', ')}`);
  }
}

function lintAllLanguages(errors) {
  const ruCoreRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'langs', 'ru', 'core.json'), 'utf8'));
  const ruCoreFlat = flattenObj(ruCoreRaw);
  const { lang: ruWeb } = loadWebLang('ru');
  const ruDictKeys = Object.keys(ruWeb.dict || {});
  const ruUiKeys = Object.keys(ruWeb.ui || {});
  const ruRulesCount = (ruWeb.rules || []).length;

  for (const code of EXPECTED_LANGS) {
    const corePath = path.join(ROOT, 'langs', code, 'core.json');
    const webPath = path.join(ROOT, 'langs', code, 'web.js');
    if (!fs.existsSync(corePath) || !fs.existsSync(webPath)) {
      errors.push(`Отсутствует языковой пакет langs/${code}/`);
      continue;
    }

    let coreFlat;
    try {
      coreFlat = flattenObj(JSON.parse(fs.readFileSync(corePath, 'utf8')));
    } catch (err) {
      errors.push(`Ошибка JSON в langs/${code}/core.json: ${err.message}`);
      continue;
    }

    for (const [k, v] of coreFlat.entries()) {
      if (typeof v === 'string' && v.trim() === '') {
        errors.push(`В langs/${code}/core.json пустое значение: ${k}`);
      }
    }

    if (code !== 'ru') {
      const missCore = [...ruCoreFlat.keys()].filter((k) => !coreFlat.has(k));
      if (missCore.length > 0) {
        errors.push(`В langs/${code}/core.json отсутствуют ${missCore.length} ключей из ru: ${missCore.slice(0, 5).join(', ')}`);
      }
      for (const [k, ruVal] of ruCoreFlat.entries()) {
        if (!coreFlat.has(k) || typeof ruVal !== 'string') continue;
        const pRu = extractPlaceholders(ruVal);
        const pCur = extractPlaceholders(coreFlat.get(k));
        if (pRu.join(',') !== pCur.join(',')) {
          errors.push(`В langs/${code}/core.json несовпадение плейсхолдеров в ${k}: ожидалось [${pRu.join(', ')}], получено [${pCur.join(', ')}]`);
        }
      }
    }

    let src, lang;
    try {
      ({ src, lang } = loadWebLang(code));
    } catch (err) {
      errors.push(`Ошибка выполнения langs/${code}/web.js: ${err.message}`);
      continue;
    }

    checkDictDuplicates(src, code, errors);

    if (!['ru', 'uk', 'be'].includes(code)) {
      const noComments = src.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
      if (/[а-яА-ЯёЁіІўЎєЄїЇґҐ]/.test(noComments)) {
        errors.push(`В не-славянском пакете langs/${code}/web.js обнаружена кириллица`);
      }
    }

    const dict = lang.dict || {};
    for (const [k, v] of Object.entries(dict)) {
      if (typeof v !== 'string' || v.trim() === '') {
        errors.push(`В langs/${code}/web.js пустое значение DICT: ${JSON.stringify(k)}`);
      }
    }
    const ui = lang.ui || {};
    for (const [k, v] of Object.entries(ui)) {
      if (typeof v === 'string' && v.trim() === '') {
        errors.push(`В langs/${code}/web.js пустое значение UI: ${k}`);
      }
    }

    if (code !== 'ru') {
      const missUi = ruUiKeys.filter((k) => !Object.prototype.hasOwnProperty.call(ui, k));
      if (missUi.length > 0) {
        errors.push(`В langs/${code}/web.js отсутствуют ${missUi.length} UI-ключей: ${missUi.slice(0, 5).join(', ')}`);
      }
      const missDict = ruDictKeys.filter((k) => !Object.prototype.hasOwnProperty.call(dict, k));
      if (missDict.length > 0) {
        errors.push(`В langs/${code}/web.js отсутствуют ${missDict.length} ключей DICT из ru (примеры: ${missDict.slice(0, 3).map((s) => JSON.stringify(s)).join(', ')})`);
      }
      const rulesCount = (lang.rules || []).length;
      if (rulesCount < ruRulesCount) {
        errors.push(`В langs/${code}/web.js правил RULES меньше, чем в ru (${rulesCount} < ${ruRulesCount}, не хватает ${ruRulesCount - rulesCount})`);
      }
    }
  }
}

function lintChecksums(ver, errors) {
  const sha256Of = (filePath) => crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
  const zipPath = path.join(ROOT, `antigravity-ru-${ver}.zip`);
  const shaPath = path.join(ROOT, `antigravity-ru-${ver}.sha256`);

  let vj = null;
  try {
    vj = JSON.parse(fs.readFileSync(path.join(ROOT, 'versions.json'), 'utf8'));
  } catch {}
  const isLatest = vj && vj.latestVersion === ver;

  if (fs.existsSync(zipPath) && (isLatest || fs.existsSync(shaPath))) {
    if (!fs.existsSync(shaPath)) {
      errors.push(`Отсутствует файл контрольных сумм antigravity-ru-${ver}.sha256`);
    } else {
      const lines = fs.readFileSync(shaPath, 'utf8').split(/\r?\n/).filter(Boolean);
      for (const line of lines) {
        const m = line.match(/^([a-f0-9]{64})  (.+)$/);
        if (!m) {
          errors.push(`Неверный формат строки в antigravity-ru-${ver}.sha256: ${line}`);
          continue;
        }
        const target = path.join(ROOT, m[2]);
        if (!fs.existsSync(target)) {
          errors.push(`Файл из antigravity-ru-${ver}.sha256 не найден: ${m[2]}`);
          continue;
        }
        const actual = sha256Of(target);
        if (actual !== m[1]) {
          errors.push(`Несовпадение SHA-256 для ${m[2]} в antigravity-ru-${ver}.sha256`);
        }
      }
    }
  }

  if (isLatest && vj && typeof vj.latestRevision === 'number') {
    const metaPath = path.join(ROOT, 'resources', ver, 'web_bundle_ru', 'meta.json');
    if (fs.existsSync(metaPath)) {
      try {
        const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
        if (meta.revision !== vj.latestRevision) {
          errors.push(`Несовпадение versions.json.latestRevision (${vj.latestRevision}) и meta.json.revision (${meta.revision}) для ${ver}`);
        }
      } catch (err) {
        errors.push(`Ошибка чтения ${path.relative(ROOT, metaPath)}: ${err.message}`);
      }
    }
  }

  if (isLatest && vj && vj.sha256) {
    const mapTargets = {
      zip: `antigravity-ru-${ver}.zip`,
      asar: `resources/${ver}/app.asar`,
      main: `resources/${ver}/web_bundle_ru/main.js`,
      engine: `resources/${ver}/web_bundle_ru/i18n-engine.js`,
    };
    for (const [k, rel] of Object.entries(mapTargets)) {
      if (!vj.sha256[k]) continue;
      const full = path.join(ROOT, rel);
      if (!fs.existsSync(full)) {
        errors.push(`Отсутствует файл из versions.json.sha256.${k}: ${rel}`);
        continue;
      }
      if (sha256Of(full) !== vj.sha256[k]) {
        errors.push(`Несовпадение versions.json.sha256.${k} для ${rel}`);
      }
    }
  }
}

function readAsarFileText(asarPath, relPath) {
  const fd = fs.openSync(asarPath, 'r');
  try {
    const hdr = Buffer.alloc(16);
    fs.readSync(fd, hdr, 0, 16, 0);
    const headerSize = hdr.readUInt32LE(4);
    const jsonLen = hdr.readUInt32LE(12);
    const jsonBuf = Buffer.alloc(jsonLen);
    fs.readSync(fd, jsonBuf, 0, jsonLen, 16);
    const tree = JSON.parse(jsonBuf.toString('utf8'));
    let node = tree;
    for (const part of relPath.split('/')) {
      if (!node.files || !node.files[part]) return null;
      node = node.files[part];
    }
    if (node.unpacked) return null;
    const buf = Buffer.alloc(Number(node.size));
    fs.readSync(fd, buf, 0, buf.length, 8 + headerSize + Number(node.offset));
    return buf.toString('utf8');
  } finally {
    fs.closeSync(fd);
  }
}

function findWorkingBash() {
  const candidates = [
    'C:\\Program Files\\Git\\bin\\bash.exe',
    'C:\\Program Files (x86)\\Git\\bin\\bash.exe',
    '/bin/bash',
    '/usr/bin/bash',
  ];
  for (const cand of candidates) {
    if (!fs.existsSync(cand)) continue;
    try {
      execFileSync(cand, ['-c', 'exit 0'], { stdio: 'pipe', timeout: 3000 });
      return cand;
    } catch {}
  }
  return null;
}

function lintCrossPlatform(ver, errors) {
  // 1. Windows PowerShell scripts: no BOM + real AST parse
  const psFiles = ['install.ps1', path.join('helpers', 'launcher.ps1')];
  for (const rel of psFiles) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) {
      errors.push(`Отсутствует ${rel}`);
      continue;
    }
    const buf = fs.readFileSync(full);
    if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
      errors.push(`${rel} содержит UTF-8 BOM`);
    }
  }
  if (process.platform === 'win32') {
    const psCheck = [
      "$errs = $null; $toks = $null;",
      "foreach ($f in @('install.ps1', 'helpers\\launcher.ps1')) {",
      "  [void][System.Management.Automation.Language.Parser]::ParseFile((Resolve-Path $f).Path, [ref]$toks, [ref]$errs);",
      "  if ($errs -and $errs.Count -gt 0) { Write-Error ($f + ': ' + $errs[0].Message); exit 1 }",
      "}",
    ].join(' ');
    try {
      execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psCheck], {
        cwd: ROOT,
        stdio: 'pipe',
        timeout: 15000,
      });
    } catch (err) {
      errors.push(`Ошибка синтаксиса PowerShell AST: ${err.stderr?.toString().trim() || err.message}`);
    }
  }

  // 2. launcher.vbs sanity
  const vbsPath = path.join(ROOT, 'helpers', 'launcher.vbs');
  if (!fs.existsSync(vbsPath)) {
    errors.push('Отсутствует helpers/launcher.vbs');
  } else {
    const vbs = fs.readFileSync(vbsPath, 'utf8');
    if (!vbs.includes('WScript.Shell') || !vbs.includes('launcher.ps1')) {
      errors.push('helpers/launcher.vbs повреждён (нет WScript.Shell или launcher.ps1)');
    }
  }

  // 3. macOS (Intel & Apple Silicon) + Linux scripts: LF, no Windows commands, bash -n
  const shFiles = ['install.sh', 'install-linux.sh', path.join('helpers', 'launcher.sh')];
  const workingBash = findWorkingBash();
  for (const rel of shFiles) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) {
      errors.push(`Отсутствует ${rel}`);
      continue;
    }
    const buf = fs.readFileSync(full);
    if (buf.includes(0x0d)) {
      errors.push(`${rel} содержит CRLF (должен быть строго LF)`);
    }
    const txt = buf.toString('utf8');
    if (/\bwscript\.exe\b|powershell\.exe/i.test(txt)) {
      errors.push(`${rel} содержит Windows-команды (wscript.exe/powershell.exe)`);
    }
    if (workingBash) {
      try {
        execFileSync(workingBash, ['-n', full], { stdio: 'pipe', timeout: 5000 });
      } catch (err) {
        errors.push(`Ошибка синтаксиса bash -n в ${rel}: ${err.stderr?.toString().trim() || err.message}`);
      }
    }
  }
  const macSh = fs.readFileSync(path.join(ROOT, 'install.sh'), 'utf8');
  if (!macSh.includes('/Applications/Antigravity.app') || !macSh.includes('LaunchAgents')) {
    errors.push('install.sh: отсутствует поддержка стандартных путей macOS (/Applications/Antigravity.app или LaunchAgents)');
  }
  const winPs = fs.readFileSync(path.join(ROOT, 'install.ps1'), 'utf8');
  const linSh = fs.readFileSync(path.join(ROOT, 'install-linux.sh'), 'utf8');
  for (const [name, content] of [['install.ps1', winPs], ['install.sh', macSh], ['install-linux.sh', linSh]]) {
    if (!content.includes('language_server') || !content.includes('Code Cache')) {
      errors.push(`${name}: отсутствует остановка language_server или очистка Code Cache перед перезапуском`);
    }
  }
  const helperSh = fs.readFileSync(path.join(ROOT, 'helpers', 'launcher.sh'), 'utf8');
  if (!helperSh.includes('Darwin') || !helperSh.includes('/Applications/Antigravity.app') || !helperSh.includes('$HOME/Applications/Antigravity.app')) {
    errors.push('helpers/launcher.sh: отсутствует полная поддержка macOS (Intel & Apple Silicon)');
  }
  if (!fs.existsSync(path.join(ROOT, 'helpers', 'watch.vbs'))) {
    errors.push('Отсутствует helpers/watch.vbs');
  }
  if (!winPs.includes('watch.vbs') || !winPs.includes('CurrentVersion\\Run')) {
    errors.push('install.ps1: отсутствует установка автозапуска watch.vbs через CurrentVersion\\Run');
  }
  if (!macSh.includes('--watch') || !linSh.includes('--watch') || !helperSh.includes('--watch')) {
    errors.push('install.sh/install-linux.sh/launcher.sh: отсутствует режим наблюдателя --watch');
  }

  // 4. app.asar cross-platform hooks (updater quitAndInstall + i18nManager platforms)
  const asarPath = path.join(ROOT, 'resources', ver, 'app.asar');
  if (fs.existsSync(asarPath)) {
    const upd = readAsarFileText(asarPath, 'dist/updater.js') || '';
    if (!upd.includes('-WaitUpdate') || !upd.includes('--wait-update')) {
      errors.push(`В resources/${ver}/app.asar (dist/updater.js) отсутствует кроссплатформенный хук quitAndInstall`);
    }
    const mgr = readAsarFileText(asarPath, 'dist/i18nManager.js') || '';
    if (!mgr.includes('win32') || !mgr.includes('darwin')) {
      errors.push(`В resources/${ver}/app.asar (dist/i18nManager.js) отсутствует обработка win32/darwin`);
    }
  }

  // 5. Theme CSS variables in index.html
  const htmlPath = path.join(ROOT, 'resources', ver, 'web_bundle_ru', 'index.html');
  if (fs.existsSync(htmlPath)) {
    const html = fs.readFileSync(htmlPath, 'utf8');
    for (const cssVar of ['var(--foreground)', 'var(--border)', 'var(--card)']) {
      if (!html.includes(cssVar)) {
        errors.push(`В ${ver}/index.html не используется системная переменная темы ${cssVar}`);
      }
    }
  }
}

function main() {
  const args = process.argv.slice(2);
  const skipParity = args.includes('--skip-i18n-parity');
  const versions = args.filter((a) => !a.startsWith('--'));
  if (versions.length === 0) {
    console.error('Использование: node scripts/lint.js [--skip-i18n-parity] <версия> [версия2 ...]');
    process.exit(2);
  }
  let failed = false;
  for (const ver of versions) {
    const errors = [];
    lintMainJs(ver, errors);
    lintEngine(ver, errors);
    lintHtmlAndCss(ver, errors);
    lintChecksums(ver, errors);
    lintCrossPlatform(ver, errors);
    if (!skipParity) {
      lintAllLanguages(errors);
    }

    if (errors.length === 0) {
      console.log(`[LINT OK] Antigravity ${ver}: контракты, утечки${skipParity ? ' и CSS' : ', CSS и паритет 13 языков'} в норме`);
    } else {
      failed = true;
      console.error(`[LINT FAIL] Antigravity ${ver}: ошибок ${errors.length}`);
      for (const e of errors) console.error('  -', e);
    }
  }
  process.exit(failed ? 1 : 0);
}

main();
