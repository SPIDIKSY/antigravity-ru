<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity RU — Open Source Localizer" width="100%">

<br><br>

# 🌍 Localizador de Antigravity 2

**Localización completa de Google Antigravity 2 en 13 idiomas para Windows, macOS (Intel y Apple Silicon) y Linux (x64 y arm64) con un solo comando.**

*Instale una sola vez — las traducciones se actualizan solas dentro del IDE, los idiomas cambian en 1 clic y las actualizaciones del IDE se detectan automáticamente.*

[English](../README.md) · [Русский](README_RU.md) · [简体中文](README_ZH_CN.md) · [繁體中文](README_ZH_TW.md) · [Українська](README_UK.md) · [Беларуская](README_BE.md) · **Español** · [Português](README_PT_BR.md) · [Deutsch](README_DE.md) · [Français](README_FR.md) · [日本語](README_JA.md) · [한국어](README_KO.md) · [Türkçe](README_TR.md) · [Polski](README_PL.md)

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
<summary><b>Versiones compatibles, idiomas y modo de compatibilidad</b></summary>
<br>

Versiones compatibles: `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

Desde `2.37.0` se admiten **13 idiomas** (`ru`, `zh-CN`, `zh-TW`, `uk`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`) con detección automática del idioma del sistema y menú interactivo (o `--lang <código>` / `-Lang <código>`). Solo se descargan el motor y el idioma elegido. Las versiones anteriores a `2.37.0` solo admiten `ru`.

Si su versión de Antigravity es más reciente que la última listada arriba, ejecute el instalador con `-Force` / `--force` para aplicar el paquete actual (`2.37.0`, es posible una traducción parcial de nuevos elementos):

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
<summary><b>Funciones integradas (más allá de la traducción)</b></summary>
<br>

- **Gestor integrado de idiomas y actualizaciones** — cambie entre 13 idiomas, busque actualizaciones en GitHub o restaure el inglés original en 1 clic desde `Ayuda → Localización y actualizaciones…` (Windows/Linux).
- **Asistente de recuperación tras actualizaciones** — lanzador ligero fuera de la carpeta de la app: comprueba al iniciar si una actualización del IDE borró la localización y ofrece actualizar en 1 clic, migrar por compatibilidad o abrir en inglés.
- **Proyectos fijados** — fije carpetas importantes en una sección dedicada mediante `⋮` o clic derecho (`2.32.1+`).
- **Menciones con color** — etiquetas `@` y `/` codificadas por color en el chat y en el menú «Añadir contexto» (`2.28.0+`).
- **Mis prompts** — gestor de prompts en Personalizaciones y botón de inserción rápida en la barra de entrada del chat (`2.33.0+`).

</details>

<details>
<summary><b>¿Encontraste un error o texto sin traducir?</b></summary>
<br>

Abre un **[Issue en GitHub](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** o envía una captura a nuestro chat de Telegram **[t.me/spididyanty](https://t.me/spididyanty)**.

</details>

---

## Instalación rápida

<details>
<summary><b>Windows (PowerShell)</b></summary>
<br>

```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

El menú interactivo permite confirmar la instalación, cambiar entre los 13 idiomas o restaurar los archivos originales. Para indicar un idioma directamente: `-Lang es`.

</details>

<details>
<summary><b>macOS (Intel <code>x86_64</code> & Apple Silicon <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

Durante la instalación, macOS puede pedir permiso para que Terminal controle otras aplicaciones — permita el acceso. Si macOS bloquea la modificación, abra **Ajustes del Sistema → Privacidad y seguridad → Gestión de aplicaciones** y active Terminal.

El instalador puede solicitar su contraseña de administrador de Mac para `sudo` (los caracteres escritos están ocultos).

</details>

<details>
<summary><b>Linux (<code>x64</code> & <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

Usa el archivo oficial `.tar.gz` de [antigravity.google/download](https://antigravity.google/download). Si lo extrajo en otra carpeta, pase la ruta explícitamente: `... | bash -s -- --app-dir /ruta/a/Antigravity-x64` (los paquetes Snap/Flatpak de solo lectura no son compatibles).

</details>

<details>
<summary><b>Instalar mediante el agente de IA de Antigravity (Prompt automático)</b></summary>
<br>

Pegue este prompt en el chat de un agente de Antigravity para que instale la localización automáticamente:

```text
Install the Antigravity 2 localization from https://github.com/SPIDIKSY/antigravity-ru for my OS and system language:
- On Windows, run: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- On Linux, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Report the output and let me know when I can restart Antigravity.
```

</details>

<br>

El instalador crea copias de seguridad automáticas de los archivos originales antes de aplicar el parche. Sus proyectos, chats, claves API y cuenta de Google nunca se tocan.

---

## Capturas de pantalla

<div align="center">

### Ventana principal
<img src="../screenshots/main-window.png" alt="Main Window" width="90%">

<br><br>

### Ajustes
<img src="../screenshots/settings-general.png" alt="Settings" width="90%">

<br><br>

### Personalizaciones y Mercado
<img src="../screenshots/customizations.png" alt="Customizations & Marketplace" width="90%">

</div>

---

## Qué está localizado

| Área | Detalles |
| :--- | :--- |
| **Ajustes** | General, Aplicación, Apariencia, Modelos, Ajustes del proyecto, Navegador. |
| **Chat y Agente** | Menú de conversaciones, revisión, preguntas del agente, resúmenes de pasos, tiempos, planes del agente. |
| **Extensiones y Comandos** | Mercado, descripciones de plugins, filtros, comandos de barra, menú de proyectos, etiquetas de contexto. |
| **Seguridad y Git** | Perfiles de permisos, control de acceso, MCP, consumo de tokens, ramas y cambios de Git. |
| **Menús del sistema** | Barra de menú, bandeja / Dock, pantalla de carga, diálogos de salida y protección contra actualizaciones en segundo plano. |

---

## Desinstalación y actualizaciones

### Restaurar el inglés original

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

### Cómo funcionan las actualizaciones automáticas y la recuperación

No necesita reinstalar la localización cada vez que salen nuevas traducciones o una versión del IDE:

- **Actualizaciones automáticas de traducción y cambio de idioma (dentro del IDE):** tras iniciar Antigravity, un módulo integrado consulta GitHub (`versions.json`). Si hay diccionarios nuevos, aparece una ventana de actualización dentro del IDE. También puede abrirla en `Ayuda → Localización y actualizaciones…` (Windows/Linux) para cambiar entre 13 idiomas o restaurar el inglés en 1 clic.
- **Protección ante actualizaciones de Antigravity:** las actualizaciones silenciosas en segundo plano están desactivadas. Si actualiza Antigravity manualmente (sobrescribiendo `app.asar`), el lanzador externo ligero lo detecta al iniciar y ofrece actualizar en 1 clic, modo de compatibilidad o abrir en inglés.
- **Validación segura y copia de seguridad:** cada archivo descargado se verifica sintácticamente antes de escribirse en disco y su copia original `app.asar` siempre se conserva.

<details>
<summary><b>Instalación manual desde Git y estructura del parche</b></summary>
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

Los módulos de parche del núcleo están en `scripts/patch.js` (`scripts/verify.js`, `scripts/build-release.js`) (`dist/i18nCore.js`, `dist/i18nManager.js`, `dist/languageServer.js`, `dist/menu.js`, `dist/tray.js`, `dist/main.js`, `dist/updater.js`, `dist/loadingOverlay.js`, `dist/ideInstall/wizardHtml.js`), el motor web en `resources/<ver>/web_bundle_ru/` y los paquetes de idioma en `langs/<code>/`.

</details>

<details>
<summary><b>Preguntas frecuentes (FAQ)</b></summary>
<br>

- **¿Perderé proyectos, chats o mi cuenta?** No — los datos de usuario, el historial y las sesiones permanecen intactos.
- **¿Esto omite restricciones regionales?** No, solo localiza la interfaz de usuario.

</details>

---

<a id="support"></a>
## Apoyar el proyecto

<div align="center">

[![Tribute Telegram](https://img.shields.io/badge/Tribute-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tribute/app?startapp=dVri)
[![Tribute Browser](https://img.shields.io/badge/Tribute-Browser-10b981?style=for-the-badge&logo=heart&logoColor=white)](https://web.tribute.tg/d/Vri)
[![daLink](https://img.shields.io/badge/daLink-Support-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](https://dalink.to/spidiksy)

<br>

<a href="https://dalink.to/spidiksy">
  <img src="../screenshots/donate-qr.png" alt="Support on daLink QR Code" width="220">
</a>

</div>
