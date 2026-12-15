$ErrorActionPreference = 'Stop'

$python = Get-Command py -ErrorAction SilentlyContinue
if ($python) {
    & $python.Source -m http.server 4173 --bind 0.0.0.0 --directory $PSScriptRoot
    exit $LASTEXITCODE
}

$python = Get-Command python -ErrorAction SilentlyContinue
if ($python) {
    & $python.Source -m http.server 4173 --bind 0.0.0.0 --directory $PSScriptRoot
    exit $LASTEXITCODE
}

throw 'Se requiere Python 3 para iniciar la app. Instala Python y vuelve a ejecutar este archivo.'
