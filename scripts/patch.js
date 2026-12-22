/**
 * Google Antigravity 2.0 — Electron Core Patcher (Multi-Language, Open Source)
 * Репозиторий: https://github.com/SPIDIKSY/antigravity-ru
 *
 * Применяет языко-независимые патчи к распакованному ядру app.asar:
 * - dist/i18nCore.js     — общий загрузчик переводов из web_bundle_ru/core.json
 * - dist/i18nManager.js  — встроенное окно смены языка, обновлений и отката в 1 клик
 * - dist/languageServer.js — подключение интерфейсного бандла web_bundle_ru
 * - dist/menu.js         — перевод системного меню и пункт «Локализация и обновления…»
 * - dist/tray.js         — перевод контекстного меню и подсказок трея
 * - dist/main.js         — диалоги выхода, Dock-меню и фоновая проверка обновлений
 * - dist/updater.js      — отключение фонового автообновления и перевод диалогов
 * - dist/loadingOverlay.js — перевод экрана предзагрузки
 * - dist/ideInstall/wizardHtml.js — перевод мастера первоначальной настройки
 */

const fs = require('fs');
const path = require('path');

const I18N_CORE_SOURCE = `"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCore = getCore;
exports.getSection = getSection;
exports.t = t;
exports.escapeHtml = escapeHtml;
exports.escapeWizardDescription = escapeWizardDescription;
exports.resolveBundleDir = resolveBundleDir;

const fs = require("fs");
const os = require("os");
const path = require("path");
const electron_1 = require("electron");

let cachedCore = null;

function resolveBundleDir() {
  if (electron_1.app && electron_1.app.isPackaged) {
    return path.join(process.resourcesPath, "web_bundle_ru");
  }
  return path.join(__dirname, "..", "resources", "web_bundle_ru");
}

function resolveCorePath() {
  return path.join(resolveBundleDir(), "core.json");
}

function getCore() {
  if (cachedCore) return cachedCore;
  try {
    const filePath = resolveCorePath();
    if (fs.existsSync(filePath)) {
      cachedCore = JSON.parse(fs.readFileSync(filePath, "utf8"));
      return cachedCore;
    }
  } catch (err) {
    console.warn("[i18nCore] Failed to load core.json:", err && err.message);
  }
  cachedCore = {};
  return cachedCore;
}

function getSection(section) {
  const core = getCore();
  return (core && typeof core[section] === "object" && core[section]) ? core[section] : {};
}

function t(section, key, fallback, vars) {
  const sec = getSection(section);
  let val = sec[key];
  if (typeof val !== "string" || !val) {
    val = fallback;
  }
  if (vars && typeof val === "string") {
    for (const k of Object.keys(vars)) {
      val = val.split("{" + k + "}").join(String(vars[k]));
    }
  }
  return val;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeWizardDescription(str) {
  return escapeHtml(str)
    .replace(/&lt;b&gt;/gi, "<b>")
    .replace(/&lt;\\/b&gt;/gi, "</b>");
}
`;

const I18N_MANAGER_SOURCE = `"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.openManagerWindow = openManagerWindow;
exports.scheduleUpdateCheck = scheduleUpdateCheck;
exports.registerIpcHandlers = registerIpcHandlers;

const fs = require("fs");
const os = require("os");
const path = require("path");
const https = require("https");
const crypto = require("crypto");
const vm = require("vm");
const cp = require("child_process");
const electron_1 = require("electron");
const i18nCore = require("./i18nCore");

const RAW_BASE = "https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main";
const RELEASE_BASE = "https://github.com/SPIDIKSY/antigravity-ru/releases";
const ACTION_ORIGIN = "https://agy-i18n.invalid";

const LANG_LIST = [
  { code: "ru", name: "Русский" },
  { code: "zh-CN", name: "简体中文" },
  { code: "zh-TW", name: "繁體中文" },
  { code: "uk", name: "Українська" },
  { code: "be", name: "Беларуская" },
  { code: "es", name: "Español" },
  { code: "pt-BR", name: "Português (Brasil)" },
  { code: "de", name: "Deutsch" },
  { code: "fr", name: "Français" },
  { code: "ja", name: "日本語" },
  { code: "ko", name: "한국어" },
  { code: "tr", name: "Türkçe" },
  { code: "pl", name: "Polski" },
  { code: "en", name: "English" },
  { code: "it", name: "Italiano" },
  { code: "vi", name: "Tiếng Việt" },
  { code: "id", name: "Bahasa Indonesia" },
  { code: "th", name: "ไทย" }
];

let managerWin = null;
let checkScheduled = false;
let ipcRegistered = false;
let lastRemoteInfo = null;
let lastUpdateStatus = null;

function buildReleaseUrl(ver) {
  return ver ? (RELEASE_BASE + "/tag/v" + encodeURIComponent(ver)) : (RELEASE_BASE + "/latest");
}

function broadcastUpdateStatus(status) {
  try {
    for (const win of electron_1.BrowserWindow.getAllWindows()) {
      if (win && !win.isDestroyed() && win.webContents && !win.webContents.isDestroyed()) {
        win.webContents.send("i18n:update-status", status);
      }
    }
  } catch {}
}

function readMeta() {
  const metaPath = path.join(i18nCore.resolveBundleDir(), "meta.json");
  try {
    if (fs.existsSync(metaPath)) return JSON.parse(fs.readFileSync(metaPath, "utf8"));
  } catch {}
  return { version: electron_1.app.getVersion() || "2.37.0", revision: 1, lang: "ru", autoUpdate: true };
}

function fetchBufferOnce(url, timeoutMs, redirectsLeft) {
  const effectiveTimeout = typeof timeoutMs === "number" && timeoutMs > 0 ? timeoutMs : 30000;
  const maxRedirects = typeof redirectsLeft === "number" ? redirectsLeft : 5;
  return new Promise((resolve, reject) => {
    let settled = false;
    const done = (fn, val) => {
      if (settled) return;
      settled = true;
      fn(val);
    };
    const req = https.get(url, { headers: { "User-Agent": "Antigravity-Localizer", "Cache-Control": "no-cache" }, timeout: effectiveTimeout }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const nextUrl = res.headers.location;
        res.resume();
        if (maxRedirects <= 0) {
          done(reject, new Error("Too many redirects"));
          return;
        }
        fetchBufferOnce(nextUrl, effectiveTimeout, maxRedirects - 1).then(
          (buf) => done(resolve, buf),
          (err) => done(reject, err)
        );
        return;
      }
      if (res.statusCode !== 200) {
        res.resume();
        done(reject, new Error("HTTP " + res.statusCode));
        return;
      }
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => done(resolve, Buffer.concat(chunks)));
      res.on("error", (err) => done(reject, err));
    });
    req.setTimeout(effectiveTimeout, () => { req.destroy(new Error("Request timeout")); });
    req.on("error", (err) => done(reject, err));
  });
}

async function fetchBufferWithNet(url, timeoutMs) {
  if (!electron_1 || !electron_1.net || typeof electron_1.net.fetch !== "function") {
    throw new Error("net.fetch unavailable");
  }
  const effectiveTimeout = typeof timeoutMs === "number" && timeoutMs > 0 ? timeoutMs : 30000;
  const ctrl = typeof AbortController === "function" ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), effectiveTimeout) : null;
  try {
    const res = await electron_1.net.fetch(url, {
      headers: { "User-Agent": "Antigravity-Localizer", "Cache-Control": "no-cache" },
      signal: ctrl ? ctrl.signal : undefined
    });
    if (!res.ok) {
      throw new Error("HTTP " + res.status);
    }
    const ab = await res.arrayBuffer();
    return Buffer.from(ab);
  } catch (err) {
    if (err && err.name === "AbortError") {
      throw new Error("Request timeout");
    }
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fetchBuffer(url, timeoutMs, retries) {
  const effectiveTimeout = typeof timeoutMs === "number" && timeoutMs > 0 ? timeoutMs : 30000;
  const maxAttempts = typeof retries === "number" && retries > 0 ? retries : 3;
  let reqUrl = url;
  if (typeof reqUrl === "string" && reqUrl.startsWith(RAW_BASE)) {
    reqUrl += (reqUrl.includes("?") ? "&" : "?") + "t=" + Date.now();
  }
  let lastErr = null;
  let netTried = false;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fetchBufferOnce(reqUrl, effectiveTimeout, 5);
    } catch (err) {
      lastErr = err;
      const msg = err && err.message ? String(err.message) : "";
      if (/^HTTP 4(?!08\\b|29\\b)\\d\\d$/.test(msg)) {
        throw err;
      }
      if (!netTried && electron_1 && electron_1.net && typeof electron_1.net.fetch === "function") {
        netTried = true;
        try {
          return await fetchBufferWithNet(reqUrl, effectiveTimeout);
        } catch (netErr) {
          lastErr = netErr || lastErr;
        }
      }
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, attempt * 600));
      }
    }
  }
  throw lastErr || new Error("Request timeout");
}

function fetchText(url, timeoutMs, retries) {
  return fetchBuffer(url, timeoutMs, retries).then((buf) => buf.toString("utf8"));
}

function hasBackup() {
  const resDir = process.resourcesPath || path.join(__dirname, "..", "resources");
  return (
    fs.existsSync(path.join(resDir, "app.asar.original_backup")) ||
    fs.existsSync(path.join(resDir, ".antigravity_ru_backup", "app.asar"))
  );
}

function atomicWrite(targetPath, content) {
  const tmpPath = targetPath + ".tmp_" + process.pid;
  fs.writeFileSync(tmpPath, content, "utf8");
  fs.renameSync(tmpPath, targetPath);
}

function validateJsonCatalog(text, label) {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== "object" || Object.keys(parsed).length < 100) {
    throw new Error("Invalid " + label);
  }
}

async function applyLanguageOrUpdate(targetLang, remoteInfo) {
  const bundleDir = i18nCore.resolveBundleDir();
  const prevMeta = readMeta();
  const packVer = (remoteInfo && remoteInfo.latestVersion) || prevMeta.version || "2.37.0";
  const rev = (remoteInfo && remoteInfo.latestRevision) || prevMeta.revision || 2;
  const isVersionChange = String(packVer) !== String(prevMeta.version || "");
  const needsFullBundle =
    (Number(rev) !== Number(prevMeta.revision || 0)) ||
    isVersionChange ||
    !fs.existsSync(path.join(bundleDir, "main.js")) ||
    !fs.existsSync(path.join(bundleDir, "index.html"));

  const baseBundleUrl = RAW_BASE + "/resources/" + encodeURIComponent(packVer) + "/web_bundle_ru";
  const i18nDir = path.join(bundleDir, "i18n");
  const coreText = await fetchText(RAW_BASE + "/langs/" + encodeURIComponent(targetLang) + "/core.json", 30000);
  const webText = await fetchText(RAW_BASE + "/langs/" + encodeURIComponent(targetLang) + "/web.js", 30000);
  const engineText = await fetchText(baseBundleUrl + "/i18n-engine.js", 30000);

  const parsedCore = JSON.parse(coreText);
  if (!parsedCore || !parsedCore.menu || !parsedCore.menu.items) {
    throw new Error("Invalid core.json");
  }
  new vm.Script(webText);
  new vm.Script(engineText);

  const catalogsToWrite = [];
  const wantsNativeCatalogs =
    fs.existsSync(i18nDir) ||
    (() => {
      const parts = String(packVer).split(".").map(Number);
      return parts[0] > 2 || (parts[0] === 2 && parts[1] >= 41);
    })();
  if (wantsNativeCatalogs) {
    const catalogCodes = [];
    if (needsFullBundle || !fs.existsSync(path.join(i18nDir, "en.json"))) {
      catalogCodes.push("en");
    }
    if (targetLang && targetLang !== "en" && targetLang !== "be") {
      if (needsFullBundle || !fs.existsSync(path.join(i18nDir, targetLang + ".json"))) {
        catalogCodes.push(targetLang);
      }
    }
    for (const code of catalogCodes) {
      const catText = await fetchText(baseBundleUrl + "/i18n/" + encodeURIComponent(code) + ".json", 45000);
      validateJsonCatalog(catText, "i18n/" + code + ".json");
      catalogsToWrite.push({ code, text: catText });
    }
  }

  let indexText = null;
  let mainText = null;
  let asarBuf = null;
  if (needsFullBundle) {
    indexText = await fetchText(baseBundleUrl + "/index.html", 30000);
    mainText = await fetchText(baseBundleUrl + "/main.js", 120000);
    if (typeof indexText !== "string" || !indexText.includes("i18n-engine.js") || !indexText.includes("main.js")) {
      throw new Error("Invalid index.html");
    }
    if (typeof mainText !== "string" || mainText.length <= 1000000 || !mainText.includes("__ruTranslateMenu")) {
      throw new Error("Invalid main.js");
    }
    const asarPromise = fetchBuffer(RAW_BASE + "/resources/" + encodeURIComponent(packVer) + "/app.asar", 120000);
    const candAsar = (isVersionChange && process.platform !== "darwin")
      ? await asarPromise
      : await asarPromise.catch(() => null);
    if (Buffer.isBuffer(candAsar) && candAsar.length > 1000000 && candAsar.readUInt32LE(0) === 4) {
      asarBuf = candAsar;
    } else if (isVersionChange && process.platform !== "darwin") {
      throw new Error("Invalid app.asar");
    }
  }

  const autoUpdate = prevMeta.autoUpdate !== false;
  if (catalogsToWrite.length > 0 && !fs.existsSync(i18nDir)) {
    fs.mkdirSync(i18nDir, { recursive: true });
  }
  for (const cat of catalogsToWrite) {
    atomicWrite(path.join(i18nDir, cat.code + ".json"), cat.text);
  }
  atomicWrite(path.join(bundleDir, "core.json"), coreText);
  atomicWrite(path.join(bundleDir, "lang.js"), webText);
  atomicWrite(path.join(bundleDir, "i18n-engine.js"), engineText);
  if (needsFullBundle) {
    atomicWrite(path.join(bundleDir, "index.html"), indexText);
    atomicWrite(path.join(bundleDir, "main.js"), mainText);
  }
  atomicWrite(path.join(bundleDir, "meta.json"), JSON.stringify({ version: packVer, revision: rev, lang: targetLang, autoUpdate }, null, 2) + "\\n");

  try {
    if (electron_1.session && electron_1.session.defaultSession && typeof electron_1.session.defaultSession.clearCache === "function") {
      await electron_1.session.defaultSession.clearCache();
    }
  } catch {}

  if (asarBuf) {
    const resDir = process.resourcesPath || path.join(__dirname, "..", "resources");
    const targetAsar = path.join(resDir, "app.asar");
    let asarDiffers = true;
    try {
      if (fs.existsSync(targetAsar)) {
        const curBuf = fs.readFileSync(targetAsar);
        if (curBuf.equals(asarBuf)) asarDiffers = false;
      }
    } catch {}
    if (asarDiffers && fs.existsSync(targetAsar)) {
      if (process.platform === "win32") {
        try {
          const pendingAsar = path.join(resDir, "app.asar.pending_" + process.pid);
          fs.writeFileSync(pendingAsar, asarBuf);
          const swapScriptPath = path.join(os.tmpdir(), "agy_swap_" + process.pid + ".ps1");
          const vbsPath = path.join(os.tmpdir(), "agy_swap_" + process.pid + ".vbs");
          const psEsc = (s) => String(s).replace(/'/g, "''");
          const vbsEsc = (s) => String(s).replace(/"/g, '""');
          const relaunchArgs = process.argv.slice(1).filter((a) => typeof a === "string" && a.length > 0);
          const psArgsArr = relaunchArgs.map((a) => "'" + psEsc(a) + "'").join(", ");
          const psLines = [
            "$pidToWait = " + String(process.pid),
            "$pending = '" + psEsc(pendingAsar) + "'",
            "$target = '" + psEsc(targetAsar) + "'",
            "$resDir = '" + psEsc(resDir) + "'",
            "$exe = '" + psEsc(process.execPath) + "'",
            "$vbs = '" + psEsc(vbsPath) + "'",
            "$deadline = [DateTime]::UtcNow.AddSeconds(15)",
            "while ([DateTime]::UtcNow -lt $deadline) {",
            "  $alive = Get-Process -Id $pidToWait -ErrorAction SilentlyContinue",
            "  $sameExe = @(Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $exe })",
            "  if (-not $alive -and $sameExe.Count -eq 0) { break }",
            "  Start-Sleep -Milliseconds 200",
            "}",
            "$moved = $false",
            "for ($i = 0; $i -lt 25; $i++) {",
            "  try {",
            "    if (Test-Path -LiteralPath $pending) {",
            "      Move-Item -LiteralPath $pending -Destination $target -Force -ErrorAction Stop",
            "    }",
            "    $moved = $true",
            "    break",
            "  } catch {",
            "    Start-Sleep -Milliseconds 300",
            "  }",
            "}",
            "if ($moved) {",
            "  Get-ChildItem -LiteralPath $resDir -Filter 'app.asar.pending_*' -ErrorAction SilentlyContinue | Remove-Item -Force -ErrorAction SilentlyContinue",
            "}",
            "$workDir = Split-Path -Parent $exe",
            (relaunchArgs.length > 0
              ? "$argList = @(" + psArgsArr + "); Start-Process -FilePath $exe -ArgumentList $argList -WorkingDirectory $workDir"
              : "Start-Process -FilePath $exe -WorkingDirectory $workDir"),
            "Remove-Item -LiteralPath $vbs -Force -ErrorAction SilentlyContinue",
            "Remove-Item -LiteralPath $MyInvocation.MyCommand.Path -Force -ErrorAction SilentlyContinue"
          ];
          fs.writeFileSync(swapScriptPath, psLines.join("\\r\\n") + "\\r\\n", "utf8");
          const psExe = path.join(process.env.SystemRoot || "C:\\\\Windows", "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
          const vbsContent = 'Set sh = CreateObject("WScript.Shell")\\r\\n' +
            'sh.Run """' + vbsEsc(psExe) + '"" -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File ""' + vbsEsc(swapScriptPath) + '""", 0, False\\r\\n';
          fs.writeFileSync(vbsPath, vbsContent, "utf8");
          const wscriptExe = path.join(process.env.SystemRoot || "C:\\\\Windows", "System32", "wscript.exe");
          const child = cp.spawn(wscriptExe, ["//B", "//Nologo", vbsPath], {
            detached: true,
            stdio: "ignore",
            windowsHide: true
          });
          child.unref();
          setTimeout(() => { electron_1.app.exit(0); }, 350);
          return;
        } catch {}
      } else if (process.platform === "linux") {
        try {
          const tmpAsar = targetAsar + ".tmp_" + process.pid;
          fs.writeFileSync(tmpAsar, asarBuf);
          fs.renameSync(tmpAsar, targetAsar);
        } catch {}
      }
    }
  }

  electron_1.app.relaunch();
  electron_1.app.exit(0);
}

function restoreOriginalEnglish() {
  if (process.platform === "darwin") {
    throw new Error("On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --uninstall");
  }
  const resDir = process.resourcesPath || path.join(__dirname, "..", "resources");
  const bak1 = path.join(resDir, "app.asar.original_backup");
  const bak2 = path.join(resDir, ".antigravity_ru_backup", "app.asar");
  const srcBak = fs.existsSync(bak1) ? bak1 : (fs.existsSync(bak2) ? bak2 : null);
  if (!srcBak) {
    throw new Error("Backup app.asar not found");
  }
  const targetAsar = path.join(resDir, "app.asar");
  const tmpAsar = targetAsar + ".restore_" + process.pid;
  fs.copyFileSync(srcBak, tmpAsar);
  fs.renameSync(tmpAsar, targetAsar);
  const bundleDir = i18nCore.resolveBundleDir();
  if (fs.existsSync(bundleDir)) {
    fs.rmSync(bundleDir, { recursive: true, force: true });
  }
  electron_1.app.relaunch();
  electron_1.app.exit(0);
}

function buildHtml(token, statusMsg, isUpdateAvailable, errorMsg) {
  const meta = readMeta();
  const appVer = (electron_1.app.getVersion && electron_1.app.getVersion()) || meta.version || "2.37.0";
  const m = (k, fb, vars) => i18nCore.escapeHtml(i18nCore.t("manager", k, fb, vars));
  const options = LANG_LIST.map((l) => {
    const sel = l.code === meta.lang ? " selected" : "";
    return "<option value=\\"" + i18nCore.escapeHtml(l.code) + "\\"" + sel + ">" + i18nCore.escapeHtml(l.name + " (" + l.code + ")") + "</option>";
  }).join("");

  const canRestore = process.platform !== "darwin" && hasBackup();
  const mascotSvg = '<svg width="56" height="56" viewBox="0 0 140 150" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="30" y="6" width="22" height="36" rx="11" fill="#8C92D8"/><rect x="88" y="6" width="22" height="36" rx="11" fill="#8C92D8"/><rect x="10" y="30" width="120" height="108" rx="34" fill="#8C92D8"/><rect x="22" y="42" width="96" height="84" rx="24" fill="#191C2B"/><rect x="40" y="66" width="18" height="30" rx="9" fill="#F4F6FF"/><rect x="82" y="66" width="18" height="30" rx="9" fill="#F4F6FF"/></svg>';

  return \`<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<style>
  :root { color-scheme: dark light; --bg:#161822; --card:#1f2230; --fg:#eef0ff; --muted:#9aa0be; --acc:#8c92d8; --border:#2e3348; --btn:#2a2e42; }
  @media (prefers-color-scheme: light) {
    :root { --bg:#f5f6fb; --card:#ffffff; --fg:#181a24; --muted:#5c6278; --acc:#5e66c8; --border:#dde0ee; --btn:#eceef8; }
  }
  * { box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif; }
  body { margin: 0; padding: 20px; background: var(--bg); color: var(--fg); display: flex; flex-direction: column; gap: 14px; }
  .header { display: flex; align-items: center; gap: 14px; }
  .title { font-size: 17px; font-weight: 700; margin: 0; }
  .sub { font-size: 12px; color: var(--muted); margin: 3px 0 0; }
  .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 8px; }
  .row { display: flex; justify-content: space-between; font-size: 13px; gap: 8px; }
  .lbl { color: var(--muted); }
  .status { font-size: 13px; padding: 10px 12px; border-radius: 9px; background: rgba(140,146,216,0.14); border: 1px solid rgba(140,146,216,0.35); }
  .err { font-size: 12px; padding: 8px 10px; border-radius: 8px; background: rgba(235,87,87,0.14); color: #ff7b7b; }
  select { width: 100%; padding: 9px 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--fg); font-size: 13px; }
  .actions { display: flex; flex-direction: column; gap: 8px; }
  button { width: 100%; padding: 10px 14px; border-radius: 9px; border: 1px solid var(--border); background: var(--btn); color: var(--fg); font-size: 13px; font-weight: 600; cursor: pointer; }
  button:hover { opacity: 0.92; }
  button.primary { background: var(--acc); color: #fff; border-color: transparent; }
  button.danger { color: #ff7b7b; }
  .row-btn { display: flex; gap: 8px; }
  label.chk { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--muted); cursor: pointer; user-select: none; margin-top: 2px; }
  label.chk input { width: 15px; height: 15px; accent-color: var(--acc); cursor: pointer; }
</style>
</head>
<body>
  <div class="header">
    \${mascotSvg}
    <div>
      <h1 class="title">\${m("title", "Antigravity Localizer")}</h1>
      <p class="sub">\${m("subtitle", "Language & Update Manager")}</p>
    </div>
  </div>

  <div class="card">
    <div class="row"><span class="lbl">\${m("appVersion", "Antigravity Version")}</span><b>\${i18nCore.escapeHtml(appVer)}</b></div>
    <div class="row"><span class="lbl">\${m("packVersion", "Pack Version")}</span><b>v\${i18nCore.escapeHtml(meta.version)} (rev \${i18nCore.escapeHtml(meta.revision || 1)})</b></div>
    <div class="row"><span class="lbl">\${m("currentLang", "Current Language")}</span><b>\${i18nCore.escapeHtml(meta.lang)}</b></div>
  </div>

  \${statusMsg ? '<div class="status">' + i18nCore.escapeHtml(statusMsg) + '</div>' : ''}
  \${errorMsg ? '<div class="err">' + i18nCore.escapeHtml(errorMsg) + '</div>' : ''}

  <div class="card">
    <select id="langSel">\${options}</select>
    <button class="primary" onclick="act('apply', document.getElementById('langSel').value)">\${m("btnApplyLang", "Apply Language & Restart")}</button>
    <label class="chk">
      <input type="checkbox" \${meta.autoUpdate !== false ? "checked" : ""} onchange="act('toggleAuto')">
      <span>\${m("autoUpdateLabel", "Auto-check translation updates on startup")}</span>
    </label>
  </div>

  <div class="actions">
    \${isUpdateAvailable
      ? '<button class="primary" onclick="act(\\'update\\')">' + m("btnUpdate", "Update Now") + '</button>'
      : '<button onclick="act(\\'check\\')">' + m("btnCheck", "Check for Updates") + '</button>'}
    <div class="row-btn">
      \${canRestore ? '<button class="danger" onclick="if(confirm(' + JSON.stringify(i18nCore.t("manager", "confirmRestore", "Restore original English UI and restart?")) + ')) act(\\'restore\\')">' + m("btnRestore", "Restore English") + '</button>' : ''}
      <button onclick="act('close')">\${m("btnLater", "Close")}</button>
    </div>
  </div>

<script>
  function act(name, lang) {
    const btns = document.querySelectorAll('button');
    if (name === 'apply' || name === 'update' || name === 'check') {
      btns.forEach(b => b.disabled = true);
    }
    const q = lang ? '&lang=' + encodeURIComponent(lang) : '';
    window.location.href = '\${ACTION_ORIGIN}/' + name + '?token=\${token}' + q;
  }
</script>
</body>
</html>\`;
}

async function fetchStatusText() {
  const meta = readMeta();
  const info = JSON.parse(await fetchText(RAW_BASE + "/versions.json"));
  lastRemoteInfo = info;
  const latestVersion = info.latestVersion || meta.version;
  const latestRevision = Number(info.latestRevision || 1);
  const hasNewRev = latestRevision > Number(meta.revision || 0) || (info.latestVersion && info.latestVersion !== meta.version);
  const releaseUrl = buildReleaseUrl(latestVersion);
  const text = hasNewRev
    ? i18nCore.t("manager", "statusUpdateAvail", "Update available (v{ver}, rev {rev})!", {
        ver: latestVersion,
        rev: latestRevision
      })
    : i18nCore.t("manager", "statusUpToDate", "Language pack is up to date.");
  const status = {
    update: !!hasNewRev,
    text,
    latestVersion,
    latestRevision,
    releaseUrl
  };
  lastUpdateStatus = status;
  broadcastUpdateStatus(status);
  return { ...status, info };
}

function openManagerWindow(initialStatus) {
  if (managerWin && !managerWin.isDestroyed()) {
    managerWin.focus();
    return;
  }
  const token = crypto.randomBytes(16).toString("hex");
  managerWin = new electron_1.BrowserWindow({
    width: 480,
    height: 540,
    resizable: false,
    minimizable: false,
    maximizable: false,
    title: i18nCore.t("manager", "title", "Antigravity Localizer"),
    autoHideMenuBar: true,
    webPreferences: { nodeIntegration: false, contextIsolation: true }
  });
  managerWin.setMenuBarVisibility(false);
  managerWin.webContents.setWindowOpenHandler(() => ({ action: "deny" }));

  const render = (statusText, isUpd, errText) => {
    if (!managerWin || managerWin.isDestroyed()) return;
    const html = buildHtml(token, statusText, isUpd, errText);
    void managerWin.webContents.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(html));
  };

  managerWin.webContents.on("will-navigate", async (event, navUrl) => {
    if (!navUrl.startsWith(ACTION_ORIGIN)) return;
    event.preventDefault();
    let parsed;
    try { parsed = new URL(navUrl); } catch { return; }
    if (parsed.searchParams.get("token") !== token) return;
    const action = parsed.pathname.replace(/^\\//, "");
    const chosenLang = parsed.searchParams.get("lang") || readMeta().lang;

    if (action === "close") {
      managerWin.close();
      return;
    }
    if (action === "toggleAuto") {
      try {
        const meta = readMeta();
        meta.autoUpdate = meta.autoUpdate === false ? true : false;
        atomicWrite(path.join(i18nCore.resolveBundleDir(), "meta.json"), JSON.stringify(meta, null, 2) + "\\n");
        const msg = meta.autoUpdate
          ? i18nCore.t("manager", "autoUpdateOn", "Auto-check for updates enabled.")
          : i18nCore.t("manager", "autoUpdateOff", "Auto-check for updates disabled.");
        render(msg, false, "");
      } catch (e) {
        render("", false, (e && e.message) || String(e));
      }
      return;
    }
    if (action === "check") {
      try {
        const st = await fetchStatusText();
        render(st.text, st.update, "");
      } catch {
        render("", false, i18nCore.t("manager", "statusOffline", "Could not check updates on GitHub."));
      }
      return;
    }
    if (action === "apply" || action === "update") {
      try {
        render(i18nCore.t("manager", "updating", "Downloading and validating..."), false, "");
        if (!lastRemoteInfo) {
          try { lastRemoteInfo = JSON.parse(await fetchText(RAW_BASE + "/versions.json")); } catch {}
        }
        await applyLanguageOrUpdate(chosenLang, lastRemoteInfo);
      } catch (e) {
        const msg = (e && e.code === "EACCES") || (e && e.code === "EPERM")
          ? i18nCore.t("manager", "errNoWrite", "No write permission to app folder.")
          : (e && e.message) || String(e);
        render("", false, msg);
      }
      return;
    }
    if (action === "restore") {
      try {
        restoreOriginalEnglish();
      } catch (e) {
        const msg = (e && e.code === "EACCES") || (e && e.code === "EPERM")
          ? i18nCore.t("manager", "errNoWrite", "No write permission to app folder.")
          : (e && e.message) || String(e);
        render("", false, msg);
      }
    }
  });

  managerWin.on("closed", () => { managerWin = null; });
  render(initialStatus ? initialStatus.text : i18nCore.t("manager", "statusUpToDate", "Language pack is up to date."), !!(initialStatus && initialStatus.update), "");

  if (!initialStatus) {
    fetchStatusText().then((st) => render(st.text, st.update, "")).catch(() => {});
  }
}

function cleanupPendingAsars() {
  try {
    const resDir = process.resourcesPath || path.join(__dirname, "..", "resources");
    if (!fs.existsSync(resDir)) return;
    for (const fn of fs.readdirSync(resDir)) {
      if (fn.startsWith("app.asar.pending_")) {
        try { fs.unlinkSync(path.join(resDir, fn)); } catch {}
      }
    }
  } catch {}
}

function scheduleUpdateCheck() {
  if (checkScheduled) return;
  checkScheduled = true;
  cleanupPendingAsars();
  if (readMeta().autoUpdate === false) return;
  setTimeout(async () => {
    try {
      await fetchStatusText();
    } catch {}
  }, 2500);
}

const PROMPT_STORAGE_KEYS = ["antigravity_ru_prompts_v3", "antigravity_ru_prompts_v2", "antigravity_ru_prompts"];

function resolveSharedPromptsPath() {
  return path.join(os.homedir(), ".gemini", "antigravity", "user_prompts.json");
}

function parsePromptArray(val) {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  return null;
}

function collectLegacyStoragePaths() {
  const candidates = [];
  const seen = new Set();
  const add = (p) => {
    if (!p) return;
    const norm = path.resolve(p);
    const key = process.platform === "win32" ? norm.toLowerCase() : norm;
    if (seen.has(key)) return;
    seen.add(key);
    try {
      if (fs.existsSync(norm)) candidates.push(norm);
    } catch {}
  };
  try { add(path.join(electron_1.app.getPath("userData"), "app_storage.json")); } catch {}
  try { add(path.join(electron_1.app.getPath("appData"), "Antigravity", "app_storage.json")); } catch {}
  try { add(path.join(electron_1.app.getPath("appData"), "antigravity", "app_storage.json")); } catch {}
  try {
    const geminiDir = path.join(os.homedir(), ".gemini");
    add(path.join(geminiDir, "antigravity", "app_storage.json"));
    if (fs.existsSync(geminiDir)) {
      for (const entry of fs.readdirSync(geminiDir)) {
        if (entry.toLowerCase().includes("antigravity")) {
          add(path.join(geminiDir, entry, "app_storage.json"));
        }
      }
    }
  } catch {}
  return candidates;
}

function mergePromptLists(lists) {
  const custom = [];
  const builtin = [];
  const seen = new Set();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item || typeof item !== "object") continue;
      const key = typeof item.id === "string" && item.id.trim()
        ? "id:" + item.id.trim()
        : "tc:" + String(item.title || "") + "\\0" + String(item.content || "");
      if (seen.has(key)) continue;
      seen.add(key);
      if (item.isBuiltin) builtin.push(item);
      else custom.push(item);
    }
  }
  return custom.concat(builtin);
}

function writeSharedPrompts(list) {
  if (!Array.isArray(list)) {
    return { ok: false, error: "Invalid prompt list" };
  }
  const filePath = resolveSharedPromptsPath();
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const data = JSON.stringify(list, null, 2) + "\\n";
  try {
    atomicWrite(filePath, data);
  } catch (e) {
    const code = e && e.code;
    if (code === "EPERM" || code === "EACCES" || code === "EBUSY") {
      fs.writeFileSync(filePath, data, "utf8");
    } else {
      throw e;
    }
  }
  try {
    for (const win of electron_1.BrowserWindow.getAllWindows()) {
      if (win && !win.isDestroyed() && win.webContents && !win.webContents.isDestroyed()) {
        win.webContents.send("i18n:prompts-changed", list);
      }
    }
  } catch {}
  return { ok: true };
}

function readSharedPrompts() {
  const filePath = resolveSharedPromptsPath();
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {}
  const collected = [];
  for (const storagePath of collectLegacyStoragePaths()) {
    try {
      const obj = JSON.parse(fs.readFileSync(storagePath, "utf8"));
      if (!obj || typeof obj !== "object") continue;
      for (const k of PROMPT_STORAGE_KEYS) {
        const arr = parsePromptArray(obj[k]);
        if (arr && arr.length > 0) collected.push(arr);
      }
    } catch {}
  }
  if (collected.length > 0) {
    const merged = mergePromptLists(collected);
    if (merged.length > 0) {
      try { writeSharedPrompts(merged); } catch {}
      return merged;
    }
  }
  return null;
}

function resolveSharedCollectionsPath() {
  return path.join(os.homedir(), ".gemini", "antigravity", "project_collections.json");
}

function readSharedCollections() {
  const filePath = resolveSharedCollectionsPath();
  try {
    if (!fs.existsSync(filePath)) return null;
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    if (parsed && typeof parsed === "object" && Array.isArray(parsed.collections) && parsed.assignments && typeof parsed.assignments === "object") {
      return {
        collections: parsed.collections,
        assignments: parsed.assignments,
        activeFilter: typeof parsed.activeFilter === "string" ? parsed.activeFilter : "all"
      };
    }
  } catch {}
  return null;
}

function writeSharedCollections(payload) {
  if (!payload || typeof payload !== "object" || !Array.isArray(payload.collections) || !payload.assignments || typeof payload.assignments !== "object") {
    return { ok: false, error: "Invalid collections payload" };
  }
  const normalized = {
    collections: payload.collections,
    assignments: payload.assignments,
    activeFilter: typeof payload.activeFilter === "string" ? payload.activeFilter : "all"
  };
  const filePath = resolveSharedCollectionsPath();
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const data = JSON.stringify(normalized, null, 2) + "\\n";
  try {
    atomicWrite(filePath, data);
  } catch (e) {
    const code = e && e.code;
    if (code === "EPERM" || code === "EACCES" || code === "EBUSY") {
      fs.writeFileSync(filePath, data, "utf8");
    } else {
      throw e;
    }
  }
  try {
    for (const win of electron_1.BrowserWindow.getAllWindows()) {
      if (win && !win.isDestroyed() && win.webContents && !win.webContents.isDestroyed()) {
        win.webContents.send("i18n:collections-changed", normalized);
      }
    }
  } catch {}
  return { ok: true };
}

const DEFAULT_RU_SETTINGS = {
  projectCollections: true,
  homeActivityCard: true,
  contextIndicator: true,
  quickPrompts: true,
  exportChat: true,
  pasteAsFile: true,
  largeFileAsPath: true,
  sidebarModeSplit: true,
  sidebarMode: "code",
  homeActivityCollapsed: false,
  homeActivityTab: "activity"
};

function resolveSharedSettingsPath() {
  return path.join(os.homedir(), ".gemini", "antigravity", "ru_settings.json");
}

function readSharedSettings() {
  const out = Object.assign({}, DEFAULT_RU_SETTINGS);
  try {
    const filePath = resolveSharedSettingsPath();
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
      if (parsed && typeof parsed === "object") {
        for (const k of Object.keys(DEFAULT_RU_SETTINGS)) {
          if (Object.prototype.hasOwnProperty.call(parsed, k)) {
            if (typeof DEFAULT_RU_SETTINGS[k] === "boolean") out[k] = !!parsed[k];
            else if (typeof parsed[k] === "string") out[k] = parsed[k];
          }
        }
      }
    }
  } catch {}
  return out;
}

function writeSharedSettings(patch) {
  const next = readSharedSettings();
  if (patch && typeof patch === "object") {
    for (const k of Object.keys(DEFAULT_RU_SETTINGS)) {
      if (Object.prototype.hasOwnProperty.call(patch, k)) {
        if (typeof DEFAULT_RU_SETTINGS[k] === "boolean") next[k] = !!patch[k];
        else if (typeof patch[k] === "string") next[k] = patch[k];
      }
    }
  }
  const filePath = resolveSharedSettingsPath();
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const data = JSON.stringify(next, null, 2) + "\\n";
  try {
    atomicWrite(filePath, data);
  } catch (e) {
    const code = e && e.code;
    if (code === "EPERM" || code === "EACCES" || code === "EBUSY") {
      fs.writeFileSync(filePath, data, "utf8");
    } else {
      throw e;
    }
  }
  try {
    for (const win of electron_1.BrowserWindow.getAllWindows()) {
      if (win && !win.isDestroyed() && win.webContents && !win.webContents.isDestroyed()) {
        win.webContents.send("i18n:settings-changed", next);
      }
    }
  } catch {}
  return { ok: true, settings: next };
}

const usageFileCache = new Map();

function formatLocalDateKey(isoStr) {
  const ts = Date.parse(isoStr);
  if (!Number.isFinite(ts)) return null;
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return { dateKey: y + "-" + m + "-" + day, year: String(y) };
}

function parseTranscriptStats(filePath, sig) {
  const cached = usageFileCache.get(filePath);
  if (cached && cached.sig === sig) return cached.stats;

  const byDay = {};
  const byModel = {};
  const byYearModel = {};
  let hasActivity = false;

  try {
    const raw = fs.readFileSync(filePath, "utf8");
    const lines = raw.split(/\\r?\\n/);
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      if (!ln || ln[0] !== "{") continue;
      let obj;
      try { obj = JSON.parse(ln); } catch { continue; }
      if (!obj || typeof obj !== "object") continue;
      const hasTokens = obj.type === "PLANNER_RESPONSE" || obj.input_tokens !== undefined || obj.output_tokens !== undefined;
      if (!hasTokens) continue;
      const dt = formatLocalDateKey(obj.created_at);
      if (!dt) continue;
      hasActivity = true;

      const inp = Number(obj.input_tokens) || 0;
      const out = Number(obj.output_tokens) || 0;
      const cache = Number(obj.cache_read_tokens) || 0;
      const total = inp + out + cache;
      const modelName = (typeof obj.model === "string" && obj.model.trim()) ? obj.model.trim() : "unknown";

      if (!byDay[dt.dateKey]) {
        byDay[dt.dateKey] = { tokens: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, calls: 0 };
      }
      const dRec = byDay[dt.dateKey];
      dRec.tokens += total;
      dRec.inputTokens += inp;
      dRec.outputTokens += out;
      dRec.cacheReadTokens += cache;
      dRec.calls += 1;

      if (!byModel[modelName]) {
        byModel[modelName] = { model: modelName, calls: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, totalTokens: 0 };
      }
      const mRec = byModel[modelName];
      mRec.calls += 1;
      mRec.inputTokens += inp;
      mRec.outputTokens += out;
      mRec.cacheReadTokens += cache;
      mRec.totalTokens += total;

      if (!byYearModel[dt.year]) byYearModel[dt.year] = {};
      if (!byYearModel[dt.year][modelName]) {
        byYearModel[dt.year][modelName] = { model: modelName, calls: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, totalTokens: 0 };
      }
      const ymRec = byYearModel[dt.year][modelName];
      ymRec.calls += 1;
      ymRec.inputTokens += inp;
      ymRec.outputTokens += out;
      ymRec.cacheReadTokens += cache;
      ymRec.totalTokens += total;
    }
  } catch {}

  const stats = { byDay, byModel, byYearModel, hasActivity };
  usageFileCache.set(filePath, { sig, stats });
  return stats;
}

function readUsageStats() {
  const agyRoot = path.join(os.homedir(), ".gemini", "antigravity");
  const brainDir = path.join(agyRoot, "brain");
  const byDay = {};
  const byModelMap = {};
  const byYearModelMap = {};
  const yearsSet = new Set();
  let totalTokens = 0;
  let totalCacheTokens = 0;
  let totalCalls = 0;
  let totalConvos = 0;
  let cacheSizeBytes = 0;

  try {
    if (fs.existsSync(brainDir)) {
      const entries = fs.readdirSync(brainDir, { withFileTypes: true });
      for (const ent of entries) {
        if (!ent || !ent.isDirectory()) continue;
        const tp = path.join(brainDir, ent.name, ".system_generated", "logs", "transcript.jsonl");
        let st;
        try {
          if (!fs.existsSync(tp)) continue;
          st = fs.statSync(tp);
          cacheSizeBytes += st.size || 0;
        } catch { continue; }
        const sig = String(st.mtimeMs) + ":" + String(st.size);
        const parsed = parseTranscriptStats(tp, sig);
        if (parsed.hasActivity) totalConvos += 1;

        for (const [dateKey, rec] of Object.entries(parsed.byDay)) {
          yearsSet.add(dateKey.slice(0, 4));
          if (!byDay[dateKey]) {
            byDay[dateKey] = { tokens: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, calls: 0 };
          }
          const dTarget = byDay[dateKey];
          dTarget.tokens += rec.tokens;
          dTarget.inputTokens += rec.inputTokens;
          dTarget.outputTokens += rec.outputTokens;
          dTarget.cacheReadTokens += rec.cacheReadTokens;
          dTarget.calls += rec.calls;
          totalTokens += rec.tokens;
          totalCacheTokens += rec.cacheReadTokens;
          totalCalls += rec.calls;
        }

        for (const [modelName, mRec] of Object.entries(parsed.byModel)) {
          if (!byModelMap[modelName]) {
            byModelMap[modelName] = { model: modelName, calls: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, totalTokens: 0 };
          }
          const t = byModelMap[modelName];
          t.calls += mRec.calls;
          t.inputTokens += mRec.inputTokens;
          t.outputTokens += mRec.outputTokens;
          t.cacheReadTokens += mRec.cacheReadTokens;
          t.totalTokens += mRec.totalTokens;
        }

        for (const [yr, mMap] of Object.entries(parsed.byYearModel)) {
          if (!byYearModelMap[yr]) byYearModelMap[yr] = {};
          for (const [modelName, mRec] of Object.entries(mMap)) {
            if (!byYearModelMap[yr][modelName]) {
              byYearModelMap[yr][modelName] = { model: modelName, calls: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, totalTokens: 0 };
            }
            const t = byYearModelMap[yr][modelName];
            t.calls += mRec.calls;
            t.inputTokens += mRec.inputTokens;
            t.outputTokens += mRec.outputTokens;
            t.cacheReadTokens += mRec.cacheReadTokens;
            t.totalTokens += mRec.totalTokens;
          }
        }
      }
    }
  } catch {}

  try {
    for (const sub of ["conversations", "conversations_archive"]) {
      const dir = path.join(agyRoot, sub);
      if (!fs.existsSync(dir)) continue;
      for (const fn of fs.readdirSync(dir)) {
        if (!fn.endsWith(".pb")) continue;
        try {
          const st = fs.statSync(path.join(dir, fn));
          cacheSizeBytes += st.size || 0;
          const dt = formatLocalDateKey(new Date(st.mtimeMs).toISOString());
          if (dt) {
            yearsSet.add(dt.year);
            if (!byDay[dt.dateKey]) {
              byDay[dt.dateKey] = { tokens: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, calls: 1 };
            } else if (byDay[dt.dateKey].calls === 0) {
              byDay[dt.dateKey].calls = 1;
            }
          }
        } catch {}
      }
    }
  } catch {}

  const byModel = Object.values(byModelMap).sort((a, b) => b.totalTokens - a.totalTokens);
  const byYearModel = {};
  for (const [yr, mMap] of Object.entries(byYearModelMap)) {
    byYearModel[yr] = Object.values(mMap).sort((a, b) => b.totalTokens - a.totalTokens);
  }
  const curYear = String(new Date().getFullYear());
  yearsSet.add(curYear);
  const years = Array.from(yearsSet).sort((a, b) => b.localeCompare(a));

  return {
    byDay,
    byModel,
    byYearModel,
    years,
    totalTokens,
    totalCacheTokens,
    totalCalls,
    totalConvos,
    cacheSizeBytes
  };
}

function registerIpcHandlers() {
  if (ipcRegistered) return;
  ipcRegistered = true;
  const ipc = electron_1.ipcMain;
  if (!ipc || typeof ipc.handle !== "function") return;

  ipc.handle("i18n:get-state", () => {
    const meta = readMeta();
    const appVer = (electron_1.app.getVersion && electron_1.app.getVersion()) || meta.version || "2.37.0";
    return {
      lang: meta.lang || "ru",
      version: meta.version || appVer,
      revision: meta.revision || 1,
      autoUpdate: meta.autoUpdate !== false,
      appVersion: appVer,
      langs: LANG_LIST,
      canRestore: process.platform !== "darwin" && hasBackup(),
      coreManager: i18nCore.getSection("manager"),
      updateInfo: lastUpdateStatus,
      releaseUrl: buildReleaseUrl(meta.version || appVer)
    };
  });

  ipc.handle("i18n:set-auto-update", (_event, enabled) => {
    const metaPath = path.join(i18nCore.resolveBundleDir(), "meta.json");
    const meta = readMeta();
    meta.autoUpdate = !!enabled;
    atomicWrite(metaPath, JSON.stringify(meta, null, 2));
    return { ok: true, autoUpdate: meta.autoUpdate };
  });

  ipc.handle("i18n:check-updates", async () => {
    try {
      const st = await fetchStatusText();
      return {
        ok: true,
        text: st.text,
        update: !!st.update,
        latestVersion: st.latestVersion,
        latestRevision: st.latestRevision,
        releaseUrl: st.releaseUrl
      };
    } catch {
      return { ok: false, error: i18nCore.t("manager", "statusOffline", "Could not check updates on GitHub.") };
    }
  });

  ipc.handle("i18n:open-release", (_event, targetUrl) => {
    const safeUrl = (typeof targetUrl === "string" && targetUrl.startsWith(RELEASE_BASE))
      ? targetUrl
      : (RELEASE_BASE + "/latest");
    try {
      void electron_1.shell.openExternal(safeUrl);
      return { ok: true, url: safeUrl };
    } catch (e) {
      return { ok: false, error: (e && e.message) || String(e) };
    }
  });

  ipc.handle("i18n:apply-lang", async (_event, targetLang) => {
    try {
      const meta = readMeta();
      const chosen = LANG_LIST.some((l) => l.code === targetLang) ? targetLang : meta.lang;
      if (!lastRemoteInfo) {
        try { lastRemoteInfo = JSON.parse(await fetchText(RAW_BASE + "/versions.json")); } catch {}
      }
      await applyLanguageOrUpdate(chosen, lastRemoteInfo);
      return { ok: true };
    } catch (e) {
      const msg = (e && e.code === "EACCES") || (e && e.code === "EPERM")
        ? i18nCore.t("manager", "errNoWrite", "No write permission to app folder.")
        : (e && e.message) || String(e);
      return { ok: false, error: msg };
    }
  });

  ipc.handle("i18n:restore", () => {
    try {
      restoreOriginalEnglish();
      return { ok: true };
    } catch (e) {
      const msg = (e && e.code === "EACCES") || (e && e.code === "EPERM")
        ? i18nCore.t("manager", "errNoWrite", "No write permission to app folder.")
        : (e && e.message) || String(e);
      return { ok: false, error: msg };
    }
  });

  ipc.handle("i18n:open-manager", () => {
    openManagerWindow();
    return { ok: true };
  });

  ipc.handle("i18n:get-prompts", () => {
    try {
      return readSharedPrompts();
    } catch {
      return null;
    }
  });

  ipc.handle("i18n:save-prompts", (_event, list) => {
    try {
      return writeSharedPrompts(list);
    } catch (e) {
      return { ok: false, error: (e && e.message) || String(e) };
    }
  });

  ipc.handle("i18n:get-collections", () => {
    try {
      return readSharedCollections();
    } catch {
      return null;
    }
  });

  ipc.handle("i18n:save-collections", (_event, payload) => {
    try {
      return writeSharedCollections(payload);
    } catch (e) {
      return { ok: false, error: (e && e.message) || String(e) };
    }
  });

  ipc.handle("i18n:get-settings", () => {
    try {
      return readSharedSettings();
    } catch {
      return Object.assign({}, DEFAULT_RU_SETTINGS);
    }
  });

  ipc.handle("i18n:save-settings", (_event, patch) => {
    try {
      return writeSharedSettings(patch);
    } catch (e) {
      return { ok: false, error: (e && e.message) || String(e) };
    }
  });

  ipc.handle("i18n:get-usage-stats", () => {
    try {
      return readUsageStats();
    } catch {
      return { byDay: {}, byModel: [], byYearModel: {}, years: [String(new Date().getFullYear())], totalTokens: 0, totalCacheTokens: 0, totalCalls: 0, totalConvos: 0 };
    }
  });
}
`;

function ensureRequire(code, relImport) {
  const stmt = `const __i18nCore = require('${relImport}');`;
  if (code.includes(stmt)) return code;
  const anchor = 'const electron_1 = require("electron");';
  const anchorSingle = "const electron_1 = require('electron');";
  if (code.includes(anchor)) return code.replace(anchor, `${anchor}\n${stmt}`);
  if (code.includes(anchorSingle)) return code.replace(anchorSingle, `${anchorSingle}\n${stmt}`);
  const strict = '"use strict";';
  if (code.includes(strict)) return code.replace(strict, `${strict}\n${stmt}`);
  return `${stmt}\n${code}`;
}

function patchExtractedAsar(extractedDir) {
  if (!fs.existsSync(extractedDir)) {
    console.error(`[-] Ошибка: каталог не найден: ${extractedDir}`);
    process.exit(1);
  }

  console.log(`[*] Применение универсальных патчей к ядру Antigravity 2.0: ${extractedDir}`);

  // 0. dist/i18nCore.js и dist/i18nManager.js
  fs.writeFileSync(path.join(extractedDir, 'dist/i18nCore.js'), I18N_CORE_SOURCE, 'utf8');
  fs.writeFileSync(path.join(extractedDir, 'dist/i18nManager.js'), I18N_MANAGER_SOURCE, 'utf8');
  console.log('[+] dist/i18nCore.js и dist/i18nManager.js созданы');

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

  // 2. menu.js: рекурсивный перевод нативного меню Electron + пункт «Локализация и обновления…»
  const menuPath = path.join(extractedDir, 'dist/menu.js');
  if (fs.existsSync(menuPath)) {
    let menu = ensureRequire(fs.readFileSync(menuPath, 'utf8'), './i18nCore');
    menu = menu.replace("label: 'New Window'", "label: __i18nCore.t('menu', 'newWindow', 'New Window')");
    menu = menu.replace("label: 'Docs'", "label: __i18nCore.t('menu', 'docs', 'Docs')");
    menu = menu.replace("label: 'Connect to WSL'", "label: __i18nCore.t('menu', 'connectToWsl', 'Connect to WSL')");
    menu = menu.replace("label: 'Reopen Locally'", "label: __i18nCore.t('menu', 'reopenLocally', 'Reopen Locally')");
    menu = menu.replace(
      'const submenuItem = appMenu.items.find((item) => item.label === submenuLabel);',
      "const __trMenuLabel = (__i18nCore.getSection('menu').items || {})[submenuLabel];\n    const submenuItem = appMenu.items.find((item) => item.label === submenuLabel || (__trMenuLabel && item.label === __trMenuLabel));"
    );

    const menuHook26 = '(0, debugConsole_1.configureDebugConsoleMenu)(menu);';
    const menuHook25 = 'hideDevTools(menu);';
    const activeHook = menu.includes(menuHook26) ? menuHook26 : (menu.includes(menuHook25) ? menuHook25 : null);

    if (activeHook && !menu.includes('translateMenuItems')) {
      const menuRepl = `addItemToSubmenu(menu, 'Help', 1, new electron_1.MenuItem({
        id: 'agy-localization-manager',
        label: __i18nCore.t('menu', 'localizationManager', 'Localization & Updates…'),
        click: () => {
            try { require('./i18nManager').openManagerWindow(); } catch (err) { console.error(err); }
        },
    }));
    ${activeHook}
    const __menuSec = __i18nCore.getSection('menu');
    const MENU_TRANSLATIONS = (__menuSec && __menuSec.items) ? __menuSec.items : {};
    const ROLE_TRANSLATIONS = (__menuSec && __menuSec.roles) ? __menuSec.roles : {};
    const __appName = electron_1.app.getName();
    function translateMenuItems(items) {
        if (!items) return;
        items.forEach(item => {
            const role = item.role ? item.role.toLowerCase() : '';
            if (role && ROLE_TRANSLATIONS[role]) {
                item.label = String(ROLE_TRANSLATIONS[role]).split('{appName}').join(__appName);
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
    let tray = ensureRequire(fs.readFileSync(trayPath, 'utf8'), './i18nCore');
    const trayTarget = "' running'";
    if (tray.includes(trayTarget) && !tray.includes("__i18nCore.t('tray'")) {
      const lineStart = tray.lastIndexOf('(count > 0', tray.indexOf(trayTarget));
      const lineEnd = tray.indexOf("' running'", lineStart) + "' running'".length;
      if (lineStart !== -1 && lineEnd !== -1) {
        const expr = "(count > 0 ? __i18nCore.t('tray', 'runningAgents', count + ' agent' + (count === 1 ? '' : 's') + ' running', { count }) : __i18nCore.t('tray', 'noAgentsRunning', 'No agents running'))";
        tray = tray.slice(0, lineStart) + expr + tray.slice(lineEnd);
        fs.writeFileSync(trayPath, tray, 'utf8');
        console.log('[+] dist/tray.js успешно пропатчен');
      }
    }
  }

  // 4. main.js: диалоги выхода, Dock-меню macOS и фоновая проверка обновлений локализации
  const mainPath = path.join(extractedDir, 'dist/main.js');
  if (fs.existsSync(mainPath)) {
    let main = ensureRequire(fs.readFileSync(mainPath, 'utf8'), './i18nCore');
    main = main.replace("label: 'New Window'", "label: __i18nCore.t('main', 'newWindow', 'New Window')");
    main = main.replace("label: 'No agents running'", "label: __i18nCore.t('main', 'noAgentsRunning', 'No agents running')");
    main = main.replace(
      "label: `Open ${electron_1.app.getName()}`",
      "label: __i18nCore.t('main', 'openApp', `Open ${electron_1.app.getName()}`, { appName: electron_1.app.getName() })"
    );
    main = main.replace("label: 'Quit'", "label: __i18nCore.t('main', 'quit', 'Quit')");
    main = main.replace(
      "buttons: ['Cancel', 'Quit']",
      "buttons: [__i18nCore.t('main', 'cancel', 'Cancel'), __i18nCore.t('main', 'quit', 'Quit')]"
    );
    main = main.replace("title: 'Confirm Quit'", "title: __i18nCore.t('main', 'confirmQuitTitle', 'Confirm Quit')");
    main = main.replace("message: 'Are you sure you want to quit?'", "message: __i18nCore.t('main', 'confirmQuitMessage', 'Are you sure you want to quit?')");
    main = main.replace("detail: 'All running agents will be stopped.'", "detail: __i18nCore.t('main', 'confirmQuitDetailAll', 'All running agents will be stopped.')");
    main = main.replace("detail: 'There may be agents or background tasks running.'", "detail: __i18nCore.t('main', 'confirmQuitDetail', 'There may be agents or background tasks running.')");
    main = main.replace(
      '(0, menu_1.setupApplicationMenu)(url);',
      '(0, menu_1.setupApplicationMenu)(url);\n        try { require("./i18nManager").registerIpcHandlers(); require("./i18nManager").scheduleUpdateCheck(); } catch {}'
    );
    if (main.includes('scheduleUpdateCheck();') && !main.includes('registerIpcHandlers();')) {
      main = main.replace(
        'require("./i18nManager").scheduleUpdateCheck();',
        'require("./i18nManager").registerIpcHandlers(); require("./i18nManager").scheduleUpdateCheck();'
      );
    }
    fs.writeFileSync(mainPath, main, 'utf8');
    console.log('[+] dist/main.js успешно пропатчен');
  }

  // 4b. preload.js: проброс API локализации в renderer (window.antigravityI18n)
  const preloadPath = path.join(extractedDir, 'dist/preload.js');
  if (fs.existsSync(preloadPath)) {
    let pl = fs.readFileSync(preloadPath, 'utf8');
    const plAnchor = "electron_1.contextBridge.exposeInMainWorld('extensions', extensionsAPI);";
    if (pl.includes(plAnchor) && !pl.includes('antigravityI18n')) {
      const bridgeCode = `${plAnchor}
electron_1.contextBridge.exposeInMainWorld('antigravityI18n', {
    getState: () => electron_1.ipcRenderer.invoke('i18n:get-state'),
    setAutoUpdate: (enabled) => electron_1.ipcRenderer.invoke('i18n:set-auto-update', !!enabled),
    checkUpdates: () => electron_1.ipcRenderer.invoke('i18n:check-updates'),
    applyLang: (lang) => electron_1.ipcRenderer.invoke('i18n:apply-lang', lang),
    restore: () => electron_1.ipcRenderer.invoke('i18n:restore'),
    openManager: () => electron_1.ipcRenderer.invoke('i18n:open-manager'),
    getPrompts: () => electron_1.ipcRenderer.invoke('i18n:get-prompts'),
    savePrompts: (list) => electron_1.ipcRenderer.invoke('i18n:save-prompts', list),
    onPromptsChanged: (cb) => {
        const handler = (_e, list) => { try { cb(list); } catch {} };
        electron_1.ipcRenderer.on('i18n:prompts-changed', handler);
        return () => electron_1.ipcRenderer.removeListener('i18n:prompts-changed', handler);
    },
    getCollections: () => electron_1.ipcRenderer.invoke('i18n:get-collections'),
    saveCollections: (payload) => electron_1.ipcRenderer.invoke('i18n:save-collections', payload),
    onCollectionsChanged: (cb) => {
        const handler = (_e, payload) => { try { cb(payload); } catch {} };
        electron_1.ipcRenderer.on('i18n:collections-changed', handler);
        return () => electron_1.ipcRenderer.removeListener('i18n:collections-changed', handler);
    },
    getSettings: () => electron_1.ipcRenderer.invoke('i18n:get-settings'),
    saveSettings: (patch) => electron_1.ipcRenderer.invoke('i18n:save-settings', patch),
    onSettingsChanged: (cb) => {
        const handler = (_e, st) => { try { cb(st); } catch {} };
        electron_1.ipcRenderer.on('i18n:settings-changed', handler);
        return () => electron_1.ipcRenderer.removeListener('i18n:settings-changed', handler);
    },
    getUsageStats: () => electron_1.ipcRenderer.invoke('i18n:get-usage-stats'),
    openRelease: (url) => electron_1.ipcRenderer.invoke('i18n:open-release', url),
    onUpdateStatus: (cb) => {
        const handler = (_e, st) => { try { cb(st); } catch {} };
        electron_1.ipcRenderer.on('i18n:update-status', handler);
        return () => electron_1.ipcRenderer.removeListener('i18n:update-status', handler);
    },
});`;
      pl = pl.replace(plAnchor, bridgeCode);
      fs.writeFileSync(preloadPath, pl, 'utf8');
      console.log('[+] dist/preload.js успешно пропатчен');
    }
  }

  // 5. updater.js: отключение фонового автообновления и перевод меню/диалогов
  const updaterPath = path.join(extractedDir, 'dist/updater.js');
  if (fs.existsSync(updaterPath)) {
    let upd = ensureRequire(fs.readFileSync(updaterPath, 'utf8'), './i18nCore');
    const updFn = 'function checkForUpdates(isManual = false) {';
    if (upd.includes(updFn) && !upd.includes('if (!isManual) return;')) {
      upd = upd.replace(updFn, 'function checkForUpdates(isManual = false) {\n    if (!isManual) return;');
    }
    upd = upd.replace('MenuUpdateStep["CheckForUpdates"] = "Check for Updates";', 'MenuUpdateStep["CheckForUpdates"] = __i18nCore.t("updater", "checkForUpdates", "Check for Updates");');
    upd = upd.replace('MenuUpdateStep["CheckingForUpdates"] = "Checking for Updates...";', 'MenuUpdateStep["CheckingForUpdates"] = __i18nCore.t("updater", "checkingForUpdates", "Checking for Updates...");');
    upd = upd.replace('MenuUpdateStep["DownloadingUpdate"] = "Downloading Update...";', 'MenuUpdateStep["DownloadingUpdate"] = __i18nCore.t("updater", "downloadingUpdate", "Downloading Update...");');
    upd = upd.replace('MenuUpdateStep["RestartToUpdate"] = "Restart to Update";', 'MenuUpdateStep["RestartToUpdate"] = __i18nCore.t("updater", "restartToUpdate", "Restart to Update");');
    upd = upd.replace("title: 'Check for Updates',", "title: __i18nCore.t('updater', 'dialogTitle', 'Check for Updates'),");
    upd = upd.replace("message: 'No updates available',", "message: __i18nCore.t('updater', 'noUpdatesMessage', 'No updates available'),");
    const quitFn = 'async function quitAndInstall(isSilent = false) {';
    if (upd.includes(quitFn) && !upd.includes('-WaitUpdate')) {
      const hookCode = `${quitFn}
    try {
        const __fs = require("fs");
        const __os = require("os");
        const __path = require("path");
        const __cp = require("child_process");
        if (process.platform === "win32") {
            const vbs = __path.join(process.env.LOCALAPPDATA || "", "antigravity-ru", "launcher.vbs");
            if (__fs.existsSync(vbs)) {
                __cp.spawn("wscript.exe", [vbs, "-WaitUpdate", "-AppDir", __path.dirname(process.execPath)], {
                    detached: true,
                    stdio: "ignore",
                    windowsHide: true
                }).unref();
            }
        } else if (process.platform === "darwin") {
            const sh = __path.join(__os.homedir(), "Library", "Application Support", "antigravity-ru", "launcher.sh");
            const idxApp = process.execPath.indexOf(".app");
            const appBundle = idxApp !== -1 ? process.execPath.slice(0, idxApp + 4) : "";
            if (__fs.existsSync(sh) && appBundle) {
                __cp.spawn("/bin/bash", [sh, "--wait-update", appBundle], {
                    detached: true,
                    stdio: "ignore"
                }).unref();
            }
        } else if (process.platform === "linux") {
            const xdgData = process.env.XDG_DATA_HOME || __path.join(__os.homedir(), ".local", "share");
            const sh = __path.join(xdgData, "antigravity-ru", "launcher.sh");
            if (__fs.existsSync(sh)) {
                __cp.spawn("/bin/bash", [sh, "--wait-update", __path.dirname(process.execPath)], {
                    detached: true,
                    stdio: "ignore"
                }).unref();
            }
        }
    } catch {}`;
      upd = upd.replace(quitFn, hookCode);
    }
    fs.writeFileSync(updaterPath, upd, 'utf8');
    console.log('[+] dist/updater.js успешно пропатчен');
  }

  // 6. loadingOverlay.js: экран предзагрузки
  const overlayPath = path.join(extractedDir, 'dist/loadingOverlay.js');
  if (fs.existsSync(overlayPath)) {
    let overlay = ensureRequire(fs.readFileSync(overlayPath, 'utf8'), './i18nCore');
    if (!overlay.includes("t('overlay'")) {
      overlay = overlay
        .replace("minimize: 'Minimize'", "minimize: __i18nCore.escapeHtml(__i18nCore.t('overlay', 'minimize', 'Minimize'))")
        .replace("maximize: 'Maximize'", "maximize: __i18nCore.escapeHtml(__i18nCore.t('overlay', 'maximize', 'Maximize'))")
        .replace("close: 'Close'", "close: __i18nCore.escapeHtml(__i18nCore.t('overlay', 'close', 'Close'))");
      if (overlay.includes('Loading Antigravity...')) {
        overlay = overlay.replace(
          'Loading Antigravity...',
          "${__i18nCore.escapeHtml(__i18nCore.t('overlay', 'loadingText', 'Loading Antigravity...'))}"
        );
      } else {
        const svgIdx = overlay.lastIndexOf('</svg>');
        if (svgIdx !== -1) {
          overlay = overlay.slice(0, svgIdx + 6)
            + "\n  <div style=\"margin-top: 16px; font-size: 13px; font-family: system-ui, sans-serif; opacity: 0.7;\">${__i18nCore.escapeHtml(__i18nCore.t('overlay', 'loadingText', 'Loading Antigravity...'))}</div>"
            + overlay.slice(svgIdx + 6);
        }
      }
      fs.writeFileSync(overlayPath, overlay, 'utf8');
    }
    console.log('[+] dist/loadingOverlay.js успешно пропатчен');
  }

  // 7. wizardHtml.js: мастер первоначальной настройки
  const wizPath = path.join(extractedDir, 'dist/ideInstall/wizardHtml.js');
  if (fs.existsSync(wizPath)) {
    let wiz = ensureRequire(fs.readFileSync(wizPath, 'utf8'), '../i18nCore');
    if (!wiz.includes("t('wizard'")) {
      wiz = wiz.replace('Install Antigravity', "${__i18nCore.escapeHtml(__i18nCore.t('wizard', 'installTitle', 'Install Antigravity'))}");
      wiz = wiz.replace('Installing...', "${__i18nCore.escapeHtml(__i18nCore.t('wizard', 'installing', 'Installing...'))}");
      wiz = wiz.replace('Installation complete', "${__i18nCore.escapeHtml(__i18nCore.t('wizard', 'installComplete', 'Installation complete'))}");
      wiz = wiz.replace('<title>Welcome to Antigravity</title>', "<title>${__i18nCore.escapeHtml(__i18nCore.t('wizard', 'title', 'Welcome to Antigravity'))}</title>");
      wiz = wiz.replace('Setting up…', "${__i18nCore.escapeHtml(__i18nCore.t('wizard', 'settingUp', 'Setting up…'))}");
      wiz = wiz.replace('<h1>Welcome to the new Antigravity!</h1>', "<h1>${__i18nCore.escapeHtml(__i18nCore.t('wizard', 'heading', 'Welcome to the new Antigravity!'))}</h1>");
      wiz = wiz.replace(
        "Antigravity has been redesigned to put agents first with new capabilities. If you'd still like a code editor, you can download it as a separate app named <b>Antigravity IDE</b>.",
        "${__i18nCore.escapeWizardDescription(__i18nCore.t('wizard', 'description', \"Antigravity has been redesigned to put agents first with new capabilities. If you'd still like a code editor, you can download it as a separate app named <b>Antigravity IDE</b>.\"))}"
      );
      wiz = wiz.replace('<span>Download the Antigravity IDE</span>', "<span>${__i18nCore.escapeHtml(__i18nCore.t('wizard', 'downloadIde', 'Download the Antigravity IDE'))}</span>");
      wiz = wiz.replace('Explore the new Antigravity', "${__i18nCore.escapeHtml(__i18nCore.t('wizard', 'explore', 'Explore the new Antigravity'))}");
      fs.writeFileSync(wizPath, wiz, 'utf8');
    }
    console.log('[+] dist/ideInstall/wizardHtml.js успешно пропатчен');
  }

  console.log('[✓] Все универсальные патчи успешно применены!');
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
