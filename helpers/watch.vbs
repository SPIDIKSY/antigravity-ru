' Watches for Antigravity.exe start and triggers launcher.vbs -FromWatch once per launch.
Option Explicit

Dim fso, sh, wmi, scriptDir, launcherVbs, appDir, lang, targetExe, extraArgs, i
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
launcherVbs = fso.BuildPath(scriptDir, "launcher.vbs")

appDir = ""
lang = "ru"
extraArgs = ""
If WScript.Arguments.Count >= 1 Then appDir = WScript.Arguments(0)
If WScript.Arguments.Count >= 2 Then lang = WScript.Arguments(1)
For i = 2 To WScript.Arguments.Count - 1
    extraArgs = extraArgs & " """ & WScript.Arguments(i) & """"
Next

If appDir = "" Then
    appDir = fso.BuildPath(sh.ExpandEnvironmentStrings("%LOCALAPPDATA%"), "Programs\antigravity")
End If
targetExe = fso.BuildPath(appDir, "Antigravity.exe")

On Error Resume Next
Set wmi = GetObject("winmgmts:\\.\root\cimv2")
If Err.Number <> 0 Or wmi Is Nothing Then WScript.Quit 0
On Error GoTo 0

' Single instance check
Dim procs, p, cnt
cnt = 0
On Error Resume Next
Set procs = wmi.ExecQuery("SELECT ProcessId, CommandLine FROM Win32_Process WHERE Name='wscript.exe' OR Name='cscript.exe'")
If Err.Number = 0 Then
    For Each p In procs
        If Not IsNull(p.CommandLine) Then
            If InStr(1, p.CommandLine, "watch.vbs", 1) > 0 And InStr(1, p.CommandLine, scriptDir, 1) > 0 Then
                cnt = cnt + 1
            End If
        End If
    Next
End If
On Error GoTo 0
If cnt > 1 Then WScript.Quit 0

Dim wasRunning, isRunning, cmd
wasRunning = False

Do
    isRunning = False
    On Error Resume Next
    Set procs = wmi.ExecQuery("SELECT ExecutablePath FROM Win32_Process WHERE Name='Antigravity.exe'")
    If Err.Number = 0 Then
        For Each p In procs
            If Not IsNull(p.ExecutablePath) Then
                If StrComp(p.ExecutablePath, targetExe, 1) = 0 Then
                    isRunning = True
                    Exit For
                End If
            End If
        Next
    End If
    On Error GoTo 0

    If isRunning And Not wasRunning Then
        If fso.FileExists(launcherVbs) Then
            cmd = "wscript.exe """ & launcherVbs & """ -FromWatch """ & appDir & """ """ & lang & """" & extraArgs
            sh.Run cmd, 0, False
        End If
    End If

    wasRunning = isRunning
    WScript.Sleep 3000
Loop
