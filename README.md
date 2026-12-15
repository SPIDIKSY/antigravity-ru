<div align="center">

<img src="screenshots/banner.jpg" alt="Antigravity RU — Open Source Localizer" width="100%">

<br><br>

# 🌍 Antigravity 2 Localizer

**Full localization & built-in language unlocker for Google Antigravity 2 (18 languages on `2.41.1+`, 13 languages on `2.37.0–2.40.0`) for Windows, macOS (Intel & Apple Silicon), and Linux (x64 & arm64) in one command.**

*Install once — translations auto-update inside the IDE, languages switch in 1 click, and IDE updates are detected automatically.*

**English** · [Русский](docs/README_RU.md) · [简体中文](docs/README_ZH_CN.md) · [繁體中文](docs/README_ZH_TW.md) · [Українська](docs/README_UK.md) · [Беларуская](docs/README_BE.md) · [Español](docs/README_ES.md) · [Português](docs/README_PT_BR.md) · [Deutsch](docs/README_DE.md) · [Français](docs/README_FR.md) · [日本語](docs/README_JA.md) · [한국어](docs/README_KO.md) · [Türkçe](docs/README_TR.md) · [Polski](docs/README_PL.md)

<br>

[![Antigravity](https://img.shields.io/badge/Antigravity-2.41.1-6366f1?style=for-the-badge&logo=google&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![Languages](https://img.shields.io/badge/Languages-18%20(Auto--Detect)-10b981?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru)
[![Platform](https://img.shields.io/badge/Windows%20%7C%20macOS%20%7C%20Linux-0078D6?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![License](https://img.shields.io/badge/MIT-License-f59e0b?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru/blob/main/LICENSE)

[![Telegram](https://img.shields.io/badge/Telegram-Support%20%26%20Bugs-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/spididyanty)
[![Donate](https://img.shields.io/badge/Support-Donate-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](#support)

</div>

---

<details>
<summary><b>Supported Versions, Languages & Compatibility Mode</b></summary>
<br>

Supported versions: `2.41.1`, `2.40.0`, `2.39.0`, `2.38.0`, `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

- **`2.41.1+` (Flag Unlocker + Mods, 18 languages):** Google added official `i18n/*.json` translations gated behind the server-side `enable-i18n` flag. This pack **force-unlocks the built-in flag** (`ru`, `en`, `zh-CN`, `zh-TW`, `es`, `pt-BR`, `de`, `fr`, `it`, `ja`, `ko`, `tr`, `vi`, `id`, `th`), keeps our DOM translation for `uk`, `be`, and `pl`, translates the Electron shell (menus, tray, dialogs), and adds all built-in extras.
- **`2.37.0–2.40.0` (Custom Localization, 13 languages):** installs our full custom UI + Electron translation (`ru`, `zh-CN`, `zh-TW`, `uk`, `be`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`) with automatic OS language detection and `--lang <code>` / `-Lang <code>`.
- **`2.25.0–2.36.0` (Legacy):** supports `ru` only.

If your Antigravity version is newer than the latest listed above, run with `-Force` / `--force` to install the latest pack (`2.41.1`, partial translation of new elements possible):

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
<summary><b>Built-in Extras (Beyond Translation)</b></summary>
<br>

- **In-App Language & Update Manager** — switch between 18 languages (15 unlocked built-in locales + 3 custom packs on `2.41.1+`), toggle automatic startup update checks, enable or disable individual extra UI features (`~/.gemini/antigravity/ru_settings.json`), or restore original English in 1 click from `Help → Localization & Updates…` (Windows/Linux).
- **Update Recovery Helper** — lightweight launcher helper outside the app folder: checks on startup if an IDE update wiped localization and offers 1-click update, compatibility carryover, or launching English.
- **Code | Chats Sidebar Split & Project Collections** — split the sidebar into dedicated **Code** and **Chats** tabs (`2.38.0+`), combine native project pinning with custom collapsible **Project Collections** and quick filter chips (right-click any project → **Collection**, persisted in `~/.gemini/antigravity/project_collections.json`).
- **Colored Mentions** — color-coded `@` and `/` context chips in chat and the "Add Context" menu (`2.28.0+`).
- **My Prompts** — built-in prompt manager in Customizations and quick-insert button in the chat input bar (`2.33.0+`, persisted in `~/.gemini/antigravity/user_prompts.json`).
- **Export Chat to Markdown** — copy or download any conversation as `.md` with selectable detail level and timestamps (`2.37.0+`).
- **Context Window Tube, Quotas & `/compact`** — visual context tube indicator in the composer with token breakdown, 5h/weekly model quotas, local trajectory cache size, and 1-click `/compact` action (`2.38.0+`).
- **Home Activity & Models Card** — GitHub-style daily activity heatmap (scanning built-in `lsClient` RPC metadata and local logs across years) plus per-model token/cache breakdown and quotas on the new-chat screen (`2.38.0+`).

</details>

<details>
<summary><b>Found a Bug or Untranslated String?</b></summary>
<br>

Open an **[Issue on GitHub](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** or send a screenshot to our Telegram chat **[t.me/spididyanty](https://t.me/spididyanty)**.

</details>

---

## Quick Install

<details>
<summary><b>Windows (PowerShell)</b></summary>
<br>

```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

The interactive menu lets you confirm installation, switch between all 13 languages, or restore the original files. To specify a language directly: `-Lang zh-CN`.

</details>

<details>
<summary><b>macOS (Intel <code>x86_64</code> & Apple Silicon <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

During installation, macOS may ask Terminal for permission to control other apps — allow access. If macOS blocks app modification, open **System Settings → Privacy & Security → App Management** and enable Terminal.

The installer may ask for your Mac admin password for `sudo` (typed characters are hidden).

</details>

<details>
<summary><b>Linux (<code>x64</code> & <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

Uses the official `.tar.gz` archive from [antigravity.google/download](https://antigravity.google/download). If extracted to a custom folder, pass the path explicitly: `... | bash -s -- --app-dir /path/to/Antigravity-x64` (read-only Snap/Flatpak packages are not supported).

</details>

<details>
<summary><b>Install via Antigravity AI Agent (Self-Install Prompt)</b></summary>
<br>

Paste this prompt into an Antigravity agent chat to let the agent install localization automatically:

```text
Install the Antigravity 2 localization from https://github.com/SPIDIKSY/antigravity-ru for my OS and system language:
- On Windows, run: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- On Linux, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Report the output and let me know when I can restart Antigravity.
```

</details>

<br>

The installer automatically backs up the original files before patching. Your projects, chats, API keys, and Google account are never touched.

---

## Screenshots

<div align="center">

<table>
  <tr>
    <td align="center" width="50%"><b>Main Window</b><br><img src="screenshots/main-window.png" alt="Main Window" width="100%"></td>
    <td align="center" width="50%"><b>Localization & Feature Toggles</b><br><img src="screenshots/localization-settings.png" alt="Localization & Feature Toggles" width="100%"></td>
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

## What Is Localized

| Area | Details |
| :--- | :--- |
| **Settings** | General, App, Appearance, Models, Project Settings, Browser. |
| **Chat & Agent** | Conversation menu, review, agent questions, step summaries, timings, agent plans. |
| **Extensions & Commands** | Marketplace, plugin descriptions, filters, slash commands, project menu, context chips. |
| **Security & Git** | Permission presets, access controls, MCP, token usage, Git branches and changes. |
| **System Menus** | Application menu bar, tray / Dock, splash loading screen, quit dialogs, and background auto-update protection. |

---

## Uninstall & Updates

### Restore Original English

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

### How Auto-Updates & Recovery Work

You don't need to reinstall localization every time translations are updated or a new IDE version comes out:

- **Automatic translation updates & language switching (inside IDE):** Shortly after Antigravity starts, a built-in module checks GitHub (`versions.json`). If newer dictionaries or fixes are available, an update window appears right inside the IDE. You can also open it anytime via `Help → Localization & Updates…` (Windows/Linux) to switch among all 13 languages, disable automatic startup checks, or roll back to English in 1 click.
- **Protection against Antigravity IDE updates:** Background silent updates of Antigravity are disabled while localization is active so they don't break your interface. If you update Antigravity manually (which overwrites `app.asar`), the lightweight external launcher helper installed in your user profile detects it on startup and offers a 1-click update, compatibility mode for the new version, or launching English (if localization is already intact, the helper exits silently in milliseconds and starts Antigravity normally).
- **Safe validation & backup:** Every downloaded translation file is syntax-verified before replacing files on disk, and your original `app.asar` backup is always preserved.

<details>
<summary><b>Manual Git Installation & Patch Structure</b></summary>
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

Core patch modules are in `scripts/patch.js` (`dist/i18nCore.js`, `dist/i18nManager.js`, `dist/languageServer.js`, `dist/menu.js`, `dist/tray.js`, `dist/main.js`, `dist/updater.js`, `dist/loadingOverlay.js`, `dist/ideInstall/wizardHtml.js`), verification in `scripts/verify.js`, release builder in `scripts/build-release.js`, web engine in `resources/<ver>/web_bundle_ru/`, and language packs in `langs/<code>/`.

</details>

<details>
<summary><b>FAQ</b></summary>
<br>

- **Will I lose projects, chats, or my account?** No — user data, history, and sessions are untouched.
- **Does this bypass regional restrictions?** No, it only localizes the user interface.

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
