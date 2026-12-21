using System;
using System.Linq;
using System.Runtime.InteropServices;
using System.Diagnostics;

struct Vec {
    public double X,Y,Z;
    public Vec(double x,double y,double z){X=x;Y=y;Z=z;}
    public static Vec Of(dynamic v){return new Vec(v.X,v.Y,v.Z);}
    public static Vec operator +(Vec a,Vec b){return new Vec(a.X+b.X,a.Y+b.Y,a.Z+b.Z);}
    public static Vec operator -(Vec a,Vec b){return a+b*(-1);}
    public static Vec operator *(Vec a,double k){return new Vec(a.X*k,a.Y*k,a.Z*k);}
    public double Dot(Vec a){return X*a.X+Y*a.Y+Z*a.Z;}
    public Vec Cross(Vec a){return new Vec(Y*a.Z-Z*a.Y,Z*a.X-X*a.Z,X*a.Y-Y*a.X);}
    public double Length {get{return Math.Sqrt(Dot(this));}}
    public Vec Unit {get{return this*(1/Math.Max(Length,1e-12));}}
    public Vec Rotate(Vec axis,double angle) {
        double c=Math.Cos(angle);
        return this*c+axis.Cross(this)*Math.Sin(angle)+axis*(axis.Dot(this)*(1-c));
    }
}
class Camera {
    public Vec Target, Back=new Vec(0,0,1), Up=new Vec(0,1,0);
    public double Width=4,Height=4,Distance=8;
    public void Step(double[] v,double dt,bool perspective) {
        Vec right=Up.Cross(Back).Unit;
        Target=Target+(right*(-v[0])+Up*v[2])*(Height*dt);
        Vec spin=(right*v[3]+Up*v[5]+Back*v[4])*(-2.4*dt);
        if(spin.Length>0) {
            Back=Back.Rotate(spin.Unit,spin.Length).Unit;
            Up=Back.Cross(Up.Rotate(spin.Unit,spin.Length).Cross(Back)).Unit;
        }
        double scale=Math.Exp(2*dt*v[1]);
        if(Height*scale>1e-6 && Height*scale<1e9) {
            Width*=scale; Height*=scale;
            if(perspective) Distance*=scale;
        }
    }
    [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr window,out int pid);
    public static bool Active(int id) {
        int pid; GetWindowThreadProcessId(GetForegroundWindow(),out pid); return pid==id;
    }
    public static void Apply(dynamic app,double[] v,double dt,int command) {
        if(command==0 && v.All(x=>x==0)) return;
        dynamic doc=app.ActiveDocument;
        if(doc==null) return;
        int type=(int)doc.DocumentType;
        if(type!=12290 && type!=12291) return;
        dynamic view=app.ActiveView;
        if(view==null) return;
        dynamic cam=view.Camera;
        if(command!=0) {
            if(command==2) cam.ViewOrientationType=10759;
            if(command==3) cam.Perspective=!cam.Perspective;
            else cam.Fit();
            cam.ApplyWithoutTransition();
            return;
        }
        Camera model=new Camera();
        model.Target=Vec.Of(cam.Target);
        Vec delta=Vec.Of(cam.Eye)-model.Target;
        model.Distance=delta.Length;
        model.Back=delta.Unit; model.Up=Vec.Of(cam.UpVector);
        bool perspective=cam.Perspective;
        cam.GetExtents(out model.Width,out model.Height);
        model.Step(v,dt,perspective);
        Vec eye=model.Target+model.Back*model.Distance;
        Vec t=model.Target,u=model.Up;
        dynamic g=app.TransientGeometry;
        cam.Target=g.CreatePoint(t.X,t.Y,t.Z);
        cam.Eye=g.CreatePoint(eye.X,eye.Y,eye.Z);
        cam.UpVector=g.CreateUnitVector(u.X,u.Y,u.Z);
        if(!perspective) cam.SetExtents(model.Width,model.Height);
        cam.ApplyWithoutTransition();
    }
}
