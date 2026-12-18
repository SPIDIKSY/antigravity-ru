#!/usr/bin/env node
'use strict';
// Windows Antigravity 2.42.0 local patch. No bundled Google files.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const VERSION = '2.42.0';
const PACK = 'native-overlay';
const STOCK_ASAR = 'bbf8e02cfd449ce29ea0f3276dfc536150321ea5c385bf1d95a436a464961d05';
const PATCHED_ASAR = 'b2118b5ca4f7d1459b6902682d4a9b08633e7c750d446e67b3fe0281b3cd2eaa';
const STOCK_ZIP = 'b6f1d9615de1303f1d152b8a13c145d6611c61f8ebaf7800ef4c9c0df53d04e4';
const STOCK_EXE = 'f9287a7e2f7e3b2f9466feaa93882bbd371579762472a4dce72ba90e037035db';
const BOOT = 'fa=x7e({enabled:b7e(U,aa),storageService:aa(),appConfigLocale:window.__APP_CONFIG__?.locale||void 0})';
const RU_BOOT = 'fa=x7e({enabled:!0,storageService:aa(),appConfigLocale:"ru"})';
const LS_ANCHOR = "            '--enable_sidecars',\n        ];";
const LS_HOOK = "\n        const russianBundlePath = path_1.default.join(process.resourcesPath, 'web_bundle_ru');\n        if (electron_1.app.isPackaged && fs.existsSync(russianBundlePath)) {\n            args.push('--web_bundle_path=' + russianBundlePath);\n        }";
const digest = value => crypto.createHash('sha256').update(value).digest('hex');
const json = value => Buffer.from(JSON.stringify(value, null, 2) + '\n');
const check = (condition, message) => { if (!condition) throw new Error(message); };

function once(text, needle, replacement) {
  check(text.indexOf(needle) >= 0 && text.indexOf(needle) === text.lastIndexOf(needle), 'Unexpected stock resource marker');
  return text.replace(needle, () => replacement);
}

function entriesFromBinary(binary) {
  // ZIP central directory is recognized only by the exact verified stock digest.
  const signature = Buffer.from('504b0506', 'hex');
  let at = binary.lastIndexOf(signature);
  let web;
  while (at >= 0) {
    if (at + 22 <= binary.length) {
      const n = binary.readUInt16LE(at + 10);
      const size = binary.readUInt32LE(at + 12);
      const dir = binary.readUInt32LE(at + 16);
      const start = at - size - dir;
      const end = at + 22 + binary.readUInt16LE(at + 20);
      if (n === 579 && start >= 0 && end <= binary.length && binary.readUInt32LE(start) === 0x04034b50) {
        const candidate = binary.subarray(start, end);
        if (digest(candidate) === STOCK_ZIP) { web = { candidate, dir, n }; break; }
      }
    }
    at = at ? binary.lastIndexOf(signature, at - 1) : -1;
  }
  check(web, 'The installed language server does not contain the verified Antigravity 2.42.0 web archive');
  const buf = web.candidate;
  const result = new Map(), names = new Set();
  for (let i = 0, pos = web.dir; i < web.n; i++) {
    check(buf.readUInt32LE(pos) === 0x02014b50, 'Invalid ZIP directory');
    const method = buf.readUInt16LE(pos + 10), compressed = buf.readUInt32LE(pos + 20);
    const size = buf.readUInt32LE(pos + 24), nameLength = buf.readUInt16LE(pos + 28);
    const entry = buf.subarray(pos + 46, pos + 46 + nameLength).toString('utf8');
    const local = buf.readUInt32LE(pos + 42);
    pos += 46 + nameLength + buf.readUInt16LE(pos + 30) + buf.readUInt16LE(pos + 32);
    const name = entry.replace(/\/$/, '');
    check(name && !name.split('/').some(part => !part || part === '.' || part === '..') &&
      !/[:\\]/.test(name) && !names.has(name.toLowerCase()), 'Unsafe ZIP path');
    names.add(name.toLowerCase());
    if (entry.endsWith('/')) continue;
    check(buf.readUInt32LE(local) === 0x04034b50, 'Invalid ZIP entry');
    const begin = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = buf.subarray(begin, begin + compressed);
    check([0,8].includes(method) && data.length === compressed, 'Unsupported ZIP entry format');
    const unpacked = method === 0 ? data : zlib.inflateRawSync(data, { maxOutputLength: size || 1 });
    check(unpacked.length === size, 'Invalid ZIP entry length');
    result.set(name, unpacked);
  }
  return result;
}

function patchAsar(stock) {
  check(digest(stock) === STOCK_ASAR, 'The Electron archive is not the verified original');
  const header = stock.readUInt32LE(4), size = stock.readUInt32LE(12);
  const oldStart = 8 + header;
  const tree = JSON.parse(stock.subarray(16, 16 + size));
  const launcher = tree.files.dist.files['languageServer.js'];
  const start = oldStart + Number(launcher.offset);
  const old = stock.subarray(start, start + launcher.size);
  const patched = Buffer.from(once(old.toString('utf8'), LS_ANCHOR, LS_ANCHOR + LS_HOOK));
  check(launcher.integrity?.algorithm === 'SHA256' && launcher.integrity.hash === digest(old), 'Unknown stock launcher integrity record');
  const blockSize = launcher.integrity.blockSize;
  check(Number.isSafeInteger(blockSize) && blockSize > 0, 'Unknown ASAR digest block size');
  const blocks = [];
  for (let at = 0; at < patched.length; at += blockSize) blocks.push(digest(patched.subarray(at, at + blockSize)));
  launcher.integrity = { algorithm: 'SHA256', hash: digest(patched), blockSize, blocks };
  launcher.size = patched.length;
  launcher.offset = String(stock.length - oldStart);
  const headerJson = Buffer.from(JSON.stringify(tree));
  const padded = Math.ceil(headerJson.length / 4) * 4;
  const prefix = Buffer.alloc(16 + padded);
  prefix.writeUInt32LE(4, 0);
  prefix.writeUInt32LE(8 + padded, 4);
  prefix.writeUInt32LE(4 + padded, 8);
  prefix.writeUInt32LE(headerJson.length, 12);
  headerJson.copy(prefix, 16);
  return Buffer.concat([prefix, stock.subarray(oldStart), patched]);
}

function patchWeb(entries, translations, locale) {
  const en = JSON.parse(entries.get('i18n/en.json'));
  const ru = JSON.parse(entries.get('i18n/ru.json'));
  check(Object.keys(en).length === 7311 && Object.keys(ru).length === 7311, 'Unexpected stock locale catalog size');
  check(translations.target === VERSION && Object.keys(translations.messages).length === 174, 'Unexpected overlay data');
  for (const [id, message] of Object.entries(translations.messages)) {
    check(typeof message === 'string' && message && en[id]?.message === ru[id]?.message &&
      typeof ru[id]?.message === 'string' && message !== ru[id].message, 'Unexpected stock translation: ' + id);
    ru[id].message = message;
  }
  const main = once(entries.get('main.js').toString('utf8'), BOOT, RU_BOOT.replace('"ru"', JSON.stringify(locale)));
  const catalog = json(ru);
  const hash = digest(Buffer.concat([Buffer.from(main), catalog])).slice(0, 8);
  const index = entries.get('index.html').toString('utf8');
  const tags = [...index.matchAll(/<script src="\/main\.js\?v=[0-9a-f]{8}">/g)];
  check(tags.length === 1, 'Unexpected main-script cache marker');
  entries.set('main.js', Buffer.from(main));
  entries.set('index.html', Buffer.from(index.replace(tags[0][0], '<script src="/main.js?v=' + hash + '">')));
  entries.set('i18n/ru.json', catalog);
}

function regular(file) {
  const info = fs.lstatSync(file);
  check(info.isFile() && !info.isSymbolicLink(), 'Expected ordinary file: ' + path.basename(file));
}
function optionalDirectory(file) {
  if (!fs.existsSync(file)) return;
  const info = fs.lstatSync(file);
  check(info.isDirectory() && !info.isSymbolicLink(), 'Expected ordinary directory: ' + path.basename(file));
}
function readMeta(folder) {
  const file = path.join(folder, 'meta.json');
  if (!fs.existsSync(file)) return null;
  try { regular(file); return JSON.parse(fs.readFileSync(file)); } catch (_) { return null; }
}

function verifyOwnedBundle(folder, entries) {
  check(entries && typeof entries === 'object', 'Overlay manifest is missing; existing files were preserved');
  const files = Object.create(null);
  function visit(base, prefix = '') {
    for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
      const file = path.join(base, entry.name);
      const relative = prefix + entry.name;
      if (relative === 'meta.json') { regular(file); continue; }
      if (entry.isDirectory() && !entry.isSymbolicLink()) visit(file, relative + '/');
      else { regular(file); files[relative] = digest(fs.readFileSync(file)); }
    }
  }
  visit(folder);
  check(Object.keys(entries).length > 500 && Object.keys(files).length === Object.keys(entries).length &&
    Object.keys(files).every(file => files[file] === entries[file]),
  'Existing web_bundle_ru contains unknown or modified files; nothing was overwritten');
}

function checkAppClosed(exe) {
  check(process.platform === 'win32' && process.env.SystemRoot, 'This installer requires Windows');
  const shell = path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const command = 'if (@(Get-Process -Name Antigravity -ErrorAction SilentlyContinue | Where-Object { $_.Path -ieq $env:ANTIGRAVITY_RU_EXE }).Count) { "running" } else { "closed" }';
  const state = execFileSync(shell, ['-NoProfile', '-NonInteractive', '-Command', command], {
    encoding: 'utf8', windowsHide: true, env: { ...process.env, ANTIGRAVITY_RU_EXE: exe },
  }).trim();
  check(state === 'closed', 'Close the selected Antigravity instance completely before continuing');
}

function installOrRestore(appDir, dataFile, action, requestedLocale) {
  check(action === 'install' || action === 'uninstall', 'Unknown action');
  const app = fs.realpathSync(appDir);
  const resourceLink = path.join(app, 'resources');
  optionalDirectory(resourceLink);
  const res = fs.realpathSync(resourceLink);
  check(path.dirname(res) === app, 'Resources must be directly under the selected app');
  const exe = path.join(app, 'Antigravity.exe');
  const target = path.join(res, 'app.asar');
  const backup = path.join(res, 'app.asar.native-2.42.0.original');
  const bundle = path.join(res, 'web_bundle_ru');
  [exe,target].forEach(regular);
  check(digest(fs.readFileSync(exe)) === STOCK_EXE, 'Expected the verified Antigravity 2.42.0 Windows executable');
  optionalDirectory(bundle);
  const meta = readMeta(bundle);
  const current = fs.readFileSync(target), currentHash = digest(current);
  const stockCurrent = currentHash === STOCK_ASAR;
  const ourCurrent = currentHash === PATCHED_ASAR && meta?.format === PACK &&
    meta.version === VERSION && meta.installedAsarSha256 === PATCHED_ASAR;
  check(stockCurrent || ourCurrent, 'Current app.asar is not verified stock or a verified 2.42.0 overlay; nothing was changed');
  if (fs.existsSync(bundle)) {
    check(ourCurrent, 'An existing web_bundle_ru does not belong to this installed overlay; nothing was overwritten');
    verifyOwnedBundle(bundle, meta.files);
  }
  checkAppClosed(exe);
  let stock = current;
  if (fs.existsSync(backup)) {
    regular(backup);
    stock = fs.readFileSync(backup);
    check(digest(stock) === STOCK_ASAR, 'Stored 2.42.0 backup does not match the verified original');
  } else check(stockCurrent, 'Verified 2.42.0 backup is missing');
  if (action === 'uninstall' && stockCurrent) return 'Antigravity 2.42.0 is already original.';
  const client = path.join(res, 'bin');
  optionalDirectory(client);
  const server = path.join(client, 'language_server.exe');
  let entries, nextAsar = stock;
  if (action === 'install') {
    regular(server);
    entries = entriesFromBinary(fs.readFileSync(server));
    // Keep an explicit supported language or the previous locale; Russian is the default.
    const normalized = key => [...entries.keys()].filter(file => /^i18n\/[^/]+\.json$/.test(file))
      .map(file => file.slice(5,-5)).find(x => x.toLowerCase() === String(key || '').toLowerCase());
    const locale = normalized(requestedLocale) || normalized(meta?.lang) || 'ru';
    const translations = JSON.parse(fs.readFileSync(dataFile));
    patchWeb(entries, translations, locale);
    nextAsar = patchAsar(stock);
    check(digest(nextAsar) === PATCHED_ASAR, 'The generated Electron archive did not match the reviewed patch');
    const files = Object.fromEntries([...entries].map(([name, data]) => [name, digest(data)]));
    entries.set('meta.json', json({ format: PACK, version: VERSION, revision: 1, lang: locale, installedAsarSha256: PATCHED_ASAR, files }));
  }
  const work = fs.mkdtempSync(path.join(res, '.ag-ru-stage-'));
  check(path.dirname(fs.realpathSync(work)) === res, 'Unexpected transaction staging path');
  const nextBundle = path.join(work, 'next-bundle'), prevBundle = path.join(work, 'previous-bundle');
  const asarTemp = path.join(work, 'next.asar');
  let savedOld = false, movedNew = false, swapped = false, createdBackup = false, rollbackFailed = false;
  try {
    fs.writeFileSync(asarTemp, nextAsar, { flag: 'wx' });
    if (entries) {
      fs.mkdirSync(nextBundle);
      for (const [name, data] of entries) {
        const dest = path.join(nextBundle, ...name.split('/'));
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, data, { flag: 'wx' });
      }
      check(JSON.parse(fs.readFileSync(path.join(nextBundle,'i18n','ru.json'))).constructor === Object, 'Staged catalog failed verification');
    }
    checkAppClosed(exe);
    check(digest(fs.readFileSync(target)) === currentHash, 'Antigravity changed while staging; retry after the vendor update ends');
    if (!fs.existsSync(backup)) {
      const stagedBackup = path.join(work, 'verified-original.asar');
      fs.writeFileSync(stagedBackup, stock, { flag: 'wx' });
      check(digest(fs.readFileSync(stagedBackup)) === STOCK_ASAR, 'Could not verify the staged original backup');
      // Linking the complete staged file is exclusive. A partial write can never
      // create a backup at the final name, and a competing backup is not replaced.
      fs.linkSync(stagedBackup, backup);
      createdBackup = true;
    }
    if (fs.existsSync(bundle)) { fs.renameSync(bundle, prevBundle); savedOld = true; }
    if (entries) { fs.renameSync(nextBundle, bundle); movedNew = true; }
    fs.renameSync(asarTemp, target); swapped = true;
    check(digest(fs.readFileSync(target)) === digest(nextAsar), 'Installed ASAR hash mismatch');
    if (entries) check(readMeta(bundle)?.installedAsarSha256 === digest(nextAsar), 'Installed overlay metadata mismatch');
    return action === 'install' ? 'Antigravity 2.42.0 localization installed.' : 'Original Antigravity 2.42.0 restored.';
  } catch (problem) {
    try {
      if (swapped) {
        const rollback = path.join(work, 'rollback.asar');
        fs.writeFileSync(rollback, current, { flag: 'wx' });
        fs.renameSync(rollback, target);
      }
      if (movedNew) fs.renameSync(bundle, nextBundle);
      if (savedOld) fs.renameSync(prevBundle, bundle);
      if (createdBackup && fs.existsSync(backup)) fs.unlinkSync(backup);
    } catch (rollbackProblem) {
      rollbackFailed = true;
      throw new Error(problem.message + '; manual rollback files kept in ' + work + ': ' + rollbackProblem.message);
    }
    throw problem;
  } finally {
    if (!rollbackFailed) {
      try { fs.rmSync(work, { recursive: true, force: true, maxRetries: 2 }); }
      catch (_) { console.warn('Staging files could not be removed from ' + work); }
    }
  }
}

if (require.main === module) {
  try {
    const [app, data, action, locale] = process.argv.slice(2);
    console.log(installOrRestore(app, data, action, locale));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = { entriesFromBinary, patchAsar, patchWeb, installOrRestore };
