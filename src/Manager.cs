using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Win32;

class Manager : Form {
    Profile profile=Profile.Load();
    Motion motion=new Motion();
    Bridge bus=new Bridge();
    Fallback cad=new Fallback();
    Cube cube=new Cube();
    Label usb,cadLabel,rate,battery;
    Label[] values=new Label[6],buttons=new Label[2];
    Panel[] bars=new Panel[6];
    CheckBox[] invert=new CheckBox[6];
    CheckBox filter,simulation,start;
    NumericUpDown speed,dead;
    ComboBox[] maps=new ComboBox[2];
    string status="Suche USB …";
    int last=Environment.TickCount,since=Environment.TickCount,previous,hz,charge=-1;
    bool loading;
    const string Run=@"Software\Microsoft\Windows\CurrentVersion\Run";
    Color ink=Color.FromArgb(24,46,70),accent=Color.FromArgb(12,108,197);

    T Put<T>(T item,int x,int y,int w,int h,string title) where T:Control {
        item.SetBounds(x,y,w,h);item.Text=title;Controls.Add(item);return item;
    }
    Label TextAt(string title,int x,int y,int w,int size=10) {
        return Put(new Label{Font=new Font("Segoe UI",size,size>10?FontStyle.Bold:FontStyle.Regular),TextAlign=ContentAlignment.MiddleLeft},x,y,w,size+19,title);
    }
    Button ActionAt(string title,int x,int y,int w,EventHandler action) {
        var b=Put(new Button{FlatStyle=FlatStyle.Flat,ForeColor=accent,BackColor=Color.White},x,y,w,35,title);
        b.Click+=action;return b;
    }
    public Manager() {
        SuspendLayout();
        AutoScaleDimensions=new SizeF(96,96);AutoScaleMode=AutoScaleMode.Dpi;
        Text="SpaceMouse Manager";Font=new Font("Segoe UI",10);ForeColor=ink;
        BackColor=Color.FromArgb(245,248,252);
        ClientSize=new Size(810,608);FormBorderStyle=FormBorderStyle.FixedSingle;
        MaximizeBox=false;StartPosition=FormStartPosition.CenterScreen;
        TextAt("SpaceMouse",24,15,235,20);
        usb=TextAt("",270,21,280,11);battery=TextAt("",560,21,225);
        cadLabel=TextAt("",26,56,465);
        rate=TextAt("",505,56,290);
        Put(cube,24,100,362,288,"");
        TextAt("Achsen",414,97,140,12);TextAt("Invertieren",690,99,108);
        string[] names={"X","Y","Z","RX","RY","RZ"};
        for(int i=0;i<6;i++){
            int y=137+35*i;
            TextAt(names[i],415,y,40);
            var track=Put(new Panel{BackColor=Color.FromArgb(218,229,241)},458,y+10,166,9,"");
            bars[i]=new Panel{BackColor=accent};track.Controls.Add(bars[i]);
            values[i]=TextAt("0",641,y,60);
            invert[i]=Put(new CheckBox(),725,y,35,29,"");
            invert[i].CheckedChanged+=Save;
        }
        var calibrate=ActionAt("Kalibrieren",414,354,160,(s,e)=>{
            bool ok;lock(this)ok=motion.Calibrate();
            MessageBox.Show(ok?"Nullpunkt gesetzt.":"Bitte die Kappe loslassen.",Text);
        });
        ActionAt("Würfel zentrieren",587,354,198,(s,e)=>cube.ResetView());
        for(int i=0;i<2;i++) {
            int y=411+i*42;
            buttons[i]=TextAt(i==0?"Links":"Rechts",24,y,83);
            maps[i]=Put(new ComboBox{DropDownStyle=ComboBoxStyle.DropDownList},110,y,276,30,"");
            maps[i].Items.AddRange(new[]{"Keine Aktion","Alles einpassen","Isometrisch","Perspektive wechseln"});
            maps[i].SelectedIndexChanged+=Save;
        }
        TextAt("Empfindlichkeit (%)",414,411,200);TextAt("Totzone",414,453,160);
        speed=Put(new NumericUpDown{Minimum=10,Maximum=300,Increment=5},659,411,126,30,"");
        dead=Put(new NumericUpDown{Maximum=100},659,453,126,30,"");
        speed.ValueChanged+=Save;dead.ValueChanged+=Save;
        filter=Put(new CheckBox(),414,497,190,30,"Signal glätten");filter.CheckedChanged+=Save;
        simulation=Put(new CheckBox(),24,497,350,30,"Simulation (nur Testwürfel)");
        simulation.CheckedChanged+=(s,e)=>{lock(this)motion.Clear();cube.ResetView();};
        start=Put(new CheckBox(),605,497,190,30,"Mit Windows starten");
        using(var key=Registry.CurrentUser.OpenSubKey(Run))start.Checked=key!=null && key.GetValue("SpaceMouseManager")!=null;
        start.CheckedChanged+=(s,e)=>{
            using(var key=Registry.CurrentUser.CreateSubKey(Run)){
                if(start.Checked)key.SetValue("SpaceMouseManager","\""+Application.ExecutablePath+"\" /min");
                else key.DeleteValue("SpaceMouseManager",false);
            }
        };
        ActionAt("Diagnose exportieren",24,550,222,Export);
        ActionAt("Standardeinstellungen",262,550,222,(s,e)=>{profile=new Profile();LoadSettings();start.Checked=false;Save(s,e);});
        ActionAt("Minimieren",624,550,161,(s,e)=>WindowState=FormWindowState.Minimized);
        ResumeLayout(true);
        LoadSettings();
        Log.Write("Start "+Environment.OSVersion+" "+Environment.GetEnvironmentVariable("PROCESSOR_ARCHITECTURE"));
        Hid.Listen(msg=>{
            lock(this) {
                if(status==msg)return;
                status=msg;motion=new Motion();previous=0;charge=-1;Log.Write(msg);
            }
        },(b,n)=>{lock(this){
            if(n>=3 && b[0]==23)charge=b[1];
            motion.Read(b,n,Environment.TickCount);
        }});
        cad.Start();
        Timer timer=new Timer{Interval=15};
        timer.Tick+=RefreshFrame;
        timer.Tick+=(s,e)=>calibrate.Enabled=status=="USB verbunden" && !simulation.Checked;timer.Start();
        FormClosed+=(s,e)=>{timer.Stop();bus.Dispose();};
    }
    void LoadSettings() {
        loading=true;
        speed.Value=profile.Speed;dead.Value=profile.Dead;
        filter.Checked=profile.Filter;maps[0].SelectedIndex=profile.Left;maps[1].SelectedIndex=profile.Right;
        for(int i=0;i<6;i++)invert[i].Checked=profile.Invert[i];
        loading=false;
    }
    void Save(object s,EventArgs e) {
        if(loading)return;
        profile.Speed=(int)speed.Value;profile.Dead=(int)dead.Value;profile.Filter=filter.Checked;
        profile.Left=maps[0].SelectedIndex;profile.Right=maps[1].SelectedIndex;
        for(int i=0;i<6;i++)profile.Invert[i]=invert[i].Checked;
        try{profile.Save();} catch(Exception ex){Log.Write(ex.Message);MessageBox.Show(ex.Message,Text);}
    }
    void Export(object s,EventArgs e) {
        using(var dialog=new SaveFileDialog{FileName="SpaceMouse-Diagnose.txt",Filter="Text|*.txt"}) {
            if(dialog.ShowDialog()!=DialogResult.OK)return;
            try {
                File.WriteAllText(dialog.FileName,File.ReadAllText(Log.FileName)+Environment.NewLine+Summary());
            } catch(Exception ex){MessageBox.Show(ex.Message);}
        }
    }
    string Summary() {
        lock(this)return "256F:C62E "+status+" | "+cad.Status+" | "+motion.Count+" Reports | "+hz+" Hz | Fehler "+motion.Invalid+" | Add-in HRESULT "+bus.LastError.ToString("X8")+" | Akku "+charge+" | Achsen "+string.Join(",",motion.Raw);
    }
    void RefreshFrame(object sender,EventArgs e) {
        lock(this){
        int now=Environment.TickCount;
        double dt=Math.Max(0,Math.Min(.05,(now-last)*.001));last=now;
        bool sim=simulation.Checked;
            if(now-since>=1000){
                hz=(motion.Count-previous)*1000/(now-since);previous=motion.Count;since=now;
                rate.Text=hz+" Hz   ·   "+motion.Count+" USB-Pakete";
            }
            usb.Text=sim?"Simulation":status;
            usb.ForeColor=sim?accent:status=="USB verbunden"?Color.Teal:Color.Firebrick;
            battery.Text=charge<0?"":"Akku   "+charge+" %";
            cadLabel.Text=cad.Status;
            motion.Step(profile,now);
            var v=(double[])motion.Value.Clone();
            for(int i=0;i<6;i++){
                if(sim)v[i]=Math.Sin(now*.0015+i)*.36*(profile.Invert[i]?-1:1);
                int a=sim?(int)(v[i]*350):motion.Raw[i];
                values[i].Text=a.ToString();
                int half=bars[i].Parent.Width/2;
                int pixels=Math.Max(-half,Math.Min(half,a*half/350));
                bars[i].SetBounds(half+Math.Min(0,pixels),0,Math.Abs(pixels),bars[i].Parent.Height);
            }
            for(int i=0;i<2;i++)buttons[i].BackColor=(motion.Buttons&(1<<i))!=0?Color.Aquamarine:BackColor;
            int cmd=(motion.Pressed&1)!=0?profile.Left:(motion.Pressed&2)!=0?profile.Right:0;
            motion.Pressed=0;
            bus.Send(sim?new double[6]:v,sim?0:cmd);
            if(!sim && (cmd==1 || cmd==2))cube.ResetView();
            if(v.Any(x=>x!=0) && WindowState!=FormWindowState.Minimized)cube.Step(v,dt);
        }
    }
    [STAThread] static void Main(string[] args) {
        bool first;
        using(var mutex=new System.Threading.Mutex(true,@"Local\SpaceMouseManager.UI",out first)){
            if(!first)return;
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            var form=new Manager();
            if(args.Contains("/min"))form.WindowState=FormWindowState.Minimized;
            if(args.Contains("/smoke")) {
                var timer=new Timer{Interval=2000};
                timer.Tick+=(s,e)=>{
                    timer.Stop();
                    using(var bmp=new Bitmap(form.Width,form.Height)){
                        form.DrawToBitmap(bmp,new Rectangle(Point.Empty,form.Size));bmp.Save(Path.Combine(Profile.Folder,"test.png"));
                    }
                    File.WriteAllText(Path.Combine(Profile.Folder,"test.txt"),form.Summary());form.Close();
                };timer.Start();
            }
            Application.Run(form);
        }
    }
}
