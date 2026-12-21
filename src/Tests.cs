using System;
using System.Linq;
using System.IO;
using System.Threading;
using System.Diagnostics;

public class FakeGeometry {
    public VecFake CreatePoint(double x,double y,double z){return new VecFake{X=x,Y=y,Z=z};}
    public VecFake CreateUnitVector(double x,double y,double z){return CreatePoint(x,y,z);}
}
public class VecFake {public double X,Y,Z;}
public class FakeInventor {
    public FakeInventor ActiveView,ActiveDocument,Camera;
    public int DocumentType=12290,ViewOrientationType,Applied;
    public bool Perspective,FitCalled;
    public VecFake Target=new VecFake(),Eye=new VecFake{Z=5},UpVector=new VecFake{Y=1};
    public FakeGeometry TransientGeometry=new FakeGeometry();
    public double W=5,H=4;
    public FakeInventor(){ActiveView=ActiveDocument=Camera=this;}
    public void GetExtents(out double width,out double height){width=W;height=H;}
    public void SetExtents(double width,double height){W=width;H=height;}
    public void ApplyWithoutTransition(){Applied++;}
    public void Fit(){FitCalled=true;}
}
class Tests {
    static int checks;
    static void Assert(bool ok,string name){if(!ok)throw new Exception(name);checks++;}
    static void Main(string[] args) {
        var m=new Motion();
        var p=new Profile{Filter=false};
        byte[] report={1,162,254,94,1,0,0,0,0,0,0,0,0};
        m.Read(report,13,10);m.Step(p,11);
        Assert(m.Value[0]==-1 && m.Value[1]==1,"signed 16 bit");
        p.Invert[0]=true;m.Step(p,12);Assert(m.Value[0]==1,"invert");
        m.Step(p,131);Assert(m.Value.All(v=>v==0),"watchdog");
        m.Read(report,3,200);Assert(m.Invalid==1,"malformed");
        m.Read(new byte[]{3,3,0},3,201);Assert(m.Pressed==3,"combined buttons");
        m.Pressed=0;m.Read(new byte[]{3,3,0},3,202);Assert(m.Pressed==0,"no repeats");
        m.Clear();Assert(m.Buttons==0,"disconnect");
        report[1]=4;report[2]=report[3]=report[4]=0;
        for(int i=0;i<3;i++)m.Read(report,13,230);
        Assert(m.Zero[0]==4,"auto calibration");
        report[1]=12;m.Read(report,13,231);m.Step(p,232);Assert(m.Value[0]==0,"dead zone");
        double[] axes={.3,.1,.2,.4,.5,.6};
        var cam=new Camera();
        for(int i=0;i<10000;i++)cam.Step(axes,.0001,true);
        Assert(Math.Abs(cam.Up.Dot(cam.Back))<1e-9 && Math.Abs(cam.Back.Length-1)<1e-9,"rotation stability");
        var inv=new FakeInventor();
        Camera.Apply(inv,axes,.015,0);
        Assert(inv.Applied==1 && inv.W>5 && inv.Target.X!=0 && inv.UpVector.X!=0,"part");
        inv.DocumentType=12291;inv.Perspective=true;
        Camera.Apply(inv,axes,.015,0);Assert(inv.Applied==2 && inv.Eye.Z>5,"assembly");
        Camera.Apply(inv,axes,.015,2);Assert(inv.FitCalled && inv.ViewOrientationType==10759,"iso fit");
        inv.DocumentType=12292;Camera.Apply(inv,axes,.015,0);Assert(inv.Applied==3,"ignore drawings");
        string channel=Guid.NewGuid().ToString();
        using(var tx=new Bridge(channel))using(var rx=new Bridge(channel)){
            int cmd;
            double[] a=new double[6];
            tx.Send(axes,2);Assert(rx.Receive(a,out cmd)&&cmd==2&&axes.SequenceEqual(a),"frame");
            Assert(!rx.Receive(a,out cmd),"duplicate");
            tx.Send(axes,1);Thread.Sleep(170);tx.Send(axes,0);
            Assert(rx.Receive(a,out cmd)&&cmd==0,"expired button");
        }
        if(args.Length>0) {
            m=new Motion();int flags=0,buttons=0;
            foreach(string line in File.ReadLines(args[0])) {
                var fields=line.Split(' ');int tick;
                if(!int.TryParse(fields[0],out tick))continue;
                byte[] b=fields[1].Split('-').Select(s=>Convert.ToByte(s,16)).ToArray();
                m.Read(b,b.Length,tick);m.Step(p,tick);
                for(int i=0;i<6;i++)if(m.Value[i]!=0)flags|=1<<i;
                buttons|=1<<m.Buttons;
            }
            Assert(flags==63 && buttons==15 && m.Invalid==0 && m.Value.All(x=>x==0),"hardware replay");
            Console.WriteLine("Replayed "+m.Count+" motion reports");
        }
        Console.WriteLine("PASS "+checks);
    }
}
