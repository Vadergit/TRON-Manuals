using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Win32;
using System.Linq;

class Setup {
    const string Name="SpaceMouse Manager";
    const string Uninstall=@"Software\Microsoft\Windows\CurrentVersion\Uninstall\SpaceMouseManager";
    static string folder=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"SpaceMouseManager");
    static string plugins=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),@"Autodesk\ApplicationPlugins\SpaceMouseManager");
    static string menu=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs),Name+".lnk");
    static string manager=Path.Combine(folder,"SpaceMouseManager.exe");
    static string remove=Path.Combine(folder,"Uninstall.exe");
    static string dll=Path.Combine(plugins,"SpaceMouseInventor.dll");
    static string manifest=Path.Combine(plugins,"SpaceMouseManager.addin");

    static void Extract(string key,string path) {
        using(var r=Assembly.GetExecutingAssembly().GetManifestResourceStream(key))
        using(var f=File.Create(path))r.CopyTo(f);
    }
    static void Install() {
        Directory.CreateDirectory(folder);Directory.CreateDirectory(plugins);
        Extract("App",manager);Extract("Plugin",dll);Extract("Manifest",manifest);
        File.Copy(Application.ExecutablePath,remove,true);
        dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
        dynamic shortcut=shell.CreateShortcut(menu);
        shortcut.TargetPath=manager;shortcut.WorkingDirectory=folder;shortcut.Save();
        using(var key=Registry.CurrentUser.CreateSubKey(Uninstall)){
            key.SetValue("DisplayName",Name);
            key.SetValue("DisplayVersion","0.1.0");
            key.SetValue("DisplayIcon",manager);
            key.SetValue("UninstallString","\""+remove+"\" /remove");
            key.SetValue("NoModify",1);key.SetValue("NoRepair",1);
        }
    }
    static void Remove() {
        foreach(string path in new[]{manifest,dll,manager,menu,remove})File.Delete(path);
        using(var key=Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run",true))
            if(key!=null)key.DeleteValue("SpaceMouseManager",false);
        Registry.CurrentUser.DeleteSubKeyTree(Uninstall,false);
        if(Directory.Exists(plugins)&& !Directory.EnumerateFileSystemEntries(plugins).Any())Directory.Delete(plugins);
    }
    [STAThread] static int Main(string[] args) {
        bool quiet=args.Contains("/quiet"),uninstall=args.Contains("/remove");
        try {
            if(!Environment.Is64BitOperatingSystem)throw new Exception("Windows 64 Bit erforderlich.");
            if(!quiet && MessageBox.Show(uninstall?"Manager und Inventor-Add-in entfernen? Einstellungen und Diagnose bleiben erhalten.":"SpaceMouse Manager und Inventor-Add-in für dieses Windows-Konto installieren?",Name,MessageBoxButtons.OKCancel)!=DialogResult.OK)return 1;
            if(Process.GetProcessesByName("Inventor").Length!=0)throw new Exception("Bitte Inventor schliessen und erneut versuchen.");
            foreach(var app in Process.GetProcessesByName("SpaceMouseManager")){
                if(app.MainModule.FileName.Equals(manager,StringComparison.OrdinalIgnoreCase)){
                    app.CloseMainWindow();
                    if(!app.WaitForExit(3000))throw new Exception("Bitte den Manager beenden.");
                }
            }
            if(uninstall && Application.ExecutablePath.Equals(remove,StringComparison.OrdinalIgnoreCase)) {
                string temp=Path.Combine(Path.GetTempPath(),Guid.NewGuid()+".exe");
                File.Copy(remove,temp);
                Process.Start(temp,"/remove /quiet"+(quiet?"":" /notify"));
                return 0;
            }
            if(uninstall) {
                for(int i=0;i<30 && File.Exists(remove);i++){
                    try{File.Delete(remove);}catch(IOException){System.Threading.Thread.Sleep(100);}
                    catch(UnauthorizedAccessException){System.Threading.Thread.Sleep(100);}
                }
                Remove();
                if(!quiet || args.Contains("/notify"))MessageBox.Show("Deinstallation abgeschlossen.",Name);
            } else {
                Install();if(!quiet)Process.Start(manager);
            }
            return 0;
        } catch(Exception e) {
            if(!quiet || args.Contains("/notify"))MessageBox.Show(e.Message,Name,MessageBoxButtons.OK,MessageBoxIcon.Error);
            else Console.Error.WriteLine(e);
            return 2;
        }
    }
}
