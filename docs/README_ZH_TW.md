<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity RU — Open Source Localizer" width="100%">

<br><br>

# 🌍 Antigravity 2 多語言在地化工具

**一行指令為 Windows、macOS（Intel 與 Apple Silicon）及 Linux（x64 與 arm64）上的 Google Antigravity 2 提供 13 種語言完整在地化。**

*一次安裝即可 — 翻譯會在 IDE 內自動更新，12 種語言一鍵切換，IDE 更新也會自動偵測。*

[English](../README.md) · [Русский](README_RU.md) · [简体中文](README_ZH_CN.md) · **繁體中文** · [Українська](README_UK.md) · [Беларуская](README_BE.md) · [Español](README_ES.md) · [Português](README_PT_BR.md) · [Deutsch](README_DE.md) · [Français](README_FR.md) · [日本語](README_JA.md) · [한국어](README_KO.md) · [Türkçe](README_TR.md) · [Polski](README_PL.md)

<br>

[![Antigravity](https://img.shields.io/badge/Antigravity-2.37.0-6366f1?style=for-the-badge&logo=google&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![Languages](https://img.shields.io/badge/Languages-13%20(Auto--Detect)-10b981?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru)
[![Platform](https://img.shields.io/badge/Windows%20%7C%20macOS%20%7C%20Linux-0078D6?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![License](https://img.shields.io/badge/MIT-License-f59e0b?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru/blob/main/LICENSE)

[![Telegram](https://img.shields.io/badge/Telegram-Support%20%26%20Bugs-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/spididyanty)
[![Donate](https://img.shields.io/badge/Support-Donate-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](#support)

</div>

---

<details>
<summary><b>支援版本、語言與相容模式</b></summary>
<br>

支援版本：`2.37.0`、`2.36.0`、`2.35.0`、`2.34.0`、`2.33.0`、`2.32.1`、`2.31.2`、`2.31.0`、`2.29.1`、`2.29.0`、`2.28.0`、`2.26.0`、`2.25.0`。

自 `2.37.0` 起支援 **13 種語言**（`ru`、`zh-CN`、`zh-TW`、`uk`、`es`、`pt-BR`、`de`、`fr`、`ja`、`ko`、`tr`、`pl`），具備自動系統語言偵測與互動式選單（亦可指定 `--lang <代碼>` / `-Lang <代碼>`）。僅下載核心引擎與所選語言。`2.37.0` 以下版本僅支援 `ru`。

若您的 Antigravity 版本高於上述最新版本，請加上 `-Force` / `--force` 安裝最新套件（`2.37.0`，新介面元素可能僅部分翻譯）：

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
<summary><b>內建增強功能（不僅止於翻譯）</b></summary>
<br>

- **內建語言與更新管理員** — 透過 `說明 → 在地化與更新…`（Windows/Linux）一鍵切換 13 種語言、檢查 GitHub 更新或還原英文原版。
- **更新復原小幫手** — 位於應用程式資料夾外的輕量啟動程式：啟動時偵測 IDE 更新是否覆寫在地化，並提供一鍵更新、相容模式沿用或啟動英文原版。
- **釘選專案** — 透過 `⋮` 或右鍵選單將重要資料夾固定至獨立的「已釘選專案」區塊（`2.32.1+`）。
- **彩色上下文標籤** — 在對話與「新增上下文」選單中為 `@` 與 `/` 標籤加上色彩區分（`2.28.0+`）。
- **我的提示詞** — 自訂設定中的內建提示詞管理員與對話輸入框快捷插入按鈕（`2.33.0+`）。

</details>

<details>
<summary><b>發現錯誤或未翻譯字串？</b></summary>
<br>

請至 **[GitHub 建立 Issue](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)**，或將截圖傳送至 Telegram 群組 **[t.me/spididyanty](https://t.me/spididyanty)**。

</details>

---

## 快速安裝

<details>
<summary><b>Windows (PowerShell)</b></summary>
<br>

```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

互動式選單可讓您確認安裝、在 13 種語言間切換或還原原始檔案。直接指定語言：`-Lang zh-TW`。

</details>

<details>
<summary><b>macOS (Intel <code>x86_64</code> & Apple Silicon <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

安裝期間 macOS 可能會詢問 Terminal 是否可控制其他應用程式——請允許權限。若系統阻擋修改應用程式，請開啟 **系統設定 → 隱私權與安全性 → App 管理** 並啟用 Terminal。

安裝程式可能會要求輸入 Mac 管理者密碼以執行 `sudo`（輸入字元不會顯示）。

</details>

<details>
<summary><b>Linux (<code>x64</code> & <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

支援來自 [antigravity.google/download](https://antigravity.google/download) 的官方 `.tar.gz` 壓縮檔。若解壓至自訂資料夾，請明確指定路徑：`... | bash -s -- --app-dir /path/to/Antigravity-x64`（不支援唯讀的 Snap/Flatpak 套件）。

</details>

<details>
<summary><b>透過 Antigravity AI 代理程式安裝（自動安裝提示詞）</b></summary>
<br>

將下列提示詞貼到 Antigravity 代理程式對話中，讓其自動完成在地化安裝：

```text
Install the Antigravity 2 localization from https://github.com/SPIDIKSY/antigravity-ru for my OS and system language:
- On Windows, run: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- On Linux, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Report the output and let me know when I can restart Antigravity.
```

</details>

<br>

安裝程式在套用修補前會自動備份原始檔案，完全不會更動您的專案、對話紀錄、API 金鑰與 Google 帳號。

---

## 畫面截圖

<div align="center">

### 主視窗
<img src="../screenshots/main-window.png" alt="Main Window" width="90%">

<br><br>

### 設定
<img src="../screenshots/settings-general.png" alt="Settings" width="90%">

<br><br>

### 自訂項目與市集
<img src="../screenshots/customizations.png" alt="Customizations & Marketplace" width="90%">

</div>

---

## 已在地化項目

| 區域 | 說明 |
| :--- | :--- |
| **設定** | 一般、應用程式、外觀、模型、專案設定、瀏覽器。 |
| **對話與代理程式** | 對話選單、程式碼檢閱、代理提問、步驟摘要、計時、代理計畫。 |
| **擴充功能與指令** | 市集、外掛程式說明、篩選器、斜線指令、專案選單、上下文標籤。 |
| **安全性與 Git** | 權限預設集、存取控制、MCP、Token 用量、Git 分支與變更。 |
| **系統選單** | 應用程式選單列、系統匣 / Dock、啟動載入畫面、離開確認視窗與背景自動更新防護。 |

---

## 移除與更新

### 還原英文原版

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

### 自動更新與復原的運作方式

當翻譯更新或 Antigravity 推出新版本時，不需要每次重新執行安裝指令：

- **自動更新翻譯與切換語言（IDE 內部）：** Antigravity 啟動後，內建模組會檢查 GitHub（`versions.json`）。若有新版翻譯或修正，IDE 內會顯示更新視窗；亦可隨時透過 `說明 → 在地化與更新…`（Windows/Linux）一鍵切換 13 種語言或還原英文原版。
- **Antigravity 主程式更新防護：** 在地化啟用時會停用背景靜默更新。若您手動更新 Antigravity 覆寫了 `app.asar`，位於使用者資料夾的輕量啟動小幫手會在啟動時偵測到，並提供一鍵更新、相容模式沿用或開啟英文原版（翻譯正常時小幫手會在毫秒內結束並直接啟動 Antigravity）。
- **安全驗證與備份：** 所有下載檔案寫入前都會通過語法驗證，原版 `app.asar` 備份永遠完整保留。

<details>
<summary><b>手動 Git 安裝與修補結構</b></summary>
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

核心修補模組位於 `scripts/patch.js` (`scripts/verify.js`, `scripts/build-release.js`)（`dist/i18nCore.js`、`dist/i18nManager.js`、`dist/languageServer.js`、`dist/menu.js`、`dist/tray.js`、`dist/main.js`、`dist/updater.js`、`dist/loadingOverlay.js`、`dist/ideInstall/wizardHtml.js`），Web 引擎位於 `resources/<ver>/web_bundle_ru/`，語言套件位於 `langs/<code>/`。

</details>

<details>
<summary><b>常見問題 (FAQ)</b></summary>
<br>

- **會遺失專案、對話或帳號嗎？** 不會 — 使用者資料、歷史紀錄與工作階段皆不受影響。
- **這會繞過地區限制嗎？** 不會，本專案僅提供介面語言在地化。

</details>

---

<a id="support"></a>
## 贊助專案

<div align="center">

[![Tribute Telegram](https://img.shields.io/badge/Tribute-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tribute/app?startapp=dVri)
[![Tribute Browser](https://img.shields.io/badge/Tribute-Browser-10b981?style=for-the-badge&logo=heart&logoColor=white)](https://web.tribute.tg/d/Vri)
[![daLink](https://img.shields.io/badge/daLink-Support-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](https://dalink.to/spidiksy)

<br>

<a href="https://dalink.to/spidiksy">
  <img src="../screenshots/donate-qr.png" alt="Support on daLink QR Code" width="220">
</a>

</div>
