<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity RU — Open Source Localizer" width="100%">

<br><br>

# 🌍 Localisateur Antigravity 2

**Localisation complète de Google Antigravity 2 en 18 langues pour Windows, macOS (Intel et Apple Silicon) et Linux (x64 et arm64) en une seule commande.**

*Installez une seule fois — les traductions se mettent à jour dans l'IDE, les langues changent en 1 clic et les mises à jour de l'IDE sont détectées automatiquement.*

[English](../README.md) · [Русский](README_RU.md) · [简体中文](README_ZH_CN.md) · [繁體中文](README_ZH_TW.md) · [Українська](README_UK.md) · [Беларуская](README_BE.md) · [Español](README_ES.md) · [Português](README_PT_BR.md) · [Deutsch](README_DE.md) · **Français** · [日本語](README_JA.md) · [한국어](README_KO.md) · [Türkçe](README_TR.md) · [Polski](README_PL.md)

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
<summary><b>Versions prises en charge, langues et mode de compatibilité</b></summary>
<br>


> **`2.41.1+` (18 langues) :** Débloque le drapeau i18n intégré de Google (`enable-i18n`, 15 langues officielles), conserve notre traduction DOM pour `uk`, `be`, `pl`, traduit l’interface Electron et ajoute toutes les fonctionnalités. Les versions `2.37.0–2.40.0` installent notre traduction complète (18 langues).
Versions prises en charge : `2.38.0`, `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

À partir de la `2.37.0`, **18 langues** sont prises en charge (`ru`, `zh-CN`, `zh-TW`, `uk`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`) avec détection automatique de la langue système et menu interactif (ou `--lang <code>` / `-Lang <code>`). Seuls le moteur et la langue choisie sont téléchargés. Les versions antérieures à `2.37.0` ne prennent en charge que `ru`.

Si votre version d'Antigravity est plus récente que la dernière listée ci-dessus, lancez avec `-Force` / `--force` pour appliquer le dernier pack (`2.38.0`, traduction partielle possible des nouveaux éléments) :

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
<summary><b>Fonctionnalités intégrées (au-delà de la traduction)</b></summary>
<br>

- **Gestionnaire intégré de langues et mises à jour** — basculez entre 18 langues, activez/désactivez chaque fonction bonus (`~/.gemini/antigravity/ru_settings.json`) ou restaurez l’anglais en 1 clic.
- **Assistant de récupération** — détecte les mises à jour de l’IDE et restaure la localisation en 1 clic.
- **Onglets Code | Chats & Collections** — sépare la barre latérale en **Code** et **Chats** (`2.38.0+`) avec collections repliables (`~/.gemini/antigravity/project_collections.json`).
- **Mentions colorées** — puces `@` et `/` colorées dans le chat (`2.28.0+`).
- **Mes Prompts** — gestionnaire de prompts et bouton d’insertion rapide (`2.33.0+`).
- **Exporter en Markdown** — copiez ou téléchargez vos conversations en `.md` (`2.37.0+`).
- **Tube de contexte, quotas & `/compact`** — jauge de contexte visuelle, quotas des modèles, taille du cache et `/compact` en 1 clic (`2.38.0+`).
- **Carte d’activité et modèles** — heatmap style GitHub (`lsClient` RPC + journaux) et stats par modèle (`2.38.0+`).

</details>

<details>
<summary><b>Un bug ou un texte non traduit ?</b></summary>
<br>

Ouvrez une **[Issue sur GitHub](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** ou envoyez une capture d'écran dans notre chat Telegram **[t.me/spididyanty](https://t.me/spididyanty)**.

</details>

---

## Installation rapide

<details>
<summary><b>Windows (PowerShell)</b></summary>
<br>

```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

Le menu interactif permet de confirmer l'installation, de changer parmi les 18 langues ou de restaurer les fichiers d'origine. Pour définir directement la langue : `-Lang fr`.

</details>

<details>
<summary><b>macOS (Intel <code>x86_64</code> & Apple Silicon <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

Pendant l'installation, macOS peut demander l'autorisation pour que Terminal contrôle d'autres applications — autorisez l'accès. Si macOS bloque la modification, ouvrez **Réglages Système → Confidentialité et sécurité → Gestion des applications** et activez Terminal.

L'installateur peut demander votre mot de passe administrateur Mac pour `sudo` (la saisie reste masquée).

</details>

<details>
<summary><b>Linux (<code>x64</code> & <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

Utilise l'archive officielle `.tar.gz` depuis [antigravity.google/download](https://antigravity.google/download). Si extraite dans un autre dossier, passez le chemin explicitement : `... | bash -s -- --app-dir /chemin/vers/Antigravity-x64` (les paquets Snap/Flatpak en lecture seule ne sont pas pris en charge).

</details>

<details>
<summary><b>Installer via l'agent IA Antigravity (Prompt d'auto-installation)</b></summary>
<br>

Collez ce prompt dans le chat d'un agent Antigravity pour qu'il installe la localisation automatiquement :

```text
Install the Antigravity 2 localization from https://github.com/SPIDIKSY/antigravity-ru for my OS and system language:
- On Windows, run: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- On Linux, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Report the output and let me know when I can restart Antigravity.
```

</details>

<br>

L'installateur sauvegarde automatiquement les fichiers d'origine avant d'appliquer le correctif. Vos projets, chats, clés API et compte Google ne sont jamais modifiés.

---

## Captures d'écran

<div align="center">

<table>
  <tr>
    <td align="center" width="50%"><b>Fenêtre principale</b><br><img src="../screenshots/main-window.png" alt="Fenêtre principale" width="100%"></td>
    <td align="center" width="50%"><b>Localisation & options des modules</b><br><img src="../screenshots/localization-settings.png" alt="Localisation & options des modules" width="100%"></td>
  </tr>
</table>

<details>
<summary><b>Plus de captures (Activité, Modèles, Contexte, Collections, Paramètres)</b></summary>
<br>
<table>
  <tr>
    <td align="center" width="50%"><b>Carte d’activité</b><br><img src="../screenshots/activity-heatmap.png" alt="Carte d’activité" width="100%"></td>
    <td align="center" width="50%"><b>Modèles et quotas</b><br><img src="../screenshots/models-stats.png" alt="Modèles et quotas" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>Tube de contexte & /compact</b><br><img src="../screenshots/context-window.png" alt="Tube de contexte & /compact" width="100%"></td>
    <td align="center" width="50%"><b>Collections de projets</b><br><img src="../screenshots/collections.png" alt="Collections de projets" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>Paramètres</b><br><img src="../screenshots/settings-general.png" alt="Paramètres" width="100%"></td>
    <td align="center" width="50%"><b>Personnalisations & Marketplace</b><br><img src="../screenshots/customizations.png" alt="Personnalisations & Marketplace" width="100%"></td>
  </tr>
</table>
</details>

</div>

---

## Contenu localisé

| Section | Détails |
| :--- | :--- |
| **Paramètres** | Général, Application, Apparence, Modèles, Paramètres du projet, Navigateur. |
| **Chat et Agent** | Menu des conversations, revue, questions de l'agent, résumés d'étapes, durées, plans de l'agent. |
| **Extensions et Commandes** | Marketplace, descriptions de plugins, filtres, commandes slash, menu de projets, puces de contexte. |
| **Sécurité et Git** | Profils d'autorisations, contrôle d'accès, MCP, consommation de tokens, branches et modifications Git. |
| **Menus système** | Barre de menus, zone de notification / Dock, écran de chargement, dialogues de fermeture et protection contre les mises à jour en arrière-plan. |

---

## Désinstallation et mises à jour

### Restaurer l'anglais d'origine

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

### Fonctionnement des mises à jour automatiques et de la récupération

Inutile de réinstaller manuellement à chaque mise à jour de traduction ou d'Antigravity :

- **Mises à jour automatiques des traductions et changement de langue (dans l'IDE) :** au démarrage d'Antigravity, un module intégré vérifie GitHub (`versions.json`). Si de nouveaux dictionnaires sont disponibles, une fenêtre s'affiche dans l'IDE. Accessible aussi via `Aide → Localisation et mises à jour…` (Windows/Linux) pour passer entre les 18 langues ou restaurer l'anglais en 1 clic.
- **Protection lors des mises à jour d'Antigravity :** les mises à jour silencieuses en arrière-plan sont désactivées. Si vous mettez à jour Antigravity manuellement (`app.asar` remplacé), l'assistant externe léger dans votre profil utilisateur le détecte au démarrage et propose la mise à jour en 1 clic, le mode compatibilité ou le lancement en anglais.
- **Validation sûre et sauvegarde :** chaque fichier téléchargé est vérifié avant remplacement et la sauvegarde d'origine de `app.asar` est toujours conservée.

<details>
<summary><b>Installation manuelle via Git et structure du patch</b></summary>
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

Les modules principaux du patch sont dans `scripts/patch.js` (`scripts/verify.js`, `scripts/build-release.js`) (`dist/i18nCore.js`, `dist/i18nManager.js`, `dist/languageServer.js`, `dist/menu.js`, `dist/tray.js`, `dist/main.js`, `dist/updater.js`, `dist/loadingOverlay.js`, `dist/ideInstall/wizardHtml.js`), le moteur web dans `resources/<ver>/web_bundle_ru/` et les packs de langue dans `langs/<code>/`.

</details>

<details>
<summary><b>Questions fréquentes (FAQ)</b></summary>
<br>

- **Vais-je perdre mes projets, discussions ou mon compte ?** Non — les données utilisateur, l'historique et les sessions restent intacts.
- **Cela contourne-t-il les restrictions régionales ?** Non, cela traduit uniquement l'interface utilisateur.

</details>

---

<a id="support"></a>
## Soutenir le projet

<div align="center">

[![Tribute Telegram](https://img.shields.io/badge/Tribute-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tribute/app?startapp=dVri)
[![Tribute Browser](https://img.shields.io/badge/Tribute-Browser-10b981?style=for-the-badge&logo=heart&logoColor=white)](https://web.tribute.tg/d/Vri)
[![daLink](https://img.shields.io/badge/daLink-Support-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](https://dalink.to/spidiksy)

<br>

<a href="https://dalink.to/spidiksy">
  <img src="../screenshots/donate-qr.png" alt="Support on daLink QR Code" width="220">
</a>

</div>
