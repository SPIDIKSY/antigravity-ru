#!/usr/bin/env node
/**
 * Автопроверка сборки русификатора Antigravity перед коммитом и релизом.
 * Использование:
 *   node verify.js 2.37.0
 *   node verify.js 2.36.0 2.37.0
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = __dirname;

const ASAR_CHECKS = [
  { file: 'dist/languageServer.js', marker: '--web_bundle_path=' },
  { file: 'dist/languageServer.js', marker: 'web_bundle_ru' },
  { file: 'dist/menu.js', marker: 'Новое окно' },
  { file: 'dist/tray.js', marker: 'Нет запущенных агентов' },
  { file: 'dist/main.js', marker: 'Подтверждение выхода' },
  { file: 'dist/updater.js', marker: 'if (!isManual) return;' },
  { file: 'dist/loadingOverlay.js', marker: 'Загрузка Antigravity...' },
  { file: 'dist/ideInstall/wizardHtml.js', marker: 'Добро пожаловать в Antigravity' },
];

const MAIN_JS_HOOKS = [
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

const REQUIRED_RUNTIME_APIS = [
  '__ruPinnedProjects',
  '__ruPrompts',
  '__ruRenderPromptsPage',
  '__ruRenderPromptQuickButton',
  '__ruTranslateMenu',
  '__ruGetProjectInfo',
  '__ruRegisterProjects',
];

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
  const cache = new Map();
  for (const { file, marker } of ASAR_CHECKS) {
    if (!cache.has(file)) cache.set(file, readAsarFile(asarPath, file));
    const content = cache.get(file);
    if (!content) {
      errors.push(`В resources/${ver}/app.asar не найден файл ${file}`);
      continue;
    }
    if (!content.includes(marker)) {
      errors.push(`В resources/${ver}/app.asar (${file}) отсутствует патч: ${marker}`);
    }
  }
  const overlay = cache.get('dist/loadingOverlay.js');
  if (overlay && overlay.includes('Загрузка Antigravity...')) {
    if (overlay.indexOf('Загрузка Antigravity...') < overlay.lastIndexOf('</svg>')) {
      errors.push(`В ${ver} dist/loadingOverlay.js надпись загрузки вставлена ДО последнего </svg>`);
    }
  }
}

function checkWebBundle(ver, errors) {
  const bundleDir = path.join(ROOT, 'resources', ver, 'web_bundle_ru');
  const htmlPath = path.join(bundleDir, 'index.html');
  const i18nPath = path.join(bundleDir, 'i18n-ru.js');
  const mainPath = path.join(bundleDir, 'main.js');

  for (const p of [htmlPath, i18nPath, mainPath]) {
    if (!fs.existsSync(p)) {
      errors.push(`Отсутствует файл ${path.relative(ROOT, p)}`);
      return;
    }
  }

  nodeSyntaxCheck(i18nPath, errors);
  nodeSyntaxCheck(mainPath, errors);

  const html = fs.readFileSync(htmlPath, 'utf8');
  if (!html.includes('lang="ru"')) errors.push(`В ${ver}/index.html не выставлен lang="ru"`);
  const i18nIdx = html.indexOf('/i18n-ru.js');
  const mainIdx = html.indexOf('/main.js');
  if (i18nIdx === -1 || mainIdx === -1 || i18nIdx > mainIdx) {
    errors.push(`В ${ver}/index.html скрипт /i18n-ru.js должен подключаться перед /main.js`);
  }
  if (!html.includes('data-scope-kind')) errors.push(`В ${ver}/index.html отсутствуют стили цветных упоминаний`);

  const main = fs.readFileSync(mainPath, 'utf8');
  for (const { name, needle } of MAIN_JS_HOOKS) {
    if (!main.includes(needle)) {
      errors.push(`В ${ver}/main.js отсутствует хук: ${name}`);
    }
  }
  const scopeMatches = (main.match(/data-scope-kind/g) || []).length;
  if (scopeMatches < 3) {
    errors.push(`В ${ver}/main.js найдено только ${scopeMatches} вхождений data-scope-kind (ожидается >= 3)`);
  }

  const i18n = fs.readFileSync(i18nPath, 'utf8');
  // Проверка иконок по реальному белому списку в main.js
  const iconAnchor = main.indexOf('home_repair_service');
  if (iconAnchor !== -1) {
    const q1 = main.lastIndexOf('"', iconAnchor);
    const q2 = main.indexOf('"', iconAnchor);
    const allowlist = new Set(main.slice(q1 + 1, q2).split(/\s+/));
    const usedIcons = new Set(['keep', 'bookmark']);
    for (const m of i18n.matchAll(/name:\s*(?:['"]([a-z0-9_]+)['"]|[^,}]+['"]([a-z0-9_]+)['"]\s*:\s*['"]([a-z0-9_]+)['"])/g)) {
      if (m[1]) usedIcons.add(m[1]);
      if (m[2]) usedIcons.add(m[2]);
      if (m[3]) usedIcons.add(m[3]);
    }
    const missingIcons = [...usedIcons].filter((ic) => !allowlist.has(ic));
    if (missingIcons.length > 0) {
      errors.push(`В ${ver}/main.js отсутствуют иконки из i18n-ru.js: ${missingIcons.join(', ')}`);
    }
  }

  // Проверка дубликатов DICT и RULES
  const rulesPos = i18n.indexOf('const RULES = [');
  if (rulesPos !== -1) {
    const dictPart = i18n.slice(0, rulesPos);
    const seenKeys = new Set();
    const dupKeys = [];
    for (const m of dictPart.matchAll(/^[ \t]*"((?:[^"\\]|\\.)+)"\s*:/gm)) {
      if (seenKeys.has(m[1])) dupKeys.push(m[1]);
      else seenKeys.add(m[1]);
    }
    if (dupKeys.length > 0) {
      errors.push(`В ${ver}/i18n-ru.js найдены дубликаты ключей DICT (${dupKeys.length}): ${dupKeys.slice(0, 5).join(', ')}`);
    }

    const ignorePos = i18n.indexOf('const IGNORE_TAGS');
    const rulesPart = i18n.slice(rulesPos, ignorePos === -1 ? i18n.length : ignorePos);
    const seenRegex = new Set();
    const dupRegex = [];
    for (const m of rulesPart.matchAll(/regex:\s*(\/[^/\n]+\/[a-z]*)/g)) {
      if (seenRegex.has(m[1])) dupRegex.push(m[1]);
      else seenRegex.add(m[1]);
    }
    if (dupRegex.length > 0) {
      errors.push(`В ${ver}/i18n-ru.js найдены дубликаты RULES (${dupRegex.length})`);
    }
  }

  // Пробный запуск i18n-ru.js в изолированном vm
  const sandbox = {
    console: { log() {}, warn() {}, error() {} },
    Set, Map, WeakMap, RegExp, Math, Array, Object, JSON, Number, String, Boolean, Error,
    parseInt, parseFloat, encodeURIComponent, decodeURIComponent, setTimeout, clearTimeout,
    Node: { ELEMENT_NODE: 1, TEXT_NODE: 3 },
    localStorage: { getItem() { return null; }, setItem() {} },
    location: { hash: '' },
    document: {
      readyState: 'complete',
      body: { tagName: 'BODY', childNodes: [] },
      createTreeWalker() { return { nextNode() { return null; } }; },
      addEventListener() {},
    },
    MutationObserver: class { observe() {} },
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  try {
    vm.runInNewContext(i18n, sandbox);
    for (const api of REQUIRED_RUNTIME_APIS) {
      if (!sandbox.window[api]) {
        errors.push(`После запуска ${ver}/i18n-ru.js не определено window.${api}`);
      }
    }
  } catch (err) {
    errors.push(`Ошибка выполнения ${ver}/i18n-ru.js в vm: ${err.message}`);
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
  for (const req of [`resources/${ver}/app.asar`, `resources/${ver}/web_bundle_ru/main.js`, `resources/${ver}/web_bundle_ru/i18n-ru.js`]) {
    if (!names.has(req)) errors.push(`В архиве ${path.basename(zipPath)} отсутствует ${req}`);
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

  const zipPath = path.join(ROOT, `antigravity-ru-${ver}.zip`);
  if (fs.existsSync(zipPath)) {
    checkZipCentralDir(zipPath, ver, errors);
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
  nodeSyntaxCheck(path.join(ROOT, 'patch.js'), patchErrors);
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
