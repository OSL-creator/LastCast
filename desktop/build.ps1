# Builds the Windows version into desktop\dist\Last Cast. Electron's release zip is
# downloaded once and has to match the published checksum below.
param([string]$Zip)
$ErrorActionPreference='Stop'
$version='45.8.2';$sum='995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3'
$here=$PSScriptRoot;$root=Split-Path $here;$dist=Join-Path $here 'dist';$out=Join-Path $dist 'Last Cast'
New-Item -ItemType Directory -Force $dist|Out-Null
if(-not $Zip){
 $Zip=Join-Path $dist "electron-v$version-win32-x64.zip"
 if(-not(Test-Path $Zip)){
  $ProgressPreference='SilentlyContinue'
  Invoke-WebRequest "https://github.com/electron/electron/releases/download/v$version/electron-v$version-win32-x64.zip" -OutFile $Zip -UseBasicParsing
 }
}
if((Get-FileHash $Zip -Algorithm SHA256).Hash -ne $sum){throw "Checksum does not match: $Zip"}
if(Test-Path $out){Remove-Item -Recurse -Force $out}
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::ExtractToDirectory($Zip,$out)
Remove-Item (Join-Path $out 'resources\default_app.asar') -ErrorAction SilentlyContinue
$app=Join-Path $out 'resources\app';$game=Join-Path $app 'game'
New-Item -ItemType Directory -Force $game|Out-Null
foreach($f in 'package.json','main.js','preload.js','saves.js'){Copy-Item (Join-Path $here $f) $app}
Copy-Item (Join-Path $root '*.js'),(Join-Path $root '*.png'),(Join-Path $root '*.webp'),(Join-Path $root 'index.html'),(Join-Path $root 'manifest.webmanifest') $game
Remove-Item (Join-Path $game 'preview.png'),(Join-Path $game 'fight.png'),(Join-Path $game 'counter.png'),(Join-Path $game 'splash.png') -ErrorAction SilentlyContinue
$exe=Join-Path $out 'Last Cast.exe'
Move-Item (Join-Path $out 'electron.exe') $exe
# Put the game's icon on the exe.
Add-Type -AssemblyName System.Drawing
Add-Type @'
using System;using System.Runtime.InteropServices;
public static class Res{
 [DllImport("kernel32",SetLastError=true,CharSet=CharSet.Unicode)]public static extern IntPtr BeginUpdateResource(string f,bool del);
 [DllImport("kernel32",SetLastError=true)]public static extern bool UpdateResource(IntPtr h,IntPtr type,IntPtr name,ushort lang,byte[] data,int size);
 [DllImport("kernel32",SetLastError=true)]public static extern bool EndUpdateResource(IntPtr h,bool discard);
}
'@
$big=[Drawing.Image]::FromFile((Join-Path $root 'icon-512.png'))
$head=New-Object IO.MemoryStream;$w=New-Object IO.BinaryWriter $head
$sizes=256,64,48,32,16;$w.Write([uint16]0);$w.Write([uint16]1);$w.Write([uint16]$sizes.Count)
$h=[Res]::BeginUpdateResource($exe,$false);if($h -eq [IntPtr]::Zero){throw 'Cannot open the exe for its icon'}
for($i=0;$i -lt $sizes.Count;$i++){
 $s=$sizes[$i];$b=New-Object Drawing.Bitmap $s,$s;$g=[Drawing.Graphics]::FromImage($b);$g.InterpolationMode='HighQualityBicubic';$g.DrawImage($big,0,0,$s,$s);$g.Dispose()
 $m=New-Object IO.MemoryStream;$b.Save($m,[Drawing.Imaging.ImageFormat]::Png);$b.Dispose();$bytes=$m.ToArray()
 $w.Write([byte]($s%256));$w.Write([byte]($s%256));$w.Write([uint16]0);$w.Write([uint16]1);$w.Write([uint16]32);$w.Write([uint32]$bytes.Length);$w.Write([uint16](100+$i))
 if(-not [Res]::UpdateResource($h,[IntPtr]3,[IntPtr](100+$i),1033,$bytes,$bytes.Length)){throw 'Icon not written'}
}
$big.Dispose();$w.Flush();$bytes=$head.ToArray()
if(-not [Res]::UpdateResource($h,[IntPtr]14,[IntPtr]1,1033,$bytes,$bytes.Length)){throw 'Icon not written'}
if(-not [Res]::EndUpdateResource($h,$false)){throw 'Icon not saved'}
Write-Output ("Built {0} ({1:N0} MB)" -f $exe,((Get-ChildItem -Recurse $out|Measure-Object Length -Sum).Sum/1MB))
