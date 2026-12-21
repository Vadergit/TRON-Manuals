using System;
using System.IO;
using System.Xml.Serialization;
using System.Linq;

public class Profile {
    public int Speed=100, Dead=12, Left=1, Right=2;
    public bool Filter=true;
    public bool[] Invert=new bool[6];
    public static string Folder=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"SpaceMouseManager");
    static string PathName=Path.Combine(Folder,"profile.xml");
    public static Profile Load() {
        if(File.Exists(PathName)) try {
            using(var f=File.OpenRead(PathName)) {
                var p=(Profile)new XmlSerializer(typeof(Profile)).Deserialize(f);
                if(p.Speed>=10 && p.Speed<=300 && p.Dead>=0 && p.Dead<=100 && p.Invert.Length==6 &&
                    p.Left>=0 && p.Left<=3 && p.Right>=0 && p.Right<=3) return p;
            }
        } catch(Exception e){ Log.Write(e.Message); }
        return new Profile();
    }
    public void Save() {
        Directory.CreateDirectory(Folder);
        using(var f=File.Create(PathName+".tmp")) new XmlSerializer(typeof(Profile)).Serialize(f,this);
        if(File.Exists(PathName)) File.Replace(PathName+".tmp",PathName,null);
        else File.Move(PathName+".tmp",PathName);
    }
}
static class Log {
    public static string FileName=Path.Combine(Profile.Folder,"manager.log");
    public static void Write(string msg) {
        lock(typeof(Log)) try {
            Directory.CreateDirectory(Profile.Folder);
            if(File.Exists(FileName) && new FileInfo(FileName).Length>500000) File.Delete(FileName);
            File.AppendAllText(FileName,DateTime.Now.ToString("s")+" "+msg+Environment.NewLine);
        } catch(IOException) {} catch(UnauthorizedAccessException) {}
    }
}
class Motion {
    public int[] Raw=new int[6], Zero=new int[6];
    public double[] Value=new double[6];
    public int Buttons,Pressed,Count,Last,Invalid;
    int stable;
    bool calibrating=true;
    public void Clear() {
        Array.Clear(Raw,0,6); Array.Clear(Value,0,6);
        Buttons=Pressed=0;
    }
    public bool Calibrate() {
        if(Raw.Any(v=>Math.Abs(v)>12)) return false;
        Array.Copy(Raw,Zero,6);
        calibrating=false;
        return true;
    }
    public void Read(byte[] b,int n,int now) {
        if(n<1 || n>b.Length) {Invalid++;return;}
        if(b[0]==3 && n>=3) {
            int next=b[1]&3;
            Pressed|=next & ~Buttons;
            Buttons=next;
        } else if(b[0]==1 && n>=13) {
            for(int i=0;i<6;i++) Raw[i]=BitConverter.ToInt16(b,1+2*i);
            Count++; Last=now;
            if(calibrating) {
                if(Raw.All(v=>Math.Abs(v)<=5)) { if(++stable>=3) Calibrate(); }
                else stable=0;
            }
        } else if(b[0]!=23) Invalid++;
    }
    public void Step(Profile p,int now) {
        if(unchecked((uint)(now-Last))>120) {Array.Clear(Value,0,6);Array.Clear(Raw,0,6);return;}
        for(int i=0;i<6;i++) {
            int v=Raw[i]-Zero[i];
            double target=Math.Sign(v)*Math.Max(0,Math.Min(350,Math.Abs(v))-p.Dead)/(350.0-p.Dead)
                *(p.Invert[i]?-1:1)*p.Speed/100.0;
            Value[i]=p.Filter && target!=0 ? Value[i]*.45+target*.55 : target;
        }
    }
}
