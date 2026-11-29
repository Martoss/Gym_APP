# Zostaví podpísané APK: .\scripts\build-apk.ps1
# Výsledok: ..\Treningy.apk (vedľa priečinka projektu)
$ErrorActionPreference = 'Stop'
$tools = 'C:\Users\Martin\dev-tools'
$env:Path = "$tools\node;$tools\jdk\bin;$env:Path"
$env:JAVA_HOME = "$tools\jdk"
$env:ANDROID_HOME = "$tools\android-sdk"
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

npx vite build
if (-not $?) { throw 'vite build zlyhal' }
npx cap sync android
if (-not $?) { throw 'cap sync zlyhal' }
Push-Location android
.\gradlew.bat assembleRelease --no-daemon -q
$ok = $?
Pop-Location
if (-not $ok) { throw 'gradle build zlyhal' }

$apk = Join-Path $root 'android\app\build\outputs\apk\release\app-release.apk'
$dest = Join-Path (Split-Path $root -Parent) 'Treningy.apk'
Copy-Item $apk $dest -Force
Write-Host "Hotovo: $dest"
