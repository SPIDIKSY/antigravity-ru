<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity RU — Open Source Localizer" width="100%">

<br><br>

# 🌍 Localizador do Antigravity 2

**Localização completa do Google Antigravity 2 em 13 idiomas para Windows, macOS (Intel e Apple Silicon) e Linux (x64 e arm64) em um único comando.**

*Instale uma única vez — as traduções atualizam sozinhas na IDE, os idiomas mudam em 1 clique e atualizações da IDE são detectadas automaticamente.*

[English](../README.md) · [Русский](README_RU.md) · [简体中文](README_ZH_CN.md) · [繁體中文](README_ZH_TW.md) · [Українська](README_UK.md) · [Беларуская](README_BE.md) · [Español](README_ES.md) · **Português** · [Deutsch](README_DE.md) · [Français](README_FR.md) · [日本語](README_JA.md) · [한국어](README_KO.md) · [Türkçe](README_TR.md) · [Polski](README_PL.md)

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
<summary><b>Versões suportadas, idiomas e modo de compatibilidade</b></summary>
<br>

Versões suportadas: `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

A partir da versão `2.37.0`, há suporte a **13 idiomas** (`ru`, `zh-CN`, `zh-TW`, `uk`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`) com detecção automática do idioma do sistema e menu interativo (além de `--lang <código>` / `-Lang <código>`). Apenas o motor e o idioma escolhido são baixados. Versões abaixo da `2.37.0` suportam apenas `ru`.

Se a sua versão do Antigravity for mais recente que a última listada acima, execute com `-Force` / `--force` para instalar o pacote mais recente (`2.37.0`, tradução parcial de novos elementos possível):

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
<summary><b>Recursos integrados (além da tradução)</b></summary>
<br>

- **Gerenciador integrado de idiomas e atualizações** — alterne entre 13 idiomas, verifique atualizações no GitHub ou restaure o inglês original em 1 clique via `Ajuda → Localização e atualizações…` (Windows/Linux).
- **Assistente de recuperação pós-atualização** — auxiliar leve fora da pasta do app: verifica ao iniciar se uma atualização da IDE removeu a localização e oferece atualização em 1 clique, modo de compatibilidade ou abertura em inglês.
- **Projetos fixados** — fixe pastas importantes em uma seção separada usando `⋮` ou o botão direito do mouse (`2.32.1+`).
- **Menções coloridas** — destaque por cor para marcadores `@` e `/` no chat e no menu «Adicionar contexto» (`2.28.0+`).
- **Meus prompts** — gerenciador de prompts integrado em Personalizações e botão de inserção rápida na barra do chat (`2.33.0+`).

</details>

<details>
<summary><b>Encontrou um bug ou texto sem tradução?</b></summary>
<br>

Abra uma **[Issue no GitHub](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** ou envie uma captura para nosso chat no Telegram **[t.me/spididyanty](https://t.me/spididyanty)**.

</details>

---

## Instalação rápida

<details>
<summary><b>Windows (PowerShell)</b></summary>
<br>

```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

O menu interativo permite confirmar a instalação, alternar entre os 13 idiomas ou restaurar os arquivos originais. Para definir um idioma diretamente: `-Lang pt-BR`.

</details>

<details>
<summary><b>macOS (Intel <code>x86_64</code> & Apple Silicon <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

Durante a instalação, o macOS pode pedir permissão para o Terminal controlar outros apps — permita o acesso. Se o macOS bloquear a modificação, abra **Ajustes do Sistema → Privacidade e Segurança → Gerenciamento de Apps** e ative o Terminal.

O instalador pode pedir sua senha de administrador do Mac para `sudo` (os caracteres digitados ficam ocultos).

</details>

<details>
<summary><b>Linux (<code>x64</code> & <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

Usa o arquivo oficial `.tar.gz` de [antigravity.google/download](https://antigravity.google/download). Se extraído em uma pasta personalizada, informe o caminho explicitamente: `... | bash -s -- --app-dir /caminho/para/Antigravity-x64` (pacotes Snap/Flatpak somente leitura não são suportados).

</details>

<details>
<summary><b>Instalar via Agente de IA do Antigravity (Prompt de autoinstalação)</b></summary>
<br>

Cole este prompt no chat de um agente do Antigravity para que ele instale a localização automaticamente:

```text
Install the Antigravity 2 localization from https://github.com/SPIDIKSY/antigravity-ru for my OS and system language:
- On Windows, run: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- On Linux, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Report the output and let me know when I can restart Antigravity.
```

</details>

<br>

O instalador faz backup automático dos arquivos originais antes de aplicar o patch. Seus projetos, chats, chaves de API e conta Google nunca são alterados.

---

## Capturas de tela

<div align="center">

### Janela principal
<img src="../screenshots/main-window.png" alt="Main Window" width="90%">

<br><br>

### Configurações
<img src="../screenshots/settings-general.png" alt="Settings" width="90%">

<br><br>

### Personalizações e Marketplace
<img src="../screenshots/customizations.png" alt="Customizations & Marketplace" width="90%">

</div>

---

## O que foi localizado

| Área | Detalhes |
| :--- | :--- |
| **Configurações** | Geral, Aplicativo, Aparência, Modelos, Configurações do projeto, Navegador. |
| **Chat e Agente** | Menu de conversas, revisão, perguntas do agente, resumos de etapas, tempos, planos do agente. |
| **Extensões e Comandos** | Marketplace, descrições de plugins, filtros, comandos de barra, menu de projetos, chips de contexto. |
| **Segurança e Git** | Perfis de permissão, controle de acesso, MCP, uso de tokens, branches e alterações do Git. |
| **Menus do sistema** | Barra de menu, bandeja / Dock, tela de carregamento, diálogos de saída e proteção contra atualização em segundo plano. |

---

## Desinstalação e atualizações

### Restaurar inglês original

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

### Como funcionam as atualizações automáticas e a recuperação

Você não precisa reinstalar a localização toda vez que saem novas traduções ou uma nova versão da IDE:

- **Atualizações automáticas de tradução e troca de idioma (na IDE):** ao iniciar o Antigravity, um módulo integrado verifica o GitHub (`versions.json`). Se houver novos dicionários, uma janela de atualização aparece na própria IDE. Você também pode abri-la via `Ajuda → Localização e atualizações…` (Windows/Linux) para alternar entre 13 idiomas ou voltar ao inglês em 1 clique.
- **Proteção contra atualizações do Antigravity:** atualizações silenciosas em segundo plano ficam desativadas. Se você atualizar manualmente (sobrescrevendo `app.asar`), o auxiliar externo no perfil do usuário detecta na inicialização e oferece atualização em 1 clique, modo de compatibilidade ou abertura em inglês.
- **Validação segura e backup:** todo arquivo baixado tem a sintaxe validada antes da substituição em disco, e o backup original do `app.asar` é sempre preservado.

<details>
<summary><b>Instalação manual via Git e estrutura do patch</b></summary>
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

Os módulos principais do patch ficam em `scripts/patch.js` (`scripts/verify.js`, `scripts/build-release.js`) (`dist/i18nCore.js`, `dist/i18nManager.js`, `dist/languageServer.js`, `dist/menu.js`, `dist/tray.js`, `dist/main.js`, `dist/updater.js`, `dist/loadingOverlay.js`, `dist/ideInstall/wizardHtml.js`), o motor web em `resources/<ver>/web_bundle_ru/` e os pacotes de idioma em `langs/<code>/`.

</details>

<details>
<summary><b>Perguntas frequentes (FAQ)</b></summary>
<br>

- **Vou perder projetos, chats ou minha conta?** Não — dados do usuário, histórico e sessões permanecem intactos.
- **Isso contorna restrições regionais?** Não, apenas traduz a interface do usuário.

</details>

---

<a id="support"></a>
## Apoiar o projeto

<div align="center">

[![Tribute Telegram](https://img.shields.io/badge/Tribute-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tribute/app?startapp=dVri)
[![Tribute Browser](https://img.shields.io/badge/Tribute-Browser-10b981?style=for-the-badge&logo=heart&logoColor=white)](https://web.tribute.tg/d/Vri)
[![daLink](https://img.shields.io/badge/daLink-Support-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](https://dalink.to/spidiksy)

<br>

<a href="https://dalink.to/spidiksy">
  <img src="../screenshots/donate-qr.png" alt="Support on daLink QR Code" width="220">
</a>

</div>
