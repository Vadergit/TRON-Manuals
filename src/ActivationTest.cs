using System;
using System.IO;
using System.Runtime.InteropServices;
using System.ComponentModel;

class ActivationTest {
    [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Unicode)]
    struct Context {
        public int size,flags;
        public string source;
        public ushort processor,language;
        public string directory;
        public IntPtr resource;
        public string application;
        public IntPtr module;
    }
    [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)] static extern IntPtr CreateActCtx(ref Context ctx);
    [DllImport("kernel32.dll",SetLastError=true)] static extern bool ActivateActCtx(IntPtr ctx,out IntPtr cookie);
    [DllImport("kernel32.dll")] static extern bool DeactivateActCtx(int flags,IntPtr cookie);
    [DllImport("kernel32.dll")] static extern void ReleaseActCtx(IntPtr ctx);
    [STAThread] static void Main() {
        try {
            string dir=AppDomain.CurrentDomain.BaseDirectory;
            Context c=new Context{size=Marshal.SizeOf(typeof(Context)),source=Path.Combine(dir,"SpaceMouseInventor.dll"),flags=12,directory=dir,resource=new IntPtr(2)};
            IntPtr context=CreateActCtx(ref c),cookie;
            if(context==new IntPtr(-1)|| !ActivateActCtx(context,out cookie))throw new Win32Exception();
            try {
                var o=Activator.CreateInstance(Type.GetTypeFromCLSID(new Guid("C509B818-9D77-431B-B7E2-3022272BADC9")));
                Guid iid=new Guid("E3571293-DB40-11D2-B783-0060B0F159EF");
                IntPtr ptr=Marshal.GetIUnknownForObject(o),server;
                Marshal.ThrowExceptionForHR(Marshal.QueryInterface(ptr,ref iid,out server));
                Marshal.Release(server);Marshal.Release(ptr);
                Console.WriteLine("COM activation and interface passed");
            } finally {DeactivateActCtx(0,cookie);ReleaseActCtx(context);}
        } catch(Exception e) {Console.WriteLine(e);Environment.ExitCode=1;}
    }
}
