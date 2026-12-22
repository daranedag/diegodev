[CmdletBinding()]
param(
    [string] $BackupDir = 'D:\Respaldos\diegodev',
    [string] $IdentityPath = (Join-Path $env:LOCALAPPDATA 'DieguiBackupKeys\diegodev-age.txt'),
    [ValidatePattern('^(?:[01]\d|2[0-3]):[0-5]\d$')] [string] $At = '10:00',
    [switch] $Update
)

$ErrorActionPreference = 'Stop'
$name = 'DieguiDev - Neon Backup'
$repo = (Resolve-Path -LiteralPath (Split-Path -Parent $PSScriptRoot)).ProviderPath
$backup = (Resolve-Path -LiteralPath $BackupDir).ProviderPath
$identity = (Resolve-Path -LiteralPath $IdentityPath).ProviderPath
if (!(Test-Path -LiteralPath $backup -PathType Container) -or !(Test-Path -LiteralPath $identity -PathType Leaf)) {
    throw 'An existing backup directory and private age identity are required.'
}
if ($backup.TrimEnd('\') -eq [IO.Path]::GetPathRoot($backup).TrimEnd('\')) { throw 'Use a dedicated backup subdirectory, not a drive root.' }

function Get-Executable([string] $Name) {
    (Get-Command $Name -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
}

$node = Get-Executable 'node.exe'
$pg = Get-Executable 'pg_dump.exe'
$age = Get-Executable 'age.exe'
$keygen = Get-Executable 'age-keygen.exe'
$runner = Join-Path $PSScriptRoot 'run-neon-backup-task.ps1'
$shellExe = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'

# All values are existing file-system paths, never credentials. Quote paths
# because Task Scheduler passes the action arguments as a Windows command line.
$argsList = @('-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'RemoteSigned', '-File', ('"{0}"' -f $runner),
    '-BackupDir', ('"{0}"' -f $backup), '-IdentityPath', ('"{0}"' -f $identity),
    '-NodeExe', ('"{0}"' -f $node), '-PgBin', ('"{0}"' -f (Split-Path -Parent $pg)),
    '-AgeBin', ('"{0}"' -f (Split-Path -Parent $age)), '-AgeKeygenBin', ('"{0}"' -f (Split-Path -Parent $keygen)))

$existing = Get-ScheduledTask -TaskName $name -TaskPath '\' -ErrorAction SilentlyContinue
if ($existing -and !$Update) { throw "Task already exists. Use -Update to explicitly replace its configuration." }
$action = New-ScheduledTaskAction -Execute $shellExe -Argument ($argsList -join ' ') -WorkingDirectory $repo
$time = [DateTime]::ParseExact($At, 'HH:mm', [Globalization.CultureInfo]::InvariantCulture)
$trigger = New-ScheduledTaskTrigger -Daily -At $time
$user = [Security.Principal.WindowsIdentity]::GetCurrent().Name
$principal = New-ScheduledTaskPrincipal -UserId $user -LogonType Interactive -RunLevel Limited
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew `
    -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Hours 2) `
    -RestartCount 2 -RestartInterval (New-TimeSpan -Minutes 15)
$task = New-ScheduledTask -Action $action -Trigger $trigger -Principal $principal -Settings $settings `
    -Description 'Encrypted Neon backup; verify before retaining seven daily and four weekly managed copies.'
Register-ScheduledTask -TaskName $name -TaskPath '\' -InputObject $task -Force:$Update | Out-Null
Write-Output "Registered task: $name (daily at $At, local time; signed-in user only)."
Get-ScheduledTaskInfo -TaskName $name -TaskPath '\' | Select-Object LastRunTime, LastTaskResult, NextRunTime
