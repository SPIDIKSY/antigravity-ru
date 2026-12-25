#!/usr/bin/env node
/**
 * Автопроверка сборки русификатора Antigravity перед коммитом и релизом.
 * Использование:
 *   node verify.js 2.37.0
 *   node verify.js 2.36.0 2.37.0
 */

const fs = require('fs');
const crypto = require('crypto');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

const EXPECTED_LANGS = ['ru', 'zh-CN', 'zh-TW', 'uk', 'be', 'es', 'pt-BR', 'de', 'fr', 'ja', 'ko', 'tr', 'pl', 'en', 'it', 'vi', 'id', 'th'];
const NATIVE_ONLY_LANGS = new Set(['en', 'it', 'vi', 'id', 'th']);

const ASAR_CHECKS_LEGACY = [
  { file: 'dist/languageServer.js', marker: '--web_bundle_path=' },
  { file: 'dist/languageServer.js', marker: 'web_bundle_ru' },
  { file: 'dist/menu.js', marker: 'Новое окно' },
  { file: 'dist/tray.js', marker: 'Нет запущенных агентов' },
  { file: 'dist/main.js', marker: 'Подтверждение выхода' },
  { file: 'dist/updater.js', marker: 'if (!isManual) return;' },
  { file: 'dist/loadingOverlay.js', marker: 'Загрузка Antigravity...' },
  { file: 'dist/ideInstall/wizardHtml.js', marker: 'Добро пожаловать в Antigravity' },
];

const ASAR_CHECKS_MULTILANG = [
  { file: 'dist/i18nCore.js', marker: 'core.json' },
  { file: 'dist/i18nManager.js', marker: 'openManagerWindow' },
  { file: 'dist/i18nManager.js', marker: 'registerIpcHandlers' },
  { file: 'dist/preload.js', marker: 'antigravityI18n' },
  { file: 'dist/languageServer.js', marker: '--web_bundle_path=' },
  { file: 'dist/languageServer.js', marker: 'web_bundle_ru' },
  { file: 'dist/menu.js', marker: 'translateMenuItems' },
  { file: 'dist/tray.js', marker: 'runningAgents' },
  { file: 'dist/main.js', marker: 'confirmQuitTitle' },
  { file: 'dist/updater.js', marker: 'if (!isManual) return;' },
  { file: 'dist/loadingOverlay.js', marker: 'loadingText' },
  { file: 'dist/ideInstall/wizardHtml.js', marker: 'escapeWizardDescription' },
];

const MAIN_JS_HOOKS_LEGACY = [
  { name: 'Контекстное меню (__ruTranslateMenu)', needle: '__ruTranslateMenu' },
  { name: 'Цветные упоминания (data-context-item)', needle: 'data-context-item' },
  { name: 'Склонения вопросов (вопросов)', needle: 'вопросов' },
  { name: 'Пустые состояния сайдкаров (по запросу)', needle: 'по запросу' },
  { name: 'Пустые состояния сайдкаров (Пока нет )', needle: 'Пока нет ' },
  { name: 'Закреплённые проекты (__ruPinnedProjects)', needle: '__ruPinnedProjects' },
  { name: 'Закреплённые проекты (заголовок)', needle: 'Закреплённые проекты' },
  { name: 'Закреплённые проекты (Открепить проект)', needle: 'Открепить проект' },
  { name: 'Закреплённые проекты (__ruRegisterProjects)', needle: '__ruRegisterProjects' },
  { name: 'Закреплённые проекты (__ruE3cPin)', needle: '__ruE3cPin' },
  { name: 'Мои промпты (__ruRenderPromptsPage)', needle: '__ruRenderPromptsPage' },
  { name: 'Мои промпты (__ruRenderPromptQuickButton)', needle: '__ruRenderPromptQuickButton' },
  { name: 'Мои промпты (__ruInsertIntoActiveEditor)', needle: '__ruInsertIntoActiveEditor' },
  { name: 'Мои промпты (маршрут /customizations/prompts)', needle: '/customizations/prompts' },
  { name: 'Мои промпты (кнопка сайдбара)', needle: 'prompts-sidebar-button' },
  { name: 'Мои промпты (вкладка tab:"prompts")', needle: 'tab:"prompts"' },
];

const MAIN_JS_HOOKS_MULTILANG = [
  { name: 'Контекстное меню (__ruTranslateMenu)', needle: '__ruTranslateMenu' },
  { name: 'Цветные упоминания (data-context-item)', needle: 'data-context-item' },
  { name: 'Хелпер UI (__ruT)', needle: '__ruT' },
  { name: 'Форматтер вопросов (__ruFormatQuestions)', needle: '__ruFormatQuestions' },
  { name: 'Пустые состояния поиска (__ruFormatEmptySearch)', needle: '__ruFormatEmptySearch' },
  { name: 'Пустые состояния списков (__ruFormatEmptyList)', needle: '__ruFormatEmptyList' },
  { name: 'Закреплённые проекты (__ruPinnedProjects)', needle: '__ruPinnedProjects' },
  { name: 'Закреплённые проекты (__ruRegisterProjects)', needle: '__ruRegisterProjects' },
  { name: 'Закреплённые проекты (__ruE3cPin)', needle: '__ruE3cPin' },
  { name: 'Мои промпты (__ruRenderPromptsPage)', needle: '__ruRenderPromptsPage' },
  { name: 'Мои промпты (__ruRenderPromptQuickButton)', needle: '__ruRenderPromptQuickButton' },
  { name: 'Мои промпты (__ruInsertIntoActiveEditor)', needle: '__ruInsertIntoActiveEditor' },
  { name: 'Мои промпты (маршрут /customizations/prompts)', needle: '/customizations/prompts' },
  { name: 'Мои промпты (кнопка сайдбара)', needle: 'prompts-sidebar-button' },
  { name: 'Мои промпты (вкладка tab:"prompts")', needle: 'tab:"prompts"' },
  { name: 'Вкладка Локализация (localizationTab)', needle: 'localizationTab' },
  { name: 'Экспорт чата (__ruRenderExportChatButton)', needle: '__ruRenderExportChatButton' },
  { name: 'Экспорт чата (__ruRegisterMarkdownExporter)', needle: '__ruRegisterMarkdownExporter' },
  { name: 'Экспорт сессии в сайдбаре (__ruRenderSidebarExportButton)', needle: '__ruRenderSidebarExportButton' },
  { name: 'Экспорт сессии в меню (__ruPushSidebarExportMenuItems)', needle: '__ruPushSidebarExportMenuItems' },
];

const REQUIRED_RUNTIME_APIS_LEGACY = [
  '__ruPinnedProjects',
  '__ruPrompts',
  '__ruRenderPromptsPage',
  '__ruRenderPromptQuickButton',
  '__ruTranslateMenu',
  '__ruGetProjectInfo',
  '__ruRegisterProjects',
];

const REQUIRED_RUNTIME_APIS = [
  ...REQUIRED_RUNTIME_APIS_LEGACY,
  '__ruRenderExportChatButton',
  '__ruRenderSidebarExportButton',
  '__ruPushSidebarExportMenuItems',
  '__ruRegisterMarkdownExporter',
  '__ruExportConversation',
];

function isMultilangVersion(ver) {
  const [maj, min] = ver.split('.').map(Number);
  return maj > 2 || (maj === 2 && min >= 37);
}

function isNativeI18nVersion(ver) {
  const [maj, min] = ver.split('.').map(Number);
  return maj > 2 || (maj === 2 && min >= 41);
}

function nodeSyntaxCheck(filePath, errors) {
  try {
    execFileSync(process.execPath, ['--check', filePath], { stdio: 'pipe' });
  } catch (err) {
    errors.push(`Синтаксическая ошибка в ${path.relative(ROOT, filePath)}: ${err.stderr?.toString().trim() || err.message}`);
  }
}

function readAsarFile(asarPath, relPath) {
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

function checkAsar(ver, errors) {
  const resDir = path.join(ROOT, 'resources', ver);
  const unpackedDir = path.join(resDir, 'app.asar.unpacked');
  if (fs.existsSync(unpackedDir)) {
    errors.push(`В resources/${ver}/ осталась лишняя папка app.asar.unpacked`);
  }
  const asarPath = path.join(resDir, 'app.asar');
  if (!fs.existsSync(asarPath)) {
    errors.push(`Отсутствует resources/${ver}/app.asar`);
    return;
  }
  const multilang = isMultilangVersion(ver);
  const checks = multilang ? ASAR_CHECKS_MULTILANG : ASAR_CHECKS_LEGACY;
  const cache = new Map();
  for (const { file, marker } of checks) {
    if (!cache.has(file)) {
      const text = readAsarFile(asarPath, file);
      cache.set(file, text);
      if (text && file.endsWith('.js')) {
        try {
          new vm.Script(text, { filename: file });
        } catch (err) {
          errors.push(`Синтаксическая ошибка в resources/${ver}/app.asar (${file}): ${err.message}`);
        }
      }
    }
    const content = cache.get(file);
    if (!content) {
      errors.push(`В resources/${ver}/app.asar не найден файл ${file}`);
      continue;
    }
    if (!content.includes(marker)) {
      errors.push(`В resources/${ver}/app.asar (${file}) отсутствует патч: ${marker}`);
    }
    const cyrCheck = file === 'dist/i18nManager.js' ? content.replace(/Русский|Українська|Беларуская/g, '') : content;
    if (multilang && /[а-яА-ЯёЁ]/.test(cyrCheck)) {
      errors.push(`В универсальном resources/${ver}/app.asar (${file}) осталась кириллица`);
    }
  }
  if (!multilang) {
    const overlay = cache.get('dist/loadingOverlay.js');
    if (overlay && overlay.includes('Загрузка Antigravity...')) {
      if (overlay.indexOf('Загрузка Antigravity...') < overlay.lastIndexOf('</svg>')) {
        errors.push(`В ${ver} dist/loadingOverlay.js надпись загрузки вставлена ДО последнего </svg>`);
      }
    }
  } else {
    const overlay = cache.get('dist/loadingOverlay.js');
    if (overlay && overlay.includes("t('overlay', 'loadingText'")) {
      if (overlay.indexOf("t('overlay', 'loadingText'") < overlay.lastIndexOf('</svg>')) {
        errors.push(`В ${ver} dist/loadingOverlay.js надпись загрузки вставлена ДО последнего </svg>`);
      }
    }
  }
}

function createSandbox() {
  const sandbox = {
    console: { log() {}, warn() {}, error() {} },
    Set, Map, WeakMap, RegExp, Math, Array, Object, JSON, Number, String, Boolean, Error,
    parseInt, parseFloat, encodeURIComponent, decodeURIComponent, setTimeout, clearTimeout,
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
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  return sandbox;
}

function checkDictAndRules(filePath, label, errors) {
  const content = fs.readFileSync(filePath, 'utf8');
  const rulesPos = content.indexOf('const RULES = [');
  if (rulesPos !== -1) {
    const dictPart = content.slice(0, rulesPos);
    const seenKeys = new Set();
    const dupKeys = [];
    for (const m of dictPart.matchAll(/^[ \t]*"((?:[^"\\]|\\.)+)"\s*:/gm)) {
      if (seenKeys.has(m[1])) dupKeys.push(m[1]);
      else seenKeys.add(m[1]);
    }
    if (dupKeys.length > 0) {
      errors.push(`В ${label} найдены дубликаты ключей DICT (${dupKeys.length}): ${dupKeys.slice(0, 5).join(', ')}`);
    }
    const ignorePos = content.indexOf('const IGNORE_TAGS');
    const endRulesPos = content.indexOf('const DEFAULT_PROMPTS');
    const stopPos = ignorePos !== -1 ? ignorePos : (endRulesPos !== -1 ? endRulesPos : content.length);
    const rulesPart = content.slice(rulesPos, stopPos);
    const seenRegex = new Set();
    const dupRegex = [];
    for (const m of rulesPart.matchAll(/regex:\s*(\/[^/\n]+\/[a-z]*)/g)) {
      if (seenRegex.has(m[1])) dupRegex.push(m[1]);
      else seenRegex.add(m[1]);
    }
    if (dupRegex.length > 0) {
      errors.push(`В ${label} найдены дубликаты RULES (${dupRegex.length})`);
    }
  }
  return content;
}

function checkIcons(allowlist, sourceText, label, errors) {
  if (!allowlist) return;
  const usedIcons = new Set(['keep', 'bookmark']);
  for (const m of sourceText.matchAll(/name:\s*(?:['"]([a-z0-9_]+)['"]|[^,}]+['"]([a-z0-9_]+)['"]\s*:\s*['"]([a-z0-9_]+)['"])/g)) {
    if (m[1]) usedIcons.add(m[1]);
    if (m[2]) usedIcons.add(m[2]);
    if (m[3]) usedIcons.add(m[3]);
  }
  const missingIcons = [...usedIcons].filter((ic) => !allowlist.has(ic));
  if (missingIcons.length > 0) {
    errors.push(`В main.js отсутствуют иконки из ${label}: ${missingIcons.join(', ')}`);
  }
}

function checkWebBundle(ver, errors) {
  const multilang = isMultilangVersion(ver);
  const bundleDir = path.join(ROOT, 'resources', ver, 'web_bundle_ru');
  const htmlPath = path.join(bundleDir, 'index.html');
  const mainPath = path.join(bundleDir, 'main.js');
  const legacyI18nPath = path.join(bundleDir, 'i18n-ru.js');
  const enginePath = path.join(bundleDir, 'i18n-engine.js');
  const defaultLangJsPath = path.join(bundleDir, 'lang.js');
  const defaultCorePath = path.join(bundleDir, 'core.json');
  const metaJsonPath = path.join(bundleDir, 'meta.json');

  const requiredFiles = multilang
    ? [htmlPath, mainPath, enginePath, defaultLangJsPath, defaultCorePath, metaJsonPath]
    : [htmlPath, mainPath, legacyI18nPath];

  for (const p of requiredFiles) {
    if (!fs.existsSync(p)) {
      errors.push(`Отсутствует файл ${path.relative(ROOT, p)}`);
      return;
    }
  }

  nodeSyntaxCheck(mainPath, errors);

  const html = fs.readFileSync(htmlPath, 'utf8');
  if (!html.includes('lang="ru"')) errors.push(`В ${ver}/index.html не выставлен lang="ru"`);
  const mainIdx = html.indexOf('/main.js');
  if (multilang) {
    const langIdx = html.indexOf('/lang.js');
    const engIdx = html.indexOf('/i18n-engine.js');
    if (langIdx === -1 || engIdx === -1 || mainIdx === -1 || !(langIdx < engIdx && engIdx < mainIdx)) {
      errors.push(`В ${ver}/index.html порядок скриптов должен быть: /lang.js -> /i18n-engine.js -> /main.js`);
    }
  } else {
    const i18nIdx = html.indexOf('/i18n-ru.js');
    if (i18nIdx === -1 || mainIdx === -1 || i18nIdx > mainIdx) {
      errors.push(`В ${ver}/index.html скрипт /i18n-ru.js должен подключаться перед /main.js`);
    }
  }
  if (!html.includes('data-scope-kind')) errors.push(`В ${ver}/index.html отсутствуют стили цветных упоминаний`);

  const main = fs.readFileSync(mainPath, 'utf8');
  const nativePins = (() => {
    const [maj, min] = ver.split('.').map(Number);
    return maj > 2 || (maj === 2 && min >= 38);
  })();
  const nativeI18n = isNativeI18nVersion(ver);
  const legacyFormatterHooks = ['__ruFormatQuestions', '__ruFormatEmptySearch', '__ruFormatEmptyList'];
  const pinHooks = ['__ruPinnedProjects', '__ruRegisterProjects', '__ruE3cPin'];
  const hooks = multilang ? MAIN_JS_HOOKS_MULTILANG : MAIN_JS_HOOKS_LEGACY;
  for (const { name, needle } of hooks) {
    if (nativePins && pinHooks.includes(needle)) continue;
    if (nativeI18n && legacyFormatterHooks.includes(needle)) continue;
    if (!main.includes(needle)) {
      errors.push(`В ${ver}/main.js отсутствует хук: ${name}`);
    }
  }
  if (nativeI18n) {
    if (ver === '2.43.1') {
      if (main.includes('function zLe(){var a=qn(') || main.includes('function zLe(){var a=yn(')) {
        errors.push(`В ${ver}/main.js функция zLe использует неверное имя вместо xn`);
      }
      if (!main.includes('!w-auto shrink-0 px-2 gap-1.5 text-xs tabular-nums whitespace-nowrap')) {
        errors.push(`В ${ver}/main.js у индикатора контекста не задано !w-auto whitespace-nowrap (процент перенесётся на 2 строки)`);
      }
      if (!main.includes('function zLe(){var a=xn({select:b=>b.location.pathname});')) {
        errors.push(`В ${ver}/main.js в функции zLe отсутствует вызов xn({select:b=>b.location.pathname})`);
      }
      const mgrText = readAsarFile(path.join(ROOT, 'resources', ver, 'app.asar'), 'dist/i18nManager.js') || '';
      if (!mgrText.includes('fetchBufferWithNet') || !mgrText.includes('"/i18n/"')) {
        errors.push(`В ${ver}/app.asar (dist/i18nManager.js) отсутствует докачка i18n/*.json или fallback через net.fetch`);
      }
    }
    if (ver === '2.43.0') {
      if (main.includes('function xLe(){var a=qn(')) {
        errors.push(`В ${ver}/main.js функция xLe использует неверное имя qn вместо yn (упадёт с Cannot read properties of undefined (reading 'options'))`);
      }
      if (!main.includes('!w-auto shrink-0 px-2 gap-1.5 text-xs tabular-nums whitespace-nowrap')) {
        errors.push(`В ${ver}/main.js у индикатора контекста не задано !w-auto whitespace-nowrap (процент перенесётся на 2 строки)`);
      }
      if (!main.includes('function xLe(){var a=yn({select:b=>b.location.pathname});')) {
        errors.push(`В ${ver}/main.js в функции xLe отсутствует вызов yn({select:b=>b.location.pathname})`);
      }
      const mgrText = readAsarFile(path.join(ROOT, 'resources', ver, 'app.asar'), 'dist/i18nManager.js') || '';
      if (!mgrText.includes('fetchBufferWithNet') || !mgrText.includes('"/i18n/"')) {
        errors.push(`В ${ver}/app.asar (dist/i18nManager.js) отсутствует докачка i18n/*.json или fallback через net.fetch`);
      }
    }
    const boot = ver === '2.43.1'
      ? 'p6e({enabled:!0,appConfigLocale:(window.__ruNativeI18n?window.__AGY_LANG?.code:"en")||"ru"})'
      : ver === '2.43.0'
        ? 'q7e({enabled:!0,appConfigLocale:(window.__ruNativeI18n?window.__AGY_LANG?.code:"en")||"ru"})'
        : ver === '2.42.0'
          ? 'x7e({enabled:!0,appConfigLocale:(window.__ruNativeI18n?window.__AGY_LANG?.code:"en")||"ru"})'
          : 'dRe({enabled:!0';
    if (!main.includes(boot)) {
      errors.push(`В ${ver}/main.js не включён нативный i18n (${boot})`);
    }
    if (ver === '2.43.1') {
      if (!html.includes('/main.js?v=ab5ba791')) errors.push('Не сохранён хэш main.js версии 2.43.1');
      for (const code of EXPECTED_LANGS) {
        if (code === 'be') continue;
        if (!fs.existsSync(path.join(bundleDir, 'i18n', code + '.json'))) {
          errors.push(`В ${ver}/web_bundle_ru/ отсутствует i18n/${code}.json`);
        }
      }
      const engineText = fs.readFileSync(path.join(bundleDir, 'i18n-engine.js'), 'utf8');
      for (const lc of ['uk', 'pl']) {
        if (!engineText.includes(`'${lc}'`)) {
          errors.push(`В ${ver}/i18n-engine.js не включён нативный i18n для ${lc}`);
        }
      }
      if (!engineText.includes('startPluginOverlayObserver')) {
        errors.push(`В ${ver}/i18n-engine.js отсутствует startPluginOverlayObserver для перевода плагинов`);
      }
    }
    if (ver === '2.43.0') {
      if (!html.includes('/main.js?v=3daa6e17')) errors.push('Не сохранён хэш main.js версии 2.43.0');
      for (const code of EXPECTED_LANGS) {
        if (code === 'be') continue;
        if (!fs.existsSync(path.join(bundleDir, 'i18n', code + '.json'))) {
          errors.push(`В ${ver}/web_bundle_ru/ отсутствует i18n/${code}.json`);
        }
      }
      const engineText = fs.readFileSync(path.join(bundleDir, 'i18n-engine.js'), 'utf8');
      for (const lc of ['uk', 'pl']) {
        if (!engineText.includes(`'${lc}'`)) {
          errors.push(`В ${ver}/i18n-engine.js не включён нативный i18n для ${lc}`);
        }
      }
    }
    if (ver === '2.42.0') {
      if (!html.includes('/main.js?v=99440909')) errors.push('Не сохранён хэш main.js версии 2.42.0');
      for (const code of EXPECTED_LANGS) {
        if (['uk', 'be', 'pl', 'ru'].includes(code)) continue;
        if (!fs.existsSync(path.join(bundleDir, 'i18n', code + '.json'))) {
          errors.push(`В ${ver}/web_bundle_ru/ отсутствует i18n/${code}.json`);
        }
      }
    }
    if (!fs.existsSync(path.join(bundleDir, 'i18n', 'ru.json'))) {
      errors.push(`В ${ver}/web_bundle_ru/ отсутствует i18n/ru.json`);
    }
  }
  if (nativePins) {
    if (!main.includes('pinnedProjectIds')) errors.push(`В ${ver}/main.js отсутствует нативный признак pinnedProjectIds`);
    for (const hook of pinHooks) {
      if (main.includes(hook)) errors.push(`В ${ver}/main.js остался собственный хук закрепления: ${hook}`);
    }
    const extraHooks238 = [
      { name: 'Подборки проектов (__ruTransformSidebarItems)', needle: '__ruTransformSidebarItems' },
      { name: 'Подборки проектов (__ruPushProjectCollectionMenuItems)', needle: '__ruPushProjectCollectionMenuItems' },
      { name: 'Подборки проектов (__ruRenderAddCollectionButton)', needle: '__ruRenderAddCollectionButton' },
      { name: 'Контекст и /compact (__ruRenderContextActions)', needle: '__ruRenderContextActions' },
      { name: 'Карточка активности (__ruRenderHomeActivityCard)', needle: '__ruRenderHomeActivityCard' },
    ];
    for (const { name, needle } of extraHooks238) {
      if (!main.includes(needle)) errors.push(`В ${ver}/main.js отсутствует хук: ${name}`);
    }
    const sbMatch = main.match(/window\.__ruTransformSidebarItems\(([^,]+),([^,]+),([^,]+),([A-Za-z0-9_$]+),([A-Za-z0-9_$]+)\):[^,]+,\[([^,]+),([^,]+),([^,]+),([A-Za-z0-9_$]+),([A-Za-z0-9_$]+),_ruColVer\]/);
    if (!sbMatch) {
      errors.push(`В ${ver}/main.js не удалось разобрать аргументы и deps вызова __ruTransformSidebarItems`);
    } else {
      const [, , , , pinArg, projArg, , , , depPinArg, depProjArg] = sbMatch;
      if (pinArg !== depPinArg) {
        errors.push(`В ${ver}/main.js в __ruTransformSidebarItems переменная pinnedSet (${pinArg}) не совпадает с deps (${depPinArg})`);
      }
      if (projArg !== depProjArg) {
        errors.push(`В ${ver}/main.js в __ruTransformSidebarItems переменная projectIdsSet (${projArg}) не совпадает с deps (${depProjArg})`);
      }
      const beforeCall = main.slice(Math.max(0, sbMatch.index - 2500), sbMatch.index);
      const pinMatches = [...beforeCall.matchAll(/isPinned:([A-Za-z0-9_$]+)\.has\(/g)];
      if (pinMatches.length === 0) {
        errors.push(`В ${ver}/main.js не найдено isPinned:<var>.has( перед вызовом __ruTransformSidebarItems`);
      } else {
        const expectedPin = pinMatches[pinMatches.length - 1][1];
        if (pinArg !== expectedPin) {
          errors.push(`В ${ver}/main.js в __ruTransformSidebarItems передан ${pinArg} вместо Set закреплённых проектов ${expectedPin} (вызовет TypeError: pinnedSet.has is not a function)`);
        }
      }
      const escProj = projArg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (!new RegExp(`\\b${escProj}\\.has\\(`).test(beforeCall)) {
        errors.push(`В ${ver}/main.js переменная projectIdsSet (${projArg}) не используется как Set (${projArg}.has) перед __ruTransformSidebarItems`);
      }
    }
  }
  if (multilang && /[а-яА-ЯёЁ]/.test(main)) {
    errors.push(`В универсальном ${ver}/main.js осталась зашитая кириллица`);
  }
  const scopeMatches = (main.match(/data-scope-kind/g) || []).length;
  if (scopeMatches < 3) {
    errors.push(`В ${ver}/main.js найдено только ${scopeMatches} вхождений data-scope-kind (ожидается >= 3)`);
  }

  let allowlist = null;
  const iconAnchor = main.indexOf('home_repair_service');
  if (iconAnchor !== -1) {
    const q1 = main.lastIndexOf('"', iconAnchor);
    const q2 = main.indexOf('"', iconAnchor);
    allowlist = new Set(main.slice(q1 + 1, q2).split(/\s+/));
  }

  if (!multilang) {
    nodeSyntaxCheck(legacyI18nPath, errors);
    const i18n = checkDictAndRules(legacyI18nPath, `${ver}/i18n-ru.js`, errors);
    checkIcons(allowlist, i18n, `${ver}/i18n-ru.js`, errors);
    const sandbox = createSandbox();
    try {
      vm.runInNewContext(i18n, sandbox);
      for (const api of REQUIRED_RUNTIME_APIS_LEGACY) {
        if (!sandbox.window[api]) errors.push(`После запуска ${ver}/i18n-ru.js не определено window.${api}`);
      }
    } catch (err) {
      errors.push(`Ошибка выполнения ${ver}/i18n-ru.js в vm: ${err.message}`);
    }
    return;
  }

  nodeSyntaxCheck(enginePath, errors);
  const engineSrc = fs.readFileSync(enginePath, 'utf8');
  if (nativePins) {
    for (const hook of pinHooks) {
      if (engineSrc.includes(hook)) errors.push(`В ${ver}/i18n-engine.js остался собственный хук закрепления: ${hook}`);
    }
  }
  const engineNonComments = engineSrc.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  if (/[а-яА-ЯёЁ]/.test(engineNonComments)) {
    errors.push(`В универсальном ${ver}/i18n-engine.js осталась зашитая кириллица в коде`);
  }
  checkIcons(allowlist, engineSrc, `${ver}/i18n-engine.js`, errors);

  for (const code of EXPECTED_LANGS) {
    const langDir = path.join(ROOT, 'langs', code);
    const corePath = path.join(langDir, 'core.json');
    const webPath = path.join(langDir, 'web.js');
    if (!fs.existsSync(corePath) || !fs.existsSync(webPath)) {
      errors.push(`Отсутствует языковой пакет langs/${code}/ (нужны core.json и web.js)`);
      continue;
    }
    try {
      const core = JSON.parse(fs.readFileSync(corePath, 'utf8'));
      if (
        !core.menu?.items?.File ||
        !core.menu?.localizationManager ||
        !core.manager?.title ||
        !core.manager?.autoUpdateLabel ||
        !core.tray?.runningAgents ||
        !core.main?.confirmQuitTitle ||
        !core.updater?.checkForUpdates ||
        !core.overlay?.loadingText ||
        !core.wizard?.heading
      ) {
        errors.push(`В langs/${code}/core.json неполная структура разделов`);
      }
    } catch (err) {
      errors.push(`Ошибка JSON в langs/${code}/core.json: ${err.message}`);
    }
    nodeSyntaxCheck(webPath, errors);
    const webSrc = checkDictAndRules(webPath, `langs/${code}/web.js`, errors);
    const sandbox = createSandbox();
    try {
      vm.runInNewContext(webSrc, sandbox);
      vm.runInNewContext(engineSrc, sandbox);
      for (const api of REQUIRED_RUNTIME_APIS) {
        if (nativePins && [...pinHooks, '__ruGetProjectInfo'].includes(api)) continue;
        if (!sandbox.window[api]) errors.push(`После запуска ${code} + i18n-engine.js не определено window.${api}`);
      }
      if (!sandbox.window.__ruFormatQuestions(3) || !sandbox.window.__ruFormatEmptyList('files')) {
        errors.push(`Форматтеры ${code} вернули пустую строку`);
      }
      if (typeof sandbox.window.__agyTranslateString === 'function' && !NATIVE_ONLY_LANGS.has(code)) {
        const probe1 = sandbox.window.__agyTranslateString('You have used some of your weekly limit, it will fully refresh in 2 hours.');
        const probe2 = sandbox.window.__agyTranslateString('Explored files');
        const probe3 = sandbox.window.__agyTranslateString('Error ID: 1234abcd');
        if (!probe1 || !probe2 || !probe3) {
          errors.push(`Правила RULES в langs/${code}/web.js не сработали на тестовых строках`);
        }
      }
      const langObj = sandbox.window.__AGY_LANG;
      const dictKeys = Object.keys(langObj?.dict || {});
      const sameAsEn = dictKeys.filter((k) => langObj.dict[k] === k && /[A-Za-z]/.test(k));
      if (sameAsEn.length > 120) {
        errors.push(`В langs/${code}/web.js не переведено ${sameAsEn.length} из ${dictKeys.length} ключей DICT`);
      }
      if (!langObj?.ui?.exportChatTitle || !langObj?.ui?.exportCopyMd || !langObj?.ui?.exportDownloadMd || !langObj?.ui?.localizationTab) {
        errors.push(`В langs/${code}/web.js отсутствуют UI-строки экспорта в Markdown или вкладки Локализация`);
      }
      if (!['ru', 'uk', 'be'].includes(code)) {
        const webNoComments = webSrc.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
        if (/[а-яА-ЯёЁіІўЎєЄїЇґҐ]/.test(webNoComments)) {
          errors.push(`В не-славянском пакете langs/${code}/web.js обнаружена кириллица`);
        }
      }
      if (/\$\s+[1-9]\b/.test(webSrc) || /美元/.test(webSrc)) {
        errors.push(`В langs/${code}/web.js обнаружен повреждённый плейсхолдер ($ 1 / 美元)`);
      }
    } catch (err) {
      errors.push(`Ошибка выполнения langs/${code}/web.js в vm: ${err.message}`);
    }
  }
}

function checkZipCentralDir(zipPath, ver, errors) {
  const buf = fs.readFileSync(zipPath);
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd === -1) {
    errors.push(`Архив ${path.basename(zipPath)} повреждён (не найден EOCD)`);
    return;
  }
  const totalEntries = buf.readUInt16LE(eocd + 10);
  let offset = buf.readUInt32LE(eocd + 16);
  const names = new Set();
  for (let i = 0; i < totalEntries; i++) {
    if (buf.readUInt32LE(offset) !== 0x02014b50) {
      errors.push(`Архив ${path.basename(zipPath)}: нарушен Central Directory на записи #${i}`);
      return;
    }
    const versionMadeBy = buf.readUInt16LE(offset + 4);
    const createSystem = versionMadeBy >> 8;
    const nameLen = buf.readUInt16LE(offset + 28);
    const extraLen = buf.readUInt16LE(offset + 30);
    const commentLen = buf.readUInt16LE(offset + 32);
    const extAttr = buf.readUInt32LE(offset + 38);
    const mode = (extAttr >>> 16) & 0o777777;
    const name = buf.slice(offset + 46, offset + 46 + nameLen).toString('utf8');
    names.add(name);
    if (name.includes('\\')) {
      errors.push(`Архив ${path.basename(zipPath)}: обратный слэш в имени ${name}`);
      return;
    }
    if (createSystem !== 3 || mode !== 0o100644) {
      errors.push(`Архив ${path.basename(zipPath)}: неверные Unix-права у ${name} (sys=${createSystem}, mode=${mode.toString(8)})`);
      return;
    }
    offset += 46 + nameLen + extraLen + commentLen;
  }
  const reqs = isMultilangVersion(ver)
    ? [
        `resources/${ver}/app.asar`,
        `resources/${ver}/web_bundle_ru/index.html`,
        `resources/${ver}/web_bundle_ru/main.js`,
        `resources/${ver}/web_bundle_ru/i18n-engine.js`,
        `resources/${ver}/web_bundle_ru/meta.json`,
      ]
    : [`resources/${ver}/app.asar`, `resources/${ver}/web_bundle_ru/main.js`, `resources/${ver}/web_bundle_ru/i18n-ru.js`];
  for (const req of reqs) {
    if (!names.has(req)) errors.push(`В архиве ${path.basename(zipPath)} отсутствует ${req}`);
  }
  if (isMultilangVersion(ver)) {
    for (const name of names) {
      if (name.startsWith('langs/')) {
        errors.push(`Архив ${path.basename(zipPath)} должен содержать только движок (без ${name})`);
        break;
      }
    }
  }
}

function checkInstallersAndZip(ver, errors) {
  const psBuf = fs.readFileSync(path.join(ROOT, 'install.ps1'));
  if (psBuf.length >= 3 && psBuf[0] === 0xef && psBuf[1] === 0xbb && psBuf[2] === 0xbf) {
    errors.push('install.ps1 содержит UTF-8 BOM (сломает irm ... | iex в PowerShell 5.1)');
  }
  if (!psBuf.toString('utf8').includes(`"${ver}"`)) {
    errors.push(`Версия ${ver} не добавлена в install.ps1`);
  }

  const shBuf = fs.readFileSync(path.join(ROOT, 'install.sh'));
  if (shBuf.includes(0x0d)) {
    errors.push('install.sh содержит CRLF (нужны строго LF для macOS)');
  }
  if (!shBuf.toString('utf8').includes(`"${ver}"`)) {
    errors.push(`Версия ${ver} не добавлена в install.sh`);
  }

  const linuxShBuf = fs.readFileSync(path.join(ROOT, 'install-linux.sh'));
  if (linuxShBuf.includes(0x0d)) {
    errors.push('install-linux.sh содержит CRLF (нужны строго LF для Linux)');
  }
  if (!linuxShBuf.toString('utf8').includes(`"${ver}"`)) {
    errors.push(`Версия ${ver} не добавлена в install-linux.sh`);
  }

  if (isMultilangVersion(ver)) {
    const helperPs = path.join(ROOT, 'helpers', 'launcher.ps1');
    const helperSh = path.join(ROOT, 'helpers', 'launcher.sh');
    if (!fs.existsSync(helperPs) || !fs.existsSync(helperSh)) {
      errors.push('Отсутствуют файлы помощника в helpers/ (launcher.ps1 / launcher.sh)');
    } else {
      const hPsBuf = fs.readFileSync(helperPs);
      if (hPsBuf.length >= 3 && hPsBuf[0] === 0xef && hPsBuf[1] === 0xbb && hPsBuf[2] === 0xbf) {
        errors.push('helpers/launcher.ps1 содержит UTF-8 BOM');
      }
      if (fs.readFileSync(helperSh).includes(0x0d)) {
        errors.push('helpers/launcher.sh содержит CRLF (нужны строго LF)');
      }
    }

    const versionsJsonPath = path.join(ROOT, 'versions.json');
    try {
      const vj = JSON.parse(fs.readFileSync(versionsJsonPath, 'utf8'));
      if (!vj.supportedVersions?.includes(ver)) {
        errors.push(`Версия ${ver} не добавлена в versions.json`);
      }
    } catch (err) {
      errors.push(`Ошибка JSON в versions.json: ${err.message}`);
    }

    for (const docName of ['README_RU.md', 'README_ZH_CN.md', 'README_JA.md']) {
      if (!fs.existsSync(path.join(ROOT, 'docs', docName))) {
        errors.push(`Отсутствует переведённый README: docs/${docName}`);
      }
    }
  }

  const zipPath = path.join(ROOT, `antigravity-ru-${ver}.zip`);
  if (fs.existsSync(zipPath)) {
    checkZipCentralDir(zipPath, ver, errors);
  }

  const sha256Of = (filePath) => crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
  const shaPath = path.join(ROOT, `antigravity-ru-${ver}.sha256`);
  let isLatest = false;
  let vj = null;
  try {
    vj = JSON.parse(fs.readFileSync(path.join(ROOT, 'versions.json'), 'utf8'));
    isLatest = vj && vj.latestVersion === ver;
  } catch {}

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
        const targetFile = path.join(ROOT, m[2]);
        if (!fs.existsSync(targetFile)) {
          errors.push(`Файл из antigravity-ru-${ver}.sha256 не найден: ${m[2]}`);
          continue;
        }
        const actual = sha256Of(targetFile);
        if (actual !== m[1]) {
          errors.push(`Несовпадение SHA-256 для ${m[2]}: ожидалось ${m[1]}, фактически ${actual}`);
        }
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
      const actual = sha256Of(full);
      if (actual !== vj.sha256[k]) {
        errors.push(`Несовпадение versions.json.sha256.${k} (${rel}): ожидалось ${vj.sha256[k]}, фактически ${actual}`);
      }
    }
  }
}

function main() {
  const versions = process.argv.slice(2);
  if (versions.length === 0) {
    console.error('Использование: node verify.js <версия> [версия2 ...]');
    process.exit(2);
  }

  let hasAnyError = false;
  const patchErrors = [];
  nodeSyntaxCheck(path.join(ROOT, 'scripts', 'patch.js'), patchErrors);
  if (patchErrors.length > 0) {
    hasAnyError = true;
    patchErrors.forEach((e) => console.error('[FAIL]', e));
  }

  for (const ver of versions) {
    const errors = [];
    checkAsar(ver, errors);
    checkWebBundle(ver, errors);
    checkInstallersAndZip(ver, errors);

    if (errors.length === 0) {
      console.log(`[OK] Antigravity ${ver}: все проверки пройдены`);
    } else {
      hasAnyError = true;
      console.error(`[FAIL] Antigravity ${ver}: найдено ошибок: ${errors.length}`);
      errors.forEach((e) => console.error('  -', e));
    }
  }

  process.exit(hasAnyError ? 1 : 0);
}

main();
