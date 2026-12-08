param(
    [string]$AppDir = "",
    [string]$Lang = "ru",
    [switch]$WaitUpdate,
    [switch]$CheckOnly,
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]]$ExtraArgs = @()
)

# Support positional flags passed via launcher.vbs (e.g. -WaitUpdate / -CheckOnly)
$filteredExtra = New-Object System.Collections.Generic.List[string]
foreach ($a in $ExtraArgs) {
    if ($a -ieq "-WaitUpdate" -or $a -ieq "--wait-update") { $WaitUpdate = $true }
    elseif ($a -ieq "-CheckOnly" -or $a -ieq "--check-only") { $CheckOnly = $true }
    elseif ($null -ne $a -and $a -ne "") { $filteredExtra.Add($a) }
}
$ExtraArgs = $filteredExtra.ToArray()

if (-not $AppDir -or -not (Test-Path -LiteralPath (Join-Path $AppDir "Antigravity.exe"))) {
    $cand = Join-Path $env:LOCALAPPDATA "Programs\antigravity"
    if (Test-Path -LiteralPath (Join-Path $cand "Antigravity.exe")) { $AppDir = $cand }
}
if (-not $AppDir) { return }

$exePath = Join-Path $AppDir "Antigravity.exe"
$asarPath = Join-Path $AppDir "resources\app.asar"
$helperDir = Join-Path $env:LOCALAPPDATA "antigravity-ru"
$hvbs = Join-Path $helperDir "launcher.vbs"

function Test-BundleInstalled {
    if (-not (Test-Path -LiteralPath $asarPath)) { return $false }
    try {
        return [IO.File]::ReadAllText($asarPath, [Text.Encoding]::GetEncoding(28591)).Contains("web_bundle_ru")
    } catch {
        return $false
    }
}

function Restore-HelperShortcuts {
    if (-not (Test-Path -LiteralPath $hvbs)) { return }
    try {
        $wsh = New-Object -ComObject WScript.Shell
        $targets = New-Object System.Collections.Generic.HashSet[string] ([StringComparer]::OrdinalIgnoreCase)
        $scJson = Join-Path $helperDir "shortcuts.json"
        if (Test-Path -LiteralPath $scJson) {
            try {
                $saved = Get-Content -LiteralPath $scJson -Raw -Encoding UTF8 | ConvertFrom-Json
                foreach ($p in @($saved)) { if ($p) { [void]$targets.Add([string]$p) } }
            } catch {}
        }
        $searchDirs = @(
            [Environment]::GetFolderPath("Desktop"),
            (Join-Path ([Environment]::GetFolderPath("Programs")) "Antigravity")
        )
        foreach ($sd in $searchDirs) {
            if (-not $sd -or -not (Test-Path -LiteralPath $sd)) { continue }
            Get-ChildItem -Path $sd -Filter "*.lnk" -ErrorAction SilentlyContinue | ForEach-Object {
                [void]$targets.Add($_.FullName)
            }
        }
        foreach ($lnk in $targets) {
            if (-not (Test-Path -LiteralPath $lnk)) { continue }
            try {
                $sc = $wsh.CreateShortcut($lnk)
                if ($sc.TargetPath -ieq $exePath) {
                    $sc.TargetPath = "$env:SystemRoot\System32\wscript.exe"
                    $sc.Arguments = "`"$hvbs`" `"$AppDir`" `"$Lang`""
                    $sc.WorkingDirectory = $AppDir
                    $sc.IconLocation = "$exePath,0"
                    $sc.Save()
                }
            } catch {}
        }
    } catch {}
}

function Get-LaunchArgs {
    $list = New-Object System.Collections.Generic.List[string]
    foreach ($a in $ExtraArgs) {
        if ($null -ne $a -and $a -ne "") { $list.Add($a) }
    }
    $prismDir = Join-Path $env:USERPROFILE ".gemini\config\plugins\obsidian-prism"
    $hasPrism = (Test-Path -LiteralPath (Join-Path $prismDir "plugin.json")) -or (Test-Path -LiteralPath (Join-Path $prismDir "config.json"))
    $hasPort = $false
    foreach ($a in $list) {
        if ($a -like "--remote-debugging-port=*") { $hasPort = $true; break }
    }
    if ($hasPrism -and -not $hasPort) {
        $list.Add("--remote-debugging-port=0")
    }
    return ,$list.ToArray()
}

function Start-AntigravityApp([bool]$UseShellExecute) {
    $launchArgs = Get-LaunchArgs
    if ($UseShellExecute) {
        $argStr = ($launchArgs | ForEach-Object {
            if ($_ -match '\s') { '"' + ($_ -replace '"', '\"') + '"' } else { $_ }
        }) -join " "
        try {
            (New-Object -ComObject Shell.Application).ShellExecute($exePath, $argStr, $AppDir, "open", 1)
            return
        } catch {}
    }
    if ($launchArgs.Count -gt 0) {
        Start-Process -FilePath $exePath -ArgumentList $launchArgs
    } else {
        Start-Process -FilePath $exePath
    }
}

if ($WaitUpdate) {
    # Wait up to 90s for the Antigravity updater to replace app.asar
    $updated = $false
    for ($i = 0; $i -lt 60; $i++) {
        Start-Sleep -Milliseconds 1500
        if (-not (Test-BundleInstalled)) {
            $updated = $true
            break
        }
    }
    if (-not $updated) { return }
    Start-Sleep -Seconds 2
    Restore-HelperShortcuts
} else {
    $hasBundle = Test-BundleInstalled
    if ($hasBundle) {
        if (-not $CheckOnly) { Start-AntigravityApp $true }
        return
    }
    Restore-HelperShortcuts
}

$UiJson = @'
{"ru":{"Title":"Antigravity Localizer","Header":"\u041e\u0431\u043d\u0430\u0440\u0443\u0436\u0435\u043d\u0430 \u043d\u043e\u0432\u0430\u044f \u0432\u0435\u0440\u0441\u0438\u044f Antigravity","Body":"Antigravity \u043e\u0431\u043d\u043e\u0432\u0438\u043b\u0441\u044f \u0434\u043e \u0432\u0435\u0440\u0441\u0438\u0438 {0}, \u0438 \u043f\u0435\u0440\u0435\u0432\u043e\u0434 \u0431\u044b\u043b \u0441\u0431\u0440\u043e\u0448\u0435\u043d.\n\u0412\u044b \u043c\u043e\u0436\u0435\u0442\u0435 \u043f\u0440\u043e\u0432\u0435\u0440\u0438\u0442\u044c \u0441\u0432\u0435\u0436\u0438\u0439 \u043f\u0430\u043a\u0435\u0442 \u043d\u0430 GitHub \u0438\u043b\u0438 \u043f\u0435\u0440\u0435\u043d\u0435\u0441\u0442\u0438 \u043f\u0435\u0440\u0435\u0432\u043e\u0434 \u0441\u043e \u0441\u0442\u0430\u0440\u043e\u0439 \u0432\u0435\u0440\u0441\u0438\u0438 (\u0432\u043e\u0437\u043c\u043e\u0436\u0435\u043d \u043d\u0435\u043f\u043e\u043b\u043d\u044b\u0439 \u043f\u0435\u0440\u0435\u0432\u043e\u0434 \u043d\u043e\u0432\u044b\u0445 \u043a\u043d\u043e\u043f\u043e\u043a).","BtnGitHub":"\u041f\u0440\u043e\u0432\u0435\u0440\u0438\u0442\u044c \u0438 \u0443\u0441\u0442\u0430\u043d\u043e\u0432\u0438\u0442\u044c \u0441 GitHub","BtnCompat":"\u041f\u0435\u0440\u0435\u043d\u0435\u0441\u0442\u0438 \u0441\u043e \u0441\u0442\u0430\u0440\u043e\u0439 \u0432\u0435\u0440\u0441\u0438\u0438 (\u0447\u0430\u0441\u0442\u0438\u0447\u043d\u043e)","BtnEnglish":"\u0417\u0430\u043f\u0443\u0441\u0442\u0438\u0442\u044c \u043d\u0430 \u0430\u043d\u0433\u043b\u0438\u0439\u0441\u043a\u043e\u043c"},"zh":{"Title":"Antigravity Localizer","Header":"\u68c0\u6d4b\u5230\u65b0\u7248\u672c Antigravity","Body":"Antigravity \u5df2\u66f4\u65b0\u81f3 {0}\uff0c\u8bed\u8a00\u5305\u5df2\u88ab\u5b98\u65b9\u66f4\u65b0\u91cd\u7f6e\u3002\n\u60a8\u53ef\u4ee5\u4ece GitHub \u83b7\u53d6\u6700\u65b0\u8bed\u8a00\u5305\uff0c\u6216\u5c1d\u8bd5\u517c\u5bb9\u8fc1\u79fb\u65e7\u7248\u7ffb\u8bd1\uff08\u65b0\u754c\u9762\u5143\u7d20\u53ef\u80fd\u663e\u793a\u82f1\u6587\uff09\u3002","BtnGitHub":"\u4ece GitHub \u66f4\u65b0\u5e76\u5b89\u88c5","BtnCompat":"\u517c\u5bb9\u8fc1\u79fb\u65e7\u7248\u7ffb\u8bd1\uff08\u90e8\u5206\u7ffb\u8bd1\uff09","BtnEnglish":"\u4ee5\u82f1\u6587\u539f\u7248\u542f\u52a8"},"en":{"Title":"Antigravity Localizer","Header":"New Antigravity version detected","Body":"Antigravity updated to {0} and the localization was reset.\nYou can check GitHub for a matching pack or apply the previous pack in compatibility mode (partial translation possible).","BtnGitHub":"Check & Install from GitHub","BtnCompat":"Carry over previous pack (partial)","BtnEnglish":"Launch in English"}}
'@ | ConvertFrom-Json

$culture = ""
try { $culture = [System.Globalization.CultureInfo]::CurrentUICulture.Name.ToLowerInvariant() } catch {}
$uiKey = "en"
if ($culture -match "^ru") { $uiKey = "ru" }
elseif ($culture -match "^zh") { $uiKey = "zh" }
$msg = $UiJson.PSObject.Properties[$uiKey].Value
$appVer = (Get-Item $exePath).VersionInfo.FileVersion

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$form = New-Object System.Windows.Forms.Form
$form.Text = $msg.Title
$form.Size = New-Object System.Drawing.Size(480, 270)
$form.StartPosition = "CenterScreen"
$form.FormBorderStyle = "FixedDialog"
$form.MaximizeBox = $false
$form.MinimizeBox = $false
$form.BackColor = [System.Drawing.Color]::FromArgb(22, 24, 34)
$form.ForeColor = [System.Drawing.Color]::FromArgb(238, 240, 255)
$form.TopMost = $true

$lblTitle = New-Object System.Windows.Forms.Label
$lblTitle.Text = $msg.Header
$lblTitle.Font = New-Object System.Drawing.Font("Segoe UI", 12, [System.Drawing.FontStyle]::Bold)
$lblTitle.Location = New-Object System.Drawing.Point(20, 18)
$lblTitle.Size = New-Object System.Drawing.Size(430, 28)
$lblTitle.ForeColor = [System.Drawing.Color]::FromArgb(140, 146, 216)
$form.Controls.Add($lblTitle)

$lblBody = New-Object System.Windows.Forms.Label
$lblBody.Text = [string]::Format($msg.Body, $appVer)
$lblBody.Font = New-Object System.Drawing.Font("Segoe UI", 9.5)
$lblBody.Location = New-Object System.Drawing.Point(20, 52)
$lblBody.Size = New-Object System.Drawing.Size(430, 68)
$form.Controls.Add($lblBody)

$script:Action = "english"

$btn1 = New-Object System.Windows.Forms.Button
$btn1.Text = $msg.BtnGitHub
$btn1.Location = New-Object System.Drawing.Point(20, 130)
$btn1.Size = New-Object System.Drawing.Size(425, 32)
$btn1.FlatStyle = "Flat"
$btn1.BackColor = [System.Drawing.Color]::FromArgb(140, 146, 216)
$btn1.ForeColor = [System.Drawing.Color]::White
$btn1.Add_Click({ $script:Action = "github"; $form.Close() })
$form.Controls.Add($btn1)

$btn2 = New-Object System.Windows.Forms.Button
$btn2.Text = $msg.BtnCompat
$btn2.Location = New-Object System.Drawing.Point(20, 168)
$btn2.Size = New-Object System.Drawing.Size(220, 30)
$btn2.FlatStyle = "Flat"
$btn2.BackColor = [System.Drawing.Color]::FromArgb(42, 46, 66)
$btn2.Add_Click({ $script:Action = "compat"; $form.Close() })
$form.Controls.Add($btn2)

$btn3 = New-Object System.Windows.Forms.Button
$btn3.Text = $msg.BtnEnglish
$btn3.Location = New-Object System.Drawing.Point(248, 168)
$btn3.Size = New-Object System.Drawing.Size(197, 30)
$btn3.FlatStyle = "Flat"
$btn3.BackColor = [System.Drawing.Color]::FromArgb(42, 46, 66)
$btn3.Add_Click({ $script:Action = "english"; $form.Close() })
$form.Controls.Add($btn3)

[void]$form.ShowDialog()

if ($script:Action -eq "github" -or $script:Action -eq "compat") {
    $forceArg = if ($script:Action -eq "compat") { "-Force" } else { "" }
    $url = "https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1"
    $cmd = "& ([scriptblock]::Create((irm '$url'))) -Install -Lang '$Lang' -AppDir '$AppDir' $forceArg"
    Start-Process powershell.exe -ArgumentList @("-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", $cmd) -Wait
} elseif ($CheckOnly) {
    return
}

Start-AntigravityApp $false
