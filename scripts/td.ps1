# Treningovy dennik - zapis do Supabase z prikazoveho riadku (pre Claude aj rucne).
# Prihlasuje sa ako bezny pouzivatel appky (e-mail + heslo), plati RLS. Ziadny secret kluc.
#
#   .\scripts\td.ps1 login                         # raz: ulozi e-mail + heslo (sifrovane DPAPI, len tento Windows ucet)
#   .\scripts\td.ps1 people                        # mena v partii
#   .\scripts\td.ps1 recent [-Days 30]             # posledne treningy a merania (s id)
#   .\scripts\td.ps1 exercises                     # vsetky nazvy cvikov z historie + posledna vaha
#   .\scripts\td.ps1 add-workout   -Json subor.json   # objekt alebo pole objektov
#   .\scripts\td.ps1 add-measure   -Json subor.json
#   .\scripts\td.ps1 update-workout -Id <uuid> -Json subor.json   # len menene polia
#   .\scripts\td.ps1 update-measure -Id <uuid> -Json subor.json
#   .\scripts\td.ps1 delete-workout -Id <uuid>
#   .\scripts\td.ps1 delete-measure -Id <uuid>
#
# Trening (stlpce DB): {"date":"2026-11-29","who":["Martinek"],"type":"Silovy","minutes":60,"intensity":"Stredna",
#   "exercises":[{"n":"Bench press","s":"4","r":"8","kg":"60"}],"paid_by":null,"paid_amount":null,"note":""}
# Meranie: {"date":"2026-11-29","who":"Martinek","weight":75.0,"waist":null,...,"note":""}
param(
  [Parameter(Position = 0, Mandatory = $true)]
  [ValidateSet('login', 'people', 'recent', 'exercises', 'add-workout', 'add-measure', 'update-workout', 'update-measure', 'delete-workout', 'delete-measure')]
  [string]$Cmd,
  [string]$Json,
  [string]$Id,
  [int]$Days = 30,
  [string]$Email
)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$root = Split-Path $PSScriptRoot -Parent
$cfg = @{}
Get-Content (Join-Path $root '.env') -Encoding UTF8 | Where-Object { $_ -match '^\s*([A-Z_]+)\s*=\s*(.*)$' } | ForEach-Object { $cfg[$matches[1]] = $matches[2].Trim() }
$URL = $cfg['VITE_SUPABASE_URL']; $KEY = $cfg['VITE_SUPABASE_PUBLISHABLE_KEY']
if (-not $URL -or -not $KEY) { throw 'V .env chyba VITE_SUPABASE_URL alebo VITE_SUPABASE_PUBLISHABLE_KEY.' }
$credFile = Join-Path $env:APPDATA 'treningovy-dennik\login.xml'

# Ciselniky (zhodne s appkou). Kvoli kodovaniu PS 5.1 su zapisane cez \u escapy.
$c = @{ y = [char]0xFD; a = [char]0xE1; e = [char]0xE9; ch = [char]0x10D; S = [char]0x160; L = [char]0x13D; T = [char]0x164; z = [char]0x17E }
$TYPES = "Silov$($c.y)", 'Kardio', 'Beh', "HIIT / Kruhov$($c.y)", "Mobilita / Stre$($c.ch)ing", "$($c.S)port", "In$($c.e)"
$INTS = "$($c.L)ahk$($c.a)", "Stredn$($c.a)", "$($c.T)a$($c.z)k$($c.a)"
$METS = 'weight', 'waist', 'hips', 'chest', 'biceps', 'thigh', 'fat'

function Invoke-Api([string]$Method, [string]$Path, $Body, [string]$Token, [string]$Prefer) {
  $h = @{ apikey = $KEY }
  if ($Token) { $h['Authorization'] = "Bearer $Token" }
  if ($Prefer) { $h['Prefer'] = $Prefer }
  $p = @{ Uri = "$URL$Path"; Method = $Method; Headers = $h; ContentType = 'application/json; charset=utf-8' }
  if ($null -ne $Body) {
    $text = if ($Body -is [string]) { $Body } else { $Body | ConvertTo-Json -Depth 10 -Compress }
    $p['Body'] = [Text.Encoding]::UTF8.GetBytes($text)
  }
  try {
    $r = Invoke-WebRequest @p -UseBasicParsing
    $txt = [Text.Encoding]::UTF8.GetString($r.RawContentStream.ToArray())
    if ($txt) { return ($txt | ConvertFrom-Json) } else { return $null }
  } catch {
    $msg = $_.ErrorDetails.Message; if (-not $msg) { $msg = $_.Exception.Message }
    throw "API $Method $Path zlyhalo: $msg"
  }
}
function Get-Token {
  if (-not (Test-Path $credFile)) { throw 'Nie si prihlaseny. Spusti raz v terminali:  .\scripts\td.ps1 login' }
  $c = Import-Clixml $credFile
  $r = Invoke-Api POST '/auth/v1/token?grant_type=password' @{ email = $c.UserName; password = $c.GetNetworkCredential().Password }
  return $r.access_token
}
function Read-JsonFile {
  if (-not $Json) { throw 'Chyba -Json <subor>.' }
  $raw = [IO.File]::ReadAllText((Resolve-Path $Json), [Text.Encoding]::UTF8)
  $obj = $raw | ConvertFrom-Json
  return @{ raw = $raw; items = @($obj) }
}
function Out-J($o) { $o | ConvertTo-Json -Depth 8 }
function Test-Workout($w, $names, [bool]$partial) {
  $e = @()
  if (-not $partial -or $w.PSObject.Properties['date']) { if ($w.date -notmatch '^\d{4}-\d{2}-\d{2}$') { $e += "date '$($w.date)' nie je YYYY-MM-DD" } }
  if (-not $partial -or $w.PSObject.Properties['who']) {
    if (-not $w.who -or @($w.who).Count -eq 0) { $e += 'who je prazdne' }
    foreach ($n in @($w.who)) { if ($names -notcontains $n) { $e += "neznama osoba '$n' (zname: $($names -join ', '))" } }
  }
  if ($w.PSObject.Properties['type'] -and $TYPES -notcontains $w.type) { $e += "neznamy typ '$($w.type)' (povolene: $($TYPES -join ', '))" }
  if ($w.PSObject.Properties['intensity'] -and $INTS -notcontains $w.intensity) { $e += "neznama intenzita '$($w.intensity)' (povolene: $($INTS -join ', '))" }
  if ($w.PSObject.Properties['minutes'] -and ($w.minutes -lt 0 -or $w.minutes -gt 600)) { $e += 'minutes mimo 0-600' }
  if ($w.PSObject.Properties['paid_by'] -and $w.paid_by -and $names -notcontains $w.paid_by) { $e += "paid_by '$($w.paid_by)' nie je v partii" }
  foreach ($x in @($w.exercises)) { if ($x -and -not $x.n) { $e += 'cvik bez nazvu (n)' } }
  return $e
}
function Test-Measure($m, $names, [bool]$partial) {
  $e = @()
  if (-not $partial -or $m.PSObject.Properties['date']) { if ($m.date -notmatch '^\d{4}-\d{2}-\d{2}$') { $e += "date '$($m.date)' nie je YYYY-MM-DD" } }
  if (-not $partial -or $m.PSObject.Properties['who']) { if ($names -notcontains $m.who) { $e += "neznama osoba '$($m.who)' (zname: $($names -join ', '))" } }
  if (-not $partial) { if (-not ($METS | Where-Object { $null -ne $m.$_ })) { $e += 'ziadna hodnota merania' } }
  return $e
}
function Get-Names($t) { @(Invoke-Api GET '/rest/v1/people?select=name&order=created_at' $null $t) | ForEach-Object { $_.name } }

switch ($Cmd) {
  'login' {
    if (-not $Email) { $Email = Read-Host 'E-mail (ten isty ako v appke)' }
    $pw = Read-Host 'Heslo' -AsSecureString
    $cred = New-Object System.Management.Automation.PSCredential($Email, $pw)
    $r = Invoke-Api POST '/auth/v1/token?grant_type=password' @{ email = $Email; password = $cred.GetNetworkCredential().Password }
    $member = @(Invoke-Api GET '/rest/v1/allowed_emails?select=email&limit=1' $null $r.access_token).Count -gt 0
    New-Item -ItemType Directory -Force (Split-Path $credFile) | Out-Null
    $cred | Export-Clixml $credFile
    if ($member) { Write-Host "OK - prihlaseny ako $Email, pristup k dennniku je." } else { Write-Host "Prihlasenie OK, ale $Email nie je v allowed_emails - zapis nepojde." }
  }
  'people' { $t = Get-Token; Out-J @(Invoke-Api GET '/rest/v1/people?select=name,color&order=created_at' $null $t) }
  'recent' {
    $t = Get-Token; $from = (Get-Date).AddDays(-$Days).ToString('yyyy-MM-dd')
    $w = @(Invoke-Api GET "/rest/v1/workouts?select=id,date,who,type,minutes,intensity,exercises,paid_by,paid_amount,note&date=gte.$from&order=date.desc" $null $t)
    $m = @(Invoke-Api GET "/rest/v1/measures?select=id,date,who,weight,waist,hips,chest,biceps,thigh,fat,note&date=gte.$from&order=date.desc" $null $t)
    Out-J ([ordered]@{ od = $from; workouts = $w; measures = $m })
  }
  'exercises' {
    $t = Get-Token
    $w = @(Invoke-Api GET '/rest/v1/workouts?select=date,who,exercises&order=date.desc' $null $t)
    $seen = [ordered]@{}
    foreach ($x in $w) { foreach ($e in @($x.exercises)) {
      if (-not $e.n) { continue }; $k = $e.n.Trim()
      if (-not $seen.Contains($k)) { $seen[$k] = [ordered]@{ n = $k; posledne = $x.date; kto = ($x.who -join ', '); kg = $null } }
      if (-not $seen[$k].kg -and $e.kg) { $seen[$k].kg = "$($e.kg) ($($x.date), $($x.who -join ', '))" }
    } }
    Out-J @($seen.Values)
  }
  'add-workout' {
    $d = Read-JsonFile; $t = Get-Token; $names = Get-Names $t
    $errs = @(); foreach ($w in $d.items) { $errs += Test-Workout $w $names $false }
    if ($errs) { throw ("Neplatne data:`n - " + ($errs -join "`n - ")) }
    $r = @(Invoke-Api POST '/rest/v1/workouts?select=id,date,who,type,minutes,intensity,exercises,paid_by,paid_amount,note' $d.raw $t 'return=representation')
    Write-Host "Zapisane treningy: $($r.Count)"; Out-J $r
  }
  'add-measure' {
    $d = Read-JsonFile; $t = Get-Token; $names = Get-Names $t
    $errs = @(); foreach ($m in $d.items) { $errs += Test-Measure $m $names $false }
    if ($errs) { throw ("Neplatne data:`n - " + ($errs -join "`n - ")) }
    $r = @(Invoke-Api POST '/rest/v1/measures' $d.raw $t 'return=representation')
    Write-Host "Zapisane merania: $($r.Count)"; Out-J $r
  }
  { $_ -in 'update-workout', 'update-measure' } {
    if (-not $Id) { throw 'Chyba -Id.' }
    $table = if ($Cmd -eq 'update-workout') { 'workouts' } else { 'measures' }
    $d = Read-JsonFile; $t = Get-Token; $names = Get-Names $t
    $errs = if ($table -eq 'workouts') { Test-Workout $d.items[0] $names $true } else { Test-Measure $d.items[0] $names $true }
    if ($errs) { throw ("Neplatne data:`n - " + ($errs -join "`n - ")) }
    $r = @(Invoke-Api PATCH "/rest/v1/$table`?id=eq.$Id" $d.raw $t 'return=representation')
    if ($r.Count -eq 0) { throw "Zaznam $Id sa nenasiel." }
    Write-Host 'Upravene:'; Out-J $r
  }
  { $_ -in 'delete-workout', 'delete-measure' } {
    if (-not $Id) { throw 'Chyba -Id.' }
    $table = if ($Cmd -eq 'delete-workout') { 'workouts' } else { 'measures' }
    $t = Get-Token
    $r = @(Invoke-Api DELETE "/rest/v1/$table`?id=eq.$Id" $null $t 'return=representation')
    if ($r.Count -eq 0) { throw "Zaznam $Id sa nenasiel." }
    Write-Host 'Zmazane:'; Out-J $r
  }
}
