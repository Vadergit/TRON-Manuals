using System;
using System.IO;
using System.Threading;
using System.Runtime.InteropServices;
using Microsoft.Win32.SafeHandles;
using System.ComponentModel;

class Hid {
    [StructLayout(LayoutKind.Sequential)]
    struct Interface { public int Size; public Guid Id; public int Flags; public IntPtr Reserved; }
    [DllImport("hid.dll")] static extern void HidD_GetHidGuid(out Guid guid);
    [DllImport("setupapi.dll", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern IntPtr SetupDiGetClassDevs(ref Guid guid,string filter,IntPtr window,int flags);
    [DllImport("setupapi.dll", SetLastError=true)]
    static extern bool SetupDiEnumDeviceInterfaces(IntPtr set, IntPtr info,ref Guid guid,int index,ref Interface data);
    [DllImport("setupapi.dll", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern bool SetupDiGetDeviceInterfaceDetail(IntPtr set,ref Interface data, IntPtr detail,int size,out int needed,IntPtr info);
    [DllImport("setupapi.dll")] static extern bool SetupDiDestroyDeviceInfoList(IntPtr set);
    [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)]
    static extern SafeFileHandle CreateFile(string path,uint access,int share,IntPtr sa,int mode,int flags,IntPtr template);

    static string Find() {
        Guid guid;
        HidD_GetHidGuid(out guid);
        IntPtr set=SetupDiGetClassDevs(ref guid,null,IntPtr.Zero,18);
        if(set==new IntPtr(-1)) throw new Win32Exception();
        IntPtr p=Marshal.AllocHGlobal(4096);
        try {
            Interface data=new Interface {Size=Marshal.SizeOf(typeof(Interface))};
            for(int i=0;SetupDiEnumDeviceInterfaces(set,IntPtr.Zero,ref guid,i,ref data);i++) {
                int n;
                Marshal.WriteInt32(p,IntPtr.Size==8?8:6);
                if(!SetupDiGetDeviceInterfaceDetail(set,ref data,p,4096,out n,IntPtr.Zero)) continue;
                string path=Marshal.PtrToStringUni(IntPtr.Add(p,4));
                if(path.IndexOf(@"hid#vid_256f&pid_c62e",StringComparison.OrdinalIgnoreCase)>=0) return path;
            }
            if(Marshal.GetLastWin32Error()!=259) throw new Win32Exception();
            return null;
        } finally { Marshal.FreeHGlobal(p); SetupDiDestroyDeviceInfoList(set); }
    }
    public static void Listen(Action<string> status,Action<byte[],int> receive) {
        new Thread(delegate() {
            for(;;) {
                try {
                    string path=Find();
                    if(path==null) status("USB getrennt");
                    else using(var h=CreateFile(path,0x80000000,3,IntPtr.Zero,3,0,IntPtr.Zero)) {
                        if(h.IsInvalid) throw new Win32Exception();
                        using(var stream=new FileStream(h,FileAccess.Read,1,false)) {
                            status("USB verbunden");
                            byte[] report=new byte[13];
                            for(;;) {
                                int n=stream.Read(report,0,report.Length);
                                if(n==0) throw new EndOfStreamException();
                                receive(report,n);
                            }
                        }
                    }
                } catch(Exception e) {status("USB: "+e.Message);}
                Thread.Sleep(750);
            }
        }) {IsBackground=true}.Start();
    }
}
