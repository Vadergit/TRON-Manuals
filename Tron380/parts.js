// Type numbers follow the revision-locked export. Instance numbers are zero-based.
const language = () => ({ de: 0, en: 1, zh: 2, it: 3, fr: 4 })[ManualLanguages.code],
  L = (s) => s.split("|")[language()] || tr(s.split("|")[0]);
const labels = `Hauptlagerbock|Main bearing block|主轴承座
Kugellager MR148|Ball bearing MR148|轴承 MR148
Servoträger oben|Upper servo mount|上舵机座
M2.5 × 4
Servohalter unten|Lower servo mount|下舵机座
M2.5 × 8
Nickservoträger|Elevator mount|升降舵机座
Führungsträger|Guide bracket|导向座
M2.5 × 6
Verdrehsicherung|Anti-rotation guide|防转导板
Servo SV12-12
Motorträgerleiste|Motor brace|电机支撑
M3 × 6 · Linsenkopf|M3 × 6 · button|M3 × 6 圆头
M3 × 8
Motorplatte|Motor mount|电机板
Distanzbolzen|Frame post|隔柱
FBL-Platte|FBL tray|飞控板
Reglerplatte|ESC tray|电调板
M2.5 × 6 · Senkkopf|M2.5 × 6 · flat|M2.5 × 6 沉头
Akkuführung POM|POM tray guide|电池导轨 POM
M3 × 5 · Linsenkopf|M3 × 5 · button|M3 × 5 圆头
HW ESC 80 A
Gegenlagerbock|Counterbearing block|支撑轴承座
Kugellager|Ball bearing|滚珠轴承
M3 × 6
Heckrohrklemme|Boom clamp|尾管夹
M3 × 15 · Linsenkopf|M3 × 15 · button|M3 × 15 圆头
Rollenhalter|Idler base|导轮座
Passscheibe|Shim|垫片
Rollenbrücke|Idler bridge|导轮桥
M2 × 16
Freilaufhülse|Clutch sleeve|单向套筒
POM-Scheibe|POM washer|POM 垫片
Freilaufnabe|One-way hub|单向轴承座
Freilauf HF1216|One-way HF1216|单向轴承 HF1216
Distanzscheibe|Spacer|隔垫
Hauptzahnrad|Main gear|主齿轮
Zahnraddeckel|Gear cover|齿轮盖
Riemenrad vorn|Front pulley|前皮带轮
Bordscheibe vorn|Front flange|前挡片
M2 × 6
Rahmen · X15-Seite|Frame · X15 side|机架 X15 侧
KST X15
Servokugel|Servo ball|舵机球头
Heckgehäuse|Tail case|尾箱
Passscheibe|Shim|垫片
Heckrotorwelle mit Nabe|Tail shaft with hub|尾轴与桨毂
M3 × 4 · Gewindestift|M3 × 4 · set screw|M3 × 4 紧定螺钉
Schiebehülse|Slider sleeve|滑套
Kugellager MR85|Ball bearing MR85|轴承 MR85
Lagerring|Bearing carrier|轴承环
Distanzhülse|Spacer|隔套
Pitchplatte|Pitch plate|变距板
Heckdämpfer|Tail damper|尾阻尼胶
Bundbuchse|Flanged bush|带肩衬套
Heckblattlagerwelle|Tail spindle|尾横轴
Hecksteuerlink|Pitch link|尾变距连杆
Gelenkstift|Link pin|连杆销
E-Ring|E-clip|E形卡簧
Heckhebelträger|Bellcrank mount|尾摇臂座
Kugellager 694ZZ|Ball bearing 694ZZ|轴承 694ZZ
M2 × 4
Heckhebel|Tail bellcrank|尾摇臂
Mitnehmerstift|Fork pin|拨叉销
Kugellager MR52|Ball bearing MR52|轴承 MR52
Distanzhülse|Spacer|隔套
M2 × 20
Kugelbolzen|Ball stud|球头螺钉
Drucklager F3-6M|Thrust bearing F3-6M|推力轴承 F3-6M
Passscheibe|Shim|垫片
Unterlegscheibe|Washer|垫圈
Stoppmutter M2|Locknut M2|锁紧螺母 M2
Hebelarm|Bellcrank arm|摇臂延长板
Kugellager MR83|Ball bearing MR83|轴承 MR83
Heckblatthalter|Tail grip|尾桨夹
M2.5 × 15
Stoppmutter M2,5|Locknut M2.5|锁紧螺母 M2.5
Heckriemenrad mit Bordscheiben · verpresst|Tail pulley with flanges · pressed unit|尾皮带轮含挡片 · 压合总成
Bordscheibe · verpresst|Guide flange · pressed|挡片 · 压合
Achtkant-Heckrohr|Octagonal boom|八角尾管
Gestängeführung|Pushrod guide|推杆导向
Lagerabdeckung|Bearing cover|轴承盖
Sechskantstütze|Hex post|六角柱
M2 × 10
Riemenführung|Belt idler|皮带导轮
Kugellager MR62|Ball bearing MR62|轴承 MR62
Distanzhülse innen|Inner spacer|内隔套
Distanzhülse aussen|Outer spacer|外隔套
Passscheibe|Shim|垫片
Finnenunterlage CFK|Carbon fin spacer|垂尾垫片
Gehäusestütze|Case support|尾箱支撑
Heckfinne|Tail fin|垂尾
Kugelpfanne|Ball link|球头扣
Endstück|Rod end|推杆端头
CFK-Heckstange|Carbon pushrod|碳纤尾推杆
Heckservohebel|Tail horn|尾舵机臂
Rahmen · Micro-Seite|Frame · micro side|机架 微型舵机侧
Haubenhalter hinten|Rear canopy post|后头罩柱
Haubenhalter vorn|Front canopy post|前头罩柱
Zentralstück|Head block|主旋翼头
Kopfdämpfer|Head damper|主阻尼胶
Blatthalter|Main grip|主桨夹
Drucklager F5-10M|Thrust bearing F5-10M|推力轴承 F5-10M
Passscheibe|Shim|垫片
Gewindehülse|Threaded sleeve|螺纹套
Innenring|Inner ring|内盘
Mitnehmer|Swash driver|随动臂
Mitnehmergelenk|Driver link|随动连杆
Kugellager MR52|Ball bearing MR52|轴承 MR52
Gelenkkugel GE8C|GE8C ball|GE8C 球
Gelenkring GE8C|GE8C race|GE8C 外环
Blattlagerwelle|Main spindle|主横轴
Unterlegscheibe|Washer|垫圈
Stoppmutter M3|Locknut M3|锁紧螺母 M3
Dämpferscheibe|Damper washer|阻尼垫片
M3 × 18 HD
Kugellager 683ZZ|Ball bearing 683ZZ|轴承 683ZZ
Distanzring|Spacer|隔圈
M3 × 18 · Linsenkopf|M3 × 18 · button|M3 × 18 圆头
Blattscheibe · Profil|Blade shim · profile|桨垫片 外形
M3 × 15 HD
Aussenring|Outer ring|外盘
Kugellager 6705ZZ|Ball bearing 6705ZZ|轴承 6705ZZ
Unterring|Lower ring|下环
Führungsstift|Guide pin|导销
Hauptrotorwelle|Main shaft|主轴
Blatthalterarm|Grip arm|桨夹臂
XT60 · Kabelversion|XT60 · wire mount|XT60 线端型
Kufenhalter|Skid mount|起落架座
Akkuplatte CFK|Carbon tray|碳纤电池板
6S · 2600 mAh
Landegestell|Landing gear|起落架
Haubenhalterplatte|Canopy bracket|头罩板
Nickgestänge|Elevator rod|升降连杆
M2.5 × 10 · Senkkopf|M2.5 × 10 · flat|M2.5 × 10 沉头
GDW 20G
Gelenkblock Nick|Elevator joint|升降连杆座
Servohebel KST|KST horn|KST 舵臂
Servohebel GDW|GDW horn|GDW 舵臂
Mittelplatte|Centre plate|中央板
Servostütze|Servo support|舵机支撑
Distanzbolzen|Spacer|隔柱
Rahmenbolzen|Frame post|机架柱
Haube TRON 3.8|TRON 3.8 canopy|TRON 3.8 头罩`.split("\n");

const sizes = {
  10: "32 × 12 × 31",
  14: "48 × 38.5 × 6",
  15: "Ø5 × 48",
  16: "59 × 47 × 1.6",
  17: "56 × 40 × 1.6",
  19: "100 × 8 × 3",
  21: "62 × 33 × 17.5",
  31: "Ø12 / 13.5 × 30.25",
  36: "110T · m 0.7",
  38: "80T · HTD 2M",
  41: "1.6",
  42: "47.5 × 15 × 39.5",
  43: "Ø4.5 · M2",
  46: "Ø4 × 53.5",
  48: "Ø4 / 5 × 10.2",
  50: "6.5 × 13 × 6",
  55: "Ø3 × 39",
  57: "Ø2 / 3 × 8.5",
  58: "0.25",
  63: "Ø1.98 / 3.5 × 6.8",
  67: "Ø4.5",
  77: "20T · HTD 2M",
  79: "15 × 21 × 497",
  82: "9.25",
  84: "Ø9 × 8.5",
  89: "18 × 7 × 1.6",
  91: "1.6",
  92: "Ø4.5",
  93: "Ø3.8 × 32",
  94: "2 × 3 × 463",
  95: "10 / 13.5",
  96: "1.6",
  104: "M2.5 · 13.95",
  109: "8 × 13 × 8",
  110: "Ø16 × 5",
  111: "Ø5 × 73.3",
  124: "Ø4.5 × 29.5",
  125: "Ø8 × 130",
  129: "176 × 46 × 1.6",
  130: "130 × 42 × 45",
  132: "1.6",
  135: "32 × 12 × 31.5",
  137: "CAD 13.5",
  138: "13",
  139: "79.5 × 48 × 6",
  140: "1.6",
  141: "33.75",
  142: "48",
  143: "348 × 83.6 × 145.39",
};
const conflicts = {
  28: "2 × 3.2 × 1",
  51: "5 × 6.5 × 2",
  70: "2 × 4 × 0.5",
  87: "2 × 3.5 × 3.75",
  111: "Ø5 × 66.3",
  119: "3 × 15 × 1.5",
  120: "M3 × 15 HD → 17 mm",
  18: "M2.5 × 6 → 7.5 mm",
  84: "MR63 → MR62",
  95: "13 → 10 / 13.5 mm",
};
const decimal = (s) => ([1, 2].includes(language()) ? s : s.replace(/(\d)\.(?=\d)/g, "$1,"));
const measure = (t) =>
  decimal(
    rings[t]
      ? rings[t].map((n) => +n.toFixed(3)).join(" × ") + " mm"
      : sizes[t]
        ? sizes[t] + ([36, 38, 77].includes(t) ? "" : " mm")
        : "",
  );
const part = (t) => decimal(L(labels[t]));
const range = (s) =>
  s.trim()
    ? s
        .trim()
        .split(/ +/)
        .flatMap((x) => {
          const [a, b] = x.split("-").map(Number);
          return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i);
        })
    : [];
const instances = partTypes.map((_, i) => i).filter((i) => i !== 275);
const allParts = instances.filter((i) => i !== 174);
