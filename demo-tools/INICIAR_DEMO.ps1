# Inicia la demo local de VOZ PRESENTE. Requiere Node 18 o superior (https://nodejs.org).
Set-Location $PSScriptRoot
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Host "Instala Node.js 18+ desde https://nodejs.org y vuelve a ejecutar."; exit 1 }
Start-Process "http://localhost:4173"
node serve.mjs
