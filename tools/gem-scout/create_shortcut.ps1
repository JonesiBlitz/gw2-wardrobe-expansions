# Creates a "Gem Scout" shortcut on your Desktop that starts the scanner with no
# console window. Run it once:   powershell -ExecutionPolicy Bypass -File create_shortcut.ps1
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$pythonw = Join-Path $here ".venv\Scripts\pythonw.exe"
$script = Join-Path $here "gem_scout.py"
$icon = Join-Path $here "gem_scout.ico"

if (-not (Test-Path $pythonw)) { throw "Missing $pythonw - create the virtualenv first (see README)." }
if (-not (Test-Path $icon)) { & (Join-Path $here ".venv\Scripts\python.exe") (Join-Path $here "make_icon.py") }

$desktop = [Environment]::GetFolderPath("Desktop")
$link = Join-Path $desktop "Gem Scout.lnk"
$shell = New-Object -ComObject WScript.Shell
$sc = $shell.CreateShortcut($link)
$sc.TargetPath = $pythonw
$sc.Arguments = "`"$script`""
$sc.WorkingDirectory = $here
$sc.IconLocation = "$icon,0"
$sc.Description = "Gem Scout - highlights Gem Store items you still need"
$sc.Save()
Write-Host "Created $link"
