using System;
using System.IO.MemoryMappedFiles;
using System.Runtime.InteropServices;
using System.Diagnostics;
using System.Threading;

// Single writer. Even sequence numbers identify completed frames.
class Bridge : IDisposable {
    MemoryMappedFile file;
    MemoryMappedViewAccessor data;
    int seq,action;
    public Bridge(string name=@"Local\SpaceMouseManager.v1") {
        file=MemoryMappedFile.CreateOrOpen(name,128);
        data=file.CreateViewAccessor(); seq=data.ReadInt32(0)&~1; action=data.ReadInt32(60); }
    public void Send(double[] axes,int command) {
        data.Write(0,++seq);
        Thread.MemoryBarrier();
        data.Write(4,Environment.TickCount);
        data.WriteArray(8,axes,0,6);
        if(command!=0) {data.Write(72,Environment.TickCount);data.Write(56,command);data.Write(60,++action);}
        Thread.MemoryBarrier();
        data.Write(0,++seq);
    }
    public bool Alive {get{return data.ReadInt32(68)!=0 && unchecked((uint)(Environment.TickCount-data.ReadInt32(64)))<600;}}
    public void Heartbeat(int pid) {data.Write(64,Environment.TickCount);data.Write(68,pid);}
    public bool Receive(double[] axes,out int cmd) {
        cmd=0;
        int n=data.ReadInt32(0);
        Thread.MemoryBarrier();
        if(n==seq || (n&1)!=0 || unchecked((uint)(Environment.TickCount-data.ReadInt32(4)))>120) return false;
        data.ReadArray(8,axes,0,6);
        int id=data.ReadInt32(60),code=data.ReadInt32(56),at=data.ReadInt32(72);
        Thread.MemoryBarrier();
        if(n!=data.ReadInt32(0)) return false;
        seq=n;
        if(id!=action) {action=id;if(unchecked((uint)(Environment.TickCount-at))<120)cmd=code;}
        return true;
    }
    public void Error(int hr){data.Write(68,0);data.Write(76,hr);}
    public int LastError {get{return data.ReadInt32(76);}}
    public void Dispose(){data.Dispose();file.Dispose();}
}
