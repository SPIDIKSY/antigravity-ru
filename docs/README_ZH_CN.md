<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity 2 — 语言解锁与增强插件" width="100%">

<br><br>

# 🌍 Antigravity 2 — 语言解锁与增强插件

**不再手工翻译网页界面 — 一条命令解锁 Google 内置多语言（29 种语言 + 英语）+ 汉化 Electron 壳层 + 桌面端增强功能（Windows / macOS / Linux）。**

[English](../README.md) · [Русский](README_RU.md) · **简体中文** · [日本語](README_JA.md)

<br>

[![Antigravity](https://img.shields.io/badge/Antigravity-2.43.1-6366f1?style=for-the-badge&logo=google&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![Languages](https://img.shields.io/badge/Languages-18%20(Auto--Detect)-10b981?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru)
[![Platform](https://img.shields.io/badge/Windows%20%7C%20macOS%20%7C%20Linux-0078D6?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![License](https://img.shields.io/badge/MIT-License-f59e0b?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru/blob/main/LICENSE)

[![Telegram](https://img.shields.io/badge/Telegram-Support%20%26%20Bugs-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/spididyanty)
[![Donate](https://img.shields.io/badge/Support-Donate-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](#support)

</div>

---

## 工作原理

| Antigravity 版本 | 作用说明 | 语言 |
| :--- | :--- | :--- |
| **`2.41.1+`** *（当前）* | **不再替换 Google 网页翻译 — 直接解锁服务端受控的 `enable-i18n` 标志**（内置 29 种译文 + 英语 = 共 30 种区域设置；自 `2.43.1` 起 Google 已开始通过服务端灰度开启，但代码中默认仍为 `!1`）。仅对 `be`（以及 `2.41.1–2.42.0` 的 `uk`/`pl`）保留自定义 DOM 翻译，同时翻译 Electron 外壳（菜单、托盘、对话框）、插件描述（`ru`）并提供全部增强功能。 | **29 种内置**（+ `en`，共 30 种）；**菜单 18 种**（含 `uk`/`pl` 的 `17` 种内置 + `be`） |
| **`2.37.0–2.40.0`** | 安装完整自定义网页界面 + Electron 翻译及全部增强功能。 | **13 种语言**（`ru`, `zh-CN`, `zh-TW`, `uk`, `be`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`） |
| **`2.25.0–2.36.0`** | 旧版自定义界面 + Electron 翻译。 | **1 种语言**（`ru`） |

---

## 一键安装

**Windows (PowerShell):**
```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

**macOS (Intel `x86_64` 与 Apple Silicon `arm64`, Terminal):**
```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

**Linux (`x64` 与 `arm64`, Terminal):**
```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

> 自动识别系统语言与 Antigravity 版本，自动备份原始 `app.asar`，绝不会触碰项目、聊天记录、API 密钥或 Google 账号。如需强制指定语言，请传入 `-Lang <代码>` / `--lang <代码>`（例如 `-Lang zh-CN` 或 `--lang ru`）。

---

## 附加功能（不止语言）

| 功能 | 说明 |
| :--- | :--- |
| **内置语言与更新管理器** | 通过 `帮助 → 本地化与更新…` 一键切换 18 种语言、开关单项增强功能（`~/.gemini/antigravity/ru_settings.json`）、检查更新或恢复原版英文。 |
| **更新恢复助手** | 位于应用目录外的轻量启动器：当 IDE 更新覆盖 `app.asar` 时自动提示一键恢复或兼容迁移。 |
| **“代码 \| 对话”拆分与项目合集** | 侧边栏顶部拆分为 **代码** 与 **对话** 标签页，结合原生置顶与可折叠**项目合集**及快速筛选（`~/.gemini/antigravity/project_collections.json`）。 |
| **主屏幕活动与模型卡片** | GitHub 风格每日活动热力图（通过 `lsClient` RPC 与本地日志）及各模型 Token/缓存统计与配额。 |
| **上下文用量管、配额与 `/compact`** | 实时上下文容量管、5 小时/每周配额、本地轨迹缓存大小及一键 `/compact`。 |
| **我的提示词与 Markdown 导出** | 自定义页面内置提示词管理器 + 聊天输入框快捷插入按钮（`user_prompts.json`），支持一键导出对话为 `.md`。 |
| **彩色提及标签与粘贴修复** | `@` / `/` 标签彩色区分，超长剪贴板文本自动存为 `.txt` 并支持预览（`pasteAsFile`），`>20 MB` 文件以路径插入，修复西里尔键盘快捷键。 |
| **插件描述翻译（`ru`）** | 仅在 `/customizations*` 页面按精确匹配运行的 `PLUGIN_DICT`（**196** 条：**174** 个 Marketplace 插件 + **5** 个本地插件 + `Google Workspace` 组合 + 目录描述、**10** 个分类与栏目名称，`2.43.1+`）。 |

---

## 界面截图

<div align="center">

<table>
  <tr>
    <td align="center" width="50%"><b>主窗口</b><br><img src="../screenshots/main-window.png" alt="主窗口" width="100%"></td>
    <td align="center" width="50%"><b>语言与功能开关</b><br><img src="../screenshots/localization-settings.png" alt="语言与功能开关" width="100%"></td>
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

## 卸载（恢复原版）

- **Windows (PowerShell):** `& ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Uninstall`
- **macOS (Terminal):** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --uninstall`
- **Linux (Terminal):** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --uninstall`

---

<details>
<summary><b>支持的版本与兼容模式（<code>-Force</code>）</b></summary>
<br>

支持版本：`2.43.1`, `2.43.0`, `2.42.0`, `2.41.1`, `2.40.0`, `2.39.0`, `2.38.0`, `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`。

如果您的 Antigravity 版本高于 `2.43.1`，请添加 `-Force` / `--force` 使用最新包：
- **Windows:** `& ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Force`
- **macOS:** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --force`
- **Linux:** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --force`

</details>

<details>
<summary><b>通过 Antigravity AI 智能体安装（自安装提示词）</b></summary>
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
<summary><b>自动更新保护、macOS/Linux 说明与手动 Git 安装</b></summary>
<br>

- **macOS 权限：** 如提示请允许 Terminal 访问，或在 **系统设置 → 隐私与安全性 → App 管理** 中启用 Terminal。
- **Linux 路径：** 支持来自 [antigravity.google/download](https://antigravity.google/download) 的官方 `.tar.gz`（在 `2.42.0+` 中自动识别 `antigravity` 与 `antigravity-app` 可执行文件）。自定义路径：`... | bash -s -- --app-dir /path/to/Antigravity-x64`（不支持只读 Snap/Flatpak）。
- **自动更新保护：** 启用本包期间关闭静默后台更新；手动更新 IDE 后，外部助手会提示一键恢复。
- **手动 Git 安装：**
  ```bash
  git clone https://github.com/SPIDIKSY/antigravity-ru.git
  cd antigravity-ru
  # Windows: powershell -ExecutionPolicy Bypass -Command "& ([scriptblock]::Create((Get-Content install.ps1 -Raw -Encoding UTF8))) -Install -Lang zh-CN"
  # macOS:   ./install.sh --install --lang zh-CN
  # Linux:   ./install-linux.sh --install --lang zh-CN
  ```

</details>

<details>
<summary><b>常见问题与反馈</b></summary>
<br>

- **会丢失项目、聊天或账号吗？** 不会 — 用户数据、历史和会话均保持不变。
- **会绕过地区限制吗？** 不会 — 仅解锁内置界面语言并添加本地 UI 增强功能。
- **发现 Bug 或未翻译文本？** 请提交 **[GitHub Issue](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** 或联系 **[t.me/spididyanty](https://t.me/spididyanty)**。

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
