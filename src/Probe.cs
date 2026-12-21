using System;
class Probe {
    static void Main(string[] args) {
        Hid.Listen(Console.WriteLine,(b,n)=>Console.WriteLine("{0} {1}",Environment.TickCount,BitConverter.ToString(b,0,n)));
        System.Threading.Thread.Sleep(int.Parse(args[0])*1000);
    }
}
