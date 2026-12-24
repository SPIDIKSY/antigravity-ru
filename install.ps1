<#
.SYNOPSIS
    Antigravity 2.0 - Multi-Language Localizer (Open Source)
.DESCRIPTION
    Installs or uninstalls Antigravity 2.0 localization (12 languages).
.NOTES
    Save as UTF-8 without BOM (ASCII-safe for PowerShell 5.1 irm | iex).
.LINK
    https://github.com/SPIDIKSY/antigravity-ru
#>

param(
    [switch]$Install,
    [switch]$Uninstall,
    [switch]$NoKill,
    [switch]$Force,
    [string]$AppDir = "",
    [string]$Lang = "",
    [switch]$NoColor,
    [switch]$NoHelper
)

$SupportedVersions = @("2.25.0", "2.26.0", "2.28.0", "2.29.0", "2.29.1", "2.31.0", "2.31.2", "2.32.1", "2.33.0", "2.34.0", "2.35.0", "2.36.0", "2.37.0", "2.38.0", "2.39.0", "2.40.0", "2.41.1", "2.42.0", "2.43.0", "2.43.1")
$MultilangMinVersion = [version]"2.37.0"
$LanguageCatalog = @'
[{"Code":"ru","Name":"Russian","Native":"\u0420\u0443\u0441\u0441\u043a\u0438\u0439"},{"Code":"en","Name":"English","Native":"English"},{"Code":"zh-CN","Name":"Chinese (Simple)","Native":"\u7b80\u4f53\u4e2d\u6587"},{"Code":"zh-TW","Name":"Chinese (Trad)","Native":"\u7e41\u9ad4\u4e2d\u6587"},{"Code":"es","Name":"Spanish","Native":"Espa\u00f1ol"},{"Code":"pt-BR","Name":"Portuguese (BR)","Native":"Portugu\u00eas (Brasil)"},{"Code":"de","Name":"German","Native":"Deutsch"},{"Code":"fr","Name":"French","Native":"Fran\u00e7ais"},{"Code":"it","Name":"Italian","Native":"Italiano"},{"Code":"ja","Name":"Japanese","Native":"\u65e5\u672c\u8a9e"},{"Code":"ko","Name":"Korean","Native":"\ud55c\uad6d\uc5b4"},{"Code":"tr","Name":"Turkish","Native":"T\u00fcrk\u00e7e"},{"Code":"vi","Name":"Vietnamese","Native":"Ti\u1ebfng Vi\u1ec7t"},{"Code":"id","Name":"Indonesian","Native":"Bahasa Indonesia"},{"Code":"th","Name":"Thai","Native":"\u0e44\u0e17\u0e22"},{"Code":"uk","Name":"Ukrainian","Native":"\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430"},{"Code":"be","Name":"Belarusian","Native":"\u0411\u0435\u043b\u0430\u0440\u0443\u0441\u043a\u0430\u044f"},{"Code":"pl","Name":"Polish","Native":"Polski"}]
'@ | ConvertFrom-Json

$PixelJson = @'
{"c":["38;2;150;159;223","38;2;243;245;255","38;2;90;99;157"],"s":{"12":{"h":7,"f":[[[],[[2,10424,0],[3,10495,0],[8,10495,0],[9,10311,0]],[[1,10368,0],[2,10364,0],[3,10267,0],[4,10267,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10407,0],[10,10304,0]],[[1,10424,0],[3,10368,1],[4,10468,1],[7,10468,1],[8,10304,1],[10,10311,0]],[[1,10424,0],[3,10296,1],[4,10367,1],[7,10431,1],[8,10247,1],[10,10311,0]],[[1,10264,0],[2,10406,0],[3,10432,0],[4,10432,0],[5,10432,0],[6,10432,0],[7,10432,0],[8,10432,0],[9,10356,0],[10,10243,0]],[]],[[],[[2,10424,0],[3,10495,0],[8,10495,0],[9,10311,0]],[[1,10368,0],[2,10364,0],[3,10267,0],[4,10267,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10407,0],[10,10304,0]],[[1,10424,0],[10,10311,0]],[[1,10424,0],[3,10248,1],[4,10249,1],[7,10249,1],[8,10241,1],[10,10311,0]],[[1,10264,0],[2,10406,0],[3,10432,0],[4,10432,0],[5,10432,0],[6,10432,0],[7,10432,0],[8,10432,0],[9,10356,0],[10,10243,0]],[]],[[],[[2,10424,0],[3,10495,0],[7,10424,2],[8,10495,0],[9,10311,0]],[[1,10368,0],[2,10364,0],[3,10267,0],[4,10267,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10407,0],[10,10304,0]],[[1,10424,0],[3,10368,1],[4,10468,1],[6,10368,1],[7,10468,1],[8,10304,1],[10,10311,0]],[[1,10424,0],[3,10296,1],[4,10367,1],[6,10264,1],[7,10431,1],[8,10247,1],[10,10311,0]],[[1,10264,0],[2,10407,0],[3,10432,0],[4,10432,0],[5,10432,0],[6,10432,0],[7,10432,0],[8,10432,0],[9,10364,0],[10,10243,0]],[]],[[],[[2,10424,0],[3,10495,0],[4,10310,0],[7,10424,0],[8,10495,0],[9,10310,0]],[[1,10368,2],[2,10364,0],[3,10267,0],[4,10267,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10407,0]],[[1,10424,0],[2,10241,0],[3,10368,1],[4,10468,1],[6,10368,1],[7,10468,1],[9,10248,0],[10,10311,0]],[[1,10424,0],[2,10304,0],[3,10296,1],[4,10367,1],[6,10296,1],[7,10367,1],[9,10368,0],[10,10311,0]],[[1,10264,0],[2,10407,0],[3,10432,0],[4,10432,0],[5,10432,0],[6,10432,0],[7,10432,0],[8,10432,0],[9,10364,0],[10,10241,0]],[]],[[],[[2,10424,2],[3,10495,0],[4,10311,0],[7,10424,0],[8,10495,0]],[[1,10368,2],[2,10364,0],[3,10267,0],[4,10267,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10406,0]],[[1,10424,2],[2,10311,0],[3,10368,1],[4,10468,1],[6,10368,1],[7,10468,1],[9,10424,0]],[[1,10424,2],[2,10311,0],[3,10296,1],[4,10367,1],[6,10296,1],[7,10367,1],[9,10424,0]],[[1,10264,2],[2,10423,0],[3,10436,0],[4,10432,0],[5,10432,0],[6,10432,0],[7,10432,0],[8,10464,0],[9,10270,0]],[]],[[],[[2,10424,0],[3,10495,0],[4,10311,2],[8,10495,0],[9,10311,0]],[[1,10368,0],[2,10364,0],[3,10267,0],[4,10267,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10407,0],[10,10304,0]],[[1,10424,0],[3,10368,1],[4,10468,1],[5,10304,1],[7,10468,1],[8,10304,1],[10,10311,0]],[[1,10424,0],[3,10296,1],[4,10367,1],[5,10243,1],[7,10431,1],[8,10247,1],[10,10311,0]],[[1,10264,0],[2,10407,0],[3,10432,0],[4,10432,0],[5,10432,0],[6,10432,0],[7,10432,0],[8,10432,0],[9,10364,0],[10,10243,0]],[]],[[],[[2,10416,0],[3,10495,0],[4,10311,0],[7,10416,0],[8,10495,0],[9,10311,0]],[[2,10364,0],[3,10267,0],[4,10267,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10407,0],[10,10304,2]],[[1,10424,0],[2,10241,0],[4,10468,1],[5,10304,1],[7,10468,1],[8,10304,1],[9,10248,0],[10,10311,0]],[[1,10424,0],[2,10304,0],[4,10431,1],[5,10247,1],[7,10431,1],[8,10247,1],[9,10368,0],[10,10311,0]],[[1,10248,0],[2,10407,0],[3,10432,0],[4,10432,0],[5,10432,0],[6,10432,0],[7,10432,0],[8,10432,0],[9,10364,0],[10,10243,0]],[]],[[],[[3,10495,0],[4,10311,0],[7,10424,0],[8,10495,0],[9,10311,2]],[[2,10356,0],[3,10267,0],[4,10267,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10407,0],[10,10304,2]],[[2,10311,0],[4,10468,1],[5,10304,1],[7,10468,1],[8,10304,1],[9,10424,0],[10,10311,2]],[[2,10311,0],[4,10431,1],[5,10247,1],[7,10431,1],[8,10247,1],[9,10424,0],[10,10311,2]],[[2,10291,0],[3,10436,0],[4,10432,0],[5,10432,0],[6,10432,0],[7,10432,0],[8,10464,0],[9,10366,0],[10,10243,2]],[]]]},"18":{"h":10,"f":[[[],[[4,10486,0],[5,10487,0],[6,10308,0],[11,10400,0],[12,10494,0],[13,10486,0]],[[4,10495,0],[5,10495,0],[6,10311,0],[11,10424,0],[12,10495,0],[13,10495,0]],[[2,10368,0],[3,10484,0],[4,10271,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10267,0],[10,10267,0],[11,10267,0],[12,10267,0],[13,10299,0],[14,10470,0],[15,10304,0]],[[2,10494,0],[3,10243,0],[14,10264,0],[15,10487,0]],[[2,10495,0],[5,10416,1],[6,10495,1],[7,10471,1],[10,10492,1],[11,10495,1],[12,10310,1],[15,10495,0]],[[2,10495,0],[5,10424,1],[6,10495,1],[7,10367,1],[10,10431,1],[11,10495,1],[12,10311,1],[15,10495,0]],[[2,10427,0],[3,10438,0],[14,10480,0],[15,10335,0]],[[3,10265,0],[4,10295,0],[5,10422,0],[6,10468,0],[7,10468,0],[8,10468,0],[9,10468,0],[10,10468,0],[11,10468,0],[12,10358,0],[13,10302,0],[14,10251,0]],[]],[[],[[4,10486,0],[5,10487,0],[6,10308,0],[11,10400,0],[12,10494,0],[13,10486,0]],[[4,10495,0],[5,10495,0],[6,10311,0],[11,10424,0],[12,10495,0],[13,10495,0]],[[2,10368,0],[3,10484,0],[4,10271,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10267,0],[10,10267,0],[11,10267,0],[12,10267,0],[13,10299,0],[14,10470,0],[15,10304,0]],[[2,10494,0],[3,10243,0],[14,10264,0],[15,10487,0]],[[2,10495,0],[5,10368,1],[6,10432,1],[7,10304,1],[10,10368,1],[11,10432,1],[12,10304,1],[15,10495,0]],[[2,10495,0],[5,10248,1],[6,10249,1],[7,10249,1],[10,10249,1],[11,10249,1],[12,10241,1],[15,10495,0]],[[2,10427,0],[3,10438,0],[14,10480,0],[15,10335,0]],[[3,10265,0],[4,10295,0],[5,10422,0],[6,10468,0],[7,10468,0],[8,10468,0],[9,10468,0],[10,10468,0],[11,10468,0],[12,10358,0],[13,10302,0],[14,10251,0]],[]],[[],[[3,10368,2],[4,10494,0],[5,10487,0],[6,10308,0],[11,10416,0],[12,10494,0],[13,10486,0]],[[3,10424,2],[4,10495,0],[5,10495,0],[6,10311,0],[11,10424,0],[12,10495,0],[13,10495,0]],[[2,10368,0],[3,10484,0],[4,10271,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10267,0],[10,10267,0],[11,10267,0],[12,10267,0],[13,10299,0],[14,10470,0],[15,10304,0]],[[2,10495,0],[3,10247,0],[14,10296,0],[15,10471,0]],[[2,10495,0],[5,10416,1],[6,10495,1],[7,10311,1],[10,10494,1],[11,10495,1],[12,10310,1],[15,10495,0]],[[2,10495,0],[5,10424,1],[6,10495,1],[7,10311,1],[10,10431,1],[11,10495,1],[12,10247,1],[15,10495,0]],[[2,10431,0],[3,10438,0],[14,10480,0],[15,10319,0]],[[2,10248,2],[3,10267,0],[4,10295,0],[5,10486,0],[6,10468,0],[7,10468,0],[8,10468,0],[9,10468,0],[10,10468,0],[11,10468,0],[12,10358,0],[13,10302,0],[14,10251,0]],[]],[[],[[3,10400,2],[4,10494,0],[5,10487,0],[6,10308,0],[11,10484,2],[12,10495,0],[13,10470,0]],[[3,10424,2],[4,10495,0],[5,10495,0],[6,10311,0],[11,10495,0],[12,10495,0],[13,10495,0]],[[2,10368,2],[3,10492,0],[4,10303,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10267,0],[10,10267,0],[11,10267,0],[12,10267,0],[13,10303,0],[14,10470,0]],[[2,10495,0],[3,10319,0],[14,10425,0],[15,10311,0]],[[2,10495,0],[3,10311,0],[5,10416,1],[6,10495,1],[7,10310,1],[10,10494,1],[11,10495,1],[12,10308,1],[14,10424,0],[15,10311,0]],[[2,10495,0],[3,10311,0],[5,10424,1],[6,10495,1],[7,10311,1],[10,10431,1],[11,10495,1],[12,10247,1],[14,10424,0],[15,10311,0]],[[2,10431,2],[3,10439,0],[14,10488,0],[15,10247,0]],[[2,10248,2],[3,10267,0],[4,10295,0],[5,10486,0],[6,10470,0],[7,10468,0],[8,10468,0],[9,10468,0],[10,10468,0],[11,10484,0],[12,10358,0],[13,10302,0],[14,10251,0]],[]],[[],[[3,10400,2],[4,10494,2],[5,10487,0],[6,10310,0],[11,10494,2],[12,10495,0],[13,10310,0]],[[3,10424,2],[4,10495,0],[5,10495,0],[6,10311,0],[11,10495,0],[12,10495,0],[13,10311,0]],[[2,10368,2],[3,10492,0],[4,10367,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10267,0],[10,10267,0],[11,10267,0],[12,10267,0],[13,10423,0],[14,10436,0]],[[2,10494,2],[3,10335,0],[14,10427,0],[15,10308,0]],[[2,10495,0],[3,10311,0],[5,10416,1],[6,10495,1],[7,10310,1],[10,10494,1],[11,10487,1],[14,10424,0],[15,10311,0]],[[2,10495,0],[3,10311,0],[5,10424,1],[6,10495,1],[7,10311,1],[10,10495,1],[11,10495,1],[14,10424,0],[15,10311,0]],[[2,10427,2],[3,10487,0],[4,10304,0],[13,10368,0],[14,10494,0],[15,10243,0]],[[3,10267,2],[4,10303,0],[5,10486,0],[6,10470,0],[7,10468,0],[8,10468,0],[9,10468,0],[10,10468,0],[11,10484,0],[12,10358,0],[13,10271,0],[14,10241,0]],[]],[[],[[4,10486,0],[5,10487,0],[6,10310,0],[11,10400,0],[12,10494,0],[13,10487,0],[14,10304,2]],[[4,10495,0],[5,10495,0],[6,10311,0],[11,10424,0],[12,10495,0],[13,10495,0],[14,10311,2]],[[2,10368,0],[3,10484,0],[4,10271,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10267,0],[10,10267,0],[11,10267,0],[12,10267,0],[13,10299,0],[14,10470,0],[15,10304,0]],[[2,10492,0],[3,10247,0],[14,10296,0],[15,10495,0]],[[2,10495,0],[5,10416,1],[6,10495,1],[7,10487,1],[10,10424,1],[11,10495,1],[12,10310,1],[15,10495,0]],[[2,10495,0],[5,10296,1],[6,10495,1],[7,10367,1],[10,10424,1],[11,10495,1],[12,10311,1],[15,10495,0]],[[2,10425,0],[3,10438,0],[14,10480,0],[15,10367,0]],[[3,10265,0],[4,10295,0],[5,10422,0],[6,10468,0],[7,10468,0],[8,10468,0],[9,10468,0],[10,10468,0],[11,10468,0],[12,10486,0],[13,10302,0],[14,10267,0],[15,10241,2]],[]],[[],[[4,10484,0],[5,10495,0],[6,10470,2],[11,10400,0],[12,10494,0],[13,10487,0],[14,10308,2]],[[4,10495,0],[5,10495,0],[6,10495,0],[11,10424,0],[12,10495,0],[13,10495,0],[14,10311,2]],[[3,10484,0],[4,10303,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10267,0],[10,10267,0],[11,10267,0],[12,10267,0],[13,10303,0],[14,10471,0],[15,10304,2]],[[2,10424,0],[3,10319,0],[14,10425,0],[15,10495,0]],[[2,10424,0],[3,10311,0],[5,10400,1],[6,10495,1],[7,10487,1],[10,10416,1],[11,10495,1],[12,10310,1],[14,10424,0],[15,10495,0]],[[2,10424,0],[3,10311,0],[5,10296,1],[6,10495,1],[7,10367,1],[10,10424,1],[11,10495,1],[12,10311,1],[14,10424,0],[15,10495,0]],[[2,10296,0],[3,10439,0],[14,10488,0],[15,10367,2]],[[3,10265,0],[4,10295,0],[5,10422,0],[6,10470,0],[7,10468,0],[8,10468,0],[9,10468,0],[10,10468,0],[11,10484,0],[12,10486,0],[13,10302,0],[14,10267,0],[15,10241,2]],[]],[[],[[4,10416,0],[5,10495,0],[6,10487,2],[11,10416,0],[12,10494,0],[13,10487,2],[14,10308,2]],[[4,10424,0],[5,10495,0],[6,10495,0],[11,10424,0],[12,10495,0],[13,10495,0],[14,10311,2]],[[3,10464,0],[4,10366,0],[5,10267,0],[6,10267,0],[7,10267,0],[8,10267,0],[9,10267,0],[10,10267,0],[11,10267,0],[12,10267,0],[13,10431,0],[14,10471,0],[15,10304,2]],[[2,10400,0],[3,10335,0],[14,10427,0],[15,10487,2]],[[2,10424,0],[3,10311,0],[6,10494,1],[7,10487,1],[10,10416,1],[11,10495,1],[12,10310,1],[14,10424,0],[15,10495,0]],[[2,10424,0],[3,10311,0],[6,10495,1],[7,10495,1],[10,10424,1],[11,10495,1],[12,10311,1],[14,10424,0],[15,10495,0]],[[2,10264,0],[3,10487,0],[4,10304,0],[13,10368,0],[14,10494,0],[15,10335,2]],[[3,10248,0],[4,10299,0],[5,10422,0],[6,10470,0],[7,10468,0],[8,10468,0],[9,10468,0],[10,10468,0],[11,10484,0],[12,10486,0],[13,10303,0],[14,10267,2]],[]]]}}}
'@
$PixelPlainLines = @'
   \u28a0\u28f6\u28e6\u2840      \u2880\u28f4\u28f6\u2844   
   \u28ff\u28ff\u28ff\u2847      \u28b8\u28ff\u28ff\u28ff   
   \u28ff\u28ff\u28ff\u28c7\u28c0\u28c0\u28c0\u28c0\u28c0\u28c0\u28f8\u28ff\u28ff\u28ff   
 \u2880\u28f4\u287f\u281f\u281b\u281b\u281b\u281b\u281b\u281b\u281b\u281b\u281b\u281b\u283b\u28bf\u28e6\u2840 
 \u28fe\u285f              \u28bb\u28f7 
 \u28ff   \u2880\u28e4\u28c4    \u28e0\u28e4\u2840   \u28ff 
 \u28ff   \u28ff\u28ff\u28ff\u2847  \u28b8\u28ff\u28ff\u28ff   \u28ff 
 \u28ff   \u28bf\u28ff\u28ff\u2807  \u2838\u28ff\u28ff\u287f   \u28ff 
 \u28ff\u2846   \u2809\u2809    \u2809\u2809   \u28b0\u28ff 
 \u2819\u28ff\u28e6\u28c0          \u28c0\u28f4\u28ff\u280b 
  \u2808\u2819\u281b\u283f\u283f\u283f\u283f\u283f\u283f\u283f\u283f\u283f\u283f\u281b\u280b\u2801  
'@ -split "`r?`n" | ForEach-Object { [regex]::Unescape($_) }

function Resolve-LangCode([string]$raw) {
    if ([string]::IsNullOrWhiteSpace($raw)) { return "" }
    $norm = $raw.Trim().Replace("_", "-")
    foreach ($item in $LanguageCatalog) {
        if ($item.Code -ieq $norm) { return $item.Code }
    }
    $low = $norm.ToLowerInvariant()
    if ($low -match '^zh-(hant|tw|hk|mo)') { return "zh-TW" }
    if ($low -match '^zh') { return "zh-CN" }
    if ($low -match '^pt') { return "pt-BR" }
    $prefix = ($low -split '-')[0]
    foreach ($item in $LanguageCatalog) {
        if ($item.Code.ToLowerInvariant() -eq $prefix) { return $item.Code }
    }
    return ""
}

function Get-SystemLangInfo {
    $culture = ""
    try { $culture = [System.Globalization.CultureInfo]::CurrentUICulture.Name } catch {}
    if (-not $culture) {
        try { $culture = [System.Globalization.CultureInfo]::InstalledUICulture.Name } catch {}
    }
    $target = Resolve-LangCode $culture
    $autoDetected = $true
    if ($target) {
        $uiLang = $target
    } else {
        $uiLang = "en"
        $target = "ru"
        $autoDetected = $false
    }
    return @{ UiLang = $uiLang; TargetLang = $target; Auto = $autoDetected; Culture = $culture }
}

$UiStringsData = @'
{"ru":{"Title":"Antigravity Localizer","PathLabel":"\u041f\u0443\u0442\u044c","VersionLabel":"\u0412\u0435\u0440\u0441\u0438\u044f","LangLabel":"\u042f\u0437\u044b\u043a","AutoTag":"[\u0430\u0432\u0442\u043e]","ManualTag":"[\u0432\u044b\u0431\u0440\u0430\u043d]","DefaultTag":"[\u043f\u043e \u0443\u043c\u043e\u043b\u0447\u0430\u043d\u0438\u044e]","StatusClean":"\u043e\u0440\u0438\u0433\u0438\u043d\u0430\u043b","StatusPatched":"\u043b\u043e\u043a\u0430\u043b\u0438\u0437\u043e\u0432\u0430\u043d","ChooseAction":"\u0412\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435:","ActInstall":"\u0423\u0441\u0442\u0430\u043d\u043e\u0432\u0438\u0442\u044c \u043b\u043e\u043a\u0430\u043b\u0438\u0437\u0430\u0446\u0438\u044e","ActLang":"\u0421\u043c\u0435\u043d\u0438\u0442\u044c \u044f\u0437\u044b\u043a (13 \u044f\u0437\u044b\u043a\u043e\u0432)","ActUninstall":"\u0423\u0434\u0430\u043b\u0438\u0442\u044c \u043b\u043e\u043a\u0430\u043b\u0438\u0437\u0430\u0446\u0438\u044e (\u043e\u0440\u0438\u0433\u0438\u043d\u0430\u043b)","ActExit":"\u0412\u044b\u0445\u043e\u0434","PromptChoice":"\u0412\u0430\u0448 \u0432\u044b\u0431\u043e\u0440 [1]: ","SelectLangTitle":"\u0412\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u044f\u0437\u044b\u043a \u043b\u043e\u043a\u0430\u043b\u0438\u0437\u0430\u0446\u0438\u0438 (0 \u2014 \u043d\u0430\u0437\u0430\u0434):","SelectLangPrompt":"\u041d\u043e\u043c\u0435\u0440 \u0438\u043b\u0438 \u043a\u043e\u0434 \u044f\u0437\u044b\u043a\u0430: ","NotFoundWarn":"[!] \u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043d\u0430\u0439\u0442\u0438 Antigravity \u0430\u0432\u0442\u043e\u043c\u0430\u0442\u0438\u0447\u0435\u0441\u043a\u0438.","NotFoundHint":"    \u0423\u043a\u0430\u0436\u0438\u0442\u0435 \u043f\u0430\u043f\u043a\u0443 \u0441 Antigravity.exe. \u041d\u0430\u043f\u0440\u0438\u043c\u0435\u0440:","NotFoundPrompt":"\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u043f\u0443\u0442\u044c \u043a \u043f\u0430\u043f\u043a\u0435 \u0441 Antigravity.exe","NotFoundErr":"[-] \u041e\u0448\u0438\u0431\u043a\u0430: Antigravity.exe \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d \u0432 \u043f\u0430\u043f\u043a\u0435:","ReqDirMiss":"[!] Antigravity.exe \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d \u0432 \u043f\u0430\u043f\u043a\u0435:","Cancelled":"[*] \u041e\u0442\u043c\u0435\u043d\u0435\u043d\u043e \u043f\u043e\u043b\u044c\u0437\u043e\u0432\u0430\u0442\u0435\u043b\u0435\u043c.","Unsupported":"[!] \u0423 \u0432\u0430\u0441 Antigravity {0}, \u043f\u043e\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u044e\u0442\u0441\u044f: {1}.","UnsupportedAbort":"[-] \u0423\u0441\u0442\u0430\u043d\u043e\u0432\u043a\u0430 \u043e\u0442\u043c\u0435\u043d\u0435\u043d\u0430: \u0438\u0441\u043f\u043e\u043b\u044c\u0437\u0443\u0439\u0442\u0435 -Force \u0434\u043b\u044f \u0443\u0441\u0442\u0430\u043d\u043e\u0432\u043a\u0438 \u043d\u0430\u0431\u043e\u0440\u0430 {0}.","ForceMsg":"[*] \u0420\u0435\u0436\u0438\u043c -Force: \u0432\u044b\u0431\u0440\u0430\u043d \u043d\u0430\u0431\u043e\u0440 {0}.","OldVerOnlyRu":"[!] \u0412\u0435\u0440\u0441\u0438\u044f {0} \u043f\u043e\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u0442 \u0442\u043e\u043b\u044c\u043a\u043e \u0440\u0443\u0441\u0441\u043a\u0438\u0439 (ru). \u0423\u0441\u0442\u0430\u043d\u0430\u0432\u043b\u0438\u0432\u0430\u0435\u0442\u0441\u044f ru.","Downloading":"[*] \u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430 \u043f\u0430\u043a\u0435\u0442\u0430 \u043b\u043e\u043a\u0430\u043b\u0438\u0437\u0430\u0446\u0438\u0438 \u0441 GitHub...","DownloadRel":"[*] \u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430 v{0} \u0438\u0437 GitHub Releases...","DownloadFallback":"[!] \u0420\u0435\u043b\u0438\u0437 v{0} \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d, \u0437\u0430\u0433\u0440\u0443\u0437\u043a\u0430 \u043f\u043e\u043b\u043d\u043e\u0433\u043e \u0430\u0440\u0445\u0438\u0432\u0430...","DownloadErr":"[-] \u041e\u0448\u0438\u0431\u043a\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043a\u0438 \u0430\u0440\u0445\u0438\u0432\u0430:","ClosingApp":"[*] \u0417\u0430\u043a\u0440\u044b\u0442\u0438\u0435 \u0437\u0430\u043f\u0443\u0449\u0435\u043d\u043d\u044b\u0445 \u043f\u0440\u043e\u0446\u0435\u0441\u0441\u043e\u0432 Antigravity...","BackupCreated":"[+] \u0420\u0435\u0437\u0435\u0440\u0432\u043d\u0430\u044f \u043a\u043e\u043f\u0438\u044f \u0441\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u0430: app.asar.original_backup","BackupExists":"[*] \u0420\u0435\u0437\u0435\u0440\u0432\u043d\u0430\u044f \u043a\u043e\u043f\u0438\u044f \u0443\u0436\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442.","BackupMissingWarn":"[!] \u0412\u043d\u0438\u043c\u0430\u043d\u0438\u0435: \u0442\u0435\u043a\u0443\u0449\u0438\u0439 app.asar \u0443\u0436\u0435 \u0438\u0437\u043c\u0435\u043d\u0451\u043d, \u0440\u0435\u0437\u0435\u0440\u0432\u043d\u043e\u0439 \u043a\u043e\u043f\u0438\u0438 \u043d\u0435\u0442.","CopyingBundle":"[*] \u041a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u043d\u0438\u0435 \u044f\u0437\u044b\u043a\u043e\u0432\u043e\u0433\u043e \u0431\u0430\u043d\u0434\u043b\u0430 ({0}, {1})...","CopyingAsar":"[*] \u0423\u0441\u0442\u0430\u043d\u043e\u0432\u043a\u0430 \u044f\u0434\u0440\u0430 Electron (app.asar \u0434\u043b\u044f {0})...","DoneTitle":"\u041b\u043e\u043a\u0430\u043b\u0438\u0437\u0430\u0446\u0438\u044f Antigravity {0} ({1}) \u0443\u0441\u0442\u0430\u043d\u043e\u0432\u043b\u0435\u043d\u0430!","DoneSafe":"\u2022 \u0412\u0430\u0448\u0438 \u043f\u0440\u043e\u0435\u043a\u0442\u044b, \u0447\u0430\u0442\u044b, \u043f\u0440\u043e\u0444\u0438\u043b\u044c \u0438 \u043a\u043b\u044e\u0447\u0438 API \u0441\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u044b.","DoneRestart":"\u2022 \u041f\u0435\u0440\u0435\u0437\u0430\u043f\u0443\u0441\u0442\u0438\u0442\u0435 Antigravity \u0434\u043b\u044f \u043f\u0440\u0438\u043c\u0435\u043d\u0435\u043d\u0438\u044f \u044f\u0437\u044b\u043a\u0430.","UninstallStart":"[*] \u0412\u043e\u0441\u0441\u0442\u0430\u043d\u043e\u0432\u043b\u0435\u043d\u0438\u0435 \u043e\u0440\u0438\u0433\u0438\u043d\u0430\u043b\u044c\u043d\u043e\u0439 \u0432\u0435\u0440\u0441\u0438\u0438 \u043e\u0442 Google...","UninstallRestored":"[+] \u041e\u0440\u0438\u0433\u0438\u043d\u0430\u043b\u044c\u043d\u044b\u0439 app.asar \u0432\u043e\u0441\u0441\u0442\u0430\u043d\u043e\u0432\u043b\u0435\u043d \u0438\u0437 \u0440\u0435\u0437\u0435\u0440\u0432\u043d\u043e\u0439 \u043a\u043e\u043f\u0438\u0438.","UninstallNoBackup":"[!] \u0420\u0435\u0437\u0435\u0440\u0432\u043d\u0430\u044f \u043a\u043e\u043f\u0438\u044f app.asar.original_backup \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d\u0430.","UninstallRemoved":"[+] \u041a\u0430\u0442\u0430\u043b\u043e\u0433 web_bundle_ru \u0443\u0434\u0430\u043b\u0451\u043d.","UninstallDone":"\u041e\u0440\u0438\u0433\u0438\u043d\u0430\u043b\u044c\u043d\u0430\u044f \u0432\u0435\u0440\u0441\u0438\u044f Antigravity \u0432\u043e\u0441\u0441\u0442\u0430\u043d\u043e\u0432\u043b\u0435\u043d\u0430!","RelaunchingApp":"[*] \u041f\u0435\u0440\u0435\u0437\u0430\u043f\u0443\u0441\u043a Antigravity...","TitleUnlock":"Antigravity Unlocker & Mods","StatusUnlocked":"\u0440\u0430\u0437\u0431\u043b\u043e\u043a\u0438\u0440\u043e\u0432\u0430\u043d + \u0434\u043e\u043f\u043e\u043b\u043d\u0435\u043d\u0438\u044f","ActUnlock":"\u0420\u0430\u0437\u0431\u043b\u043e\u043a\u0438\u0440\u043e\u0432\u0430\u0442\u044c \u044f\u0437\u044b\u043a + \u0434\u043e\u043f\u043e\u043b\u043d\u0435\u043d\u0438\u044f","ActLang18":"\u0421\u043c\u0435\u043d\u0438\u0442\u044c \u044f\u0437\u044b\u043a (18 \u044f\u0437\u044b\u043a\u043e\u0432)","ActRestore":"\u0412\u0435\u0440\u043d\u0443\u0442\u044c \u043e\u0440\u0438\u0433\u0438\u043d\u0430\u043b (\u043e\u0442\u043a\u0430\u0442)"},"zh-CN":{"Title":"Antigravity Localizer","PathLabel":"\u8def\u5f84","VersionLabel":"\u7248\u672c","LangLabel":"\u8bed\u8a00","AutoTag":"[\u81ea\u52a8\u68c0\u6d4b]","ManualTag":"[\u5df2\u9009]","DefaultTag":"[\u9ed8\u8ba4]","StatusClean":"\u539f\u7248","StatusPatched":"\u5df2\u6c49\u5316/\u672c\u5730\u5316","ChooseAction":"\u8bf7\u9009\u62e9\u64cd\u4f5c:","ActInstall":"\u5b89\u88c5\u8bed\u8a00\u5305","ActLang":"\u5207\u6362\u8bed\u8a00 (13 \u79cd\u8bed\u8a00)","ActUninstall":"\u5378\u8f7d\u5e76\u6062\u590d\u539f\u7248","ActExit":"\u9000\u51fa","PromptChoice":"\u8bf7\u8f93\u5165\u9009\u9879 [1]: ","SelectLangTitle":"\u8bf7\u9009\u62e9\u76ee\u6807\u8bed\u8a00 (0 \u8fd4\u56de):","SelectLangPrompt":"\u8f93\u5165\u7f16\u53f7\u6216\u8bed\u8a00\u4ee3\u7801: ","NotFoundWarn":"[!] \u672a\u80fd\u81ea\u52a8\u627e\u5230 Antigravity\u3002","NotFoundHint":"    \u8bf7\u8f93\u5165\u5305\u542b Antigravity.exe \u7684\u6587\u4ef6\u5939\u8def\u5f84\uff0c\u4f8b\u5982:","NotFoundPrompt":"\u8bf7\u8f93\u5165 Antigravity.exe \u6240\u5728\u6587\u4ef6\u5939\u8def\u5f84","NotFoundErr":"[-] \u9519\u8bef: \u672a\u5728\u8be5\u8def\u5f84\u627e\u5230 Antigravity.exe:","ReqDirMiss":"[!] \u5728\u6307\u5b9a\u8def\u5f84\u672a\u627e\u5230 Antigravity.exe:","Cancelled":"[*] \u5df2\u53d6\u6d88\u3002","Unsupported":"[!] \u5f53\u524d\u7248\u672c\u4e3a {0}\uff0c\u652f\u6301\u7248\u672c: {1}\u3002","UnsupportedAbort":"[-] \u5df2\u53d6\u6d88\u5b89\u88c5: \u5982\u9700\u5f3a\u5236\u4f7f\u7528 {0}\uff0c\u8bf7\u52a0 -Force \u53c2\u6570\u3002","ForceMsg":"[*] -Force \u6a21\u5f0f: \u5c06\u4f7f\u7528 {0} \u8d44\u6e90\u5305\u3002","OldVerOnlyRu":"[!] \u7248\u672c {0} \u4ec5\u652f\u6301\u4fc4\u8bed (ru)\uff0c\u5c06\u5b89\u88c5 ru\u3002","Downloading":"[*] \u6b63\u5728\u4ece GitHub \u4e0b\u8f7d\u8bed\u8a00\u5305...","DownloadRel":"[*] \u6b63\u5728\u4ece GitHub Releases \u4e0b\u8f7d v{0}...","DownloadFallback":"[!] \u672a\u627e\u5230 v{0} \u53d1\u5e03\u5305\uff0c\u6b63\u5728\u4e0b\u8f7d\u5b8c\u6574\u4ed3\u5e93...","DownloadErr":"[-] \u4e0b\u8f7d\u5931\u8d25:","ClosingApp":"[*] \u6b63\u5728\u5173\u95ed\u8fd0\u884c\u4e2d\u7684 Antigravity...","BackupCreated":"[+] \u5df2\u521b\u5efa\u539f\u7248\u5907\u4efd: app.asar.original_backup","BackupExists":"[*] \u5907\u4efd\u6587\u4ef6\u5df2\u5b58\u5728\u3002","BackupMissingWarn":"[!] \u6ce8\u610f: \u5f53\u524d app.asar \u5df2\u88ab\u4fee\u6539\u4e14\u65e0\u5907\u4efd\uff0c\u65e0\u6cd5\u8fd8\u539f\u3002","CopyingBundle":"[*] \u6b63\u5728\u5b89\u88c5\u754c\u9762\u8bed\u8a00\u5305 ({0}, {1})...","CopyingAsar":"[*] \u6b63\u5728\u5b89\u88c5 Electron \u6838\u5fc3 (app.asar {0})...","DoneTitle":"Antigravity {0} ({1}) \u672c\u5730\u5316\u5b89\u88c5\u5b8c\u6210!","DoneSafe":"\u2022 \u60a8\u7684\u9879\u76ee\u3001\u5bf9\u8bdd\u3001\u8d26\u53f7\u4e0e API \u5bc6\u94a5\u5747\u5df2\u5b8c\u6574\u4fdd\u7559\u3002","DoneRestart":"\u2022 \u8bf7\u91cd\u542f Antigravity \u4ee5\u5e94\u7528\u65b0\u8bed\u8a00\u3002","UninstallStart":"[*] \u6b63\u5728\u6062\u590d Google \u5b98\u65b9\u539f\u7248...","UninstallRestored":"[+] \u5df2\u4ece\u5907\u4efd\u6062\u590d\u539f\u7248 app.asar\u3002","UninstallNoBackup":"[!] \u672a\u627e\u5230 app.asar.original_backup \u5907\u4efd\u6587\u4ef6\u3002","UninstallRemoved":"[+] \u5df2\u5220\u9664 web_bundle_ru \u76ee\u5f55\u3002","UninstallDone":"\u5df2\u6062\u590d Antigravity \u5b98\u65b9\u539f\u7248!","RelaunchingApp":"[*] \u6b63\u5728\u91cd\u65b0\u542f\u52a8 Antigravity...","TitleUnlock":"Antigravity Unlocker & Mods","StatusUnlocked":"unlocked + mods","ActUnlock":"Unlock built-in language + mods","ActLang18":"Change language (18 languages)","ActRestore":"Restore original"},"zh-TW":{"Title":"Antigravity Localizer","PathLabel":"\u8def\u5f91","VersionLabel":"\u7248\u672c","LangLabel":"\u8a9e\u8a00","AutoTag":"[\u81ea\u52d5]","ManualTag":"[\u5df2\u9078]","DefaultTag":"[\u9810\u8a2d]","StatusClean":"\u539f\u7248","StatusPatched":"\u5df2\u5728\u5730\u5316","ChooseAction":"\u8acb\u9078\u64c7\u64cd\u4f5c:","ActInstall":"\u5b89\u88dd\u8a9e\u8a00\u5957\u4ef6","ActLang":"\u5207\u63db\u8a9e\u8a00 (13 \u7a2e)","ActUninstall":"\u79fb\u9664\u4e26\u9084\u539f\u539f\u7248","ActExit":"\u96e2\u958b","PromptChoice":"\u8acb\u8f38\u5165\u9078\u9805 [1]: ","SelectLangTitle":"\u8acb\u9078\u64c7\u76ee\u6a19\u8a9e\u8a00 (0 \u8fd4\u56de):","SelectLangPrompt":"\u8f38\u5165\u7de8\u865f\u6216\u8a9e\u8a00\u4ee3\u78bc: ","NotFoundWarn":"[!] \u7121\u6cd5\u81ea\u52d5\u627e\u5230 Antigravity\u3002","NotFoundHint":"    \u8acb\u8f38\u5165\u5305\u542b Antigravity.exe \u7684\u8cc7\u6599\u593e\u8def\u5f91\uff0c\u4f8b\u5982:","NotFoundPrompt":"\u8acb\u8f38\u5165 Antigravity.exe \u6240\u5728\u8cc7\u6599\u593e\u8def\u5f91","NotFoundErr":"[-] \u932f\u8aa4: \u5728\u6b64\u8def\u5f91\u627e\u4e0d\u5230 Antigravity.exe:","ReqDirMiss":"[!] \u5728\u6307\u5b9a\u8def\u5f91\u627e\u4e0d\u5230 Antigravity.exe:","Cancelled":"[*] \u5df2\u53d6\u6d88\u3002","Unsupported":"[!] \u76ee\u524d\u7248\u672c\u70ba {0}\uff0c\u652f\u63f4\u7248\u672c: {1}\u3002","UnsupportedAbort":"[-] \u5df2\u4e2d\u6b62\u5b89\u88dd: \u82e5\u9700\u5f37\u5236\u4f7f\u7528 {0}\uff0c\u8acb\u52a0\u4e0a -Force \u53c3\u6578\u3002","ForceMsg":"[*] -Force \u6a21\u5f0f: \u5c07\u4f7f\u7528 {0} \u5957\u4ef6\u3002","OldVerOnlyRu":"[!] \u7248\u672c {0} \u50c5\u652f\u63f4\u4fc4\u8a9e (ru)\uff0c\u5c07\u5207\u63db\u70ba ru\u3002","Downloading":"[*] \u6b63\u5728\u5f9e GitHub \u4e0b\u8f09\u8a9e\u8a00\u5957\u4ef6...","DownloadRel":"[*] \u6b63\u5728\u5f9e GitHub Releases \u4e0b\u8f09 v{0}...","DownloadFallback":"[!] \u627e\u4e0d\u5230 v{0} \u767c\u884c\u5957\u4ef6\uff0c\u6b63\u5728\u4e0b\u8f09\u5b8c\u6574\u5132\u5b58\u5eab...","DownloadErr":"[-] \u4e0b\u8f09\u5931\u6557:","ClosingApp":"[*] \u6b63\u5728\u95dc\u9589\u57f7\u884c\u4e2d\u7684 Antigravity...","BackupCreated":"[+] \u5df2\u5efa\u7acb\u539f\u7248\u5099\u4efd: app.asar.original_backup","BackupExists":"[*] \u5099\u4efd\u6a94\u6848\u5df2\u5b58\u5728\u3002","BackupMissingWarn":"[!] \u8b66\u544a: \u76ee\u524d app.asar \u5df2\u88ab\u4fee\u6539\u4e14\u7121\u5099\u4efd\uff0c\u7121\u6cd5\u9084\u539f\u3002","CopyingBundle":"[*] \u6b63\u5728\u5b89\u88dd\u4ecb\u9762\u8a9e\u8a00\u5957\u4ef6 ({0}, {1})...","CopyingAsar":"[*] \u6b63\u5728\u5b89\u88dd Electron \u6838\u5fc3 (app.asar {0})...","DoneTitle":"Antigravity {0} ({1}) \u5728\u5730\u5316\u5b89\u88dd\u5b8c\u6210!","DoneSafe":"\u2022 \u60a8\u7684\u5c08\u6848\u3001\u5c0d\u8a71\u3001\u5e33\u865f\u8207 API \u91d1\u9470\u7686\u5df2\u5b8c\u6574\u4fdd\u7559\u3002","DoneRestart":"\u2022 \u8acb\u91cd\u65b0\u555f\u52d5 Antigravity \u4ee5\u5957\u7528\u65b0\u8a9e\u8a00\u3002","UninstallStart":"[*] \u6b63\u5728\u9084\u539f Google \u539f\u7248\u6a94\u6848...","UninstallRestored":"[+] \u5df2\u5f9e\u5099\u4efd\u9084\u539f\u539f\u7248 app.asar\u3002","UninstallNoBackup":"[!] \u627e\u4e0d\u5230\u5099\u4efd\u6a94\u6848 app.asar.original_backup\u3002","UninstallRemoved":"[+] \u5df2\u522a\u9664 web_bundle_ru \u8cc7\u6599\u593e\u3002","UninstallDone":"\u5df2\u9084\u539f Antigravity \u5b98\u65b9\u539f\u7248!","RelaunchingApp":"[*] \u6b63\u5728\u91cd\u65b0\u555f\u52d5 Antigravity...","TitleUnlock":"Antigravity Unlocker & Mods","StatusUnlocked":"unlocked + mods","ActUnlock":"Unlock built-in language + mods","ActLang18":"Change language (18 languages)","ActRestore":"Restore original"},"uk":{"Title":"Antigravity Localizer","PathLabel":"\u0428\u043b\u044f\u0445","VersionLabel":"\u0412\u0435\u0440\u0441\u0456\u044f","LangLabel":"\u041c\u043e\u0432\u0430","AutoTag":"[\u0430\u0432\u0442\u043e]","ManualTag":"[\u0432\u0438\u0431\u0440\u0430\u043d\u043e]","DefaultTag":"[\u0442\u0438\u043f\u043e\u0432\u043e]","StatusClean":"\u043e\u0440\u0438\u0433\u0456\u043d\u0430\u043b","StatusPatched":"\u043b\u043e\u043a\u0430\u043b\u0456\u0437\u043e\u0432\u0430\u043d\u043e","ChooseAction":"\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044c \u0434\u0456\u044e:","ActInstall":"\u0412\u0441\u0442\u0430\u043d\u043e\u0432\u0438\u0442\u0438 \u043b\u043e\u043a\u0430\u043b\u0456\u0437\u0430\u0446\u0456\u044e","ActLang":"\u0417\u043c\u0456\u043d\u0438\u0442\u0438 \u043c\u043e\u0432\u0443 (13 \u043c\u043e\u0432)","ActUninstall":"\u0412\u0438\u0434\u0430\u043b\u0438\u0442\u0438 \u043b\u043e\u043a\u0430\u043b\u0456\u0437\u0430\u0446\u0456\u044e (\u043e\u0440\u0438\u0433\u0456\u043d\u0430\u043b)","ActExit":"\u0412\u0438\u0445\u0456\u0434","PromptChoice":"\u0412\u0430\u0448 \u0432\u0438\u0431\u0456\u0440 [1]: ","SelectLangTitle":"\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044c \u043c\u043e\u0432\u0443 \u043b\u043e\u043a\u0430\u043b\u0456\u0437\u0430\u0446\u0456\u0457 (0 \u2014 \u043d\u0430\u0437\u0430\u0434):","SelectLangPrompt":"\u041d\u043e\u043c\u0435\u0440 \u0430\u0431\u043e \u043a\u043e\u0434 \u043c\u043e\u0432\u0438: ","NotFoundWarn":"[!] \u041d\u0435 \u0432\u0434\u0430\u043b\u043e\u0441\u044f \u0437\u043d\u0430\u0439\u0442\u0438 Antigravity \u0430\u0432\u0442\u043e\u043c\u0430\u0442\u0438\u0447\u043d\u043e.","NotFoundHint":"    \u0412\u043a\u0430\u0436\u0456\u0442\u044c \u043f\u0430\u043f\u043a\u0443 \u0437 Antigravity.exe, \u043d\u0430\u043f\u0440\u0438\u043a\u043b\u0430\u0434:","NotFoundPrompt":"\u0412\u0432\u0435\u0434\u0456\u0442\u044c \u0448\u043b\u044f\u0445 \u0434\u043e \u043f\u0430\u043f\u043a\u0438 \u0437 Antigravity.exe","NotFoundErr":"[-] \u041f\u043e\u043c\u0438\u043b\u043a\u0430: Antigravity.exe \u043d\u0435 \u0437\u043d\u0430\u0439\u0434\u0435\u043d\u043e \u0432 \u043f\u0430\u043f\u0446\u0456:","ReqDirMiss":"[!] Antigravity.exe \u043d\u0435 \u0437\u043d\u0430\u0439\u0434\u0435\u043d\u043e \u0432 \u043f\u0430\u043f\u0446\u0456:","Cancelled":"[*] \u0421\u043a\u0430\u0441\u043e\u0432\u0430\u043d\u043e \u043a\u043e\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447\u0435\u043c.","Unsupported":"[!] \u0423 \u0432\u0430\u0441 Antigravity {0}, \u043f\u0456\u0434\u0442\u0440\u0438\u043c\u0443\u044e\u0442\u044c\u0441\u044f: {1}.","UnsupportedAbort":"[-] \u0412\u0441\u0442\u0430\u043d\u043e\u0432\u043b\u0435\u043d\u043d\u044f \u0441\u043a\u0430\u0441\u043e\u0432\u0430\u043d\u043e: \u0432\u0438\u043a\u043e\u0440\u0438\u0441\u0442\u0430\u0439\u0442\u0435 -Force \u0434\u043b\u044f \u043d\u0430\u0431\u043e\u0440\u0443 {0}.","ForceMsg":"[*] \u0420\u0435\u0436\u0438\u043c -Force: \u0432\u0438\u0431\u0440\u0430\u043d\u043e \u043d\u0430\u0431\u0456\u0440 {0}.","OldVerOnlyRu":"[!] \u0412\u0435\u0440\u0441\u0456\u044f {0} \u043f\u0456\u0434\u0442\u0440\u0438\u043c\u0443\u0454 \u043b\u0438\u0448\u0435 \u0440\u043e\u0441\u0456\u0439\u0441\u044c\u043a\u0443 (ru). \u0412\u0441\u0442\u0430\u043d\u043e\u0432\u043b\u044e\u0454\u0442\u044c\u0441\u044f ru.","Downloading":"[*] \u0417\u0430\u0432\u0430\u043d\u0442\u0430\u0436\u0435\u043d\u043d\u044f \u043f\u0430\u043a\u0435\u0442\u0430 \u043b\u043e\u043a\u0430\u043b\u0456\u0437\u0430\u0446\u0456\u0457 \u0437 GitHub...","DownloadRel":"[*] \u0417\u0430\u0432\u0430\u043d\u0442\u0430\u0436\u0435\u043d\u043d\u044f v{0} \u0437 GitHub Releases...","DownloadFallback":"[!] \u0420\u0435\u043b\u0456\u0437 v{0} \u043d\u0435 \u0437\u043d\u0430\u0439\u0434\u0435\u043d\u043e, \u0437\u0430\u0432\u0430\u043d\u0442\u0430\u0436\u0435\u043d\u043d\u044f \u043f\u043e\u0432\u043d\u043e\u0433\u043e \u0430\u0440\u0445\u0456\u0432\u0443...","DownloadErr":"[-] \u041f\u043e\u043c\u0438\u043b\u043a\u0430 \u0437\u0430\u0432\u0430\u043d\u0442\u0430\u0436\u0435\u043d\u043d\u044f \u0430\u0440\u0445\u0456\u0432\u0443:","ClosingApp":"[*] \u0417\u0430\u043a\u0440\u0438\u0442\u0442\u044f \u0437\u0430\u043f\u0443\u0449\u0435\u043d\u0438\u0445 \u043f\u0440\u043e\u0446\u0435\u0441\u0456\u0432 Antigravity...","BackupCreated":"[+] \u0420\u0435\u0437\u0435\u0440\u0432\u043d\u0443 \u043a\u043e\u043f\u0456\u044e \u0437\u0431\u0435\u0440\u0435\u0436\u0435\u043d\u043e: app.asar.original_backup","BackupExists":"[*] \u0420\u0435\u0437\u0435\u0440\u0432\u043d\u0430 \u043a\u043e\u043f\u0456\u044f \u0432\u0436\u0435 \u0456\u0441\u043d\u0443\u0454.","BackupMissingWarn":"[!] \u0423\u0432\u0430\u0433\u0430: \u043f\u043e\u0442\u043e\u0447\u043d\u0438\u0439 app.asar \u0432\u0436\u0435 \u0437\u043c\u0456\u043d\u0435\u043d\u0438\u0439 \u0431\u0435\u0437 \u0440\u0435\u0437\u0435\u0440\u0432\u043d\u043e\u0457 \u043a\u043e\u043f\u0456\u0457.","CopyingBundle":"[*] \u041a\u043e\u043f\u0456\u044e\u0432\u0430\u043d\u043d\u044f \u043c\u043e\u0432\u043d\u043e\u0433\u043e \u043f\u0430\u043a\u0435\u0442\u0430 ({0}, {1})...","CopyingAsar":"[*] \u0412\u0441\u0442\u0430\u043d\u043e\u0432\u043b\u0435\u043d\u043d\u044f \u044f\u0434\u0440\u0430 Electron (app.asar \u0434\u043b\u044f {0})...","DoneTitle":"\u041b\u043e\u043a\u0430\u043b\u0456\u0437\u0430\u0446\u0456\u044e Antigravity {0} ({1}) \u0432\u0441\u0442\u0430\u043d\u043e\u0432\u043b\u0435\u043d\u043e!","DoneSafe":"\u2022 \u0412\u0430\u0448\u0456 \u043f\u0440\u043e\u0454\u043a\u0442\u0438, \u0447\u0430\u0442\u0438, \u0441\u0435\u0441\u0456\u044f \u0442\u0430 API-\u043a\u043b\u044e\u0447\u0456 \u0437\u0431\u0435\u0440\u0435\u0436\u0435\u043d\u043e.","DoneRestart":"\u2022 \u041f\u0435\u0440\u0435\u0437\u0430\u043f\u0443\u0441\u0442\u0456\u0442\u044c Antigravity \u0434\u043b\u044f \u0437\u0430\u0441\u0442\u043e\u0441\u0443\u0432\u0430\u043d\u043d\u044f \u043c\u043e\u0432\u0438.","UninstallStart":"[*] \u0412\u0456\u0434\u043d\u043e\u0432\u043b\u0435\u043d\u043d\u044f \u043e\u0440\u0438\u0433\u0456\u043d\u0430\u043b\u044c\u043d\u043e\u0457 \u0432\u0435\u0440\u0441\u0456\u0457 \u0432\u0456\u0434 Google...","UninstallRestored":"[+] \u041e\u0440\u0438\u0433\u0456\u043d\u0430\u043b\u044c\u043d\u0438\u0439 app.asar \u0432\u0456\u0434\u043d\u043e\u0432\u043b\u0435\u043d\u043e \u0437 \u0440\u0435\u0437\u0435\u0440\u0432\u043d\u043e\u0457 \u043a\u043e\u043f\u0456\u0457.","UninstallNoBackup":"[!] \u0420\u0435\u0437\u0435\u0440\u0432\u043d\u0443 \u043a\u043e\u043f\u0456\u044e app.asar.original_backup \u043d\u0435 \u0437\u043d\u0430\u0439\u0434\u0435\u043d\u043e.","UninstallRemoved":"[+] \u041a\u0430\u0442\u0430\u043b\u043e\u0433 web_bundle_ru \u0432\u0438\u0434\u0430\u043b\u0435\u043d\u043e.","UninstallDone":"\u041e\u0440\u0438\u0433\u0456\u043d\u0430\u043b\u044c\u043d\u0443 \u0432\u0435\u0440\u0441\u0456\u044e Antigravity \u0432\u0456\u0434\u043d\u043e\u0432\u043b\u0435\u043d\u043e!","RelaunchingApp":"[*] \u041f\u0435\u0440\u0435\u0437\u0430\u043f\u0443\u0441\u043a Antigravity...","TitleUnlock":"Antigravity Unlocker & Mods","StatusUnlocked":"\u0440\u043e\u0437\u0431\u043b\u043e\u043a\u043e\u0432\u0430\u043d\u043e + \u0434\u043e\u043f\u043e\u0432\u043d\u0435\u043d\u043d\u044f","ActUnlock":"\u0420\u043e\u0437\u0431\u043b\u043e\u043a\u0443\u0432\u0430\u0442\u0438 \u043c\u043e\u0432\u0443 + \u0434\u043e\u043f\u043e\u0432\u043d\u0435\u043d\u043d\u044f","ActLang18":"\u0417\u043c\u0456\u043d\u0438\u0442\u0438 \u043c\u043e\u0432\u0443 (18 \u043c\u043e\u0432)","ActRestore":"\u041f\u043e\u0432\u0435\u0440\u043d\u0443\u0442\u0438 \u043e\u0440\u0438\u0433\u0456\u043d\u0430\u043b (\u0432\u0456\u0434\u043a\u0430\u0442)"},"es":{"Title":"Antigravity Localizer","PathLabel":"Ruta","VersionLabel":"Versi\u00f3n","LangLabel":"Idioma","AutoTag":"[auto]","ManualTag":"[elegido]","DefaultTag":"[predet.]","StatusClean":"original","StatusPatched":"localizado","ChooseAction":"Seleccione una acci\u00f3n:","ActInstall":"Instalar localizaci\u00f3n","ActLang":"Cambiar idioma (13 idiomas)","ActUninstall":"Desinstalar (restaurar original)","ActExit":"Salir","PromptChoice":"Su elecci\u00f3n [1]: ","SelectLangTitle":"Seleccione el idioma (0 = volver):","SelectLangPrompt":"N\u00famero o c\u00f3digo: ","NotFoundWarn":"[!] No se pudo encontrar Antigravity autom\u00e1ticamente.","NotFoundHint":"    Introduzca la carpeta que contiene Antigravity.exe, ej.:","NotFoundPrompt":"Introduzca la ruta a la carpeta de Antigravity.exe","NotFoundErr":"[-] Error: no se encontr\u00f3 Antigravity.exe en:","ReqDirMiss":"[!] No se encontr\u00f3 Antigravity.exe en:","Cancelled":"[*] Cancelado por el usuario.","Unsupported":"[!] Antigravity instalado {0}, compatibles: {1}.","UnsupportedAbort":"[-] Cancelado: use -Force para instalar el paquete {0}.","ForceMsg":"[*] Modo -Force: usando el paquete {0}.","OldVerOnlyRu":"[!] La versi\u00f3n {0} solo admite ruso (ru). Se usar\u00e1 ru.","Downloading":"[*] Descargando archivos de localizaci\u00f3n desde GitHub...","DownloadRel":"[*] Descargando v{0} desde GitHub Releases...","DownloadFallback":"[!] Lanzamiento v{0} no encontrado, descargando repositorio completo...","DownloadErr":"[-] Error de descarga:","ClosingApp":"[*] Cerrando procesos de Antigravity en ejecuci\u00f3n...","BackupCreated":"[+] Copia de seguridad guardada: app.asar.original_backup","BackupExists":"[*] La copia de seguridad ya existe.","BackupMissingWarn":"[!] Aviso: el archivo app.asar actual ya est\u00e1 modificado sin copia.","CopyingBundle":"[*] Copiando paquete de idioma ({0}, {1})...","CopyingAsar":"[*] Instalando n\u00facleo Electron (app.asar para {0})...","DoneTitle":"\u00a1Localizaci\u00f3n Antigravity {0} ({1}) instalada!","DoneSafe":"\u2022 Sus proyectos, chats, sesi\u00f3n y claves API est\u00e1n intactos.","DoneRestart":"\u2022 Reinicie Antigravity para aplicar el idioma.","UninstallStart":"[*] Restaurando archivos originales de Google...","UninstallRestored":"[+] Archivo app.asar original restaurado.","UninstallNoBackup":"[!] No se encontr\u00f3 app.asar.original_backup.","UninstallRemoved":"[+] Carpeta web_bundle_ru eliminada.","UninstallDone":"\u00a1Antigravity original restaurado!","RelaunchingApp":"[*] Reiniciando Antigravity...","TitleUnlock":"Antigravity Unlocker & Mods","StatusUnlocked":"unlocked + mods","ActUnlock":"Unlock built-in language + mods","ActLang18":"Change language (18 languages)","ActRestore":"Restore original"},"pt-BR":{"Title":"Antigravity Localizer","PathLabel":"Caminho","VersionLabel":"Vers\u00e3o","LangLabel":"Idioma","AutoTag":"[auto]","ManualTag":"[escolhido]","DefaultTag":"[padr\u00e3o]","StatusClean":"original","StatusPatched":"localizado","ChooseAction":"Escolha uma a\u00e7\u00e3o:","ActInstall":"Instalar localiza\u00e7\u00e3o","ActLang":"Mudar idioma (13 idiomas)","ActUninstall":"Desinstalar (restaurar original)","ActExit":"Sair","PromptChoice":"Sua escolha [1]: ","SelectLangTitle":"Selecione o idioma (0 = voltar):","SelectLangPrompt":"N\u00famero ou c\u00f3digo: ","NotFoundWarn":"[!] N\u00e3o foi poss\u00edvel encontrar o Antigravity automaticamente.","NotFoundHint":"    Informe a pasta com Antigravity.exe, ex.:","NotFoundPrompt":"Digite o caminho da pasta com Antigravity.exe","NotFoundErr":"[-] Erro: Antigravity.exe n\u00e3o encontrado em:","ReqDirMiss":"[!] Antigravity.exe n\u00e3o encontrado em:","Cancelled":"[*] Cancelado pelo usu\u00e1rio.","Unsupported":"[!] Antigravity instalado {0}, suportados: {1}.","UnsupportedAbort":"[-] Abortado: use -Force para instalar o pacote {0}.","ForceMsg":"[*] Modo -Force: usando pacote {0}.","OldVerOnlyRu":"[!] A vers\u00e3o {0} suporta apenas russo (ru). Usando ru.","Downloading":"[*] Baixando arquivos de localiza\u00e7\u00e3o do GitHub...","DownloadRel":"[*] Baixando v{0} do GitHub Releases...","DownloadFallback":"[!] Release v{0} n\u00e3o encontrada, baixando arquivo completo...","DownloadErr":"[-] Erro ao baixar:","ClosingApp":"[*] Fechando processos do Antigravity...","BackupCreated":"[+] Backup original salvo: app.asar.original_backup","BackupExists":"[*] O backup j\u00e1 existe.","BackupMissingWarn":"[!] Aviso: o app.asar atual j\u00e1 est\u00e1 modificado sem backup.","CopyingBundle":"[*] Copiando pacote de idioma ({0}, {1})...","CopyingAsar":"[*] Instalando n\u00facleo Electron (app.asar para {0})...","DoneTitle":"Localiza\u00e7\u00e3o Antigravity {0} ({1}) instalada!","DoneSafe":"\u2022 Seus projetos, chats, sess\u00e3o e chaves API permanecem intactos.","DoneRestart":"\u2022 Reinicie o Antigravity para aplicar o idioma.","UninstallStart":"[*] Restaurando arquivos originais do Google...","UninstallRestored":"[+] app.asar original restaurado do backup.","UninstallNoBackup":"[!] Backup app.asar.original_backup n\u00e3o encontrado.","UninstallRemoved":"[+] Diret\u00f3rio web_bundle_ru removido.","UninstallDone":"Antigravity original restaurado!","RelaunchingApp":"[*] Reiniciando o Antigravity...","TitleUnlock":"Antigravity Unlocker & Mods","StatusUnlocked":"unlocked + mods","ActUnlock":"Unlock built-in language + mods","ActLang18":"Change language (18 languages)","ActRestore":"Restore original"},"de":{"Title":"Antigravity Localizer","PathLabel":"Pfad","VersionLabel":"Version","LangLabel":"Sprache","AutoTag":"[auto]","ManualTag":"[gew\u00e4hlt]","DefaultTag":"[Standard]","StatusClean":"Original","StatusPatched":"lokalisiert","ChooseAction":"Aktion w\u00e4hlen:","ActInstall":"Lokalisierung installieren","ActLang":"Sprache \u00e4ndern (13 Sprachen)","ActUninstall":"Deinstallieren (Original)","ActExit":"Beenden","PromptChoice":"Ihre Wahl [1]: ","SelectLangTitle":"Zielsprache w\u00e4hlen (0 = zur\u00fcck):","SelectLangPrompt":"Nummer oder Code: ","NotFoundWarn":"[!] Antigravity konnte nicht automatisch gefunden werden.","NotFoundHint":"    Ordner mit Antigravity.exe angeben, z. B.:","NotFoundPrompt":"Pfad zum Ordner mit Antigravity.exe eingeben","NotFoundErr":"[-] Fehler: Antigravity.exe nicht gefunden in:","ReqDirMiss":"[!] Antigravity.exe nicht gefunden in:","Cancelled":"[*] Vom Benutzer abgebrochen.","Unsupported":"[!] Installiertes Antigravity {0}, unterst\u00fctzt: {1}.","UnsupportedAbort":"[-] Abgebrochen: -Force \u00fcbergeben f\u00fcr Paket {0}.","ForceMsg":"[*] -Force-Modus: Paket {0} wird verwendet.","OldVerOnlyRu":"[!] Version {0} unterst\u00fctzt nur Russisch (ru). Fallback auf ru.","Downloading":"[*] Lokalisierungsdateien werden von GitHub geladen...","DownloadRel":"[*] Lade v{0} von GitHub Releases...","DownloadFallback":"[!] Release v{0} nicht gefunden, lade Archiv...","DownloadErr":"[-] Download-Fehler:","ClosingApp":"[*] Laufende Antigravity-Prozesse werden beendet...","BackupCreated":"[+] Original-Backup gespeichert: app.asar.original_backup","BackupExists":"[*] Backup existiert bereits.","BackupMissingWarn":"[!] Warnung: app.asar bereits ge\u00e4ndert ohne Backup.","CopyingBundle":"[*] Kopiere Sprachpaket ({0}, {1})...","CopyingAsar":"[*] Installiere Electron-Kern (app.asar f\u00fcr {0})...","DoneTitle":"Antigravity {0} ({1}) Lokalisierung installiert!","DoneSafe":"\u2022 Ihre Projekte, Chats, Sitzung und API-Schl\u00fcssel bleiben erhalten.","DoneRestart":"\u2022 Starten Sie Antigravity neu, um die Sprache anzuwenden.","UninstallStart":"[*] Originale Google-Dateien werden wiederhergestellt...","UninstallRestored":"[+] Original app.asar aus Backup wiederhergestellt.","UninstallNoBackup":"[!] Backup app.asar.original_backup nicht gefunden.","UninstallRemoved":"[+] Verzeichnis web_bundle_ru entfernt.","UninstallDone":"Originales Antigravity wiederhergestellt!","RelaunchingApp":"[*] Antigravity wird neu gestartet...","TitleUnlock":"Antigravity Unlocker & Mods","StatusUnlocked":"unlocked + mods","ActUnlock":"Unlock built-in language + mods","ActLang18":"Change language (18 languages)","ActRestore":"Restore original"},"fr":{"Title":"Antigravity Localizer","PathLabel":"Chemin","VersionLabel":"Version","LangLabel":"Langue","AutoTag":"[auto]","ManualTag":"[choisi]","DefaultTag":"[d\u00e9faut]","StatusClean":"original","StatusPatched":"localis\u00e9","ChooseAction":"Choisissez une action :","ActInstall":"Installer la localisation","ActLang":"Changer de langue (13 langues)","ActUninstall":"D\u00e9sinstaller (original)","ActExit":"Quitter","PromptChoice":"Votre choix [1] : ","SelectLangTitle":"Choisir la langue (0 = retour) :","SelectLangPrompt":"Num\u00e9ro ou code : ","NotFoundWarn":"[!] Antigravity introuvable automatiquement.","NotFoundHint":"    Indiquez le dossier contenant Antigravity.exe, ex. :","NotFoundPrompt":"Chemin du dossier contenant Antigravity.exe","NotFoundErr":"[-] Erreur : Antigravity.exe introuvable dans :","ReqDirMiss":"[!] Antigravity.exe introuvable dans :","Cancelled":"[*] Annul\u00e9 par l'utilisateur.","Unsupported":"[!] Antigravity install\u00e9 {0}, pris en charge : {1}.","UnsupportedAbort":"[-] Annul\u00e9 : passez -Force pour le pack {0}.","ForceMsg":"[*] Mode -Force : utilisation du pack {0}.","OldVerOnlyRu":"[!] La version {0} ne prend en charge que le russe (ru).","Downloading":"[*] T\u00e9l\u00e9chargement depuis GitHub...","DownloadRel":"[*] T\u00e9l\u00e9chargement de v{0} depuis GitHub Releases...","DownloadFallback":"[!] Release v{0} introuvable, t\u00e9l\u00e9chargement du d\u00e9p\u00f4t...","DownloadErr":"[-] Erreur de t\u00e9l\u00e9chargement :","ClosingApp":"[*] Fermeture des processus Antigravity en cours...","BackupCreated":"[+] Sauvegarde enregistr\u00e9e : app.asar.original_backup","BackupExists":"[*] La sauvegarde existe d\u00e9j\u00e0.","BackupMissingWarn":"[!] Attention : app.asar modifi\u00e9 sans sauvegarde.","CopyingBundle":"[*] Copie du pack de langue ({0}, {1})...","CopyingAsar":"[*] Installation du noyau Electron (app.asar {0})...","DoneTitle":"Localisation Antigravity {0} ({1}) install\u00e9e !","DoneSafe":"\u2022 Vos projets, discussions, session et cl\u00e9s API sont intacts.","DoneRestart":"\u2022 Red\u00e9marrez Antigravity pour appliquer la langue.","UninstallStart":"[*] Restauration des fichiers Google d'origine...","UninstallRestored":"[+] app.asar d'origine restaur\u00e9 depuis la sauvegarde.","UninstallNoBackup":"[!] Sauvegarde app.asar.original_backup introuvable.","UninstallRemoved":"[+] Dossier web_bundle_ru supprim\u00e9.","UninstallDone":"Antigravity d'origine restaur\u00e9 !","RelaunchingApp":"[*] Red\u00e9marrage d'Antigravity...","TitleUnlock":"Antigravity Unlocker & Mods","StatusUnlocked":"unlocked + mods","ActUnlock":"Unlock built-in language + mods","ActLang18":"Change language (18 languages)","ActRestore":"Restore original"},"ja":{"Title":"Antigravity Localizer","PathLabel":"\u30d1\u30b9","VersionLabel":"\u30d0\u30fc\u30b8\u30e7\u30f3","LangLabel":"\u8a00\u8a9e","AutoTag":"[\u81ea\u52d5]","ManualTag":"[\u9078\u629e\u6e08\u307f]","DefaultTag":"[\u65e2\u5b9a]","StatusClean":"\u30aa\u30ea\u30b8\u30ca\u30eb","StatusPatched":"\u30ed\u30fc\u30ab\u30e9\u30a4\u30ba\u6e08\u307f","ChooseAction":"\u64cd\u4f5c\u3092\u9078\u629e:","ActInstall":"\u30ed\u30fc\u30ab\u30e9\u30a4\u30ba\u3092\u30a4\u30f3\u30b9\u30c8\u30fc\u30eb","ActLang":"\u8a00\u8a9e\u3092\u5909\u66f4 (13\u8a00\u8a9e)","ActUninstall":"\u30a2\u30f3\u30a4\u30f3\u30b9\u30c8\u30fc\u30eb (\u5143\u306b\u623b\u3059)","ActExit":"\u7d42\u4e86","PromptChoice":"\u9078\u629e [1]: ","SelectLangTitle":"\u8a00\u8a9e\u3092\u9078\u629e\u3057\u3066\u304f\u3060\u3055\u3044 (0 = \u623b\u308b):","SelectLangPrompt":"\u756a\u53f7\u307e\u305f\u306f\u8a00\u8a9e\u30b3\u30fc\u30c9: ","NotFoundWarn":"[!] Antigravity \u304c\u81ea\u52d5\u3067\u898b\u3064\u304b\u308a\u307e\u305b\u3093\u3067\u3057\u305f\u3002","NotFoundHint":"    Antigravity.exe \u304c\u3042\u308b\u30d5\u30a9\u30eb\u30c0\u3092\u6307\u5b9a\u3057\u3066\u304f\u3060\u3055\u3044\u3002\u4f8b:","NotFoundPrompt":"Antigravity.exe \u306e\u30d5\u30a9\u30eb\u30c0\u30d1\u30b9\u3092\u5165\u529b","NotFoundErr":"[-] \u30a8\u30e9\u30fc: Antigravity.exe \u304c\u898b\u3064\u304b\u308a\u307e\u305b\u3093:","ReqDirMiss":"[!] Antigravity.exe \u304c\u898b\u3064\u304b\u308a\u307e\u305b\u3093:","Cancelled":"[*] \u30e6\u30fc\u30b6\u30fc\u306b\u3088\u308a\u30ad\u30e3\u30f3\u30bb\u30eb\u3055\u308c\u307e\u3057\u305f\u3002","Unsupported":"[!] \u73fe\u5728\u306e Antigravity {0}\u3001\u5bfe\u5fdc\u30d0\u30fc\u30b8\u30e7\u30f3: {1}\u3002","UnsupportedAbort":"[-] \u4e2d\u6b62\u3057\u307e\u3057\u305f: {0} \u30d1\u30c3\u30af\u3092\u4f7f\u3046\u306b\u306f -Force \u3092\u6307\u5b9a\u3057\u3066\u304f\u3060\u3055\u3044\u3002","ForceMsg":"[*] -Force \u30e2\u30fc\u30c9: {0} \u30d1\u30c3\u30af\u3092\u4f7f\u7528\u3057\u307e\u3059\u3002","OldVerOnlyRu":"[!] \u30d0\u30fc\u30b8\u30e7\u30f3 {0} \u306f\u30ed\u30b7\u30a2\u8a9e (ru) \u306e\u307f\u5bfe\u5fdc\u3067\u3059\u3002ru \u3092\u9069\u7528\u3057\u307e\u3059\u3002","Downloading":"[*] GitHub \u304b\u3089\u8a00\u8a9e\u30d5\u30a1\u30a4\u30eb\u3092\u30c0\u30a6\u30f3\u30ed\u30fc\u30c9\u4e2d...","DownloadRel":"[*] GitHub Releases \u304b\u3089 v{0} \u3092\u30c0\u30a6\u30f3\u30ed\u30fc\u30c9\u4e2d...","DownloadFallback":"[!] \u30ea\u30ea\u30fc\u30b9 v{0} \u304c\u898b\u3064\u304b\u3089\u306a\u3044\u305f\u3081\u5168\u4f53\u3092\u30c0\u30a6\u30f3\u30ed\u30fc\u30c9\u4e2d...","DownloadErr":"[-] \u30c0\u30a6\u30f3\u30ed\u30fc\u30c9\u30a8\u30e9\u30fc:","ClosingApp":"[*] \u5b9f\u884c\u4e2d\u306e Antigravity \u3092\u7d42\u4e86\u3057\u3066\u3044\u307e\u3059...","BackupCreated":"[+] \u30d0\u30c3\u30af\u30a2\u30c3\u30d7\u3092\u4fdd\u5b58\u3057\u307e\u3057\u305f: app.asar.original_backup","BackupExists":"[*] \u30d0\u30c3\u30af\u30a2\u30c3\u30d7\u306f\u65e2\u306b\u5b58\u5728\u3057\u307e\u3059\u3002","BackupMissingWarn":"[!] \u8b66\u544a: app.asar \u306f\u30d0\u30c3\u30af\u30a2\u30c3\u30d7\u306a\u3057\u3067\u5909\u66f4\u3055\u308c\u3066\u3044\u307e\u3059\u3002","CopyingBundle":"[*] \u8a00\u8a9e\u30d0\u30f3\u30c9\u30eb\u3092\u30b3\u30d4\u30fc\u4e2d ({0}, {1})...","CopyingAsar":"[*] Electron \u30b3\u30a2\u3092\u30a4\u30f3\u30b9\u30c8\u30fc\u30eb\u4e2d (app.asar {0})...","DoneTitle":"Antigravity {0} ({1}) \u306e\u30ed\u30fc\u30ab\u30e9\u30a4\u30ba\u304c\u5b8c\u4e86\u3057\u307e\u3057\u305f!","DoneSafe":"\u2022 \u30d7\u30ed\u30b8\u30a7\u30af\u30c8\u3001\u30c1\u30e3\u30c3\u30c8\u3001\u30bb\u30c3\u30b7\u30e7\u30f3\u3001API\u30ad\u30fc\u306f\u305d\u306e\u307e\u307e\u4fdd\u8b77\u3055\u308c\u307e\u3059\u3002","DoneRestart":"\u2022 \u8a00\u8a9e\u3092\u53cd\u6620\u3059\u308b\u305f\u3081 Antigravity \u3092\u518d\u8d77\u52d5\u3057\u3066\u304f\u3060\u3055\u3044\u3002","UninstallStart":"[*] Google \u30aa\u30ea\u30b8\u30ca\u30eb\u30d5\u30a1\u30a4\u30eb\u3092\u5fa9\u5143\u4e2d...","UninstallRestored":"[+] \u30d0\u30c3\u30af\u30a2\u30c3\u30d7\u304b\u3089 app.asar \u3092\u5fa9\u5143\u3057\u307e\u3057\u305f\u3002","UninstallNoBackup":"[!] app.asar.original_backup \u304c\u898b\u3064\u304b\u308a\u307e\u305b\u3093\u3002","UninstallRemoved":"[+] web_bundle_ru \u30d5\u30a9\u30eb\u30c0\u3092\u524a\u9664\u3057\u307e\u3057\u305f\u3002","UninstallDone":"\u30aa\u30ea\u30b8\u30ca\u30eb\u306e Antigravity \u3092\u5fa9\u5143\u3057\u307e\u3057\u305f!","RelaunchingApp":"[*] Antigravity \u3092\u518d\u8d77\u52d5\u3057\u3066\u3044\u307e\u3059...","TitleUnlock":"Antigravity Unlocker & Mods","StatusUnlocked":"unlocked + mods","ActUnlock":"Unlock built-in language + mods","ActLang18":"Change language (18 languages)","ActRestore":"Restore original"},"ko":{"Title":"Antigravity Localizer","PathLabel":"\uacbd\ub85c","VersionLabel":"\ubc84\uc804","LangLabel":"\uc5b8\uc5b4","AutoTag":"[\uc790\ub3d9]","ManualTag":"[\uc120\ud0dd\ub428]","DefaultTag":"[\uae30\ubcf8\uac12]","StatusClean":"\uc6d0\ubcf8","StatusPatched":"\ud604\uc9c0\ud654\ub428","ChooseAction":"\uc791\uc5c5\uc744 \uc120\ud0dd\ud558\uc138\uc694:","ActInstall":"\ud604\uc9c0\ud654 \uc124\uce58","ActLang":"\uc5b8\uc5b4 \ubcc0\uacbd (13\uac1c \uc5b8\uc5b4)","ActUninstall":"\uc81c\uac70 (\uc6d0\ubcf8 \ubcf5\uc6d0)","ActExit":"\uc885\ub8cc","PromptChoice":"\uc120\ud0dd [1]: ","SelectLangTitle":"\ub300\uc0c1 \uc5b8\uc5b4\ub97c \uc120\ud0dd\ud558\uc138\uc694 (0 = \ub4a4\ub85c):","SelectLangPrompt":"\ubc88\ud638 \ub610\ub294 \uc5b8\uc5b4 \ucf54\ub4dc: ","NotFoundWarn":"[!] Antigravity\ub97c \uc790\ub3d9\uc73c\ub85c \ucc3e\uc9c0 \ubabb\ud588\uc2b5\ub2c8\ub2e4.","NotFoundHint":"    Antigravity.exe\uac00 \uc788\ub294 \ud3f4\ub354 \uacbd\ub85c\ub97c \uc785\ub825\ud558\uc138\uc694. \uc608:","NotFoundPrompt":"Antigravity.exe \ud3f4\ub354 \uacbd\ub85c \uc785\ub825","NotFoundErr":"[-] \uc624\ub958: Antigravity.exe\ub97c \ucc3e\uc744 \uc218 \uc5c6\uc2b5\ub2c8\ub2e4:","ReqDirMiss":"[!] Antigravity.exe\ub97c \ucc3e\uc744 \uc218 \uc5c6\uc2b5\ub2c8\ub2e4:","Cancelled":"[*] \uc0ac\uc6a9\uc790\uac00 \ucde8\uc18c\ud588\uc2b5\ub2c8\ub2e4.","Unsupported":"[!] \uc124\uce58\ub41c Antigravity {0}, \uc9c0\uc6d0 \ubc84\uc804: {1}.","UnsupportedAbort":"[-] \uc911\ub2e8\ub428: {0} \ud329\uc744 \uc124\uce58\ud558\ub824\uba74 -Force\ub97c \uc804\ub2ec\ud558\uc138\uc694.","ForceMsg":"[*] -Force \ubaa8\ub4dc: {0} \ud329\uc744 \uc0ac\uc6a9\ud569\ub2c8\ub2e4.","OldVerOnlyRu":"[!] \ubc84\uc804 {0}\uc740 \ub7ec\uc2dc\uc544\uc5b4(ru)\ub9cc \uc9c0\uc6d0\ud569\ub2c8\ub2e4. ru\ub85c \uc124\uce58\ud569\ub2c8\ub2e4.","Downloading":"[*] GitHub\uc5d0\uc11c \ud604\uc9c0\ud654 \ud30c\uc77c \ub2e4\uc6b4\ub85c\ub4dc \uc911...","DownloadRel":"[*] GitHub Releases\uc5d0\uc11c v{0} \ub2e4\uc6b4\ub85c\ub4dc \uc911...","DownloadFallback":"[!] \ub9b4\ub9ac\uc2a4 v{0}\uc744(\ub97c) \ucc3e\uc9c0 \ubabb\ud574 \uc804\uccb4 \uc800\uc7a5\uc18c\ub97c \ub2e4\uc6b4\ub85c\ub4dc\ud569\ub2c8\ub2e4...","DownloadErr":"[-] \ub2e4\uc6b4\ub85c\ub4dc \uc624\ub958:","ClosingApp":"[*] \uc2e4\ud589 \uc911\uc778 Antigravity \ud504\ub85c\uc138\uc2a4\ub97c \uc885\ub8cc\ud558\ub294 \uc911...","BackupCreated":"[+] \uc6d0\ubcf8 \ubc31\uc5c5 \uc800\uc7a5\ub428: app.asar.original_backup","BackupExists":"[*] \ubc31\uc5c5\uc774 \uc774\ubbf8 \uc874\uc7ac\ud569\ub2c8\ub2e4.","BackupMissingWarn":"[!] \uacbd\uace0: \ud604\uc7ac app.asar\uac00 \ubc31\uc5c5 \uc5c6\uc774 \uc774\ubbf8 \uc218\uc815\ub418\uc5c8\uc2b5\ub2c8\ub2e4.","CopyingBundle":"[*] \uc5b8\uc5b4 \ubc88\ub4e4 \ubcf5\uc0ac \uc911 ({0}, {1})...","CopyingAsar":"[*] Electron \ucf54\uc5b4 \uc124\uce58 \uc911 (app.asar {0})...","DoneTitle":"Antigravity {0} ({1}) \ud604\uc9c0\ud654 \uc124\uce58 \uc644\ub8cc!","DoneSafe":"\u2022 \ud504\ub85c\uc81d\ud2b8, \ucc44\ud305, \uc138\uc158 \ubc0f API \ud0a4\ub294 \uadf8\ub300\ub85c \ubcf4\uc874\ub429\ub2c8\ub2e4.","DoneRestart":"\u2022 \uc5b8\uc5b4\ub97c \uc801\uc6a9\ud558\ub824\uba74 Antigravity\ub97c \ub2e4\uc2dc \uc2dc\uc791\ud558\uc138\uc694.","UninstallStart":"[*] Google \uc6d0\ubcf8 \ud30c\uc77c \ubcf5\uc6d0 \uc911...","UninstallRestored":"[+] \ubc31\uc5c5\uc5d0\uc11c \uc6d0\ubcf8 app.asar\ub97c \ubcf5\uc6d0\ud588\uc2b5\ub2c8\ub2e4.","UninstallNoBackup":"[!] app.asar.original_backup \ubc31\uc5c5\uc744 \ucc3e\uc9c0 \ubabb\ud588\uc2b5\ub2c8\ub2e4.","UninstallRemoved":"[+] web_bundle_ru \ud3f4\ub354\ub97c \uc0ad\uc81c\ud588\uc2b5\ub2c8\ub2e4.","UninstallDone":"\uc6d0\ubcf8 Antigravity\uac00 \ubcf5\uc6d0\ub418\uc5c8\uc2b5\ub2c8\ub2e4!","RelaunchingApp":"[*] Antigravity\ub97c \ub2e4\uc2dc \uc2dc\uc791\ud558\ub294 \uc911...","TitleUnlock":"Antigravity Unlocker & Mods","StatusUnlocked":"unlocked + mods","ActUnlock":"Unlock built-in language + mods","ActLang18":"Change language (18 languages)","ActRestore":"Restore original"},"tr":{"Title":"Antigravity Localizer","PathLabel":"Yol","VersionLabel":"S\u00fcr\u00fcm","LangLabel":"Dil","AutoTag":"[oto]","ManualTag":"[se\u00e7ildi]","DefaultTag":"[varsay\u0131lan]","StatusClean":"orijinal","StatusPatched":"yerelle\u015ftirildi","ChooseAction":"\u0130\u015flem se\u00e7in:","ActInstall":"Yerelle\u015ftirmeyi kur","ActLang":"Dil de\u011fi\u015ftir (13 dil)","ActUninstall":"Kald\u0131r (orijinale d\u00f6n)","ActExit":"\u00c7\u0131k\u0131\u015f","PromptChoice":"Se\u00e7iminiz [1]: ","SelectLangTitle":"Hedef dili se\u00e7in (0 = geri):","SelectLangPrompt":"Numara veya kod: ","NotFoundWarn":"[!] Antigravity otomatik olarak bulunamad\u0131.","NotFoundHint":"    Antigravity.exe klas\u00f6r\u00fcn\u00fc girin, \u00f6rn.:","NotFoundPrompt":"Antigravity.exe klas\u00f6r yolunu girin","NotFoundErr":"[-] Hata: Antigravity.exe bulunamad\u0131:","ReqDirMiss":"[!] Antigravity.exe bulunamad\u0131:","Cancelled":"[*] Kullan\u0131c\u0131 taraf\u0131ndan iptal edildi.","Unsupported":"[!] Y\u00fckl\u00fc Antigravity {0}, desteklenenler: {1}.","UnsupportedAbort":"[-] \u0130ptal edildi: {0} paketi i\u00e7in -Force kullan\u0131n.","ForceMsg":"[*] -Force modu: {0} paketi kullan\u0131l\u0131yor.","OldVerOnlyRu":"[!] {0} s\u00fcr\u00fcm\u00fc yaln\u0131zca Rus\u00e7a (ru) destekler. ru uygulan\u0131yor.","Downloading":"[*] GitHub \u00fczerinden yerelle\u015ftirme dosyalar\u0131 indiriliyor...","DownloadRel":"[*] GitHub Releases \u00fczerinden v{0} indiriliyor...","DownloadFallback":"[!] v{0} s\u00fcr\u00fcm\u00fc bulunamad\u0131, tam ar\u015fiv indiriliyor...","DownloadErr":"[-] \u0130ndirme hatas\u0131:","ClosingApp":"[*] \u00c7al\u0131\u015fan Antigravity i\u015flemleri kapat\u0131l\u0131yor...","BackupCreated":"[+] Orijinal yedek kaydedildi: app.asar.original_backup","BackupExists":"[*] Yedek zaten mevcut.","BackupMissingWarn":"[!] Uyar\u0131: Mevcut app.asar yedeksiz de\u011fi\u015ftirilmi\u015f.","CopyingBundle":"[*] Dil paketi kopyalan\u0131yor ({0}, {1})...","CopyingAsar":"[*] Electron \u00e7ekirde\u011fi kuruluyor (app.asar {0})...","DoneTitle":"Antigravity {0} ({1}) yerelle\u015ftirmesi kuruldu!","DoneSafe":"\u2022 Projeleriniz, sohbetleriniz, oturum ve API anahtarlar\u0131n\u0131z korunur.","DoneRestart":"\u2022 Dili uygulamak i\u00e7in Antigravity'yi yeniden ba\u015flat\u0131n.","UninstallStart":"[*] Orijinal Google dosyalar\u0131 geri y\u00fckleniyor...","UninstallRestored":"[+] Orijinal app.asar yedekten geri y\u00fcklendi.","UninstallNoBackup":"[!] app.asar.original_backup yede\u011fi bulunamad\u0131.","UninstallRemoved":"[+] web_bundle_ru klas\u00f6r\u00fc kald\u0131r\u0131ld\u0131.","UninstallDone":"Orijinal Antigravity geri y\u00fcklendi!","RelaunchingApp":"[*] Antigravity yeniden ba\u015flat\u0131l\u0131yor...","TitleUnlock":"Antigravity Unlocker & Mods","StatusUnlocked":"unlocked + mods","ActUnlock":"Unlock built-in language + mods","ActLang18":"Change language (18 languages)","ActRestore":"Restore original"},"pl":{"Title":"Antigravity Localizer","PathLabel":"\u015acie\u017cka","VersionLabel":"Wersja","LangLabel":"J\u0119zyk","AutoTag":"[auto]","ManualTag":"[wybrano]","DefaultTag":"[domy\u015blnie]","StatusClean":"orygina\u0142","StatusPatched":"zlokalizowano","ChooseAction":"Wybierz dzia\u0142anie:","ActInstall":"Zainstaluj lokalizacj\u0119","ActLang":"Zmie\u0144 j\u0119zyk (13 j\u0119zyk\u00f3w)","ActUninstall":"Odinstaluj (orygina\u0142)","ActExit":"Wyj\u015bcie","PromptChoice":"Tw\u00f3j wyb\u00f3r [1]: ","SelectLangTitle":"Wybierz j\u0119zyk docelowy (0 = powr\u00f3t):","SelectLangPrompt":"Numer lub kod j\u0119zyka: ","NotFoundWarn":"[!] Nie uda\u0142o si\u0119 automatycznie znale\u017a\u0107 Antigravity.","NotFoundHint":"    Podaj folder z Antigravity.exe, np.:","NotFoundPrompt":"Podaj \u015bcie\u017ck\u0119 do folderu z Antigravity.exe","NotFoundErr":"[-] B\u0142\u0105d: nie znaleziono Antigravity.exe w:","ReqDirMiss":"[!] Nie znaleziono Antigravity.exe w:","Cancelled":"[*] Anulowano przez u\u017cytkownika.","Unsupported":"[!] Zainstalowany Antigravity {0}, obs\u0142ugiwane: {1}.","UnsupportedAbort":"[-] Przerwano: u\u017cyj -Force dla pakietu {0}.","ForceMsg":"[*] Tryb -Force: u\u017cywanie pakietu {0}.","OldVerOnlyRu":"[!] Wersja {0} obs\u0142uguje tylko rosyjski (ru). Wybrano ru.","Downloading":"[*] Pobieranie plik\u00f3w lokalizacji z GitHub...","DownloadRel":"[*] Pobieranie v{0} z GitHub Releases...","DownloadFallback":"[!] Nie znaleziono wydania v{0}, pobieranie pe\u0142nego archiwum...","DownloadErr":"[-] B\u0142\u0105d pobierania:","ClosingApp":"[*] Zamykanie uruchomionych proces\u00f3w Antigravity...","BackupCreated":"[+] Zapisano kopi\u0119 zapasow\u0105: app.asar.original_backup","BackupExists":"[*] Kopia zapasowa ju\u017c istnieje.","BackupMissingWarn":"[!] Uwaga: obecny plik app.asar zosta\u0142 zmodyfikowany bez kopii.","CopyingBundle":"[*] Kopiowanie pakietu j\u0119zykowego ({0}, {1})...","CopyingAsar":"[*] Instalowanie rdzenia Electron (app.asar dla {0})...","DoneTitle":"Lokalizacja Antigravity {0} ({1}) zainstalowana!","DoneSafe":"\u2022 Twoje projekty, czaty, sesja i klucze API pozosta\u0142y nietkni\u0119te.","DoneRestart":"\u2022 Uruchom ponownie Antigravity, aby zastosowa\u0107 j\u0119zyk.","UninstallStart":"[*] Przywracanie oryginalnych plik\u00f3w Google...","UninstallRestored":"[+] Przywr\u00f3cono oryginalny app.asar z kopii zapasowej.","UninstallNoBackup":"[!] Nie znaleziono kopii app.asar.original_backup.","UninstallRemoved":"[+] Usuni\u0119to katalog web_bundle_ru.","UninstallDone":"Przywr\u00f3cono oryginalny Antigravity!","RelaunchingApp":"[*] Ponowne uruchamianie Antigravity...","TitleUnlock":"Antigravity Unlocker & Mods","StatusUnlocked":"unlocked + mods","ActUnlock":"Unlock built-in language + mods","ActLang18":"Change language (18 languages)","ActRestore":"Restore original"},"en":{"Title":"Antigravity Localizer","PathLabel":"Path","VersionLabel":"Version","LangLabel":"Language","AutoTag":"[auto]","ManualTag":"[selected]","DefaultTag":"[default]","StatusClean":"clean","StatusPatched":"localized","ChooseAction":"Select action:","ActInstall":"Install localization","ActLang":"Change language (13 languages)","ActUninstall":"Uninstall (restore original)","ActExit":"Exit","PromptChoice":"Choice [1]: ","SelectLangTitle":"Select target language (0 = back):","SelectLangPrompt":"Number or code: ","NotFoundWarn":"[!] Could not find Antigravity automatically.","NotFoundHint":"    Enter the folder containing Antigravity.exe, e.g.:","NotFoundPrompt":"Enter path to Antigravity.exe folder","NotFoundErr":"[-] Error: Antigravity.exe not found in:","ReqDirMiss":"[!] Antigravity.exe not found in:","Cancelled":"[*] Cancelled by user.","Unsupported":"[!] Installed Antigravity {0}, supported: {1}.","UnsupportedAbort":"[-] Aborted: pass -Force to install the {0} pack.","ForceMsg":"[*] -Force mode: using {0} pack.","OldVerOnlyRu":"[!] Version {0} only supports Russian (ru). Falling back to ru.","Downloading":"[*] Downloading localization files from GitHub...","DownloadRel":"[*] Downloading v{0} from GitHub Releases...","DownloadFallback":"[!] Release v{0} not found, downloading repository archive...","DownloadErr":"[-] Download error:","ClosingApp":"[*] Closing running Antigravity processes...","BackupCreated":"[+] Original backup saved: app.asar.original_backup","BackupExists":"[*] Backup already exists.","BackupMissingWarn":"[!] Warning: current app.asar is already modified without a backup.","CopyingBundle":"[*] Copying language bundle ({0}, {1})...","CopyingAsar":"[*] Installing Electron core (app.asar for {0})...","DoneTitle":"Antigravity {0} ({1}) localization installed!","DoneSafe":"\u2022 Your projects, chats, session and API keys are untouched.","DoneRestart":"\u2022 Restart Antigravity to apply the language.","UninstallStart":"[*] Restoring original Google files...","UninstallRestored":"[+] Original app.asar restored from backup.","UninstallNoBackup":"[!] Backup app.asar.original_backup not found.","UninstallRemoved":"[+] Removed web_bundle_ru directory.","UninstallDone":"Original Antigravity restored!","RelaunchingApp":"[*] Relaunching Antigravity...","TitleUnlock":"Antigravity Unlocker & Mods","StatusUnlocked":"unlocked + mods","ActUnlock":"Unlock built-in language + mods","ActLang18":"Change language (18 languages)","ActRestore":"Restore original"},"be":{"Title":"Antigravity Localizer","PathLabel":"\u0428\u043b\u044f\u0445","VersionLabel":"\u0412\u0435\u0440\u0441\u0456\u044f","LangLabel":"\u041c\u043e\u0432\u0430","AutoTag":"[\u0430\u045e\u0442\u0430]","ManualTag":"[\u0432\u044b\u0431\u0440\u0430\u043d\u0430]","DefaultTag":"[\u043f\u0430 \u0437\u043c\u0430\u045e\u0447\u0430\u043d\u043d\u0456]","StatusClean":"\u0430\u0440\u044b\u0433\u0456\u043d\u0430\u043b","StatusPatched":"\u043b\u0430\u043a\u0430\u043b\u0456\u0437\u0430\u0432\u0430\u043d\u0430","ChooseAction":"\u0410\u0431\u044f\u0440\u044b\u0446\u0435 \u0434\u0437\u0435\u044f\u043d\u043d\u0435:","ActInstall":"\u0423\u0441\u0442\u0430\u043b\u044f\u0432\u0430\u0446\u044c \u043b\u0430\u043a\u0430\u043b\u0456\u0437\u0430\u0446\u044b\u044e","ActLang":"\u0417\u043c\u044f\u043d\u0456\u0446\u044c \u043c\u043e\u0432\u0443 (13 \u043c\u043e\u045e)","ActUninstall":"\u0412\u044b\u0434\u0430\u043b\u0456\u0446\u044c \u043b\u0430\u043a\u0430\u043b\u0456\u0437\u0430\u0446\u044b\u044e (\u0430\u0440\u044b\u0433\u0456\u043d\u0430\u043b)","ActExit":"\u0412\u044b\u0445\u0430\u0434","PromptChoice":"\u0412\u0430\u0448 \u0432\u044b\u0431\u0430\u0440 [1]: ","SelectLangTitle":"\u0410\u0431\u044f\u0440\u044b\u0446\u0435 \u043c\u043e\u0432\u0443 \u043b\u0430\u043a\u0430\u043b\u0456\u0437\u0430\u0446\u044b\u0456 (0 \u2014 \u043d\u0430\u0437\u0430\u0434):","SelectLangPrompt":"\u041d\u0443\u043c\u0430\u0440 \u0430\u0431\u043e \u043a\u043e\u0434 \u043c\u043e\u0432\u044b: ","NotFoundWarn":"[!] \u041d\u0435 \u045e\u0434\u0430\u043b\u043e\u0441\u044f \u0437\u043d\u0430\u0439\u0441\u0446\u0456 Antigravity \u0430\u045e\u0442\u0430\u043c\u0430\u0442\u044b\u0447\u043d\u0430.","NotFoundHint":"    \u0423\u043a\u0430\u0436\u044b\u0446\u0435 \u043f\u0430\u043f\u043a\u0443 \u0437 Antigravity.exe, \u043d\u0430\u043f\u0440\u044b\u043a\u043b\u0430\u0434:","NotFoundPrompt":"\u0423\u0432\u044f\u0434\u0437\u0456\u0446\u0435 \u0448\u043b\u044f\u0445 \u0434\u0430 \u043f\u0430\u043f\u043a\u0456 \u0437 Antigravity.exe","NotFoundErr":"[-] \u041f\u0430\u043c\u044b\u043b\u043a\u0430: Antigravity.exe \u043d\u0435 \u0437\u043d\u043e\u0439\u0434\u0437\u0435\u043d\u044b \u045e \u043f\u0430\u043f\u0446\u044b:","ReqDirMiss":"[!] Antigravity.exe \u043d\u0435 \u0437\u043d\u043e\u0439\u0434\u0437\u0435\u043d\u044b \u045e \u043f\u0430\u043f\u0446\u044b:","Cancelled":"[*] \u0410\u0434\u043c\u0435\u043d\u0435\u043d\u0430 \u043a\u0430\u0440\u044b\u0441\u0442\u0430\u043b\u044c\u043d\u0456\u043a\u0430\u043c.","Unsupported":"[!] \u0423 \u0432\u0430\u0441 Antigravity {0}, \u043f\u0430\u0434\u0442\u0440\u044b\u043c\u043b\u0456\u0432\u0430\u044e\u0446\u0446\u0430: {1}.","UnsupportedAbort":"[-] \u0423\u0441\u0442\u0430\u043b\u044f\u0432\u0430\u043d\u043d\u0435 \u0430\u0434\u043c\u0435\u043d\u0435\u043d\u0430: \u0432\u044b\u043a\u0430\u0440\u044b\u0441\u0442\u043e\u045e\u0432\u0430\u0439\u0446\u0435 -Force \u0434\u043b\u044f \u043d\u0430\u0431\u043e\u0440\u0443 {0}.","ForceMsg":"[*] \u0420\u044d\u0436\u044b\u043c -Force: \u0430\u0431\u0440\u0430\u043d\u044b \u043d\u0430\u0431\u043e\u0440 {0}.","OldVerOnlyRu":"[!] \u0412\u0435\u0440\u0441\u0456\u044f {0} \u043f\u0430\u0434\u0442\u0440\u044b\u043c\u043b\u0456\u0432\u0430\u0435 \u0442\u043e\u043b\u044c\u043a\u0456 \u0440\u0443\u0441\u043a\u0443\u044e (ru). \u0423\u0441\u0442\u0430\u043b\u0451\u045e\u0432\u0430\u0435\u0446\u0446\u0430 ru.","Downloading":"[*] \u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430 \u043f\u0430\u043a\u0435\u0442\u0430 \u043b\u0430\u043a\u0430\u043b\u0456\u0437\u0430\u0446\u044b\u0456 \u0437 GitHub...","DownloadRel":"[*] \u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430 v{0} \u0437 GitHub Releases...","DownloadFallback":"[!] \u0420\u044d\u043b\u0456\u0437 v{0} \u043d\u0435 \u0437\u043d\u043e\u0439\u0434\u0437\u0435\u043d\u044b, \u0437\u0430\u0433\u0440\u0443\u0437\u043a\u0430 \u043f\u043e\u045e\u043d\u0430\u0433\u0430 \u0430\u0440\u0445\u0456\u0432\u0430...","DownloadErr":"[-] \u041f\u0430\u043c\u044b\u043b\u043a\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043a\u0456 \u0430\u0440\u0445\u0456\u0432\u0430:","ClosingApp":"[*] \u0417\u0430\u043a\u0440\u044b\u0446\u0446\u0451 \u0437\u0430\u043f\u0443\u0448\u0447\u0430\u043d\u044b\u0445 \u043f\u0440\u0430\u0446\u044d\u0441\u0430\u045e Antigravity...","RelaunchingApp":"[*] \u041f\u0435\u0440\u0430\u0437\u0430\u043f\u0443\u0441\u043a Antigravity...","BackupCreated":"[+] \u0420\u044d\u0437\u0435\u0440\u0432\u043e\u0432\u0430\u044f \u043a\u043e\u043f\u0456\u044f \u0437\u0430\u0445\u0430\u0432\u0430\u043d\u0430: app.asar.original_backup","BackupExists":"[*] \u0420\u044d\u0437\u0435\u0440\u0432\u043e\u0432\u0430\u044f \u043a\u043e\u043f\u0456\u044f \u045e\u0436\u043e \u0456\u0441\u043d\u0443\u0435.","BackupMissingWarn":"[!] \u0423\u0432\u0430\u0433\u0430: \u0431\u044f\u0433\u0443\u0447\u044b app.asar \u0443\u0436\u043e \u0437\u043c\u0435\u043d\u0435\u043d\u044b \u0431\u0435\u0437 \u0440\u044d\u0437\u0435\u0440\u0432\u043e\u0432\u0430\u0439 \u043a\u043e\u043f\u0456\u0456.","CopyingBundle":"[*] \u041a\u0430\u043f\u0456\u044f\u0432\u0430\u043d\u043d\u0435 \u043c\u043e\u045e\u043d\u0430\u0433\u0430 \u0431\u0430\u043d\u0434\u043b\u0430 ({0}, {1})...","CopyingAsar":"[*] \u0423\u0441\u0442\u0430\u043b\u044f\u0432\u0430\u043d\u043d\u0435 \u044f\u0434\u0440\u0430 Electron (app.asar \u0434\u043b\u044f {0})...","DoneTitle":"\u041b\u0430\u043a\u0430\u043b\u0456\u0437\u0430\u0446\u044b\u044f Antigravity {0} ({1}) \u0443\u0441\u0442\u0430\u043b\u044f\u0432\u0430\u043d\u0430!","DoneSafe":"\u2022 \u0412\u0430\u0448\u044b \u043f\u0440\u0430\u0435\u043a\u0442\u044b, \u0447\u0430\u0442\u044b, \u043f\u0440\u043e\u0444\u0456\u043b\u044c \u0456 API-\u043a\u043b\u044e\u0447\u044b \u0437\u0430\u0445\u0430\u0432\u0430\u043d\u044b.","DoneRestart":"\u2022 \u041f\u0435\u0440\u0430\u0437\u0430\u043f\u0443\u0441\u0446\u0456\u0446\u0435 Antigravity \u0434\u043b\u044f \u043f\u0440\u044b\u043c\u044f\u043d\u0435\u043d\u043d\u044f \u043c\u043e\u0432\u044b.","UninstallStart":"[*] \u0410\u0434\u043d\u0430\u045e\u043b\u0435\u043d\u043d\u0435 \u0430\u0440\u044b\u0433\u0456\u043d\u0430\u043b\u044c\u043d\u0430\u0439 \u0432\u0435\u0440\u0441\u0456\u0456 \u0430\u0434 Google...","UninstallRestored":"[+] \u0410\u0440\u044b\u0433\u0456\u043d\u0430\u043b\u044c\u043d\u044b app.asar \u0430\u0434\u043d\u043e\u045e\u043b\u0435\u043d\u044b \u0437 \u0440\u044d\u0437\u0435\u0440\u0432\u043e\u0432\u0430\u0439 \u043a\u043e\u043f\u0456\u0456.","UninstallNoBackup":"[!] \u0420\u044d\u0437\u0435\u0440\u0432\u043e\u0432\u0430\u044f \u043a\u043e\u043f\u0456\u044f app.asar.original_backup \u043d\u0435 \u0437\u043d\u043e\u0439\u0434\u0437\u0435\u043d\u0430.","UninstallRemoved":"[+] \u041a\u0430\u0442\u0430\u043b\u043e\u0433 web_bundle_ru \u0432\u044b\u0434\u0430\u043b\u0435\u043d\u044b.","UninstallDone":"\u0410\u0440\u044b\u0433\u0456\u043d\u0430\u043b\u044c\u043d\u0430\u044f \u0432\u0435\u0440\u0441\u0456\u044f Antigravity \u0430\u0434\u043d\u043e\u045e\u043b\u0435\u043d\u0430!","TitleUnlock":"Antigravity Unlocker & Mods","StatusUnlocked":"\u0440\u0430\u0437\u0431\u043b\u0430\u043a\u0456\u0440\u0430\u0432\u0430\u043d\u0430 + \u0434\u0430\u043f\u0430\u045e\u043d\u0435\u043d\u043d\u0456","ActUnlock":"\u0420\u0430\u0437\u0431\u043b\u0430\u043a\u0456\u0440\u0430\u0432\u0430\u0446\u044c \u043c\u043e\u0432\u0443 + \u0434\u0430\u043f\u0430\u045e\u043d\u0435\u043d\u043d\u0456","ActLang18":"\u0417\u043c\u044f\u043d\u0456\u0446\u044c \u043c\u043e\u0432\u0443 (18 \u043c\u043e\u045e)","ActRestore":"\u0412\u044f\u0440\u043d\u0443\u0446\u044c \u0430\u0440\u044b\u0433\u0456\u043d\u0430\u043b (\u0430\u0434\u043a\u0430\u0442)"}}
'@ | ConvertFrom-Json
function Get-UiStrings([string]$uiLang) {
    if ($UiStringsData.PSObject.Properties[$uiLang]) { return $UiStringsData.PSObject.Properties[$uiLang].Value }
    return $UiStringsData.en
}

function Get-LangDisplay([string]$code) {
    foreach ($item in $LanguageCatalog) {
        if ($item.Code -eq $code) { return "$($item.Native) ($($item.Code))" }
    }
    return $code
}

function Test-MultilangSupported([string]$ver) {
    try { return ([version]($ver -replace '[^0-9.].*$', '')) -ge $MultilangMinVersion } catch { return $false }
}

function Shorten-Text([string]$s, [int]$maxLen) {
    if ($maxLen -lt 10 -or $s.Length -le $maxLen) { return $s }
    return "..." + $s.Substring($s.Length - ($maxLen - 3))
}

function Show-InteractiveMenu([string]$appDir, [string]$appVer, [bool]$isPatched, [string]$targetLang, [string]$langTag, $msg) {
    $esc = [char]27
    $vt = $false
    try { $vt = ([bool]$env:WT_SESSION -or [bool]$Host.UI.SupportsVirtualTerminal) -and -not [Console]::IsOutputRedirected } catch {}
    $colored = $vt -and -not $NoColor -and -not $env:NO_COLOR
    $cols = 80; $rows = 25
    try { $cols = [Console]::WindowWidth; $rows = [Console]::WindowHeight } catch {}

    $pixelData = $null
    $spriteSize = 0
    if ($vt) {
        try { $pixelData = $PixelJson | ConvertFrom-Json } catch {}
        if ($pixelData) {
            if ($cols -ge 72 -and $rows -ge 18) { $spriteSize = 18 }
            elseif ($cols -ge 54 -and $rows -ge 14) { $spriteSize = 12 }
        }
    }

    $isNativeI18n = $false
    try { if ([version](($appVer -split '[^0-9.]')[0]) -ge [version]"2.41.0") { $isNativeI18n = $true } } catch {}
    $titleText = if ($isNativeI18n -and $msg.TitleUnlock) { $msg.TitleUnlock } else { $msg.Title }
    $statusText = if ($isPatched) { if ($isNativeI18n -and $msg.StatusUnlocked) { $msg.StatusUnlocked } else { $msg.StatusPatched } } else { $msg.StatusClean }
    $actInstallText = if ($isNativeI18n -and $msg.ActUnlock) { $msg.ActUnlock } else { $msg.ActInstall }
    $actLangText = if ($isNativeI18n -and $msg.ActLang18) { $msg.ActLang18 } else { $msg.ActLang }
    $actUninstallText = if ($isNativeI18n -and $msg.ActRestore) { $msg.ActRestore } else { $msg.ActUninstall }
    $langDisplay = "$(Get-LangDisplay $targetLang) $langTag"

    if (-not $vt -or $spriteSize -eq 0 -or [Console]::IsInputRedirected) {
        Write-Host ""
        foreach ($pl in $PixelPlainLines) { Write-Host ("  " + $pl) -ForegroundColor Magenta }
        Write-Host ""
        Write-Host "  $titleText  v$($SupportedVersions[-1])" -ForegroundColor Cyan
        Write-Host "  $($msg.PathLabel):    $appDir" -ForegroundColor Gray
        Write-Host "  $($msg.VersionLabel): $appVer ($statusText)" -ForegroundColor Green
        Write-Host "  $($msg.LangLabel):    $langDisplay" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "  $($msg.ChooseAction)" -ForegroundColor Yellow
        Write-Host "   [1] $actInstallText ($targetLang)" -ForegroundColor White
        Write-Host "   [2] $actLangText" -ForegroundColor Cyan
        Write-Host "   [3] $actUninstallText" -ForegroundColor Gray
        Write-Host "   [0] $($msg.ActExit)" -ForegroundColor DarkGray
        Write-Host ""
        return (Read-Host ("  " + $msg.PromptChoice))
    }

    $entry = $pixelData.s.PSObject.Properties[[string]$spriteSize].Value
    $pal = $pixelData.c
    $leftCol = 3
    $topRow = 2
    $infoCol = $leftCol + $spriteSize + 3
    $maxInfoWidth = [Math]::Max(24, $cols - $infoCol - 2)
    $sep = ("-" * [Math]::Min(44, $maxInfoWidth))
    $rightLines = @(
        "${esc}[1;38;2;150;159;223m$titleText${esc}[0m  ${esc}[90mv$($SupportedVersions[-1])${esc}[0m"
        "${esc}[90m$sep${esc}[0m"
        "${esc}[90m$($msg.PathLabel):${esc}[0m $(Shorten-Text $appDir ($maxInfoWidth - 8))"
        "${esc}[90m$($msg.VersionLabel):${esc}[0m ${esc}[32m$appVer${esc}[0m ${esc}[90m($statusText)${esc}[0m"
        "${esc}[90m$($msg.LangLabel):${esc}[0m ${esc}[1;36m$langDisplay${esc}[0m"
        "${esc}[90m$sep${esc}[0m"
        "${esc}[33m$($msg.ChooseAction)${esc}[0m"
        " ${esc}[1;37m[1]${esc}[0m $actInstallText (${esc}[36m$targetLang${esc}[0m)"
        " ${esc}[36m[2]${esc}[0m $actLangText"
        " ${esc}[37m[3]${esc}[0m $actUninstallText"
        " ${esc}[90m[0]${esc}[0m $($msg.ActExit)"
    )

    $promptRow = [Math]::Max($topRow + $entry.h + 1, $topRow + $rightLines.Count + 1)
    $oldEncoding = [Console]::OutputEncoding
    $clock = [Diagnostics.Stopwatch]::StartNew()
    $lastIdx = -1
    $choice = "1"
    try {
        [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
        [Console]::Write("${esc}[?25l${esc}[2J${esc}[H")
        for ($r = 0; $r -lt $rightLines.Count; $r++) {
            [Console]::Write("${esc}[$($topRow + $r);${infoCol}H$($rightLines[$r])")
        }
        [Console]::Write("${esc}[$promptRow;${leftCol}H${esc}[1;37m$($msg.PromptChoice)${esc}[0m")
        $cursorCol = $leftCol + $msg.PromptChoice.Length

        $typed = ""
        while ($true) {
            $phase = $clock.Elapsed.TotalSeconds % 10
            $idx = 0
            if (($phase -ge 2.2 -and $phase -lt 2.4) -or ($phase -ge 7.4 -and $phase -lt 7.6)) { $idx = 1 }
            elseif ($phase -ge 3 -and $phase -lt 4.8) {
                $v = [Math]::Sin(($phase - 3) / 1.8 * [Math]::PI)
                $idx = 1 + [int][Math]::Max(1, [Math]::Ceiling($v * 3))
            } elseif ($phase -ge 5 -and $phase -lt 6.8) {
                $v = [Math]::Sin(($phase - 5) / 1.8 * [Math]::PI)
                $idx = 4 + [int][Math]::Max(1, [Math]::Ceiling($v * 3))
            }
            if ($idx -ne $lastIdx) {
                $sb = New-Object System.Text.StringBuilder
                [void]$sb.Append("${esc}[?25l")
                $frame = $entry.f[$idx]
                for ($i = 0; $i -lt $entry.h; $i++) {
                    [void]$sb.Append("${esc}[$($topRow + $i);${leftCol}H${esc}[0m$(' ' * $spriteSize)")
                    foreach ($cell in $frame[$i]) {
                        $x = $leftCol + [int]$cell[0]
                        [void]$sb.Append("${esc}[$($topRow + $i);${x}H")
                        if ($colored) { [void]$sb.Append("${esc}[$($pal[[int]$cell[2]])m") }
                        [void]$sb.Append([char][int]$cell[1])
                    }
                    [void]$sb.Append("${esc}[0m")
                }
                [void]$sb.Append("${esc}[$promptRow;$($cursorCol + $typed.Length)H${esc}[?25h")
                [Console]::Write($sb.ToString())
                $lastIdx = $idx
            }
            if ([Console]::KeyAvailable) {
                $k = [Console]::ReadKey($true)
                if ($k.Key -eq [ConsoleKey]::Enter) {
                    $choice = if ($typed -ne "") { $typed } else { "1" }
                    if ($choice -eq "q" -or $choice -eq "Q") { $choice = "0" }
                    break
                }
                if ($k.Key -eq [ConsoleKey]::Escape) { $choice = "0"; break }
                if ($k.Key -eq [ConsoleKey]::Backspace) {
                    $typed = ""
                    [Console]::Write("${esc}[$promptRow;${cursorCol}H  ${esc}[$promptRow;${cursorCol}H")
                } elseif ($k.KeyChar -in @('0','1','2','3','q','Q')) {
                    $typed = [string]$k.KeyChar
                    [Console]::Write("${esc}[$promptRow;${cursorCol}H$typed ${esc}[$promptRow;$($cursorCol + 1)H")
                }
            }
            Start-Sleep -Milliseconds 80
        }
        [Console]::Write("${esc}[$($promptRow + 2);1H${esc}[0m")
    } finally {
        [Console]::Write("${esc}[?25h${esc}[0m")
        [Console]::OutputEncoding = $oldEncoding
    }
    return $choice
}

function Select-TargetLangMenu([string]$current, $msg) {
    Write-Host ""
    Write-Host "  $($msg.SelectLangTitle)" -ForegroundColor Yellow
    for ($i = 0; $i -lt $LanguageCatalog.Count; $i++) {
        $item = $LanguageCatalog[$i]
        $mark = if ($item.Code -eq $current) { "*" } else { " " }
        Write-Host ("  $mark [{0,2}] {1,-6} {2}" -f ($i + 1), $item.Code, $item.Native) -ForegroundColor $(if ($item.Code -eq $current) { "Cyan" } else { "White" })
    }
    Write-Host ""
    $ans = Read-Host ("  " + $msg.SelectLangPrompt)
    if ([string]::IsNullOrWhiteSpace($ans) -or $ans.Trim() -eq "0") { return $current }
    $num = 0
    if ([int]::TryParse($ans.Trim(), [ref]$num) -and $num -ge 1 -and $num -le $LanguageCatalog.Count) {
        return $LanguageCatalog[$num - 1].Code
    }
    $resolved = Resolve-LangCode $ans
    if ($resolved) { return $resolved }
    return $current
}

# --- MAIN ---
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false) } catch {}
$sysInfo = Get-SystemLangInfo
$msg = Get-UiStrings $sysInfo.UiLang
$TargetLang = $sysInfo.TargetLang
$LangTag = if ($sysInfo.Auto) { $msg.AutoTag } else { $msg.DefaultTag }
if ($Lang) {
    $forcedLang = Resolve-LangCode $Lang
    if ($forcedLang) {
        $TargetLang = $forcedLang
        $msg = Get-UiStrings $TargetLang
        $LangTag = $msg.ManualTag
    }
}

$Host.UI.RawUI.WindowTitle = "$titleText v$($SupportedVersions[-1])"
$StandardAppDir = "$env:LOCALAPPDATA\Programs\antigravity"

function Get-AppFolder([string]$Path) {
    return $Path.Trim(' ', '"', "'") -replace '[\\/]+Antigravity\.exe$', ''
}
function Test-AppFolder([string]$Dir) {
    return $Dir -and (Test-Path -LiteralPath "$Dir\Antigravity.exe" -PathType Leaf -ErrorAction SilentlyContinue)
}
function Get-AppFolderCandidates {
    $StandardAppDir
    Get-Process -Name "Antigravity" -ErrorAction SilentlyContinue |
        Where-Object { $_.Path } |
        ForEach-Object { Split-Path -Parent $_.Path }
    $uninstallKeys = @(
        "HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*",
        "HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*",
        "HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*"
    )
    Get-ItemProperty -Path $uninstallKeys -ErrorAction SilentlyContinue | ForEach-Object {
        if ($_.DisplayIcon -match '^"?(.+?)[\\/]Antigravity\.exe') { $Matches[1] }
    }
    Get-ItemProperty -Path "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\ProfileList\*" -ErrorAction SilentlyContinue |
        ForEach-Object { "$($_.ProfileImagePath)\AppData\Local\Programs\antigravity" }
}

$RequestedDir = Get-AppFolder $AppDir
$AppDir = @($RequestedDir) + @(Get-AppFolderCandidates) | Where-Object { Test-AppFolder $_ } | Select-Object -First 1

if ($RequestedDir -and $AppDir -ne $RequestedDir) {
    Write-Host "$($msg.ReqDirMiss) $RequestedDir" -ForegroundColor Yellow
}
if (-not $AppDir) {
    Write-Host $msg.NotFoundWarn -ForegroundColor Yellow
    Write-Host "$($msg.NotFoundHint) $StandardAppDir" -ForegroundColor Gray
    $AppDir = Get-AppFolder (Read-Host $msg.NotFoundPrompt)
    if (-not (Test-AppFolder $AppDir)) {
        Write-Host "$($msg.NotFoundErr) $AppDir" -ForegroundColor Red
        return
    }
}

$ResourcesDir = Join-Path $AppDir "resources"
$TargetAsar = Join-Path $ResourcesDir "app.asar"
$BackupAsar = Join-Path $ResourcesDir "app.asar.original_backup"
$TargetBundle = Join-Path $ResourcesDir "web_bundle_ru"
$AppVersion = (Get-Item "$AppDir\Antigravity.exe").VersionInfo.FileVersion
$IsPatched = (Test-Path $TargetAsar) -and ([IO.File]::ReadAllText($TargetAsar, [Text.Encoding]::GetEncoding(28591)).Contains('web_bundle_ru'))

if (-not $Install -and -not $Uninstall) {
    if ([Console]::IsInputRedirected) {
        $Install = $true
    } else {
        while ($true) {
            $choice = Show-InteractiveMenu $AppDir $AppVersion $IsPatched $TargetLang $LangTag $msg
            if ($choice -eq "2") {
                $newLang = Select-TargetLangMenu $TargetLang $msg
                if ($newLang -ne $TargetLang) {
                    $TargetLang = $newLang
                    $msg = Get-UiStrings $TargetLang
                    $LangTag = $msg.ManualTag
                }
                continue
            }
            if ($choice -eq "3") { $Uninstall = $true; break }
            if ($choice -eq "0") { Write-Host $msg.Cancelled -ForegroundColor Yellow; return }
            $Install = $true; break
        }
    }
}

$Script:WasAntigravityRunning = $false
function Stop-AntigravityProcesses {
    if ($NoKill) { return }
    $proc = Get-Process -Name "Antigravity" -ErrorAction SilentlyContinue
    if ($proc) {
        $Script:WasAntigravityRunning = $true
        Write-Host $msg.ClosingApp -ForegroundColor Yellow
        $proc | Stop-Process -Force -ErrorAction SilentlyContinue
        $timeout = 10
        while ((Get-Process -Name "Antigravity" -ErrorAction SilentlyContinue) -and ($timeout -gt 0)) {
            Start-Sleep -Milliseconds 500
            $timeout--
        }
        $lsProcs = Get-Process -Name "language_server*" -ErrorAction SilentlyContinue | Where-Object {
            $_.Path -and $_.Path.StartsWith($AppDir, [StringComparison]::OrdinalIgnoreCase)
        }
        if ($lsProcs) {
            $lsProcs | Stop-Process -Force -ErrorAction SilentlyContinue
            $lsTimeout = 10
            while ($lsTimeout -gt 0) {
                $alive = Get-Process -Name "language_server*" -ErrorAction SilentlyContinue | Where-Object {
                    $_.Path -and $_.Path.StartsWith($AppDir, [StringComparison]::OrdinalIgnoreCase)
                }
                if (-not $alive) { break }
                Start-Sleep -Milliseconds 500
                $lsTimeout--
            }
        }
        Start-Sleep -Seconds 1
    }
}
function Start-AntigravityApp {
    if ($NoKill) { return }
    $exe = Join-Path $AppDir "Antigravity.exe"
    if (-not (Test-Path $exe)) { return }
    Write-Host $msg.RelaunchingApp -ForegroundColor Cyan
    $launched = $false
    try {
        $wscript = Join-Path $env:SystemRoot "System32\wscript.exe"
        if (Test-Path $wscript) {
            if (-not ("AgyDetachedStarter" -as [type])) {
                Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class AgyDetachedStarter {
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    public struct STARTUPINFO {
        public int cb;
        public string lpReserved, lpDesktop, lpTitle;
        public int dwX, dwY, dwXSize, dwYSize, dwXCountChars, dwYCountChars, dwFillAttribute, dwFlags;
        public short wShowWindow, cbReserved2;
        public IntPtr lpReserved2, hStdInput, hStdOutput, hStdError;
    }
    [StructLayout(LayoutKind.Sequential)]
    public struct PROCESS_INFORMATION { public IntPtr hProcess, hThread; public int dwProcessId, dwThreadId; }
    [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
    public static extern bool CreateProcessW(string a, string b, IntPtr c, IntPtr d, bool e, uint f, IntPtr g, string h, ref STARTUPINFO i, out PROCESS_INFORMATION j);
    [DllImport("kernel32.dll")]
    public static extern bool CloseHandle(IntPtr h);
    public static bool Start(string cmdLine, string workDir) {
        STARTUPINFO si = new STARTUPINFO();
        si.cb = Marshal.SizeOf(si);
        si.dwFlags = 1;
        si.wShowWindow = 1;
        PROCESS_INFORMATION pi;
        uint flags = 0x00000008 | 0x00000200; // DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP
        bool ok = CreateProcessW(null, cmdLine, IntPtr.Zero, IntPtr.Zero, false, flags | 0x01000000, IntPtr.Zero, workDir, ref si, out pi);
        if (!ok) ok = CreateProcessW(null, cmdLine, IntPtr.Zero, IntPtr.Zero, false, flags, IntPtr.Zero, workDir, ref si, out pi);
        if (!ok) return false;
        CloseHandle(pi.hThread);
        CloseHandle(pi.hProcess);
        return true;
    }
}
"@
            }
            $vbsPath = Join-Path $env:TEMP ("agy-relaunch-" + [Guid]::NewGuid().ToString("N") + ".vbs")
            $safeExe = $exe.Replace('"', '""')
            $safeDir = $AppDir.Replace('"', '""')
            $vbsBody = @(
                'Set sh = CreateObject("WScript.Shell")',
                ('sh.CurrentDirectory = "' + $safeDir + '"'),
                ('sh.Run """' + $safeExe + '""", 1, False'),
                'On Error Resume Next',
                'CreateObject("Scripting.FileSystemObject").DeleteFile WScript.ScriptFullName, True'
            ) -join "`r`n"
            [IO.File]::WriteAllText($vbsPath, $vbsBody, [Text.Encoding]::Default)
            $launched = [AgyDetachedStarter]::Start("`"$wscript`" `"$vbsPath`"", $AppDir)
        }
    } catch {}
    if (-not $launched) {
        try {
            Start-Process -FilePath "$env:SystemRoot\explorer.exe" -ArgumentList "`"$exe`"" | Out-Null
            $launched = $true
        } catch {}
    }
    if (-not $launched) {
        try { (New-Object -ComObject Shell.Application).ShellExecute($exe, "", $AppDir, "open", 1) } catch {}
    }
}

if ($Uninstall) {
    Write-Host ""
    Write-Host $msg.UninstallStart -ForegroundColor Cyan
    Stop-AntigravityProcesses
    if (Test-Path $BackupAsar) {
        Copy-Item -Path $BackupAsar -Destination $TargetAsar -Force
        Write-Host $msg.UninstallRestored -ForegroundColor Green
    } else {
        Write-Host $msg.UninstallNoBackup -ForegroundColor Yellow
    }
    if (Test-Path $TargetBundle) {
        Remove-Item -Path $TargetBundle -Recurse -Force
        Write-Host $msg.UninstallRemoved -ForegroundColor Green
    }
    $HelperDir = Join-Path $env:LOCALAPPDATA "antigravity-ru"
    $ShortcutsJson = Join-Path $HelperDir "shortcuts.json"
    if (Test-Path $ShortcutsJson) {
        try {
            $wsh = New-Object -ComObject WScript.Shell
            $savedLinks = Get-Content $ShortcutsJson -Raw | ConvertFrom-Json
            foreach ($lnkPath in $savedLinks) {
                if (Test-Path $lnkPath) {
                    $sc = $wsh.CreateShortcut($lnkPath)
                    if ($sc.TargetPath -like "*wscript.exe" -and $sc.Arguments -like "*launcher.vbs*") {
                        $sc.TargetPath = Join-Path $AppDir "Antigravity.exe"
                        $sc.Arguments = ""
                        $sc.WorkingDirectory = $AppDir
                        $sc.Save()
                    }
                }
            }
        } catch {}
    }
    try {
        Get-CimInstance Win32_Process -Filter "Name='wscript.exe' OR Name='cscript.exe'" -ErrorAction SilentlyContinue |
            Where-Object { $_.CommandLine -and $_.CommandLine -like "*antigravity-ru*watch.vbs*" } |
            ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
    } catch {}
    try {
        $runKey = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run"
        if (Test-Path $runKey) {
            Remove-ItemProperty -Path $runKey -Name "AntigravityLocalizerWatch" -ErrorAction SilentlyContinue
        }
    } catch {}
    if (Test-Path $HelperDir) { Remove-Item -Path $HelperDir -Recurse -Force -ErrorAction SilentlyContinue }
    try { & schtasks.exe /Delete /F /TN "AntigravityLocalizerWatch" 2>$null | Out-Null } catch {}
    Write-Host ""
    if ($Script:WasAntigravityRunning) { Start-AntigravityApp }
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host "  $($msg.UninstallDone)" -ForegroundColor Green
    Write-Host "==========================================================" -ForegroundColor Green
    return
}

# --- INSTALL ---
Write-Host ""
$ChosenVersion = $null
if ($SupportedVersions -contains $AppVersion) {
    $ChosenVersion = $AppVersion
} else {
    Write-Host ([string]::Format($msg.Unsupported, $AppVersion, ($SupportedVersions -join ', '))) -ForegroundColor Yellow
    if (-not $Force) {
        Write-Host ([string]::Format($msg.UnsupportedAbort, $SupportedVersions[-1])) -ForegroundColor Red
        return
    }
    $ChosenVersion = $SupportedVersions[-1]
    Write-Host ([string]::Format($msg.ForceMsg, $ChosenVersion)) -ForegroundColor Yellow
}

$IsMultilang = Test-MultilangSupported $ChosenVersion
if (-not $IsMultilang -and $TargetLang -ne "ru") {
    Write-Host ([string]::Format($msg.OldVerOnlyRu, $ChosenVersion)) -ForegroundColor Yellow
    $TargetLang = "ru"
}

$ScriptDir = $PSScriptRoot
if ([string]::IsNullOrWhiteSpace($ScriptDir) -and (Test-Path (Join-Path (Get-Location).Path "resources\$ChosenVersion\app.asar"))) {
    $ScriptDir = (Get-Location).Path
}
$NeedEngine = [string]::IsNullOrWhiteSpace($ScriptDir) -or (-not (Test-Path "$ScriptDir\resources\$ChosenVersion\app.asar"))
$NeedLangFiles = $IsMultilang -and ($NeedEngine -or (-not (Test-Path "$ScriptDir\langs\$TargetLang\web.js")) -or (-not (Test-Path "$ScriptDir\langs\$TargetLang\core.json")))

$TempDir = $null
$TempZip = $null
$LangWebPath = if (-not $NeedEngine -and $IsMultilang) { "$ScriptDir\langs\$TargetLang\web.js" } else { $null }
$LangCorePath = if (-not $NeedEngine -and $IsMultilang) { "$ScriptDir\langs\$TargetLang\core.json" } else { $null }
$RawBase = "https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main"

if ($NeedEngine -or $NeedLangFiles) {
    Write-Host $msg.Downloading -ForegroundColor Cyan
    $TempDir = Join-Path $env:TEMP ("antigravity_ru_" + [guid]::NewGuid().ToString().Substring(0, 8))
    $TempZip = "$TempDir.zip"
    New-Item -ItemType Directory -Path $TempDir -Force | Out-Null
    try {
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        $oldProgress = $ProgressPreference
        $ProgressPreference = 'SilentlyContinue'
        if ($NeedEngine) {
            $ReleaseUrl = "https://github.com/SPIDIKSY/antigravity-ru/releases/download/v$ChosenVersion/antigravity-ru-$ChosenVersion.zip"
            $FallbackZipUrl = "https://github.com/SPIDIKSY/antigravity-ru/archive/refs/heads/main.zip"
            try {
                Write-Host ([string]::Format($msg.DownloadRel, $ChosenVersion)) -ForegroundColor Gray
                Invoke-WebRequest -Uri $ReleaseUrl -OutFile $TempZip -UseBasicParsing -ErrorAction Stop
            } catch {
                Write-Host ([string]::Format($msg.DownloadFallback, $ChosenVersion)) -ForegroundColor Yellow
                Invoke-WebRequest -Uri $FallbackZipUrl -OutFile $TempZip -UseBasicParsing -ErrorAction Stop
            }
            Expand-Archive -Path $TempZip -DestinationPath $TempDir -Force
            if (Test-Path "$TempDir\resources\$ChosenVersion\app.asar") {
                $ScriptDir = $TempDir
            } else {
                $extractedRoot = Get-ChildItem -Path $TempDir -Directory | Select-Object -First 1
                if ($extractedRoot -and (Test-Path (Join-Path $extractedRoot.FullName "resources\$ChosenVersion\app.asar"))) {
                    $ScriptDir = $extractedRoot.FullName
                } else {
                    $ScriptDir = Join-Path $TempDir "antigravity-ru-main"
                }
            }
            if (-not (Test-Path "$ScriptDir\resources\$ChosenVersion\app.asar")) {
                throw "Missing resources/$ChosenVersion/app.asar in archive"
            }
        }
        if ($IsMultilang) {
            $localLangDir = Join-Path $ScriptDir "langs\$TargetLang"
            if (Test-Path (Join-Path $localLangDir "web.js")) {
                $LangWebPath = Join-Path $localLangDir "web.js"
                $LangCorePath = Join-Path $localLangDir "core.json"
            } else {
                $dlLangDir = Join-Path $TempDir "lang_$TargetLang"
                New-Item -ItemType Directory -Path $dlLangDir -Force | Out-Null
                $LangWebPath = Join-Path $dlLangDir "web.js"
                $LangCorePath = Join-Path $dlLangDir "core.json"
                Invoke-WebRequest -Uri "$RawBase/langs/$TargetLang/web.js" -OutFile $LangWebPath -UseBasicParsing -ErrorAction Stop
                Invoke-WebRequest -Uri "$RawBase/langs/$TargetLang/core.json" -OutFile $LangCorePath -UseBasicParsing -ErrorAction Stop
            }
        }
        $ProgressPreference = $oldProgress
    } catch {
        $ProgressPreference = $oldProgress
        Write-Host "$($msg.DownloadErr) $_" -ForegroundColor Red
        if ($TempDir -and (Test-Path $TempDir)) { Remove-Item -Path $TempDir -Recurse -Force -ErrorAction SilentlyContinue }
        if ($TempZip -and (Test-Path $TempZip)) { Remove-Item -Path $TempZip -Force -ErrorAction SilentlyContinue }
        return
    }
}

Stop-AntigravityProcesses

try {
    $isClean = $false
    if (Test-Path $TargetAsar) {
        $hasWebBundle = [IO.File]::ReadAllText($TargetAsar, [Text.Encoding]::GetEncoding(28591)).Contains('web_bundle_ru')
        if (-not $hasWebBundle) { $isClean = $true }
    }
    if ($isClean) {
        Copy-Item -Path $TargetAsar -Destination $BackupAsar -Force
        Write-Host $msg.BackupCreated -ForegroundColor Green
    } elseif (Test-Path $BackupAsar) {
        Write-Host $msg.BackupExists -ForegroundColor Gray
    } else {
        Write-Host $msg.BackupMissingWarn -ForegroundColor Yellow
    }

    Write-Host ([string]::Format($msg.CopyingBundle, $ChosenVersion, $TargetLang)) -ForegroundColor Cyan
    if (Test-Path $TargetBundle) { Remove-Item -Path $TargetBundle -Recurse -Force }
    New-Item -ItemType Directory -Path $TargetBundle -Force | Out-Null
    Copy-Item -Path "$ScriptDir\resources\$ChosenVersion\web_bundle_ru\*" -Destination $TargetBundle -Recurse -Force

    if ($IsMultilang -and $LangWebPath -and (Test-Path $LangWebPath)) {
        Copy-Item -Path $LangWebPath -Destination (Join-Path $TargetBundle "lang.js") -Force
        if ($LangCorePath -and (Test-Path $LangCorePath)) {
            Copy-Item -Path $LangCorePath -Destination (Join-Path $TargetBundle "core.json") -Force
        }
        $packRev = 28
        $metaFile = Join-Path $TargetBundle "meta.json"
        if (Test-Path $metaFile) {
            try {
                $existingMeta = Get-Content -LiteralPath $metaFile -Raw -Encoding UTF8 | ConvertFrom-Json
                if ($existingMeta -and $existingMeta.revision) { $packRev = [int]$existingMeta.revision }
            } catch {}
        }
        $metaObj = @{ version = $ChosenVersion; revision = $packRev; lang = $TargetLang } | ConvertTo-Json
        [IO.File]::WriteAllText($metaFile, $metaObj, (New-Object System.Text.UTF8Encoding($false)))
    }

    Write-Host ([string]::Format($msg.CopyingAsar, $ChosenVersion)) -ForegroundColor Cyan
    Copy-Item -Path "$ScriptDir\resources\$ChosenVersion\app.asar" -Destination $TargetAsar -Force

    if (-not $NoHelper) {
        try {
            $HelperDir = Join-Path $env:LOCALAPPDATA "antigravity-ru"
            New-Item -ItemType Directory -Path $HelperDir -Force | Out-Null
            $hp1 = Join-Path $HelperDir "launcher.ps1"
            $hvbs = Join-Path $HelperDir "launcher.vbs"
            $hwvbs = Join-Path $HelperDir "watch.vbs"
            if (Test-Path "$ScriptDir\helpers\launcher.ps1") {
                Copy-Item "$ScriptDir\helpers\launcher.ps1" $hp1 -Force
                Copy-Item "$ScriptDir\helpers\launcher.vbs" $hvbs -Force
                if (Test-Path "$ScriptDir\helpers\watch.vbs") { Copy-Item "$ScriptDir\helpers\watch.vbs" $hwvbs -Force }
            } else {
                Invoke-WebRequest -Uri "$RawBase/helpers/launcher.ps1" -OutFile $hp1 -UseBasicParsing -ErrorAction Stop
                Invoke-WebRequest -Uri "$RawBase/helpers/launcher.vbs" -OutFile $hvbs -UseBasicParsing -ErrorAction Stop
                try { Invoke-WebRequest -Uri "$RawBase/helpers/watch.vbs" -OutFile $hwvbs -UseBasicParsing -ErrorAction Stop } catch {}
            }
            $wsh = New-Object -ComObject WScript.Shell
            $updatedLinks = @()
            $searchDirs = @(
                [Environment]::GetFolderPath("Desktop"),
                (Join-Path ([Environment]::GetFolderPath("Programs")) "Antigravity")
            )
            foreach ($sd in $searchDirs) {
                if (-not $sd -or -not (Test-Path $sd)) { continue }
                Get-ChildItem -Path $sd -Filter "*.lnk" -ErrorAction SilentlyContinue | ForEach-Object {
                    $sc = $wsh.CreateShortcut($_.FullName)
                    if ($sc.TargetPath -ieq (Join-Path $AppDir "Antigravity.exe")) {
                        $sc.TargetPath = "$env:SystemRoot\System32\wscript.exe"
                        $sc.Arguments = "`"$hvbs`" `"$AppDir`" `"$TargetLang`""
                        $sc.WorkingDirectory = $AppDir
                        $sc.IconLocation = (Join-Path $AppDir "Antigravity.exe") + ",0"
                        $sc.Save()
                        $updatedLinks += $_.FullName
                    }
                }
            }
            if ($updatedLinks.Count -gt 0) {
                [IO.File]::WriteAllText((Join-Path $HelperDir "shortcuts.json"), ($updatedLinks | ConvertTo-Json), (New-Object System.Text.UTF8Encoding($false)))
            }
            try { & schtasks.exe /Delete /F /TN "AntigravityLocalizerWatch" 2>$null | Out-Null } catch {}
            if (Test-Path -LiteralPath $hwvbs) {
                try {
                    Get-CimInstance Win32_Process -Filter "Name='wscript.exe' OR Name='cscript.exe'" -ErrorAction SilentlyContinue |
                        Where-Object { $_.CommandLine -and $_.CommandLine -like "*antigravity-ru*watch.vbs*" } |
                        ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
                } catch {}
                try {
                    $runKey = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run"
                    if (-not (Test-Path $runKey)) { New-Item -Path $runKey -Force | Out-Null }
                    $watchCmd = "`"$env:SystemRoot\System32\wscript.exe`" `"$hwvbs`" `"$AppDir`" `"$TargetLang`""
                    Set-ItemProperty -Path $runKey -Name "AntigravityLocalizerWatch" -Value $watchCmd -ErrorAction SilentlyContinue
                } catch {}
                try {
                    Start-Process -FilePath "$env:SystemRoot\System32\wscript.exe" -ArgumentList @("`"$hwvbs`"", "`"$AppDir`"", "`"$TargetLang`"") -WindowStyle Hidden
                } catch {}
            }
        } catch {}
    }

    if (-not $NoKill) {
        $agUserData = Join-Path $env:APPDATA "Antigravity"
        foreach ($cacheSub in @("Cache", "Code Cache")) {
            $cachePath = Join-Path $agUserData $cacheSub
            if (Test-Path -LiteralPath $cachePath) {
                Remove-Item -LiteralPath $cachePath -Recurse -Force -ErrorAction SilentlyContinue
            }
        }
    }

    Start-AntigravityApp

    Write-Host ""
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host ("  " + [string]::Format($msg.DoneTitle, $ChosenVersion, $TargetLang)) -ForegroundColor Green
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host $msg.DoneSafe -ForegroundColor White
    Write-Host $msg.DoneRestart -ForegroundColor Yellow
    Write-Host ""
} catch {
    Write-Host "[-] Error: $_" -ForegroundColor Red
} finally {
    if ($TempDir -and (Test-Path $TempDir)) { Remove-Item -Path $TempDir -Recurse -Force -ErrorAction SilentlyContinue }
    if ($TempZip -and (Test-Path $TempZip)) { Remove-Item -Path $TempZip -Force -ErrorAction SilentlyContinue }
}
