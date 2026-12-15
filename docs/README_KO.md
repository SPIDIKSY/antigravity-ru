<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity RU — Open Source Localizer" width="100%">

<br><br>

# 🌍 Antigravity 2 다국어 로캘라이저

**단 한 줄의 명령으로 Windows, macOS(Intel & Apple Silicon), Linux(x64 & arm64)용 Google Antigravity 2를 18개 언어로 완벽 현지화합니다.**

*한 번만 설치하세요 — IDE 내부에서 번역이 자동 업데이트되고, 1클릭으로 언어를 전환하며, IDE 업데이트도 자동 감지합니다.*

[English](../README.md) · [Русский](README_RU.md) · [简体中文](README_ZH_CN.md) · [繁體中文](README_ZH_TW.md) · [Українська](README_UK.md) · [Беларуская](README_BE.md) · [Español](README_ES.md) · [Português](README_PT_BR.md) · [Deutsch](README_DE.md) · [Français](README_FR.md) · [日本語](README_JA.md) · **한국어** · [Türkçe](README_TR.md) · [Polski](README_PL.md)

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
<summary><b>지원 버전, 언어 및 호환 모드</b></summary>
<br>


> **`2.41.1+` (18개 언어):** Google 내장 `enable-i18n` 플래그를 잠금 해제하고(공식 15개 언어), `uk`, `be`, `pl`은 자체 DOM 번역을 유지하며 Electron 셸 번역과 모든 추가 기능을 제공합니다. `2.37.0–2.40.0`은 자체 번역(18개 언어)을 설치합니다.
지원 버전: `2.38.0`, `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

`2.37.0`부터 **18개 언어**(`ru`, `zh-CN`, `zh-TW`, `uk`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`)를 지원하며 OS 언어 자동 감지 및 대화형 메뉴(또는 `--lang <코드>` / `-Lang <코드>`)를 제공합니다. 엔진과 선택한 언어 팩만 다운로드됩니다. `2.37.0` 미만 버전은 `ru`만 지원합니다.

사용 중인 Antigravity 버전이 위 목록보다 최신이면 `-Force` / `--force` 플래그로 최신 팩(`2.38.0`, 새 UI 일부만 번역될 수 있음)을 적용하세요:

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
<summary><b>내장 편의 기능 (번역 외 추가 기능)</b></summary>
<br>

- **내장 언어 및 업데이트 관리자** — 18개 언어 전환, 추가 기능 개별 켜기/끄기(`~/.gemini/antigravity/ru_settings.json`), 원클릭 영어 복원 지원.
- **업데이트 복구 도우미** — IDE 업데이트 후 번역이 덮어쓰여지면 감지하여 원클릭으로 복구합니다.
- **코드 | 채팅 분리 및 프로젝트 컬렉션** — 사이드바를 **코드** 및 **채팅** 탭으로 나누고(`2.38.0+`) 접을 수 있는 프로젝트 컬렉션을 제공합니다(`~/.gemini/antigravity/project_collections.json`).
- **컬러 멘션** — `@` 및 `/` 컨텍스트 칩 색상 강조(`2.28.0+`).
- **내 프롬프트** — 프롬프트 라이브러리 및 빠른 삽입 버튼(`2.33.0+`).
- **Markdown 내보내기** — 대화를 `.md`로 복사하거나 다운로드(`2.37.0+`).
- **컨텍스트 튜브, 할당량 및 `/compact`** — 시각적 컨텍스트 게이지, 모델 할당량, 캐시 크기 및 원클릭 `/compact`(`2.38.0+`).
- **활동 및 모델 카드** — GitHub 스타일 일일 히트맵(`lsClient` RPC + 로그) 및 모델별 토큰/캐시 통계(`2.38.0+`).

</details>

<details>
<summary><b>버그나 미번역 문구를 찾으셨나요?</b></summary>
<br>

**[GitHub Issue를 등록](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** 하거나 Telegram 채팅 **[t.me/spididyanty](https://t.me/spididyanty)** 로 스크린샷을 보내주세요.

</details>

---

## 빠른 설치

<details>
<summary><b>Windows (PowerShell)</b></summary>
<br>

```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

대화형 메뉴에서 설치 확인, 18개 언어 전환 또는 원본 파일 복원을 수행할 수 있습니다. 언어를 바로 지정하려면: `-Lang ko`.

</details>

<details>
<summary><b>macOS (Intel <code>x86_64</code> & Apple Silicon <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

설치 중 macOS가 Terminal에 다른 앱 제어 권한을 요청할 수 있습니다 — 허용해 주세요. 앱 수정이 차단되면 **시스템 설정 → 개인정보 보호 및 보안 → 앱 관리**에서 Terminal을 활성화하세요.

설치 프로그램이 `sudo` 실행을 위해 Mac 관리자 비밀번호를 요청할 수 있습니다(입력 문자는 표시되지 않음).

</details>

<details>
<summary><b>Linux (<code>x64</code> & <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

[antigravity.google/download](https://antigravity.google/download)의 공식 `.tar.gz` 아카이브를 사용합니다. 다른 경로에 압축을 풀었다면 경로를 명시하세요: `... | bash -s -- --app-dir /path/to/Antigravity-x64` (읽기 전용 Snap/Flatpak 패키지는 지원되지 않습니다).

</details>

<details>
<summary><b>Antigravity AI 에이전트로 설치 (자동 설치 프롬프트)</b></summary>
<br>

아래 프롬프트를 Antigravity 에이전트 채팅에 붙여넣으면 에이전트가 자동으로 현지화를 설치합니다:

```text
Install the Antigravity 2 localization from https://github.com/SPIDIKSY/antigravity-ru for my OS and system language:
- On Windows, run: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- On Linux, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Report the output and let me know when I can restart Antigravity.
```

</details>

<br>

설치 프로그램은 패치 전에 원본 파일을 자동으로 백업합니다. 프로젝트, 채팅, API 키 및 Google 계정은 건드리지 않습니다.

---

## 스크린샷

<div align="center">

<table>
  <tr>
    <td align="center" width="50%"><b>메인 창</b><br><img src="../screenshots/main-window.png" alt="메인 창" width="100%"></td>
    <td align="center" width="50%"><b>현지화 설정 및 기능 토글</b><br><img src="../screenshots/localization-settings.png" alt="현지화 설정 및 기능 토글" width="100%"></td>
  </tr>
</table>

<details>
<summary><b>스크린샷 더 보기 (활동, 모델, 컨텍스트, 컬렉션, 설정)</b></summary>
<br>
<table>
  <tr>
    <td align="center" width="50%"><b>활동 히트맵</b><br><img src="../screenshots/activity-heatmap.png" alt="활동 히트맵" width="100%"></td>
    <td align="center" width="50%"><b>모델 통계 및 할당량</b><br><img src="../screenshots/models-stats.png" alt="모델 통계 및 할당량" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>컨텍스트 튜브 및 /compact</b><br><img src="../screenshots/context-window.png" alt="컨텍스트 튜브 및 /compact" width="100%"></td>
    <td align="center" width="50%"><b>프로젝트 컬렉션</b><br><img src="../screenshots/collections.png" alt="프로젝트 컬렉션" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>설정</b><br><img src="../screenshots/settings-general.png" alt="설정" width="100%"></td>
    <td align="center" width="50%"><b>사용자 지정 및 마켓플레이스</b><br><img src="../screenshots/customizations.png" alt="사용자 지정 및 마켓플레이스" width="100%"></td>
  </tr>
</table>
</details>

</div>

---

## 현지화 범위

| 영역 | 세부 내용 |
| :--- | :--- |
| **설정** | 일반, 앱, 모양, 모델, 프로젝트 설정, 브라우저. |
| **채팅 및 에이전트** | 대화 메뉴, 검토, 에이전트 질문, 단계 요약, 소요 시간, 에이전트 계획. |
| **확장 및 명령어** | 마켓플레이스, 플러그인 설명, 필터, 슬래시 명령어, 프로젝트 메뉴, 컨텍스트 칩. |
| **보안 및 Git** | 권한 프리셋, 접근 제어, MCP, 토큰 사용량, Git 브랜치 및 변경 사항. |
| **시스템 메뉴** | 앱 메뉴 바, 트레이 / Dock, 로딩 화면, 종료 대화상자 및 백그라운드 자동 업데이트 차단. |

---

## 제거 및 업데이트

### 원본 영어 복원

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

### 자동 업데이트 및 복구 작동 방식

번역이 개선되거나 Antigravity 새 버전이 나올 때마다 매번 다시 설치할 필요가 없습니다:

- **자동 번역 업데이트 및 언어 전환(IDE 내부):** Antigravity 실행 시 내장 모듈이 GitHub(`versions.json`)를 확인합니다. 새 번역이 있으면 IDE 내부에 업데이트 창이 뜨며, `도움말 → 현지화 및 업데이트…`(Windows/Linux)에서 언제든 18개 언어로 전환하거나 영어로 복원할 수 있습니다.
- **Antigravity IDE 업데이트 보호:** 현지화가 활성화된 동안 백그라운드 자동 업데이트가 차단됩니다. 수동 업데이트로 `app.asar`가 덮어씌워지면 사용자 프로필에 설치된 경량 도우미가 시작 시 감지하여 원클릭 업데이트, 호환 유지 또는 영어 실행을 제안합니다.
- **안전한 검증 및 백업:** 다운로드된 파일은 디스크 교체 전 문법 검사를 거치며, 원본 `app.asar` 백업은 항상 보존됩니다.

<details>
<summary><b>Git 수동 설치 및 패치 구조</b></summary>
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

코어 패치 모듈은 `scripts/patch.js` (`scripts/verify.js`, `scripts/build-release.js`)(`dist/i18nCore.js`, `dist/i18nManager.js`, `dist/languageServer.js`, `dist/menu.js`, `dist/tray.js`, `dist/main.js`, `dist/updater.js`, `dist/loadingOverlay.js`, `dist/ideInstall/wizardHtml.js`), 웹 엔진은 `resources/<ver>/web_bundle_ru/`, 언어 팩은 `langs/<code>/`에 있습니다.

</details>

<details>
<summary><b>자주 묻는 질문 (FAQ)</b></summary>
<br>

- **프로젝트, 채팅 또는 계정이 사라지나요?** 아니요 — 사용자 데이터, 기록 및 세션은 그대로 유지됩니다.
- **지역 제한을 우회하나요?** 아니요, UI 번역만 수행합니다.

</details>

---

<a id="support"></a>
## 프로젝트 후원

<div align="center">

[![Tribute Telegram](https://img.shields.io/badge/Tribute-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tribute/app?startapp=dVri)
[![Tribute Browser](https://img.shields.io/badge/Tribute-Browser-10b981?style=for-the-badge&logo=heart&logoColor=white)](https://web.tribute.tg/d/Vri)
[![daLink](https://img.shields.io/badge/daLink-Support-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](https://dalink.to/spidiksy)

<br>

<a href="https://dalink.to/spidiksy">
  <img src="../screenshots/donate-qr.png" alt="Support on daLink QR Code" width="220">
</a>

</div>
