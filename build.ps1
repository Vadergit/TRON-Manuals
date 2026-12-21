$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$csc="$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
function Compile {
    & $csc /nologo /optimize+ /codepage:65001 @args
    if ($LASTEXITCODE) { throw "Compiler failed" }
}
New-Item -ItemType Directory -Force artifacts | Out-Null
Compile /target:library /win32manifest:src\Addin.manifest /out:artifacts\SpaceMouseInventor.dll src\Addin.cs src\Bridge.cs src\Camera.cs
Compile /target:winexe /win32manifest:src\Manager.manifest /out:artifacts\SpaceMouseManager.exe src\Manager.cs src\Cube.cs src\Hid.cs src\Motion.cs src\Bridge.cs src\Fallback.cs src\Camera.cs
foreach ($arch in 'x64','ARM64') {
    $platform=if($arch -eq 'ARM64'){'anycpu'}else{'x64'}
    Compile /target:winexe "/platform:$platform" "/out:artifacts\SpaceMouse-Manager-Setup-$arch.exe" "/resource:artifacts\SpaceMouseManager.exe,App" "/resource:artifacts\SpaceMouseInventor.dll,Plugin" "/resource:src\SpaceMouseManager.addin,Manifest" src\Setup.cs
}
Compile /target:exe /out:artifacts\Tests.exe src\Tests.cs src\Motion.cs src\Camera.cs src\Bridge.cs
& .\artifacts\Tests.exe
if ($LASTEXITCODE) { throw "Tests failed" }
Compile /out:artifacts\ActivationTest.exe src\ActivationTest.cs
& .\artifacts\ActivationTest.exe
if ($LASTEXITCODE) { throw "COM activation failed" }
