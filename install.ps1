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

$SupportedVersions = @("2.25.0", "2.26.0", "2.28.0", "2.29.0", "2.29.1", "2.31.0", "2.31.2", "2.32.1", "2.33.0", "2.34.0", "2.35.0", "2.36.0", "2.37.0")
$MultilangMinVersion = [version]"2.37.0"
$LanguageCatalog = @'
[{"Code":"ru","Name":"Russian","Native":"\u0420\u0443\u0441\u0441\u043a\u0438\u0439"},{"Code":"zh-CN","Name":"Chinese (Simple)","Native":"\u7b80\u4f53\u4e2d\u6587"},{"Code":"zh-TW","Name":"Chinese (Trad)","Native":"\u7e41\u9ad4\u4e2d\u6587"},{"Code":"uk","Name":"Ukrainian","Native":"\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430"},{"Code":"es","Name":"Spanish","Native":"Espa\u00f1ol"},{"Code":"pt-BR","Name":"Portuguese (BR)","Native":"Portugu\u00eas (Brasil)"},{"Code":"de","Name":"German","Native":"Deutsch"},{"Code":"fr","Name":"French","Native":"Fran\u00e7ais"},{"Code":"ja","Name":"Japanese","Native":"\u65e5\u672c\u8a9e"},{"Code":"ko","Name":"Korean","Native":"\ud55c\uad6d\uc5b4"},{"Code":"tr","Name":"Turkish","Native":"T\u00fcrk\u00e7e"},{"Code":"pl","Name":"Polish","Native":"Polski"}]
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
    $low = ($culture + "").ToLowerInvariant()
    $uiLang = "en"
    if ($low -match '^ru') { $uiLang = "ru" }
    elseif ($low -match '^zh') { $uiLang = "zh" }
    $target = Resolve-LangCode $culture
    $autoDetected = $true
    if (-not $target) {
        $target = "ru"
        $autoDetected = $false
    }
    return @{ UiLang = $uiLang; TargetLang = $target; Auto = $autoDetected; Culture = $culture }
}

$UiStringsData = @'
{"ru":{"Title":"Antigravity Localizer","PathLabel":"\u041f\u0443\u0442\u044c","VersionLabel":"\u0412\u0435\u0440\u0441\u0438\u044f","LangLabel":"\u042f\u0437\u044b\u043a","AutoTag":"[\u0430\u0432\u0442\u043e]","ManualTag":"[\u0432\u044b\u0431\u0440\u0430\u043d]","DefaultTag":"[\u043f\u043e \u0443\u043c\u043e\u043b\u0447\u0430\u043d\u0438\u044e]","StatusClean":"\u043e\u0440\u0438\u0433\u0438\u043d\u0430\u043b","StatusPatched":"\u043b\u043e\u043a\u0430\u043b\u0438\u0437\u043e\u0432\u0430\u043d","ChooseAction":"\u0412\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435:","ActInstall":"\u0423\u0441\u0442\u0430\u043d\u043e\u0432\u0438\u0442\u044c \u043b\u043e\u043a\u0430\u043b\u0438\u0437\u0430\u0446\u0438\u044e","ActLang":"\u0421\u043c\u0435\u043d\u0438\u0442\u044c \u044f\u0437\u044b\u043a (12 \u044f\u0437\u044b\u043a\u043e\u0432)","ActUninstall":"\u0423\u0434\u0430\u043b\u0438\u0442\u044c \u043b\u043e\u043a\u0430\u043b\u0438\u0437\u0430\u0446\u0438\u044e (\u043e\u0440\u0438\u0433\u0438\u043d\u0430\u043b)","ActExit":"\u0412\u044b\u0445\u043e\u0434","PromptChoice":"\u0412\u0430\u0448 \u0432\u044b\u0431\u043e\u0440 [1]: ","SelectLangTitle":"\u0412\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u044f\u0437\u044b\u043a \u043b\u043e\u043a\u0430\u043b\u0438\u0437\u0430\u0446\u0438\u0438 (0 \u2014 \u043d\u0430\u0437\u0430\u0434):","SelectLangPrompt":"\u041d\u043e\u043c\u0435\u0440 \u0438\u043b\u0438 \u043a\u043e\u0434 \u044f\u0437\u044b\u043a\u0430: ","NotFoundWarn":"[!] \u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043d\u0430\u0439\u0442\u0438 Antigravity \u0430\u0432\u0442\u043e\u043c\u0430\u0442\u0438\u0447\u0435\u0441\u043a\u0438.","NotFoundHint":"    \u0423\u043a\u0430\u0436\u0438\u0442\u0435 \u043f\u0430\u043f\u043a\u0443 \u0441 Antigravity.exe. \u041d\u0430\u043f\u0440\u0438\u043c\u0435\u0440:","NotFoundPrompt":"\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u043f\u0443\u0442\u044c \u043a \u043f\u0430\u043f\u043a\u0435 \u0441 Antigravity.exe","NotFoundErr":"[-] \u041e\u0448\u0438\u0431\u043a\u0430: Antigravity.exe \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d \u0432 \u043f\u0430\u043f\u043a\u0435:","ReqDirMiss":"[!] Antigravity.exe \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d \u0432 \u043f\u0430\u043f\u043a\u0435:","Cancelled":"[*] \u041e\u0442\u043c\u0435\u043d\u0435\u043d\u043e \u043f\u043e\u043b\u044c\u0437\u043e\u0432\u0430\u0442\u0435\u043b\u0435\u043c.","Unsupported":"[!] \u0423 \u0432\u0430\u0441 Antigravity {0}, \u043f\u043e\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u044e\u0442\u0441\u044f: {1}.","UnsupportedAbort":"[-] \u0423\u0441\u0442\u0430\u043d\u043e\u0432\u043a\u0430 \u043e\u0442\u043c\u0435\u043d\u0435\u043d\u0430: \u0438\u0441\u043f\u043e\u043b\u044c\u0437\u0443\u0439\u0442\u0435 -Force \u0434\u043b\u044f \u0443\u0441\u0442\u0430\u043d\u043e\u0432\u043a\u0438 \u043d\u0430\u0431\u043e\u0440\u0430 {0}.","ForceMsg":"[*] \u0420\u0435\u0436\u0438\u043c -Force: \u0432\u044b\u0431\u0440\u0430\u043d \u043d\u0430\u0431\u043e\u0440 {0}.","OldVerOnlyRu":"[!] \u0412\u0435\u0440\u0441\u0438\u044f {0} \u043f\u043e\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u0442 \u0442\u043e\u043b\u044c\u043a\u043e \u0440\u0443\u0441\u0441\u043a\u0438\u0439 (ru). \u0423\u0441\u0442\u0430\u043d\u0430\u0432\u043b\u0438\u0432\u0430\u0435\u0442\u0441\u044f ru.","Downloading":"[*] \u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430 \u043f\u0430\u043a\u0435\u0442\u0430 \u043b\u043e\u043a\u0430\u043b\u0438\u0437\u0430\u0446\u0438\u0438 \u0441 GitHub...","DownloadRel":"[*] \u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430 v{0} \u0438\u0437 GitHub Releases...","DownloadFallback":"[!] \u0420\u0435\u043b\u0438\u0437 v{0} \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d, \u0437\u0430\u0433\u0440\u0443\u0437\u043a\u0430 \u043f\u043e\u043b\u043d\u043e\u0433\u043e \u0430\u0440\u0445\u0438\u0432\u0430...","DownloadErr":"[-] \u041e\u0448\u0438\u0431\u043a\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043a\u0438 \u0430\u0440\u0445\u0438\u0432\u0430:","ClosingApp":"[*] \u0417\u0430\u043a\u0440\u044b\u0442\u0438\u0435 \u0437\u0430\u043f\u0443\u0449\u0435\u043d\u043d\u044b\u0445 \u043f\u0440\u043e\u0446\u0435\u0441\u0441\u043e\u0432 Antigravity...","BackupCreated":"[+] \u0420\u0435\u0437\u0435\u0440\u0432\u043d\u0430\u044f \u043a\u043e\u043f\u0438\u044f \u0441\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u0430: app.asar.original_backup","BackupExists":"[*] \u0420\u0435\u0437\u0435\u0440\u0432\u043d\u0430\u044f \u043a\u043e\u043f\u0438\u044f \u0443\u0436\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442.","BackupMissingWarn":"[!] \u0412\u043d\u0438\u043c\u0430\u043d\u0438\u0435: \u0442\u0435\u043a\u0443\u0449\u0438\u0439 app.asar \u0443\u0436\u0435 \u0438\u0437\u043c\u0435\u043d\u0451\u043d, \u0440\u0435\u0437\u0435\u0440\u0432\u043d\u043e\u0439 \u043a\u043e\u043f\u0438\u0438 \u043d\u0435\u0442.","CopyingBundle":"[*] \u041a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u043d\u0438\u0435 \u044f\u0437\u044b\u043a\u043e\u0432\u043e\u0433\u043e \u0431\u0430\u043d\u0434\u043b\u0430 ({0}, {1})...","CopyingAsar":"[*] \u0423\u0441\u0442\u0430\u043d\u043e\u0432\u043a\u0430 \u044f\u0434\u0440\u0430 Electron (app.asar \u0434\u043b\u044f {0})...","DoneTitle":"\u041b\u043e\u043a\u0430\u043b\u0438\u0437\u0430\u0446\u0438\u044f Antigravity {0} ({1}) \u0443\u0441\u0442\u0430\u043d\u043e\u0432\u043b\u0435\u043d\u0430!","DoneSafe":"\u2022 \u0412\u0430\u0448\u0438 \u043f\u0440\u043e\u0435\u043a\u0442\u044b, \u0447\u0430\u0442\u044b, \u043f\u0440\u043e\u0444\u0438\u043b\u044c \u0438 \u043a\u043b\u044e\u0447\u0438 API \u0441\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u044b.","DoneRestart":"\u2022 \u041f\u0435\u0440\u0435\u0437\u0430\u043f\u0443\u0441\u0442\u0438\u0442\u0435 Antigravity \u0434\u043b\u044f \u043f\u0440\u0438\u043c\u0435\u043d\u0435\u043d\u0438\u044f \u044f\u0437\u044b\u043a\u0430.","UninstallStart":"[*] \u0412\u043e\u0441\u0441\u0442\u0430\u043d\u043e\u0432\u043b\u0435\u043d\u0438\u0435 \u043e\u0440\u0438\u0433\u0438\u043d\u0430\u043b\u044c\u043d\u043e\u0439 \u0432\u0435\u0440\u0441\u0438\u0438 \u043e\u0442 Google...","UninstallRestored":"[+] \u041e\u0440\u0438\u0433\u0438\u043d\u0430\u043b\u044c\u043d\u044b\u0439 app.asar \u0432\u043e\u0441\u0441\u0442\u0430\u043d\u043e\u0432\u043b\u0435\u043d \u0438\u0437 \u0440\u0435\u0437\u0435\u0440\u0432\u043d\u043e\u0439 \u043a\u043e\u043f\u0438\u0438.","UninstallNoBackup":"[!] \u0420\u0435\u0437\u0435\u0440\u0432\u043d\u0430\u044f \u043a\u043e\u043f\u0438\u044f app.asar.original_backup \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d\u0430.","UninstallRemoved":"[+] \u041a\u0430\u0442\u0430\u043b\u043e\u0433 web_bundle_ru \u0443\u0434\u0430\u043b\u0451\u043d.","UninstallDone":"\u041e\u0440\u0438\u0433\u0438\u043d\u0430\u043b\u044c\u043d\u0430\u044f \u0432\u0435\u0440\u0441\u0438\u044f Antigravity \u0432\u043e\u0441\u0441\u0442\u0430\u043d\u043e\u0432\u043b\u0435\u043d\u0430!"},"zh":{"Title":"Antigravity Localizer","PathLabel":"\u8def\u5f84","VersionLabel":"\u7248\u672c","LangLabel":"\u8bed\u8a00","AutoTag":"[\u81ea\u52a8\u68c0\u6d4b]","ManualTag":"[\u5df2\u9009]","DefaultTag":"[\u9ed8\u8ba4]","StatusClean":"\u539f\u7248","StatusPatched":"\u5df2\u6c49\u5316/\u672c\u5730\u5316","ChooseAction":"\u8bf7\u9009\u62e9\u64cd\u4f5c:","ActInstall":"\u5b89\u88c5\u8bed\u8a00\u5305","ActLang":"\u5207\u6362\u8bed\u8a00 (12 \u79cd\u8bed\u8a00)","ActUninstall":"\u5378\u8f7d\u5e76\u6062\u590d\u539f\u7248","ActExit":"\u9000\u51fa","PromptChoice":"\u8bf7\u8f93\u5165\u9009\u9879 [1]: ","SelectLangTitle":"\u8bf7\u9009\u62e9\u76ee\u6807\u8bed\u8a00 (0 \u8fd4\u56de):","SelectLangPrompt":"\u8f93\u5165\u7f16\u53f7\u6216\u8bed\u8a00\u4ee3\u7801: ","NotFoundWarn":"[!] \u672a\u80fd\u81ea\u52a8\u627e\u5230 Antigravity\u3002","NotFoundHint":"    \u8bf7\u8f93\u5165\u5305\u542b Antigravity.exe \u7684\u6587\u4ef6\u5939\u8def\u5f84\uff0c\u4f8b\u5982:","NotFoundPrompt":"\u8bf7\u8f93\u5165 Antigravity.exe \u6240\u5728\u6587\u4ef6\u5939\u8def\u5f84","NotFoundErr":"[-] \u9519\u8bef: \u672a\u5728\u8be5\u8def\u5f84\u627e\u5230 Antigravity.exe:","ReqDirMiss":"[!] \u5728\u6307\u5b9a\u8def\u5f84\u672a\u627e\u5230 Antigravity.exe:","Cancelled":"[*] \u5df2\u53d6\u6d88\u3002","Unsupported":"[!] \u5f53\u524d\u7248\u672c\u4e3a {0}\uff0c\u652f\u6301\u7248\u672c: {1}\u3002","UnsupportedAbort":"[-] \u5df2\u53d6\u6d88\u5b89\u88c5: \u5982\u9700\u5f3a\u5236\u4f7f\u7528 {0}\uff0c\u8bf7\u52a0 -Force \u53c2\u6570\u3002","ForceMsg":"[*] -Force \u6a21\u5f0f: \u5c06\u4f7f\u7528 {0} \u8d44\u6e90\u5305\u3002","OldVerOnlyRu":"[!] \u7248\u672c {0} \u4ec5\u652f\u6301\u4fc4\u8bed (ru)\uff0c\u5c06\u5b89\u88c5 ru\u3002","Downloading":"[*] \u6b63\u5728\u4ece GitHub \u4e0b\u8f7d\u8bed\u8a00\u5305...","DownloadRel":"[*] \u6b63\u5728\u4ece GitHub Releases \u4e0b\u8f7d v{0}...","DownloadFallback":"[!] \u672a\u627e\u5230 v{0} \u53d1\u5e03\u5305\uff0c\u6b63\u5728\u4e0b\u8f7d\u5b8c\u6574\u4ed3\u5e93...","DownloadErr":"[-] \u4e0b\u8f7d\u5931\u8d25:","ClosingApp":"[*] \u6b63\u5728\u5173\u95ed\u8fd0\u884c\u4e2d\u7684 Antigravity...","BackupCreated":"[+] \u5df2\u521b\u5efa\u539f\u7248\u5907\u4efd: app.asar.original_backup","BackupExists":"[*] \u5907\u4efd\u6587\u4ef6\u5df2\u5b58\u5728\u3002","BackupMissingWarn":"[!] \u6ce8\u610f: \u5f53\u524d app.asar \u5df2\u88ab\u4fee\u6539\u4e14\u65e0\u5907\u4efd\uff0c\u65e0\u6cd5\u8fd8\u539f\u3002","CopyingBundle":"[*] \u6b63\u5728\u5b89\u88c5\u754c\u9762\u8bed\u8a00\u5305 ({0}, {1})...","CopyingAsar":"[*] \u6b63\u5728\u5b89\u88c5 Electron \u6838\u5fc3 (app.asar {0})...","DoneTitle":"Antigravity {0} ({1}) \u672c\u5730\u5316\u5b89\u88c5\u5b8c\u6210!","DoneSafe":"\u2022 \u60a8\u7684\u9879\u76ee\u3001\u5bf9\u8bdd\u3001\u8d26\u53f7\u4e0e API \u5bc6\u94a5\u5747\u5df2\u5b8c\u6574\u4fdd\u7559\u3002","DoneRestart":"\u2022 \u8bf7\u91cd\u542f Antigravity \u4ee5\u5e94\u7528\u65b0\u8bed\u8a00\u3002","UninstallStart":"[*] \u6b63\u5728\u6062\u590d Google \u5b98\u65b9\u539f\u7248...","UninstallRestored":"[+] \u5df2\u4ece\u5907\u4efd\u6062\u590d\u539f\u7248 app.asar\u3002","UninstallNoBackup":"[!] \u672a\u627e\u5230 app.asar.original_backup \u5907\u4efd\u6587\u4ef6\u3002","UninstallRemoved":"[+] \u5df2\u5220\u9664 web_bundle_ru \u76ee\u5f55\u3002","UninstallDone":"\u5df2\u6062\u590d Antigravity \u5b98\u65b9\u539f\u7248!"},"en":{"Title":"Antigravity Localizer","PathLabel":"Path","VersionLabel":"Version","LangLabel":"Language","AutoTag":"[auto]","ManualTag":"[selected]","DefaultTag":"[default]","StatusClean":"clean","StatusPatched":"localized","ChooseAction":"Select action:","ActInstall":"Install localization","ActLang":"Change language (12 languages)","ActUninstall":"Uninstall (restore original)","ActExit":"Exit","PromptChoice":"Choice [1]: ","SelectLangTitle":"Select target language (0 = back):","SelectLangPrompt":"Number or code: ","NotFoundWarn":"[!] Could not find Antigravity automatically.","NotFoundHint":"    Enter the folder containing Antigravity.exe, e.g.:","NotFoundPrompt":"Enter path to Antigravity.exe folder","NotFoundErr":"[-] Error: Antigravity.exe not found in:","ReqDirMiss":"[!] Antigravity.exe not found in:","Cancelled":"[*] Cancelled by user.","Unsupported":"[!] Installed Antigravity {0}, supported: {1}.","UnsupportedAbort":"[-] Aborted: pass -Force to install the {0} pack.","ForceMsg":"[*] -Force mode: using {0} pack.","OldVerOnlyRu":"[!] Version {0} only supports Russian (ru). Falling back to ru.","Downloading":"[*] Downloading localization files from GitHub...","DownloadRel":"[*] Downloading v{0} from GitHub Releases...","DownloadFallback":"[!] Release v{0} not found, downloading repository archive...","DownloadErr":"[-] Download error:","ClosingApp":"[*] Closing running Antigravity processes...","BackupCreated":"[+] Original backup saved: app.asar.original_backup","BackupExists":"[*] Backup already exists.","BackupMissingWarn":"[!] Warning: current app.asar is already modified without a backup.","CopyingBundle":"[*] Copying language bundle ({0}, {1})...","CopyingAsar":"[*] Installing Electron core (app.asar for {0})...","DoneTitle":"Antigravity {0} ({1}) localization installed!","DoneSafe":"\u2022 Your projects, chats, session and API keys are untouched.","DoneRestart":"\u2022 Restart Antigravity to apply the language.","UninstallStart":"[*] Restoring original Google files...","UninstallRestored":"[+] Original app.asar restored from backup.","UninstallNoBackup":"[!] Backup app.asar.original_backup not found.","UninstallRemoved":"[+] Removed web_bundle_ru directory.","UninstallDone":"Original Antigravity restored!"}}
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

    $statusText = if ($isPatched) { $msg.StatusPatched } else { $msg.StatusClean }
    $langDisplay = "$(Get-LangDisplay $targetLang) $langTag"

    if (-not $vt -or $spriteSize -eq 0 -or [Console]::IsInputRedirected) {
        Write-Host ""
        foreach ($pl in $PixelPlainLines) { Write-Host ("  " + $pl) -ForegroundColor Magenta }
        Write-Host ""
        Write-Host "  $($msg.Title)  v$($SupportedVersions[-1])" -ForegroundColor Cyan
        Write-Host "  $($msg.PathLabel):    $appDir" -ForegroundColor Gray
        Write-Host "  $($msg.VersionLabel): $appVer ($statusText)" -ForegroundColor Green
        Write-Host "  $($msg.LangLabel):    $langDisplay" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "  $($msg.ChooseAction)" -ForegroundColor Yellow
        Write-Host "   [1] $($msg.ActInstall) ($targetLang)" -ForegroundColor White
        Write-Host "   [2] $($msg.ActLang)" -ForegroundColor Cyan
        Write-Host "   [3] $($msg.ActUninstall)" -ForegroundColor Gray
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
        "${esc}[1;38;2;150;159;223m$($msg.Title)${esc}[0m  ${esc}[90mv$($SupportedVersions[-1])${esc}[0m"
        "${esc}[90m$sep${esc}[0m"
        "${esc}[90m$($msg.PathLabel):${esc}[0m $(Shorten-Text $appDir ($maxInfoWidth - 8))"
        "${esc}[90m$($msg.VersionLabel):${esc}[0m ${esc}[32m$appVer${esc}[0m ${esc}[90m($statusText)${esc}[0m"
        "${esc}[90m$($msg.LangLabel):${esc}[0m ${esc}[1;36m$langDisplay${esc}[0m"
        "${esc}[90m$sep${esc}[0m"
        "${esc}[33m$($msg.ChooseAction)${esc}[0m"
        " ${esc}[1;37m[1]${esc}[0m $($msg.ActInstall) (${esc}[36m$targetLang${esc}[0m)"
        " ${esc}[36m[2]${esc}[0m $($msg.ActLang)"
        " ${esc}[37m[3]${esc}[0m $($msg.ActUninstall)"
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
                [void]$sb.Append("${esc}[$promptRow;${cursorCol}H")
                [Console]::Write($sb.ToString())
                $lastIdx = $idx
            }
            if ([Console]::KeyAvailable) {
                $k = [Console]::ReadKey($true)
                if ($k.Key -eq [ConsoleKey]::Enter) { $choice = "1"; break }
                if ($k.Key -eq [ConsoleKey]::Escape -or $k.KeyChar -eq 'q' -or $k.KeyChar -eq 'Q') { $choice = "0"; break }
                if ($k.KeyChar -in @('0','1','2','3')) { $choice = [string]$k.KeyChar; [Console]::Write($choice); break }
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
        $LangTag = $msg.ManualTag
    }
}

$Host.UI.RawUI.WindowTitle = "$($msg.Title) v$($SupportedVersions[-1])"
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

function Stop-AntigravityProcesses {
    if ($NoKill) { return }
    $proc = Get-Process -Name "Antigravity" -ErrorAction SilentlyContinue
    if ($proc) {
        Write-Host $msg.ClosingApp -ForegroundColor Yellow
        $proc | Stop-Process -Force -ErrorAction SilentlyContinue
        $timeout = 10
        while ((Get-Process -Name "Antigravity" -ErrorAction SilentlyContinue) -and ($timeout -gt 0)) {
            Start-Sleep -Milliseconds 500
            $timeout--
        }
        Start-Sleep -Seconds 1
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
    if (Test-Path $HelperDir) { Remove-Item -Path $HelperDir -Recurse -Force -ErrorAction SilentlyContinue }
    Write-Host ""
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
        $metaObj = @{ version = $ChosenVersion; revision = 2; lang = $TargetLang } | ConvertTo-Json
        [IO.File]::WriteAllText((Join-Path $TargetBundle "meta.json"), $metaObj, (New-Object System.Text.UTF8Encoding($false)))
    }

    Write-Host ([string]::Format($msg.CopyingAsar, $ChosenVersion)) -ForegroundColor Cyan
    Copy-Item -Path "$ScriptDir\resources\$ChosenVersion\app.asar" -Destination $TargetAsar -Force

    if (-not $NoHelper) {
        try {
            $HelperDir = Join-Path $env:LOCALAPPDATA "antigravity-ru"
            New-Item -ItemType Directory -Path $HelperDir -Force | Out-Null
            $hp1 = Join-Path $HelperDir "launcher.ps1"
            $hvbs = Join-Path $HelperDir "launcher.vbs"
            if (Test-Path "$ScriptDir\helpers\launcher.ps1") {
                Copy-Item "$ScriptDir\helpers\launcher.ps1" $hp1 -Force
                Copy-Item "$ScriptDir\helpers\launcher.vbs" $hvbs -Force
            } else {
                Invoke-WebRequest -Uri "$RawBase/helpers/launcher.ps1" -OutFile $hp1 -UseBasicParsing -ErrorAction Stop
                Invoke-WebRequest -Uri "$RawBase/helpers/launcher.vbs" -OutFile $hvbs -UseBasicParsing -ErrorAction Stop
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
        } catch {}
    }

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
