<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity RU — Open Source Localizer" width="100%">

<br><br>

# 🌍 Antigravity 2 多语言本地化工具

**一条命令为 Windows、macOS（Intel 与 Apple Silicon）和 Linux（x64 与 arm64）上的 Google Antigravity 2 提供 13 种语言完整本地化。**

*一次安装即可 — 翻译在 IDE 内自动更新，12 种语言一键切换，IDE 更新也会自动检测。*

[English](../README.md) · [Русский](README_RU.md) · **简体中文** · [繁體中文](README_ZH_TW.md) · [Українська](README_UK.md) · [Беларуская](README_BE.md) · [Español](README_ES.md) · [Português](README_PT_BR.md) · [Deutsch](README_DE.md) · [Français](README_FR.md) · [日本語](README_JA.md) · [한국어](README_KO.md) · [Türkçe](README_TR.md) · [Polski](README_PL.md)

<br>

[![Antigravity](https://img.shields.io/badge/Antigravity-2.38.0-6366f1?style=for-the-badge&logo=google&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![Languages](https://img.shields.io/badge/Languages-18%20(Auto--Detect)-10b981?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru)
[![Platform](https://img.shields.io/badge/Windows%20%7C%20macOS%20%7C%20Linux-0078D6?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![License](https://img.shields.io/badge/MIT-License-f59e0b?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru/blob/main/LICENSE)

[![Telegram](https://img.shields.io/badge/Telegram-Support%20%26%20Bugs-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/spididyanty)
[![Donate](https://img.shields.io/badge/Support-Donate-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](#support)

</div>

---

<details>
<summary><b>支持的版本、语言与兼容模式</b></summary>
<br>


> **`2.41.1+`（18 种语言）：** 强制解锁 Google 内置 `enable-i18n` 标志（15 种官方语言），为 `uk`、`be`、`pl` 保留自定义 DOM 翻译，并翻译 Electron 外壳与全部增强功能。`2.37.0–2.40.0` 安装自定义翻译包（13 种语言）。
支持版本：`2.37.0`、`2.36.0`、`2.35.0`、`2.34.0`、`2.33.0`、`2.32.1`、`2.31.2`、`2.31.0`、`2.29.1`、`2.29.0`、`2.28.0`、`2.26.0`、`2.25.0`。

自 `2.37.0` 起支持 **13 种语言**（`ru`、`zh-CN`、`zh-TW`、`uk`、`es`、`pt-BR`、`de`、`fr`、`ja`、`ko`、`tr`、`pl`），支持自动识别系统语言和交互式菜单（也可使用 `--lang <代码>` / `-Lang <代码>`）。仅下载核心引擎与所选语言。`2.37.0` 以下版本仅支持 `ru`。

如果您的 Antigravity 版本高于上述最新版本，请使用 `-Force` / `--force` 参数安装最新包（`2.37.0`，新增界面元素可能仅部分翻译）：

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
<summary><b>内置增强功能（不止于翻译）</b></summary>
<br>

- **内置语言与更新管理器** — 切换 13 种语言、单独开关各项增强功能（`~/.gemini/antigravity/ru_settings.json`）或一键恢复英文原版。
- **IDE 更新恢复助手** — 位于应用目录外的轻量启动助手，可在 IDE 更新覆盖翻译后一键恢复。
- **“代码 | 对话”侧边栏拆分与项目合集** — 顶部提供 **代码** 和 **对话** 标签页（`2.38.0+`），支持可折叠项目合集与快速筛选（`~/.gemini/antigravity/project_collections.json`）。
- **彩色提及标签** — `@` 和 `/` 上下文标签彩色高亮（`2.28.0+`）。
- **我的提示词** — 内置提示词管理器与输入框快捷插入按钮（`2.33.0+`）。
- **导出对话为 Markdown** — 将对话复制或下载为 `.md` 文件（`2.37.0+`）。
- **上下文用量管、配额与 `/compact`** — 实时上下文容量管、模型 5 小时/每周配额、本地缓存大小及一键 `/compact`（`2.38.0+`）。
- **主屏幕活动热力图与模型统计** — GitHub 风格每日活动热图（通过内置 `lsClient` RPC 与本地日志）及各模型 Token/缓存统计（`2.38.0+`）。

</details>

<details>
<summary><b>发现错误或未翻译文本？</b></summary>
<br>

请在 **[GitHub 提交 Issue](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)**，或将截图发送至 Telegram 群组 **[t.me/spididyanty](https://t.me/spididyanty)**。

</details>

---

## 快速安装

<details>
<summary><b>Windows (PowerShell)</b></summary>
<br>

```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

交互式菜单支持确认安装、在 13 种语言间切换或恢复原始文件。直接指定语言：`-Lang zh-CN`。

</details>

<details>
<summary><b>macOS (Intel <code>x86_64</code> & Apple Silicon <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

安装过程中 macOS 可能会请求允许 Terminal 控制其他应用——请点击允许。如系统阻止修改应用，请打开 **系统设置 → 隐私与安全性 → App 管理** 并启用 Terminal。

安装程序可能会要求输入 Mac 管理员密码以执行 `sudo`（输入时不会显示字符）。

</details>

<details>
<summary><b>Linux (<code>x64</code> & <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

支持来自 [antigravity.google/download](https://antigravity.google/download) 的官方 `.tar.gz` 压缩包。如解压到自定义目录，请显式传入路径：`... | bash -s -- --app-dir /path/to/Antigravity-x64`（不支持只读的 Snap/Flatpak 包）。

</details>

<details>
<summary><b>通过 Antigravity AI 智能体安装（自安装提示词）</b></summary>
<br>

将以下提示词粘贴到 Antigravity 智能体聊天中，让智能体自动完成本地化安装：

```text
Install the Antigravity 2 localization from https://github.com/SPIDIKSY/antigravity-ru for my OS and system language:
- On Windows, run: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- On Linux, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Report the output and let me know when I can restart Antigravity.
```

</details>

<br>

安装程序在打补丁前会自动备份原始文件，不会触及您的项目、聊天记录、API 密钥和 Google 账号。

---

## 界面截图

<div align="center">

<table>
  <tr>
    <td align="center" width="50%"><b>主窗口</b><br><img src="../screenshots/main-window.png" alt="主窗口" width="100%"></td>
    <td align="center" width="50%"><b>本地化设置与功能开关</b><br><img src="../screenshots/localization-settings.png" alt="本地化设置与功能开关" width="100%"></td>
  </tr>
</table>

<details>
<summary><b>更多截图（活动热图、模型统计、上下文窗口、项目合集、设置）</b></summary>
<br>
<table>
  <tr>
    <td align="center" width="50%"><b>活动热力图</b><br><img src="../screenshots/activity-heatmap.png" alt="活动热力图" width="100%"></td>
    <td align="center" width="50%"><b>模型统计与配额</b><br><img src="../screenshots/models-stats.png" alt="模型统计与配额" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>上下文窗口与 /compact</b><br><img src="../screenshots/context-window.png" alt="上下文窗口与 /compact" width="100%"></td>
    <td align="center" width="50%"><b>项目合集</b><br><img src="../screenshots/collections.png" alt="项目合集" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>通用设置</b><br><img src="../screenshots/settings-general.png" alt="通用设置" width="100%"></td>
    <td align="center" width="50%"><b>自定义与插件市场</b><br><img src="../screenshots/customizations.png" alt="自定义与插件市场" width="100%"></td>
  </tr>
</table>
</details>

</div>

---

## 已本地化内容

| 区域 | 说明 |
| :--- | :--- |
| **设置** | 通用、应用、外观、模型、项目设置、浏览器。 |
| **聊天与智能体** | 对话菜单、代码审查、智能体提问、步骤摘要、耗时、智能体计划。 |
| **扩展与命令** | 扩展市场、插件描述、筛选器、斜杠命令、项目菜单、上下文标签。 |
| **安全与 Git** | 权限预设、访问控制、MCP、Token 用量、Git 分支与变更。 |
| **系统菜单** | 应用菜单栏、托盘 / Dock、启动加载页、退出确认框以及后台自动更新拦截。 |

---

## 卸载与更新

### 恢复原版英文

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

### 自动更新与恢复的工作原理

翻译包更新或 Antigravity 推出新版本时，无需每次手动重新安装：

- **自动更新翻译词库与切换语言（IDE 内部）：** Antigravity 启动后，内置模块会检查 GitHub（`versions.json`）。如有新翻译或修复，IDE 内会弹出更新窗口；也可随时通过 `帮助 → 本地化与更新…`（Windows/Linux）一键切换 13 种语言或恢复原版英文。
- **Antigravity 主程序更新保护：** 启用本地化期间会关闭后台静默更新，避免界面突然失效。若您手动更新了 Antigravity（覆盖了 `app.asar`），保存在用户目录外的轻量启动助手会在启动时检测到，并提供一键更新、兼容沿用或启动原版英文（平时本地化正常时助手会在毫秒级自动退出，不占用后台）。
- **安全校验与备份：** 所有下载文件在写入前都会校验语法，原始 `app.asar` 备份始终完整保留。

<details>
<summary><b>手动 Git 安装与补丁结构</b></summary>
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

核心补丁模块位于 `scripts/patch.js` (`scripts/verify.js`, `scripts/build-release.js`)（`dist/i18nCore.js`、`dist/i18nManager.js`、`dist/languageServer.js`、`dist/menu.js`、`dist/tray.js`、`dist/main.js`、`dist/updater.js`、`dist/loadingOverlay.js`、`dist/ideInstall/wizardHtml.js`），Web 引擎位于 `resources/<ver>/web_bundle_ru/`，语言包位于 `langs/<code>/`。

</details>

<details>
<summary><b>常见问题 (FAQ)</b></summary>
<br>

- **会丢失项目、聊天记录或账号吗？** 不会 — 所有用户数据、历史和会话均保持原样。
- **这会绕过地区限制吗？** 不会，仅用于界面本地化。

</details>

---

<a id="support"></a>
## 支持项目

<div align="center">

[![Tribute Telegram](https://img.shields.io/badge/Tribute-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tribute/app?startapp=dVri)
[![Tribute Browser](https://img.shields.io/badge/Tribute-Browser-10b981?style=for-the-badge&logo=heart&logoColor=white)](https://web.tribute.tg/d/Vri)
[![daLink](https://img.shields.io/badge/daLink-Support-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](https://dalink.to/spidiksy)

<br>

<a href="https://dalink.to/spidiksy">
  <img src="../screenshots/donate-qr.png" alt="Support on daLink QR Code" width="220">
</a>

</div>
