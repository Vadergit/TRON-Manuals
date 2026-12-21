using System;
using System.Threading;
using System.Diagnostics;
using System.Runtime.InteropServices;

// Out-of-process fallback for Inventor versions that cannot load the managed add-in.
class Fallback {
    public volatile string Status="Inventor suchen …";
    public void Start() {
        Thread worker=new Thread(Run){IsBackground=true};
        worker.SetApartmentState(ApartmentState.STA);
        worker.Start();
    }
    void Run() {
        using(var bus=new Bridge()) {
            dynamic app=null;
            int pid=0,last=0;
            double[] axes=new double[6];
            while(true) {
                Thread.Sleep(12);
                try {
                    if(bus.Alive){Status="Inventor · Add-in aktiv";continue;}
                    if(app==null) {
                        try {app=Marshal.GetActiveObject("Inventor.Application");}
                        catch(COMException){Status="Inventor nicht verbunden";Thread.Sleep(900);continue;}
                        pid=Convert.ToInt32(app.MainFrameHWND);
                        pid=GetPid(new IntPtr(pid));
                    }
                    int cmd;
                    int now=Environment.TickCount;
                    double dt=Math.Max(0,Math.Min(.05,(now-last)*.001));last=now;
                    if(!Camera.Active(pid)) {
                        Status="Inventor · Hintergrund";
                        if(!Running(pid)) app=null;
                        Thread.Sleep(150);continue;
                    }
                    Status="Inventor · COM aktiv";
                    if(bus.Receive(axes,out cmd) && !bus.Alive) Camera.Apply(app,axes,dt,cmd);
                } catch(Exception e) {
                    Status="Inventor · "+e.Message;Log.Write(Status);
                    app=null;Thread.Sleep(1200);
                }
            }
        }
    }
    static bool Running(int pid) {
        try {using(var p=Process.GetProcessById(pid))return !p.HasExited;}
        catch(ArgumentException){return false;}
    }
    [DllImport("user32.dll")] static extern int GetWindowThreadProcessId(IntPtr h,out int pid);
    static int GetPid(IntPtr h){int pid;GetWindowThreadProcessId(h,out pid);return pid;}
}
