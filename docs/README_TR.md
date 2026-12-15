<div align="center">

<img src="../screenshots/banner.jpg" alt="Antigravity RU — Open Source Localizer" width="100%">

<br><br>

# 🌍 Antigravity 2 Yerelleştirici

**Windows, macOS (Intel ve Apple Silicon) ve Linux (x64 ve arm64) için Google Antigravity 2'nin tek komutla 13 dile tam yerelleştirilmesi.**

*Tek sefer kurun — çeviriler IDE içinde otomatik güncellenir, diller tek tıkla değişir ve IDE güncellemeleri otomatik algılanır.*

[English](../README.md) · [Русский](README_RU.md) · [简体中文](README_ZH_CN.md) · [繁體中文](README_ZH_TW.md) · [Українська](README_UK.md) · [Беларуская](README_BE.md) · [Español](README_ES.md) · [Português](README_PT_BR.md) · [Deutsch](README_DE.md) · [Français](README_FR.md) · [日本語](README_JA.md) · [한국어](README_KO.md) · **Türkçe** · [Polski](README_PL.md)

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
<summary><b>Desteklenen Sürümler, Diller ve Uyumluluk Modu</b></summary>
<br>


> **`2.41.1+` (18 dil):** Google’ın yerleşik `enable-i18n` bayrağının kilidini açar (15 resmi dil), `uk`, `be`, `pl` için özel DOM çevirimizi korur, Electron kabuğunu çevirir ve tüm ek özellikleri ekler. `2.37.0–2.40.0` sürümleri özel çevirimizi (13 dil) kurar.
Desteklenen sürümler: `2.38.0`, `2.37.0`, `2.36.0`, `2.35.0`, `2.34.0`, `2.33.0`, `2.32.1`, `2.31.2`, `2.31.0`, `2.29.1`, `2.29.0`, `2.28.0`, `2.26.0`, `2.25.0`.

`2.37.0` sürümünden itibaren otomatik sistem dili algılama ve etkileşimli menü (veya `--lang <kod>` / `-Lang <kod>`) ile **13 dil** (`ru`, `zh-CN`, `zh-TW`, `uk`, `es`, `pt-BR`, `de`, `fr`, `ja`, `ko`, `tr`, `pl`) desteklenir. Yalnızca motor ve seçilen dil indirilir. `2.37.0` altı sürümler yalnızca `ru` destekler.

Antigravity sürümünüz yukarıdakilerden yeniyse en güncel paketi (`2.38.0`, yeni öğelerin kısmi çevirisi olabilir) kurmak için `-Force` / `--force` ile çalıştırın:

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
<summary><b>Yerleşik Ek Özellikler (Çeviri Dışında)</b></summary>
<br>

- **Dahili Dil ve Güncelleme Yöneticisi** — 13 dil arasında geçiş yapın, ek özellikleri tek tek açıp kapatın (`~/.gemini/antigravity/ru_settings.json`) veya tek tıkla İngilizceye dönün.
- **Güncelleme Kurtarma Yardımcısı** — IDE güncellemesi çeviriyi sildiğinde algılar ve tek tıkla geri yükleme sunar.
- **Kod | Sohbetler Sekmeleri ve Koleksiyonlar** — kenar çubuğunu **Kod** ve **Sohbetler** olarak ayırır (`2.38.0+`), daraltılabilir proje koleksiyonları sunar (`~/.gemini/antigravity/project_collections.json`).
- **Renkli Bahsetmeler** — `@` ve `/` bağlam etiketlerini renklendirir (`2.28.0+`).
- **İstemlerim** — dahili istem yöneticisi ve hızlı ekleme düğmesi (`2.33.0+`).
- **Markdown Olarak Dışa Aktar** — sohbetleri `.md` olarak kopyalayın veya indirin (`2.37.0+`).
- **Bağlam Tüpü, Kotalar ve `/compact`** — görsel bağlam göstergesi, model kotaları, önbellek boyutu ve tek tıkla `/compact` (`2.38.0+`).
- **Etkinlik ve Modeller Kartı** — GitHub tarzı ısı haritası (`lsClient` RPC + günlükler) ve model bazlı token dökümü (`2.38.0+`).

</details>

<details>
<summary><b>Hata veya Çevrilmemiş Metin mi Buldunuz?</b></summary>
<br>

**[GitHub'da Issue açın](https://github.com/SPIDIKSY/antigravity-ru/issues/new/choose)** veya Telegram sohbetimize ekran görüntüsü gönderin: **[t.me/spididyanty](https://t.me/spididyanty)**.

</details>

---

## Hızlı Kurulum

<details>
<summary><b>Windows (PowerShell)</b></summary>
<br>

```powershell
irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex
```

Etkileşimli menü kurulumu onaylamanızı, 13 dil arasında geçiş yapmanızı veya orijinal dosyaları geri yüklemenizi sağlar. Dili doğrudan belirtmek için: `-Lang tr`.

</details>

<details>
<summary><b>macOS (Intel <code>x86_64</code> & Apple Silicon <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash
```

Kurulum sırasında macOS, Terminal'in diğer uygulamaları denetlemesi için izin isteyebilir — izin verin. macOS uygulama değişikliğini engellerse **Sistem Ayarları → Gizlilik ve Güvenlik → Uygulama Yönetimi** bölümünden Terminal'i etkinleştirin.

Kurulum aracı `sudo` için Mac yönetici parolanızı isteyebilir (yazılan karakterler gizlenir).

</details>

<details>
<summary><b>Linux (<code>x64</code> & <code>arm64</code>, Terminal)</b></summary>
<br>

```bash
curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash
```

[antigravity.google/download](https://antigravity.google/download) adresindeki resmi `.tar.gz` arşivini kullanır. Farklı bir klasöre çıkardıysanız yolu açıkça belirtin: `... | bash -s -- --app-dir /yol/Antigravity-x64` (salt okunur Snap/Flatpak paketleri desteklenmez).

</details>

<details>
<summary><b>Antigravity Yapay Zeka Ajanı ile Kurulum (Otomatik Kurulum İstemi)</b></summary>
<br>

Ajanın yerelleştirmeyi otomatik kurması için bu istemi Antigravity ajan sohbetine yapıştırın:

```text
Install the Antigravity 2 localization from https://github.com/SPIDIKSY/antigravity-ru for my OS and system language:
- On Windows, run: & ([scriptblock]::Create((irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1))) -Install -NoKill
- On macOS, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --install --no-kill
- On Linux, run: curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --install --no-kill
Report the output and let me know when I can restart Antigravity.
```

</details>

<br>

Kurulum aracı yama öncesi orijinal dosyaları otomatik yedekler. Projelerinize, sohbetlerinize, API anahtarlarınıza ve Google hesabınıza kesinlikle dokunulmaz.

---

## Ekran Görüntüleri

<div align="center">

<table>
  <tr>
    <td align="center" width="50%"><b>Ana Pencere</b><br><img src="../screenshots/main-window.png" alt="Ana Pencere" width="100%"></td>
    <td align="center" width="50%"><b>Yerelleştirme ve Özellik Anahtarları</b><br><img src="../screenshots/localization-settings.png" alt="Yerelleştirme ve Özellik Anahtarları" width="100%"></td>
  </tr>
</table>

<details>
<summary><b>Diğer ekran görüntüleri (Etkinlik, Modeller, Bağlam, Koleksiyonlar, Ayarlar)</b></summary>
<br>
<table>
  <tr>
    <td align="center" width="50%"><b>Etkinlik Isı Haritası</b><br><img src="../screenshots/activity-heatmap.png" alt="Etkinlik Isı Haritası" width="100%"></td>
    <td align="center" width="50%"><b>Model İstatistikleri ve Kotalar</b><br><img src="../screenshots/models-stats.png" alt="Model İstatistikleri ve Kotalar" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>Bağlam Tüpü ve /compact</b><br><img src="../screenshots/context-window.png" alt="Bağlam Tüpü ve /compact" width="100%"></td>
    <td align="center" width="50%"><b>Proje Koleksiyonları</b><br><img src="../screenshots/collections.png" alt="Proje Koleksiyonları" width="100%"></td>
  </tr>
  <tr>
    <td align="center" width="50%"><b>Ayarlar</b><br><img src="../screenshots/settings-general.png" alt="Ayarlar" width="100%"></td>
    <td align="center" width="50%"><b>Özelleştirmeler ve Pazar</b><br><img src="../screenshots/customizations.png" alt="Özelleştirmeler ve Pazar" width="100%"></td>
  </tr>
</table>
</details>

</div>

---

## Neler Yerelleştirildi

| Alan | Ayrıntılar |
| :--- | :--- |
| **Ayarlar** | Genel, Uygulama, Görünüm, Modeller, Proje Ayarları, Tarayıcı. |
| **Sohbet ve Ajan** | Sohbet menüsü, inceleme, ajan soruları, adım özetleri, süreler, ajan planları. |
| **Eklentiler ve Komutlar** | Pazar yeri, eklenti açıklamaları, filtreler, eğik çizgi komutları, proje menüsü, bağlam etiketleri. |
| **Güvenlik ve Git** | İzin önayarları, erişim denetimi, MCP, token kullanımı, Git dalları ve değişiklikler. |
| **Sistem Menüleri** | Uygulama menü çubuğu, tepsi / Dock, yükleme ekranı, çıkış pencereleri ve arka plan otomatik güncelleme koruması. |

---

## Kaldırma ve Güncellemeler

### Orijinal İngilizceye Dön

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

### Otomatik Güncelleme ve Kurtarma Nasıl Çalışır

Çeviriler güncellendiğinde veya yeni Antigravity sürümü çıktığında her seferinde yeniden kurulum yapmanız gerekmez:

- **Otomatik çeviri güncellemeleri ve dil değiştirme (IDE içinde):** Antigravity açıldığında yerleşik modül GitHub'ı (`versions.json`) kontrol eder. Yeni çeviriler varsa IDE içinde güncelleme penceresi açılır; ayrıca `Yardım → Yerelleştirme ve Güncellemeler…` (Windows/Linux) üzerinden 13 dil arasında geçiş yapabilir veya tek tıkla İngilizceye dönebilirsiniz.
- **Antigravity güncellemelerine karşı koruma:** Yerelleştirme etkinken arka plan sessiz güncellemeleri devre dışı bırakılır. Antigravity'yi elle güncellerseniz (`app.asar` üzerine yazılırsa), kullanıcı klasöründeki hafif başlatıcı yardımcısı başlangıçta bunu algılar ve tek tıkla güncelleme, uyumluluk modu veya İngilizce başlatma sunar.
- **Güvenli doğrulama ve yedek:** İndirilen tüm dosyalar diske yazılmadan önce sözdizimi denetiminden geçer ve orijinal `app.asar` yedeğiniz her zaman korunur.

<details>
<summary><b>Elle Git Kurulumu ve Yama Yapısı</b></summary>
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

Çekirdek yama modülleri `scripts/patch.js` (`scripts/verify.js`, `scripts/build-release.js`) içinde (`dist/i18nCore.js`, `dist/i18nManager.js`, `dist/languageServer.js`, `dist/menu.js`, `dist/tray.js`, `dist/main.js`, `dist/updater.js`, `dist/loadingOverlay.js`, `dist/ideInstall/wizardHtml.js`), web motoru `resources/<ver>/web_bundle_ru/` ve dil paketleri `langs/<code>/` dizinindedir.

</details>

<details>
<summary><b>Sıkça Sorulan Sorular (SSS)</b></summary>
<br>

- **Projelerimi, sohbetlerimi veya hesabımı kaybeder miyim?** Hayır — kullanıcı verileri, geçmiş ve oturumlar korunur.
- **Bölgesel kısıtlamaları aşar mı?** Hayır, yalnızca kullanıcı arayüzünü yerelleştirir.

</details>

---

<a id="support"></a>
## Projeyi Destekle

<div align="center">

[![Tribute Telegram](https://img.shields.io/badge/Tribute-Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tribute/app?startapp=dVri)
[![Tribute Browser](https://img.shields.io/badge/Tribute-Browser-10b981?style=for-the-badge&logo=heart&logoColor=white)](https://web.tribute.tg/d/Vri)
[![daLink](https://img.shields.io/badge/daLink-Support-8b5cf6?style=for-the-badge&logo=heart&logoColor=white)](https://dalink.to/spidiksy)

<br>

<a href="https://dalink.to/spidiksy">
  <img src="../screenshots/donate-qr.png" alt="Support on daLink QR Code" width="220">
</a>

</div>
