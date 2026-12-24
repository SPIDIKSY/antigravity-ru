<div align="center">

<img src="screenshots/banner.jpg" alt="Antigravity 2 — Language Unlocker & Mods" width="100%">

<br><br>

# 🌍 Antigravity 2 — Language Unlocker & Mods

**We don't translate Antigravity's web UI anymore — we unlock Google's own built-in translations (29 languages + English) + localize the Electron shell + add desktop mods for Windows, macOS, and Linux in one command.**

**English** · [Русский](docs/README_RU.md) · [简体中文](docs/README_ZH_CN.md) · [繁體中文](docs/README_ZH_TW.md) · [Українська](docs/README_UK.md) · [Беларуская](docs/README_BE.md) · [Español](docs/README_ES.md) · [Português](docs/README_PT_BR.md) · [Deutsch](docs/README_DE.md) · [Français](docs/README_FR.md) · [日本語](docs/README_JA.md) · [한국어](docs/README_KO.md) · [Türkçe](docs/README_TR.md) · [Polski](docs/README_PL.md)

<br>

[![Antigravity](https://img.shields.io/badge/Antigravity-2.43.1-6366f1?style=for-the-badge&logo=google&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![Languages](https://img.shields.io/badge/Languages-18%20(Auto--Detect)-10b981?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru)
[![Platform](https://img.shields.io/badge/Windows%20%7C%20macOS%20%7C%20Linux-0078D6?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![License](https://img.shields.io/badge/MIT-License-f59e0b?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru/blob/main/LICENSE)

[![Telegram](https://img.shields.io/badge/Telegram-Support%20%26%20Bugs-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/spididyanty)
[![Donate](https://img.shields.io/badge/Support-Donate-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](#support)

</div>

---

## How It Works

| Antigravity Version | What This Pack Does | Languages |
| :--- | :--- | :--- |
| **`2.41.1+`** *(Current)* | **Does not replace Google's web translations — unlocks Google's server-gated `enable-i18n` flag** (29 built-in translated languages + English = 30 locales inside Antigravity; on `2.43.1` Google started rolling it out server-side while keeping it `!1` in code). Keeps custom DOM translation only for `be` (and `uk`/`pl` on `2.41.1–2.42.0`), translates the Electron shell (menus, tray, dialogs), translates Marketplace/local plugin descriptions (`ru`), and adds all extra mods. | **29 built-in** (+ `en`, 30 locales total); **18 in menu** (`17` built-in incl. `uk`/`pl` + `be`) |
| **`2.37.0–2.40.0`** | Installs our full custom UI + Electron translation and all extra mods. | **13 languages** (`ru`, `zh-CN`, `zh-TW`, `uk`, `be`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`) |
| **`2.25.0–2.36.0`** | Legacy custom UI + Electron translation. | **1 language** (`ru`) |

---

## Quick Install

**Windows (PowerShell):**
```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

**macOS (Intel `x86_64` & Apple Silicon `arm64`, Terminal):**
```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

**Linux (`x64` & `arm64`, Terminal):**
```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

> Auto-detects your OS language and Antigravity version, backs up original `app.asar`, and never touches your projects, chats, API keys, or Google account. Pass `-Lang <code>` / `--lang <code>` (e.g. `-Lang ru` or `--lang zh-CN`) to force a specific language.

---

## Extra Features (Included Beyond Language)

| Feature | What It Adds |
| :--- | :--- |
| **In-App Language & Update Manager** | Switch among all 18 languages, toggle individual mods (`~/.gemini/antigravity/ru_settings.json`), check pack updates, or restore original English in 1 click via `Help → Language & Updates…`. |
| **Update Recovery Helper** | Lightweight launcher outside the app folder: detects when an IDE update overwrites `app.asar` and offers 1-click update or compatibility carryover. |
| **Code \| Chats Split & Project Collections** | Split sidebar into **Code** and **Chats** tabs, combine native pinning with collapsible **Project Collections** and quick filter chips (`~/.gemini/antigravity/project_collections.json`). |
| **Home Activity & Models Card** | GitHub-style daily activity heatmap (via `lsClient` RPC & local logs) + per-model token/cache breakdown and quotas on the new-chat screen. |
| **Context Window Tube, Quotas & `/compact`** | Visual context indicator with token breakdown, 5h/weekly quotas, local trajectory cache size, and 1-click `/compact`. |
| **My Prompts & Export to Markdown** | Built-in prompt manager in Customizations + quick-insert button in chat (`user_prompts.json`), plus 1-click conversation export to `.md`. |
| **Colored Mentions & Paste Fixes** | Color-coded `@` / `/` context chips, attach long clipboard text as `.txt` with preview (`pasteAsFile`), insert `>20 MB` files as path, and Cyrillic hotkeys fix. |
| **Plugin Descriptions Translation (`ru`)** | Exact-match `PLUGIN_DICT` overlay (**196** entries: **174** Marketplace + **5** local plugins + `Google Workspace` bundle + catalog descriptions, **10** categories, and shelf headers) active only on `/customizations*` routes (`2.43.1+`). |

---

## Screenshots

<div align="center">

<table>
  <tr>
    <td align="center" width="50%"><b>Main Window</b><br><img src="screenshots/main-window.png" alt="Main Window" width="100%"></td>
    <td align="center" width="50%"><b>Language & Feature Toggles</b><br><img src="screenshots/localization-settings.png" alt="Language & Feature Toggles" width="100%"></td>
  </tr>
</table>

<details>
<summary><b>More screenshots (Activity, Models, Context Tube, Collections, Settings)</b></summary>
<br>
<table>
  <tr>
    <td align="center" width="50%"><b>Activity Heatmap</b><br><img src="screenshots/activity-heatmap.png" alt="Activity Heatmap" width="100%"></td>
    <td align="center" width="50%"><b>Models & Quotas</b><br><img src="screenshots/models-stats.png" alt="Models & Quotas" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>Context Window Tube & /compact</b><br><img src="screenshots/context-window.png" alt="Context Window Tube & /compact" width="100%"></td>
    <td align="center" width="50%"><b>Project Collections</b><br><img src="screenshots/collections.png" alt="Project Collections" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>Settings</b><br><img src="screenshots/settings-general.png" alt="Settings" width="100%"></td>
    <td align="center" width="50%"><b>Customizations & Marketplace</b><br><img src="screenshots/customizations.png" alt="Customizations & Marketplace" width="100%"></td>
  </tr>
</table>
</details>

</div>

---

## Uninstall (Restore Original)

- **Windows (PowerShell):** `& ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Uninstall`
- **macOS (Terminal):** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --uninstall`
- **Linux (Terminal):** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --uninstall`

---

<details>
<summary><b>Supported Versions & Compatibility Mode (<code>-Force</code>)</b></summary>
<br>

Supported versions: `2.43.1`, `2.43.0`, `2.42.0`, `2.41.1`, `2.40.0`, `2.39.0`, `2.38.0`, `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

If your Antigravity version is newer than `2.43.1`, pass `-Force` / `--force` to apply the latest pack:
- **Windows:** `& ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Force`
- **macOS:** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --force`
- **Linux:** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --force`

</details>

<details>
<summary><b>Install via Antigravity AI Agent (Self-Install Prompt)</b></summary>
<br>

```text
Install the Antigravity 2 Language Unlocker & Mods from https://github.com/SPIDIKSY/antigravity-ru for my OS and system language:
- On Windows, run: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- On Linux, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Report the output and let me know when I can restart Antigravity.
```

</details>

<details>
<summary><b>Auto-Updates, macOS/Linux Notes & Manual Git Install</b></summary>
<br>

- **macOS Permissions:** Allow Terminal access if prompted, or enable Terminal in **System Settings → Privacy & Security → App Management**.
- **Linux Path:** Works with official `.tar.gz` from [antigravity.google/download](https://antigravity.google/download) (detects both `antigravity` and `antigravity-app` executables automatically on `2.42.0+`). Custom folder: `... | bash -s -- --app-dir /path/to/Antigravity-x64` (Snap/Flatpak read-only packages are not supported).
- **Auto-Update Protection:** Silent IDE background updates are disabled while the pack is active; the external launcher helper detects manual IDE updates and offers 1-click recovery.
- **Manual Git Install:**
  ```bash
  git clone https://github.com/SPIDIKSY/antigravity-ru.git
  cd antigravity-ru
  # Windows: powershell -ExecutionPolicy Bypass -Command "& ([scriptblock]::Create((Get-Content install.ps1 -Raw -Encoding UTF8))) -Install -Lang ru"
  # macOS:   ./install.sh --install --lang ru
  # Linux:   ./install-linux.sh --install --lang ru
  ```

</details>

<details>
<summary><b>FAQ & Bug Reports</b></summary>
<br>

- **Will I lose projects, chats, or my account?** No — user data, history, and sessions are untouched.
- **Does this bypass regional restrictions?** No — it only unlocks built-in UI languages and adds local UI mods.
- **Found a bug or untranslated string?** Open an **[Issue on GitHub](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** or write to **[t.me/spididyanty](https://t.me/spididyanty)**.

</details>

---

<a id="support"></a>
## Support the Project

<div align="center">

[![Tribute Telegram](https://img.shields.io/badge/Tribute-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tribute/app?startapp=dVri)
[![Tribute Browser](https://img.shields.io/badge/Tribute-Browser-10b981?style=for-the-badge&logo=heart&logoColor=white)](https://web.tribute.tg/d/Vri)
[![daLink](https://img.shields.io/badge/daLink-Support-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](https://dalink.to/spidiksy)

<br>

<a href="https://dalink.to/spidiksy">
  <img src="screenshots/donate-qr.png" alt="Support on daLink QR Code" width="220">
</a>

</div>
