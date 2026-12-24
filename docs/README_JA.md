<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity RU — Open Source Localizer" width="100%">

<br><br>

# 🌍 Antigravity 2 ローカライザー

**Windows、macOS（Intel・Apple Silicon）、Linux（x64・arm64）向け Google Antigravity 2 を1コマンドで18言語に完全ローカライズ。**

*一度インストールすれば完了 — IDE内で翻訳が自動更新され、12言語の切り替えも1クリック、IDEのアップデートも自動検出します。*

[English](../README.md) · [Русский](README_RU.md) · [简体中文](README_ZH_CN.md) · [繁體中文](README_ZH_TW.md) · [Українська](README_UK.md) · [Беларуская](README_BE.md) · [Español](README_ES.md) · [Português](README_PT_BR.md) · [Deutsch](README_DE.md) · [Français](README_FR.md) · **日本語** · [한국어](README_KO.md) · [Türkçe](README_TR.md) · [Polski](README_PL.md)

<br>

[![Antigravity](https://img.shields.io/badge/Antigravity-2.43.1-6366f1?style=for-the-badge&logo=google&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![Languages](https://img.shields.io/badge/Languages-18%20(Auto--Detect)-10b981?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru)
[![Platform](https://img.shields.io/badge/Windows%20%7C%20macOS%20%7C%20Linux-0078D6?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/SPIDIKSY/antigravity-ru)
[![License](https://img.shields.io/badge/MIT-License-f59e0b?style=for-the-badge)](https://github.com/SPIDIKSY/antigravity-ru/blob/main/LICENSE)

[![Telegram](https://img.shields.io/badge/Telegram-Support%20%26%20Bugs-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/spididyanty)
[![Donate](https://img.shields.io/badge/Support-Donate-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](#support)

</div>

---

<details>
<summary><b>対応バージョン・言語・互換モード</b></summary>
<br>


> **`2.41.1+` (18言語):** Google 内蔵の `enable-i18n` フラグを強制有効化し（公式15言語）、`uk`・`be`・`pl` は独自 DOM 翻訳を維持、Electron シェル翻訳と全追加機能を提供します。`2.37.0–2.40.0` は独自翻訳（18言語）をインストールします。
対応バージョン: `2.38.0`, `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

`2.37.0` 以降では **18言語**（`ru`, `zh-CN`, `zh-TW`, `uk`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`）に対応し、OS言語の自動検出と対話型メニュー（または `--lang <コード>` / `-Lang <コード>`）を備えています。ダウンロードされるのはエンジンと選択した言語のみです。`2.37.0` 未満は `ru` のみ対応です。

お使いの Antigravity が上記より新しい場合は、`-Force` / `--force` を付けて実行し最新パック（`2.37.0`、新要素は一部英語が残る場合あり）を適用してください：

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
<summary><b>内蔵機能（翻訳以外の便利機能）</b></summary>
<br>

- **内蔵言語＆アップデートマネージャー** — 18言語の切り替え、追加機能の個別オン/オフ（`~/.gemini/antigravity/ru_settings.json`）、ワンクリックでの英語復元に対応。
- **アップデート復旧ヘルパー** — IDE更新で翻訳が上書きされた際に自動検知し、ワンクリックで復元します。
- **「コード | チャット」分割とコレクション** — サイドバーを **コード** と **チャット** に分割し（`2.38.0+`）、折りたたみ可能なプロジェクトコレクションを提供（`~/.gemini/antigravity/project_collections.json`）。
- **カラーメンション** — チャット内の `@` / `/` チップを色分け表示（`2.28.0+`）。
- **マイプロンプト** — プロンプト管理と入力欄へのクイック挿入ボタン（`2.33.0+`）。
- **Markdown エクスポート** — 会話を `.md` としてコピーまたはダウンロード（`2.37.0+`）。
- **コンテキストチューブ、クォータ、`/compact`** — 視覚的なコンテキスト使用量、モデルクォータ、キャッシュサイズ、ワンクリック `/compact`（`2.38.0+`）。
- **アクティビティ＆モデルカード** — GitHub 風の日別ヒートマップ（`lsClient` RPC + ログ）とモデル別トークン統計（`2.38.0+`）。

</details>

<details>
<summary><b>バグや未翻訳テキストを見つけたら</b></summary>
<br>

**[GitHub で Issue を作成](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** するか、Telegram チャット **[t.me/spididyanty](https://t.me/spididyanty)** にスクリーンショットをお送りください。

</details>

---

## クイックインストール

<details>
<summary><b>Windows (PowerShell)</b></summary>
<br>

```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

対話型メニューからインストールの確定、18言語の切り替え、元ファイルの復元ができます。言語を直接指定する場合：`-Lang ja`。

</details>

<details>
<summary><b>macOS (Intel <code>x86_64</code> & Apple Silicon <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

インストール中、macOS が Terminal に他アプリの制御許可を求める場合があります — 許可してください。アプリの変更がブロックされた場合は **システム設定 → プライバシーとセキュリティ → アプリ管理** で Terminal を有効にしてください。

インストーラーは `sudo` のために Mac の管理者パスワードを求める場合があります（入力文字は表示されません）。

</details>

<details>
<summary><b>Linux (<code>x64</code> & <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

[antigravity.google/download](https://antigravity.google/download) の公式 `.tar.gz` アーカイブに対応しています。別のフォルダに展開した場合はパスを明示してください：`... | bash -s -- --app-dir /path/to/Antigravity-x64`（読み取り専用の Snap/Flatpak は非対応です）。

</details>

<details>
<summary><b>Antigravity AI エージェント経由でインストール（自己インストールプロンプト）</b></summary>
<br>

次のプロンプトを Antigravity エージェントのチャットに貼り付けると、エージェントが自動でローカライズを導入します：

```text
Install the Antigravity 2 localization from https://github.com/SPIDIKSY/antigravity-ru for my OS and system language:
- On Windows, run: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- On Linux, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Report the output and let me know when I can restart Antigravity.
```

</details>

<br>

インストーラーはパッチ適用前に元ファイルを自動バックアップします。プロジェクト、チャット、APIキー、Google アカウントには一切触れません。

---

## スクリーンショット

<div align="center">

<table>
  <tr>
    <td align="center" width="50%"><b>メインウィンドウ</b><br><img src="../screenshots/main-window.png" alt="メインウィンドウ" width="100%"></td>
    <td align="center" width="50%"><b>ローカライズ設定と機能トグル</b><br><img src="../screenshots/localization-settings.png" alt="ローカライズ設定と機能トグル" width="100%"></td>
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

## ローカライズ対象

| 領域 | 内容 |
| :--- | :--- |
| **設定** | 一般、アプリ、外観、モデル、プロジェクト設定、ブラウザ。 |
| **チャット・エージェント** | 会話メニュー、レビュー、エージェントの質問、ステップ要約、処理時間、実行計画。 |
| **拡張機能・コマンド** | マーケットプレイス、プラグイン説明、フィルター、スラッシュコマンド、プロジェクトメニュー、コンテキストタグ。 |
| **セキュリティ・Git** | 権限プリセット、アクセス制御、MCP、トークン使用量、Git ブランチと変更差分。 |
| **システムメニュー** | アプリメニューバー、トレイ / Dock、起動画面、終了ダイアログ、バックグラウンド自動更新ブロック。 |

---

## アンインストールと更新

### オリジナルの英語に戻す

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

### 自動更新と復旧の仕組み

翻訳の更新や Antigravity 本体のアップデートのたびに、毎回コマンドから再インストールする必要はありません：

- **翻訳辞書の自動更新と言語切り替え（IDE内）：** Antigravity 起動時に内蔵モジュールが GitHub（`versions.json`）を確認します。新しい翻訳があれば IDE 内に更新ウィンドウが表示され、`ヘルプ → ローカライズと更新…`（Windows/Linux）からいつでも18言語の切り替えや英語への復元ができます。
- **Antigravity 本体の更新保護：** ローカライズ有効時はバックグラウンド自動更新が無効になります。手動アップデートで `app.asar` が上書きされた場合でも、ユーザーフォルダの軽量起動ヘルパーが起動時に検出し、1クリック更新・互換モード引き継ぎ・英語版起動を提案します。
- **安全な構文検証とバックアップ：** ダウンロードしたファイルは置き換え前に構文チェックされ、元の `app.asar` バックアップは常に保持されます。

<details>
<summary><b>Git からの手動インストールとパッチ構成</b></summary>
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

コアパッチモジュールは `scripts/patch.js` (`scripts/verify.js`, `scripts/build-release.js`)（`dist/i18nCore.js`, `dist/i18nManager.js`, `dist/languageServer.js`, `dist/menu.js`, `dist/tray.js`, `dist/main.js`, `dist/updater.js`, `dist/loadingOverlay.js`, `dist/ideInstall/wizardHtml.js`）、Web エンジンは `resources/<ver>/web_bundle_ru/`、言語パックは `langs/<code>/` にあります。

</details>

<details>
<summary><b>よくある質問 (FAQ)</b></summary>
<br>

- **プロジェクト、チャット、アカウントは消えますか？** いいえ — ユーザーデータ、履歴、セッションはそのまま維持されます。
- **地域制限を回避できますか？** いいえ、UI のローカライズのみを行います。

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
