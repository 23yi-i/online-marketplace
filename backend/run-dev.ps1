# Load backend/.env.local and start the Spring Boot backend in development mode.
# Usage: ./run-dev.ps1
$ErrorActionPreference = 'Stop'

$envFile = Join-Path $PSScriptRoot '.env.local'
if (-not (Test-Path -LiteralPath $envFile)) {
    throw "Missing $envFile. Copy .env.example to .env.local and fill in the database / Redis / JWT values first."
}

foreach ($line in Get-Content -LiteralPath $envFile -Encoding UTF8) {
    $trimmed = $line.Trim()
    if (-not $trimmed -or $trimmed.StartsWith('#')) { continue }
    $eq = $trimmed.IndexOf('=')
    if ($eq -lt 1) { throw "Cannot parse line in .env.local: $line" }
    $name = $trimmed.Substring(0, $eq).Trim()
    $value = $trimmed.Substring($eq + 1).Trim()
    if ($name -notmatch '^[A-Za-z_][A-Za-z0-9_]*$') { throw "Invalid variable name in .env.local: $name" }
    Set-Item -Path "Env:$name" -Value $value
}

foreach ($required in 'MALL_DB_USERNAME', 'MALL_DB_PASSWORD', 'MALL_JWT_USER_SECRET') {
    if ([string]::IsNullOrEmpty([Environment]::GetEnvironmentVariable($required))) {
        throw "Missing required environment variable: $required (check .env.local)"
    }
}

Write-Host "Loaded $envFile; building and starting backend on http://localhost:8081 ..."
Push-Location $PSScriptRoot
try {
    & mvn '-q' '-pl' 'mall-server' '-am' '-DskipTests' 'package'
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    & java '-jar' (Join-Path $PSScriptRoot 'mall-server\target\mall-server-1.0-SNAPSHOT.jar')
    exit $LASTEXITCODE
} finally {
    Pop-Location
}
