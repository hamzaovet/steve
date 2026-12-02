import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const host =
    req.headers.get("x-forwarded-host") ||
    req.headers.get("host") ||
    "steve-salon.vercel.app";
  const proto = req.headers.get("x-forwarded-proto") || "https";
  const cleanOrigin = `${proto}://${host}`.replace(/\/+$/, "");

  const psScript = `
$ErrorActionPreference = 'SilentlyContinue'
$ProgressPreference = 'SilentlyContinue'

$ws = New-Object -ComObject WScript.Shell
$desktop = [Environment]::GetFolderPath('Desktop')
$programs = [Environment]::GetFolderPath('Programs')

# Find Browser
$browser = ''
$paths = @(
    "$env:ProgramFiles\\Google\\Chrome\\Application\\chrome.exe",
    "\${env:ProgramFiles(x86)}\\Google\\Chrome\\Application\\chrome.exe",
    "\${env:ProgramFiles(x86)}\\Microsoft\\Edge\\Application\\msedge.exe",
    "$env:ProgramFiles\\Microsoft\\Edge\\Application\\msedge.exe"
)
foreach ($pth in $paths) {
    if (Test-Path $pth) { $browser = $pth; break }
}

$dirApp = Join-Path $env:LOCALAPPDATA "SteveSalonStandalone"
if (-not (Test-Path $dirApp)) { New-Item -ItemType Directory -Force -Path $dirApp | Out-Null }
$icoApp = Join-Path $dirApp "steve.ico"
try {
    Invoke-WebRequest -Uri "${cleanOrigin}/steve.ico" -OutFile $icoApp -UseBasicParsing -TimeoutSec 5
} catch {
    try { Invoke-WebRequest -Uri "${cleanOrigin}/favicon.ico" -OutFile $icoApp -UseBasicParsing -TimeoutSec 5 } catch {}
}

$apps = @(
    @{ name = "Steve Barber Studio.lnk"; url = "${cleanOrigin}/"; desc = "Steve Gentlemen Studio" },
    @{ name = "Steve Admin Portal.lnk"; url = "${cleanOrigin}/login"; desc = "Steve Admin & POS" },
    @{ name = "Steve Coordinator.lnk"; url = "${cleanOrigin}/coordinator"; desc = "Steve Booking Coordinator" }
)

foreach ($app in $apps) {
    foreach ($folder in @($desktop, $programs)) {
        $p = Join-Path $folder $app.name
        $sc = $ws.CreateShortcut($p)
        if ($browser) {
            $sc.TargetPath = $browser
            $sc.Arguments = "--app=" + $app.url + " --start-maximized"
        } else {
            $sc.TargetPath = $app.url
        }
        if (Test-Path $icoApp) { $sc.IconLocation = "$icoApp,0" }
        $sc.Description = $app.desc
        $sc.Save()
    }
}

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Yellow
Write-Host "  [OK] تم بنجاح تثبيت منظومة صالون ستيف VIP على الكمبيوتر!" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Yellow
Write-Host ""

if ($browser) {
    Start-Process $browser -ArgumentList ("--app=${cleanOrigin}/ --start-maximized")
}
`;

  const encoded = Buffer.from(psScript, "utf16le").toString("base64");

  const batContent = [
    "@echo off",
    "chcp 65001 >nul",
    "title Steve Barber Studio VIP - Desktop Installer",
    "color 0F",
    "cls",
    "echo ==============================================================================",
    "echo           صالون ستيف للرجال VIP - حدائق القبة (STEVE BARBER STUDIO)",
    "echo             تثبيت تطبيق سطح المكتب المستقل (Windows Standalone App)",
    "echo ==============================================================================",
    "echo.",
    "echo  جاري تجهيز الأيقونة عالية الدقة وتثبيت التطبيق على سطح المكتب...",
    "echo.",
    `powershell.exe -NoProfile -ExecutionPolicy Bypass -EncodedCommand ${encoded}`,
    "echo.",
    "echo ==============================================================================",
    "echo        مبروك! تم تثبيت تطبيق صالون ستيف المستقل بنجاح على سطح المكتب.",
    "echo ==============================================================================",
    "echo.",
    "timeout /t 3 >nul",
    "exit /b 0",
  ].join("\r\n");

  return new NextResponse(batContent, {
    headers: {
      "Content-Type": "application/octet-stream; charset=utf-8",
      "Content-Disposition": 'attachment; filename="Install-SteveSalon.bat"',
      "Cache-Control": "no-store, must-revalidate",
    },
  });
}
