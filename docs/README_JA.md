<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity 2 — 言語アンロッカー＆拡張機能" width="100%">

<br><br>

# 🌍 Antigravity 2 — 言語アンロッカー＆拡張機能

**Web UI を手作業で翻訳するのではなく、Google 内蔵の公式翻訳（29言語＋英語）を有効化し、Electron メニューのローカライズとデスクトップ拡張機能を Windows / macOS / Linux に1コマンドで導入します。**

[English](../README.md) · [Русский](README_RU.md) · [简体中文](README_ZH_CN.md) · **日本語**

<br>

[![Antigravity](https://img.shields.io/badge/Antigravity-2.43.1-6366f1?style=for-the-badge&logo=google&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![Languages](https://img.shields.io/badge/Languages-18%20(Auto--Detect)-10b981?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru)
[![Platform](https://img.shields.io/badge/Windows%20%7C%20macOS%20%7C%20Linux-0078D6?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![License](https://img.shields.io/badge/MIT-License-f59e0b?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru/blob/main/LICENSE)

[![Telegram](https://img.shields.io/badge/Telegram-Support%20%26%20Bugs-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/spididyanty)
[![Donate](https://img.shields.io/badge/Support-Donate-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](#support)

</div>

---

## 仕組み

| Antigravity バージョン | 本パックの動作 | 言語 |
| :--- | :--- | :--- |
| **`2.41.1+`** *（最新）* | **Google の Web 翻訳は置き換えず、サーバー制御の `enable-i18n` フラグを解放**（内蔵29言語＋英語＝計30ロケール；`2.43.1` では Google がサーバー側で段階的に有効化中だが、コード上はまだ `!1`）。独自 DOM 翻訳は `be`（および `2.41.1–2.42.0` の `uk`/`pl`）のみ維持し、Electron シェル（メニュー・トレイ・ダイアログ）、プラグイン説明（`ru`）、全拡張機能を追加します。 | **内蔵29言語**（＋ `en`、計30）；**メニュー18言語**（`uk`/`pl` を含む内蔵 `17` ＋ `be`） |
| **`2.37.0–2.40.0`** | 独自の完全 Web UI＋Electron 翻訳と全拡張機能を導入します。 | **13言語**（`ru`, `zh-CN`, `zh-TW`, `uk`, `be`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`） |
| **`2.25.0–2.36.0`** | 旧バージョン向けの独自 UI＋Electron 翻訳。 | **1言語**（`ru`） |

---

## クイックインストール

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

> OS 言語と Antigravity バージョンを自動検出し、元の `app.asar` をバックアップします。プロジェクト・チャット・API キー・Google アカウントには一切触れません。言語を指定する場合は `-Lang <コード>` / `--lang <コード>`（例：`-Lang ja` / `--lang ru`）を付けてください。

---

## 追加機能（言語以外）

| 機能 | 内容 |
| :--- | :--- |
| **内蔵言語＆アップデートマネージャー** | `ヘルプ → ローカライズと更新…` から18言語の切り替え、個別機能のオン/オフ（`~/.gemini/antigravity/ru_settings.json`）、更新確認、ワンクリックでの英語復元が可能です。 |
| **アップデート復旧ヘルパー** | アプリ外の軽量ランチャーが IDE 更新による `app.asar` 上書きを検知し、ワンクリック復旧を提案します。 |
| **「コード \| チャット」分割＆プロジェクトコレクション** | サイドバーを **コード** と **チャット** に分割し、ネイティブ固定＋折りたたみ可能な**コレクション**と絞り込みを提供（`~/.gemini/antigravity/project_collections.json`）。 |
| **ホームのアクティビティ＆モデルカード** | GitHub 風の日別ヒートマップ（`lsClient` RPC とローカルログ）＋モデル別トークン/キャッシュ統計とクォータ。 |
| **コンテキストゲージ・クォータ・`/compact`** | コンテキスト使用量の内訳、5時間/週間クォータ、ローカルキャッシュサイズ、ワンクリック `/compact`。 |
| **マイプロンプト＆Markdown エクスポート** | カスタマイズ内のプロンプト管理＋チャット入力欄へのクイック挿入ボタン（`user_prompts.json`）、会話を `.md` にワンクリック出力。 |
| **カラーメンション＆貼り付け改善** | `@` / `/` チップの色分け、長文クリップボードの `.txt` 添付とプレビュー（`pasteAsFile`）、`>20 MB` ファイルのパス挿入、キリル配列ショートカット修正。 |
| **プラグイン説明の翻訳（`ru`）** | `/customizations*` 画面のみで完全一致動作する `PLUGIN_DICT`（**196**件：Marketplace **174**＋ローカル **5**＋`Google Workspace` バンドル＋カタログ説明、**10**カテゴリ、棚見出し、`2.43.1+`）。 |

---

## スクリーンショット

<div align="center">

<table>
  <tr>
    <td align="center" width="50%"><b>メインウィンドウ</b><br><img src="../screenshots/main-window.png" alt="メインウィンドウ" width="100%"></td>
    <td align="center" width="50%"><b>言語と機能トグル</b><br><img src="../screenshots/localization-settings.png" alt="言語と機能トグル" width="100%"></td>
  </tr>
</table>

<details>
<summary><b>その他のスクリーンショット（アクティビティ、モデル、コンテキスト、コレクション、設定）</b></summary>
<br>
<table>
  <tr>
    <td align="center" width="50%"><b>アクティビティヒートマップ</b><br><img src="../screenshots/activity-heatmap.png" alt="アクティビティヒートマップ" width="100%"></td>
    <td align="center" width="50%"><b>モデル統計とクォータ</b><br><img src="../screenshots/models-stats.png" alt="モデル統計とクォータ" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>コンテキストゲージと /compact</b><br><img src="../screenshots/context-window.png" alt="コンテキストゲージと /compact" width="100%"></td>
    <td align="center" width="50%"><b>プロジェクトコレクション</b><br><img src="../screenshots/collections.png" alt="プロジェクトコレクション" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>設定</b><br><img src="../screenshots/settings-general.png" alt="設定" width="100%"></td>
    <td align="center" width="50%"><b>カスタマイズとマーケットプレイス</b><br><img src="../screenshots/customizations.png" alt="カスタマイズとマーケットプレイス" width="100%"></td>
  </tr>
</table>
</details>

</div>

---

## アンインストール（オリジナル復元）

- **Windows (PowerShell):** `& ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Uninstall`
- **macOS (Terminal):** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --uninstall`
- **Linux (Terminal):** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --uninstall`

---

<details>
<summary><b>対応バージョンと互換モード（<code>-Force</code>）</b></summary>
<br>

対応バージョン: `2.43.1`, `2.43.0`, `2.42.0`, `2.41.1`, `2.40.0`, `2.39.0`, `2.38.0`, `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

Antigravity が `2.43.1` より新しい場合は、`-Force` / `--force` を付けて最新パックを適用できます：
- **Windows:** `& ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Force`
- **macOS:** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --force`
- **Linux:** `curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --force`

</details>

<details>
<summary><b>Antigravity AI エージェント経由でのインストール（自己インストールプロンプト）</b></summary>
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
<summary><b>自動更新保護、macOS/Linux の補足、Git 手動インストール</b></summary>
<br>

- **macOS 権限:** プロンプトが出たら Terminal のアクセスを許可するか、**システム設定 → プライバシーとセキュリティ → アプリ管理** で Terminal を有効にしてください。
- **Linux パス:** [antigravity.google/download](https://antigravity.google/download) の公式 `.tar.gz` に対応（`2.42.0+` では `antigravity` と `antigravity-app` の両方を自動検出）。任意パス: `... | bash -s -- --app-dir /path/to/Antigravity-x64`（読み取り専用 Snap/Flatpak は非対応）。
- **自動更新保護:** 有効中はバックグラウンドのサイレント更新を停止します。手動更新後は外部ヘルパーが1クリック復旧を提案します。
- **Git 手動インストール:**
  ```bash
  git clone https://github.com/SPIDIKSY/antigravity-ru.git
  cd antigravity-ru
  # Windows: powershell -ExecutionPolicy Bypass -Command "& ([scriptblock]::Create((Get-Content install.ps1 -Raw -Encoding UTF8))) -Install -Lang ja"
  # macOS:   ./install.sh --install --lang ja
  # Linux:   ./install-linux.sh --install --lang ja
  ```

</details>

<details>
<summary><b>FAQ とバグ報告</b></summary>
<br>

- **プロジェクトやチャット、アカウントは消えますか？** いいえ — ユーザーデータ、履歴、セッションには触れません。
- **地域制限を回避しますか？** いいえ — 内蔵 UI 言語の解放とローカル UI 拡張のみを行います。
- **不具合や未翻訳を見つけたら？** **[GitHub Issue](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** または **[t.me/spididyanty](https://t.me/spididyanty)** までご連絡ください。

</details>

---

<a id="support"></a>
## プロジェクトを支援

<div align="center">

[![Tribute Telegram](https://img.shields.io/badge/Tribute-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tribute/app?startapp=dVri)
[![Tribute Browser](https://img.shields.io/badge/Tribute-Browser-10b981?style=for-the-badge&logo=heart&logoColor=white)](https://web.tribute.tg/d/Vri)
[![daLink](https://img.shields.io/badge/daLink-Support-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](https://dalink.to/spidiksy)

<br>

<a href="https://dalink.to/spidiksy">
  <img src="../screenshots/donate-qr.png" alt="Support on daLink QR Code" width="220">
</a>

</div>
