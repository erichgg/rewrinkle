# Builds Rewrinkle and puts it on the desktop and in the Start menu. Close Rewrinkle first.
# The screens come from the last commit, in `installed`, so what's being worked on never shows up in the desktop copy. Progress stays in `data`.
$ErrorActionPreference = 'Stop'
# The shortcut code below needs the PowerShell that comes with Windows. In the newer one, this hands itself over.
if ($PSVersionTable.PSEdition -eq 'Core') { & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $PSCommandPath; exit $LASTEXITCODE }
$root = $PSScriptRoot
$exe = Join-Path $root 'Rewrinkle.exe'
& cargo build --release --quiet --manifest-path (Join-Path $root 'app\Cargo.toml')
if ($LASTEXITCODE) { throw "The build failed" }
Copy-Item (Join-Path $root 'app\target\release\rewrinkle.exe') $exe -Force
$own = Join-Path $root 'installed'; $next = Join-Path $root 'installed.new'; $tar = Join-Path $env:TEMP 'rewrinkle-web.tar'
if (Test-Path $next) { Remove-Item $next -Recurse -Force }
New-Item -ItemType Directory $next | Out-Null
if (Test-Path (Join-Path $root '.git')) {
    & git -C $root archive --format=tar -o $tar HEAD web
    if ($LASTEXITCODE) { throw "The screens couldn't be read from the last commit" }
    & "$env:SystemRoot\System32\tar.exe" -xf $tar -C $next
    Remove-Item $tar
} else { Copy-Item (Join-Path $root 'web') $next -Recurse }
if (-not (Test-Path (Join-Path $next 'web\index.html'))) { throw "The screens didn't copy" }
if (Test-Path $own) { Remove-Item $own -Recurse -Force }
Rename-Item $next 'installed'

# The window gives itself this taskbar name (app/src/window.rs). The shortcuts need the same one. Without it, a pinned
# button and the running one stay two buttons.
$id = 'Rewrinkle'

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class ShortcutId {
    [StructLayout(LayoutKind.Sequential, Pack = 4)] struct Key { public Guid Set; public uint Number; }
    [StructLayout(LayoutKind.Sequential)] struct Text { public ushort Kind, A, B, C; public IntPtr Value, More; }
    [ComImport, Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface Store {
        void GetCount(out uint count);
        void GetAt(uint index, out Key key);
        void GetValue(ref Key key, out Text value);
        void SetValue(ref Key key, ref Text value);
        void Commit();
    }
    [DllImport("shell32.dll", CharSet = CharSet.Unicode, PreserveSig = false)]
    static extern void SHGetPropertyStoreFromParsingName(string path, IntPtr context, int flags, ref Guid kind, out Store store);
    static Store Open(string path, int flags) {
        Store store; var kind = typeof(Store).GUID;
        SHGetPropertyStoreFromParsingName(path, IntPtr.Zero, flags, ref kind, out store);
        return store;
    }
    static Key AppId() { return new Key { Set = new Guid("9F4C2855-9F79-4B39-A8D0-E1D42DE1D5F3"), Number = 5 }; }
    public static void Write(string path, string id) {
        var store = Open(path, 2); var key = AppId();
        var text = new Text { Kind = 31, Value = Marshal.StringToCoTaskMemUni(id) };
        try { store.SetValue(ref key, ref text); store.Commit(); }
        finally { Marshal.FreeCoTaskMem(text.Value); Marshal.FinalReleaseComObject(store); }
    }
    public static string Read(string path) {
        var store = Open(path, 0); var key = AppId(); Text text;
        try { store.GetValue(ref key, out text); return text.Kind == 31 ? Marshal.PtrToStringUni(text.Value) : ""; }
        finally { Marshal.FinalReleaseComObject(store); }
    }
}
'@

$shell = New-Object -ComObject WScript.Shell
foreach ($folder in [Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs')) {
    $link = $shell.CreateShortcut((Join-Path $folder 'Rewrinkle.lnk'))
    $link.TargetPath = $exe
    $link.Arguments = ''
    $link.WorkingDirectory = $root
    $link.IconLocation = "$exe,0"
    $link.Description = 'Brain training'
    $link.Save()
    [ShortcutId]::Write($link.FullName, $id)
    if ([ShortcutId]::Read($link.FullName) -ne $id) { throw "The taskbar ID didn't stick on $($link.FullName)" }
    "Shortcut: $($link.FullName)"
}
