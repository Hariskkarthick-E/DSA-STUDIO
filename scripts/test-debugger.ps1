# Run from a PowerShell window with the same PATH as DSA Studio.
$ErrorActionPreference = 'Stop'
foreach ($tool in @('cargo.exe', 'g++.exe', 'gdb.exe')) {
    $command = Get-Command -Name $tool -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $command) {
        throw "Cannot find $tool on PATH. Use the MinGW bin directory for g++ and GDB, then restart PowerShell."
    }
    Write-Host "$tool found at $($command.Source)"
}
$manifest = Join-Path $PSScriptRoot '..\src-tauri\runner\Cargo.toml'
& cargo.exe test --locked --manifest-path $manifest live_recursive_debug -- --ignored --nocapture
if ($LASTEXITCODE -ne 0) {
    throw 'Live C++ debugger check failed. Review the GDB messages above.'
}
