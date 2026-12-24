# Comprueba que Windows acepta el paquete de la tienda: lo registra sin firma (modo de desarrollo), lo abre y revisa que responda
$ErrorActionPreference = 'Stop'; $PFN = 'WCLEGAL.WCLEGAL_46t6qk7qehqxy'
$k = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\AppModelUnlock'; New-Item $k -Force | Out-Null; Set-ItemProperty $k AllowDevelopmentWithoutDevLicense 1 -Type DWord
$a = Get-ChildItem dist\*.appx | Select-Object -First 1; $d = Join-Path $env:RUNNER_TEMP 'tienda'; Copy-Item $a "$d.zip"; Expand-Archive "$d.zip" $d -Force
[xml]$m = Get-Content "$d\AppxManifest.xml"; "Identidad: $($m.Package.Identity.Name) | $($m.Package.Identity.Publisher) | $($m.Package.Identity.Version) | $($m.Package.Properties.PublisherDisplayName)"
Remove-Item "$d\AppxBlockMap.xml", "$d\``[Content_Types``].xml" -ErrorAction SilentlyContinue
Get-ChildItem $d -Recurse -Filter '*%20*' | Rename-Item -NewName { [uri]::UnescapeDataString($_.Name) }
Add-AppxPackage -Register "$d\AppxManifest.xml"; $p = Get-AppxPackage WCLEGAL.WCLEGAL
if ($p.PackageFamilyName -ne $PFN) { throw "La familia no coincide: $($p.PackageFamilyName)" }; "✓ Windows la instala con la identidad de la tienda"
Start-Process "shell:AppsFolder\$PFN!WCLegal"; $ok = $false
foreach ($i in 1..30) { Start-Sleep 2; try { $r = Invoke-WebRequest 'http://localhost:47322/' -UseBasicParsing -TimeoutSec 3; if ($r.StatusCode -eq 200 -and $r.Content -match 'WC Legal') { $ok = $true; break } } catch { } }
if (-not $ok) { throw 'No abrió' }; "✓ abre y responde"
$t = Get-Process | Where-Object { $_.MainWindowTitle -eq 'WC Legal' }; if ($t) { "✓ se ve la ventana" } else { "La ventana todavía no se veía" }
Get-Process 'WC Legal' -ErrorAction SilentlyContinue | Stop-Process -Force; Remove-AppxPackage $p.PackageFullName; 'Todo bien'
