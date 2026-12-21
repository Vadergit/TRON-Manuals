using System;
using System.Linq;
using System.Drawing;
using System.Windows.Forms;
using System.Drawing.Drawing2D;

class Cube : Control {
    Camera camera;
    Point drag;
    int[][] faces={new[]{0,1,3,2},new[]{4,5,7,6},new[]{0,4,6,2},new[]{1,5,7,3},new[]{0,1,5,4},new[]{2,3,7,6}};
    Color[] colors={Color.SteelBlue,Color.FromArgb(39,137,245),Color.Teal,Color.FromArgb(15,182,166),Color.SlateGray,Color.FromArgb(170,212,255)};
    public Cube() {
        DoubleBuffered=true;
        BackColor=Color.FromArgb(20,34,51);
        ResetView();
        MouseDown+=(s,e)=>drag=e.Location;
        MouseMove+=(s,e)=>{
            if(e.Button==MouseButtons.None)return;
            double x=(e.X-drag.X)*.006,y=(e.Y-drag.Y)*.006;
            drag=e.Location;
            Step(e.Button==MouseButtons.Left?new[]{0d,0,0,y,0,x}:new[]{x,0d,y,0,0,0},.4);
        };
        MouseWheel+=(s,e)=>Step(new[]{0d,-Math.Sign(e.Delta)*.07,0,0,0,0},1);
        DoubleClick+=(s,e)=>ResetView();
    }
    public void ResetView(){camera=new Camera();Step(new[]{0d,0,0,.45,0,-.65},.42);}
    public void Step(double[] v,double dt) {
        camera.Step(v,dt,false);
        camera.Height=Math.Min(40,Math.Max(1,camera.Height));
        Invalidate();
    }
    protected override void OnPaint(PaintEventArgs e) {
        Graphics g=e.Graphics;g.SmoothingMode=SmoothingMode.AntiAlias;
        using(Pen pen=new Pen(Color.FromArgb(37,53,72)))
            for(int i=0;i<Width;i+=Math.Max(12,Width/15)){g.DrawLine(pen,i,0,i,Height);g.DrawLine(pen,0,i,Width,i);}
        Vec right=camera.Up.Cross(camera.Back);
        PointF[] pt=new PointF[8];double[] z=new double[8];
        for(int i=0;i<8;i++) {
            Vec v=new Vec((i&1)-.5,((i>>1)&1)-.5,((i>>2)&1)-.5)*1.8-camera.Target;
            double k=Height/camera.Height;
            pt[i]=new PointF((float)(Width*.5+k*v.Dot(right)),(float)(Height*.5-k*v.Dot(camera.Up)));
            z[i]=v.Dot(camera.Back);
        }
        foreach(int f in Enumerable.Range(0,6).OrderBy(j=>faces[j].Sum(i=>z[i]))) {
            var polygon=faces[f].Select(i=>pt[i]).ToArray();
            using(var b=new SolidBrush(colors[f]))g.FillPolygon(b,polygon);
            g.DrawPolygon(Pens.White,polygon);
        }
        g.DrawString("3D   /   Doppelklick zum Zentrieren",Font,Brushes.White,Width/30,Height-Font.Height-Height/28);
    }
}
