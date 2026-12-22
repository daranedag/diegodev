param(
    [Parameter(Mandatory)] [string] $BackupDir,
    [Parameter(Mandatory)] [string] $IdentityPath,
    [Parameter(Mandatory)] [string] $NodeExe,
    [Parameter(Mandatory)] [string] $PgBin,
    [Parameter(Mandatory)] [string] $AgeBin,
    [Parameter(Mandatory)] [string] $AgeKeygenBin
)

$ErrorActionPreference = 'Stop'
$logDir = Join-Path $env:LOCALAPPDATA 'DieguiBackupLogs'
New-Item -ItemType Directory -Path $logDir -Force | Out-Null
$log = Join-Path $logDir ('backup-{0}.log' -f (Get-Date -Format 'yyyy-MM-dd_HH-mm-ss-fff'))
"Backup started: $(Get-Date -Format o)" | Out-File -LiteralPath $log -Encoding utf8
try {
    $env:Path = "$PgBin;$AgeBin;$AgeKeygenBin;$env:Path"
    Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
    $script = Join-Path $PSScriptRoot 'neon-backup.mjs'
    # Windows PowerShell 5.1 may represent native stderr as nonterminating errors.
    $ErrorActionPreference = 'Continue'
    & $NodeExe $script scheduled $BackupDir $IdentityPath 2>&1 |
        Out-File -LiteralPath $log -Append -Encoding utf8 -ErrorAction Stop
    $code = $LASTEXITCODE
    $ErrorActionPreference = 'Stop'
    if ($null -eq $code) { $code = 1 }
    "Backup completed: $(Get-Date -Format o); exit code: $code" | Out-File -LiteralPath $log -Append -Encoding utf8
    exit $code
} catch {
    'Backup runner failed; check installed tools, directory permissions and Task Scheduler.' | Out-File -LiteralPath $log -Append -Encoding utf8
    exit 1
}
