using System;
using System.IO;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Windows.Forms;

[assembly: System.Reflection.AssemblyVersion("1.0.0.0")]
[ComVisible(true),Guid("E3571293-DB40-11D2-B783-0060B0F159EF"),InterfaceType(ComInterfaceType.InterfaceIsIDispatch)]
public interface ApplicationAddInServer {
    [DispId(0x3001201)] void Activate([MarshalAs(UnmanagedType.IDispatch)] object site,bool firstTime);
    [DispId(0x3001202)] void Deactivate();
    [DispId(0x3001203)] void ExecuteCommand(int command);
    [DispId(0x3001204)] object Automation { get; }
}
[ComVisible(true),Guid("C509B818-9D77-431B-B7E2-3022272BADC9"),ClassInterface(ClassInterfaceType.None)]
public class SpaceMouseServer:ApplicationAddInServer {
    Timer timer;
    object app;
    Bridge bridge;
    int last,pid,retry;
    bool failed;
    bool busy;
    public void Activate(object site,bool firstTime) {
        app=((dynamic)site).Application;
        bridge=new Bridge();
        pid=Process.GetCurrentProcess().Id;
        string path=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"SpaceMouseManager","SpaceMouseManager.exe");
        if(File.Exists(path)) Process.Start(path,"/min");
        timer=new Timer{Interval=15};
        timer.Tick+=Tick;
        timer.Start();
    }
    void Tick(object sender,EventArgs args) {
        if(busy) return;
        busy=true;
        try {
            int now=Environment.TickCount,cmd;
            double dt=Math.Max(0,Math.Min(.05,(now-last)*.001));last=now;
            if(failed && unchecked(now-retry)<0)return;
            failed=false;
            if(!Camera.Active(pid))return;
            bridge.Heartbeat(pid);
            double[] axes=new double[6];
            if(bridge.Receive(axes,out cmd)) Camera.Apply(app,axes,dt,cmd);
        } catch(Exception e) {failed=true;retry=unchecked(Environment.TickCount+10000);
            bridge.Error(e.HResult);}
        finally {busy=false;}
    }
    public void Deactivate(){if(timer!=null)timer.Dispose();if(bridge!=null)bridge.Dispose();app=null;}
    public void ExecuteCommand(int command){}
    public object Automation {get{return null;}}
}
