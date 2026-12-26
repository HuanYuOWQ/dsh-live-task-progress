# Desktop only. Receive integer samples over stdin, never shell commands.
param([Parameter(Mandatory=$true)][int]$DesktopPid)
$ErrorActionPreference = 'Stop'
$desktop = Get-Process -Id $DesktopPid
if ($desktop.ProcessName -ne 'DeepSeek Harness') { exit 1 }
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;

[ComImport, Guid("56FDF344-FD6D-11D0-958A-006097C9A090")]
class TaskbarList {}

[ComImport, Guid("EA1AFB91-9E28-4B86-90E9-9E9F8A5EEFAF"),
 InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface ITaskbarList3 {
    void HrInit();
    void AddTab(IntPtr hwnd);
    void DeleteTab(IntPtr hwnd);
    void ActivateTab(IntPtr hwnd);
    void SetActiveAlt(IntPtr hwnd);
    void MarkFullscreenWindow(IntPtr hwnd, bool fullscreen);
    void SetProgressValue(IntPtr hwnd, ulong value, ulong total);
    void SetProgressState(IntPtr hwnd, int state);
}

public sealed class DownloadBar {
    readonly ITaskbarList3 bar = (ITaskbarList3)new TaskbarList();
    public DownloadBar() { bar.HrInit(); }
    public void Set(IntPtr window, int value, bool paused) {
        if (window == IntPtr.Zero) return;
        if (value < 0) bar.SetProgressState(window, value == -1 ? 1 : 0);
        else {
            bar.SetProgressState(window, 2);
            bar.SetProgressValue(window, (ulong)value, 100);
            if (paused) bar.SetProgressState(window, 8);
        }
    }
}
'@
$bar = New-Object DownloadBar
try {
    while ($null -ne ($sample = [Console]::ReadLine())) {
        if ($desktop.HasExited) { break }
        if ($sample -notmatch '^(-[12]|[0-9]{1,2}|100) ([01])$') { continue }
        $desktop.Refresh()
        $bar.Set($desktop.MainWindowHandle, [int]$Matches[1], $Matches[2] -eq '1')
    }
} finally {
    if (!$desktop.HasExited) { $bar.Set($desktop.MainWindowHandle, -2, $false) }
}
