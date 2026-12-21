$ErrorActionPreference='Stop'
function Run-Checked($file,$arguments) {
    $p=Start-Process $file -ArgumentList $arguments -PassThru
    if (!$p.WaitForExit(20000) -or $p.ExitCode -ne 0) {throw "$file failed $($p.ExitCode)"}
}
$d="$env:LOCALAPPDATA\SpaceMouseManager"
$add="$env:APPDATA\Autodesk\ApplicationPlugins\SpaceMouseManager"
$exe="$d\SpaceMouseManager.exe"
if(Test-Path $exe){throw 'Use an isolated test account without an existing installation.'}
foreach($arch in 'x64','ARM64') {
    $setup=".\artifacts\SpaceMouse-Manager-Setup-$arch.exe"
    Run-Checked $setup '/quiet'
    if(!(Test-Path "$add\SpaceMouseInventor.dll") -or !(Test-Path "$add\SpaceMouseManager.addin")){throw 'Add-in missing'}
    Run-Checked $exe '/smoke'
    Get-Content "$d\test.txt"
    Run-Checked $setup '/remove /quiet'
    if((Test-Path $exe) -or (Test-Path "$add\SpaceMouseInventor.dll") -or (Test-Path "$add\SpaceMouseManager.addin")){throw 'Uninstall failed'}
    Write-Output "$arch install, launch and uninstall passed"
}
