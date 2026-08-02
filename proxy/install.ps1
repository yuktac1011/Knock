$version="v1.0.0"
$url="https://github.com/nulltrust/knock/releases/download/$version/knock_$version_windows_amd64.zip"

Write-Host "Downloading Knock Proxy $version for Windows..."
Invoke-WebRequest $url -OutFile knock.zip

Expand-Archive knock.zip -Force

$installDir = "$env:ProgramFiles\Knock"
New-Item -ItemType Directory -Force -Path $installDir | Out-Null
Move-Item knock\knock.exe "$installDir\knock.exe" -Force

Remove-Item knock.zip
Remove-Item knock -Recurse -Force

$env:Path += ";$installDir"
[Environment]::SetEnvironmentVariable("Path", $env:Path, [EnvironmentVariableTarget]::User)

Write-Host "Installed successfully!"
Write-Host "Please restart your terminal to use the 'knock' command, or run it directly from $installDir"
