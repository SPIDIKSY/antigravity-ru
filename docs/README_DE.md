<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity RU — Open Source Localizer" width="100%">

<br><br>

# 🌍 Antigravity 2 Lokalisierung

**Vollständige Lokalisierung von Google Antigravity 2 in 18 Sprachen für Windows, macOS (Intel & Apple Silicon) und Linux (x64 & arm64) mit einem Befehl.**

*Einmal installieren — Übersetzungen aktualisieren sich direkt in der IDE, Sprachen wechseln per 1-Klick und IDE-Updates werden automatisch erkannt.*

[English](../README.md) · [Русский](README_RU.md) · [简体中文](README_ZH_CN.md) · [繁體中文](README_ZH_TW.md) · [Українська](README_UK.md) · [Беларуская](README_BE.md) · [Español](README_ES.md) · [Português](README_PT_BR.md) · **Deutsch** · [Français](README_FR.md) · [日本語](README_JA.md) · [한국어](README_KO.md) · [Türkçe](README_TR.md) · [Polski](README_PL.md)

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
<summary><b>Unterstützte Versionen, Sprachen & Kompatibilitätsmodus</b></summary>
<br>


> **`2.41.1+` (18 Sprachen):** Entsperrt das integrierte Google-i18n-Flag (`enable-i18n`, 15 offizielle Sprachen), behält die eigene DOM-Übersetzung für `uk`, `be`, `pl`, übersetzt die Electron-Oberfläche und fügt alle Extras hinzu. Versionen `2.37.0–2.40.0` installieren die eigene Übersetzung (18 Sprachen).
Unterstützte Versionen: `2.38.0`, `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

Ab `2.37.0` werden **18 Sprachen** unterstützt (`ru`, `zh-CN`, `zh-TW`, `uk`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`), inklusive automatischer Erkennung der Systemsprache und interaktivem Menü (sowie `--lang <Code>` / `-Lang <Code>`). Es werden nur die Engine und die gewählte Sprache heruntergeladen. Versionen unter `2.37.0` unterstützen nur `ru`.

Falls Ihre Antigravity-Version neuer ist als oben angegeben, starten Sie mit `-Force` / `--force`, um das aktuelle Paket (`2.38.0`) anzuwenden (teilweise Übersetzung neuer Elemente möglich):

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
<summary><b>Integrierte Extras (über die Übersetzung hinaus)</b></summary>
<br>

- **Integrierter Sprach- und Update-Manager** — zwischen 18 Sprachen wechseln, Zusatzfunktionen einzeln umschalten (`~/.gemini/antigravity/ru_settings.json`) oder Englisch per 1-Klick wiederherstellen.
- **Update-Wiederherstellungs-Helfer** — erkennt IDE-Updates, die die Übersetzung überschreiben, und stellt sie per 1-Klick wieder her.
- **Code | Chats-Teilung & Projektsammlungen** — teilt die Seitenleiste in **Code** und **Chats** (`2.38.0+`) plus einklappbare Projektsammlungen (`~/.gemini/antigravity/project_collections.json`).
- **Farbige Erwähnungen** — farblich markierte `@`- und `/`-Kontext-Chips (`2.28.0+`).
- **Meine Prompts** — integrierter Prompt-Manager und Schnell-Einfügen-Button (`2.33.0+`).
- **Chat als Markdown exportieren** — Unterhaltungen als `.md` kopieren oder herunterladen (`2.37.0+`).
- **Kontext-Röhre, Kontingente & `/compact`** — visuelle Kontextanzeige mit Modellkontingenten, Cache-Größe und 1-Klick-`/compact` (`2.38.0+`).
- **Aktivitäts- & Modellkarte** — GitHub-Aktivitäts-Heatmap (`lsClient` RPC + Logs) und Token-/Cache-Statistik pro Modell (`2.38.0+`).

</details>

<details>
<summary><b>Fehler oder unübersetzten Text gefunden?</b></summary>
<br>

Erstellen Sie ein **[Issue auf GitHub](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** oder senden Sie einen Screenshot in unseren Telegram-Chat **[t.me/spididyanty](https://t.me/spididyanty)**.

</details>

---

## Schnellinstallation

<details>
<summary><b>Windows (PowerShell)</b></summary>
<br>

```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

Über das interaktive Menü können Sie die Installation bestätigen, zwischen allen 18 Sprachen wechseln oder die Originaldateien wiederherstellen. Sprache direkt festlegen: `-Lang de`.

</details>

<details>
<summary><b>macOS (Intel <code>x86_64</code> & Apple Silicon <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

Während der Installation fragt macOS möglicherweise nach der Erlaubnis für Terminal, andere Apps zu steuern — bitte erlauben. Falls macOS Änderungen blockiert, öffnen Sie **Systemeinstellungen → Datenschutz & Sicherheit → App-Verwaltung** und aktivieren Sie Terminal.

Der Installer fragt gegebenenfalls nach Ihrem Mac-Administratorpasswort für `sudo` (eingegebene Zeichen bleiben unsichtbar).

</details>

<details>
<summary><b>Linux (<code>x64</code> & <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

Verwendet das offizielle `.tar.gz`-Archiv von [antigravity.google/download](https://antigravity.google/download). Bei benutzerdefiniertem Zielordner den Pfad explizit übergeben: `... | bash -s -- --app-dir /pfad/zu/Antigravity-x64` (schreibgeschützte Snap/Flatpak-Pakete werden nicht unterstützt).

</details>

<details>
<summary><b>Installation über den Antigravity KI-Agenten (Self-Install-Prompt)</b></summary>
<br>

Fügen Sie diesen Prompt in einen Antigravity-Agenten-Chat ein, damit der Agent die Lokalisierung automatisch installiert:

```text
Install the Antigravity 2 localization from https://github.com/SPIDIKSY/antigravity-ru for my OS and system language:
- On Windows, run: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- On Linux, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Report the output and let me know when I can restart Antigravity.
```

</details>

<br>

Der Installer sichert die Originaldateien vor dem Patchen automatisch. Ihre Projekte, Chats, API-Schlüssel und Ihr Google-Konto bleiben unberührt.

---

## Screenshots

<div align="center">

<table>
  <tr>
    <td align="center" width="50%"><b>Hauptfenster</b><br><img src="../screenshots/main-window.png" alt="Hauptfenster" width="100%"></td>
    <td align="center" width="50%"><b>Lokalisierung & Funktionsschalter</b><br><img src="../screenshots/localization-settings.png" alt="Lokalisierung & Funktionsschalter" width="100%"></td>
  </tr>
</table>

<details>
<summary><b>Weitere Screenshots (Aktivität, Modelle, Kontext, Sammlungen, Einstellungen)</b></summary>
<br>
<table>
  <tr>
    <td align="center" width="50%"><b>Aktivitäts-Heatmap</b><br><img src="../screenshots/activity-heatmap.png" alt="Aktivitäts-Heatmap" width="100%"></td>
    <td align="center" width="50%"><b>Modellnutzung & Kontingente</b><br><img src="../screenshots/models-stats.png" alt="Modellnutzung & Kontingente" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>Kontextfenster-Röhre & /compact</b><br><img src="../screenshots/context-window.png" alt="Kontextfenster-Röhre & /compact" width="100%"></td>
    <td align="center" width="50%"><b>Projektsammlungen</b><br><img src="../screenshots/collections.png" alt="Projektsammlungen" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>Einstellungen</b><br><img src="../screenshots/settings-general.png" alt="Einstellungen" width="100%"></td>
    <td align="center" width="50%"><b>Anpassungen & Marktplatz</b><br><img src="../screenshots/customizations.png" alt="Anpassungen & Marktplatz" width="100%"></td>
  </tr>
</table>
</details>

</div>

---

## Was übersetzt wurde

| Bereich | Details |
| :--- | :--- |
| **Einstellungen** | Allgemein, App, Erscheinungsbild, Modelle, Projekteinstellungen, Browser. |
| **Chat & Agent** | Unterhaltungsmenü, Review, Agentenfragen, Schritt-Zusammenfassungen, Zeitangaben, Agentenpläne. |
| **Erweiterungen & Befehle** | Marktplatz, Plugin-Beschreibungen, Filter, Slash-Befehle, Projektmenü, Kontext-Chips. |
| **Sicherheit & Git** | Berechtigungsprofile, Zugriffskontrolle, MCP, Token-Verbrauch, Git-Branches und -Änderungen. |
| **Systemmenüs** | Anwendungsmenüleiste, Tray / Dock, Ladebildschirm, Beenden-Dialoge und Schutz vor Hintergrund-Updates. |

---

## Deinstallation & Updates

### Englisches Original wiederherstellen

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

### So funktionieren Auto-Updates & Wiederherstellung

Sie müssen die Lokalisierung nicht bei jedem Sprach- oder IDE-Update neu installieren:

- **Automatische Übersetzungs-Updates & Sprachwechsel (in der IDE):** Nach dem Start prüft ein integriertes Modul GitHub (`versions.json`). Bei neuen Übersetzungen erscheint direkt in der IDE ein Update-Fenster. Jederzeit erreichbar über `Hilfe → Lokalisierung & Updates…` (Windows/Linux) für 1-Klick-Sprachwechsel (18 Sprachen) oder Rückkehr zu Englisch.
- **Schutz bei Antigravity-Updates:** Stille Hintergrund-Updates der IDE sind deaktiviert. Nach einem manuellen Update von Antigravity erkennt der schlanke externe Helfer im Benutzerprofil beim Start die Änderung und bietet 1-Klick-Update, Kompatibilitätsmodus oder Start auf Englisch.
- **Sichere Prüfung & Backup:** Jede heruntergeladene Datei wird vor dem Ersetzen syntaktisch geprüft, und das Original-Backup von `app.asar` bleibt stets erhalten.

<details>
<summary><b>Manuelle Git-Installation & Patch-Struktur</b></summary>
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

Die Kern-Patch-Module befinden sich in `scripts/patch.js` (`scripts/verify.js`, `scripts/build-release.js`) (`dist/i18nCore.js`, `dist/i18nManager.js`, `dist/languageServer.js`, `dist/menu.js`, `dist/tray.js`, `dist/main.js`, `dist/updater.js`, `dist/loadingOverlay.js`, `dist/ideInstall/wizardHtml.js`), die Web-Engine in `resources/<ver>/web_bundle_ru/` und die Sprachpakete in `langs/<code>/`.

</details>

<details>
<summary><b>Häufige Fragen (FAQ)</b></summary>
<br>

- **Gehen Projekte, Chats oder mein Konto verloren?** Nein — Benutzerdaten, Verlauf und Sitzungen bleiben vollständig erhalten.
- **Umgeht dies regionale Beschränkungen?** Nein, es lokalisiert ausschließlich die Benutzeroberfläche.

</details>

---

<a id="support"></a>
## Projekt unterstützen

<div align="center">

[![Tribute Telegram](https://img.shields.io/badge/Tribute-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tribute/app?startapp=dVri)
[![Tribute Browser](https://img.shields.io/badge/Tribute-Browser-10b981?style=for-the-badge&logo=heart&logoColor=white)](https://web.tribute.tg/d/Vri)
[![daLink](https://img.shields.io/badge/daLink-Support-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](https://dalink.to/spidiksy)

<br>

<a href="https://dalink.to/spidiksy">
  <img src="../screenshots/donate-qr.png" alt="Support on daLink QR Code" width="220">
</a>

</div>
