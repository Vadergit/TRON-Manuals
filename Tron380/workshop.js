// Each callout refers to the operation, not every appearance of a screw.
// Only the metal-thread check is inherited from Elite, never screw dimensions.
const screwTypes = [
  3, 5, 8, 12, 13, 18, 20, 24, 26, 30, 40, 47, 61, 66, 75, 83, 115, 118, 120,
  134,
];
const nutTypes = [71, 76, 113];
function screwName(t) {
  const head = [12, 20, 26, 118].includes(t)
    ? "Linsenkopf|Button head|圆头"
    : [18, 134].includes(t)
      ? "Kreuzschlitz-Senkkopf|Cross-recess flat head|十字沉头"
      : t === 47
        ? "Gewindestift|Set screw|紧定螺钉"
        : [115, 120].includes(t)
          ? "Querbolzen HD|HD bolt|HD 横栓"
          : "Zylinderkopf|Socket head|圆柱头";
  return (
    L(head) +
    " · " +
    part(t)
      .split(" ·")[0]
      .match(/^M[\d.,]+ × \d+/)[0] +
    " mm"
  );
}
const threadlocker = "Loctite 243";
const dryCheck =
  "Stoppmutter · kein Loctite|Locknut · no Loctite|锁紧螺母 · 勿用螺纹胶";
const kitCheck =
  "Zeichnungsbeispiel · Mass und Sicherung am Kit prüfen|Illustration · verify size and locking on kit|补绘示意 · 核实尺寸及防松方式";
const pendingCheck =
  "Erst Mass und Sicherung klären|Confirm size and locking first|先确认尺寸与防松方式";
const addedScrews = {
  24: [4, "M2 × 4"],
  265: [4, "M2 × 4"],
  263: [4, "M2 × 4"],
  172: [1, "M2 × 4"],
  266: [1, "M2 × 4"],
  268: [1, "M2 × 4"],
  269: [1, "M2 × 4"],
  251: [4, "M2.5 × 6"],
  166: [2, "M2.5 × 6"],
  271: [2, "M3 × 6"],
};
const operations = {
  186: "Arme innen befestigen|Fasten inner holes|固定内侧孔",
  187: "Arme an den Hülsen befestigen|Fasten arms at sleeves|固定套筒侧",
  221: "Gelenk am Mitnehmer|Driver pivot|随动臂关节",
  214: "Mitnehmer befestigen|Secure drivers|固定随动臂",
  218: "Nur den Querbolzen drehen|Turn cross bolt only|仅旋转横栓",
  111: "Hebelträger befestigen|Fasten fork bracket|固定摇臂座",
  118: "Oberen Drehpunkt befestigen|Fasten upper pivot|固定上转轴",
  121: "Unteren Drehpunkt befestigen|Fasten lower pivot|固定下转轴",
  90: "Riemenrad sichern|Secure pulley|固定带轮",
  133: "Hebel mit Gabel verbinden|Join arm to fork|连接下臂与叉臂",
  122: "Rollenachse einsetzen|Fit roller axle|安装导轮轴",
  154: "Niederhalter befestigen|Fasten belt keeper|固定压带轮",
  152: "Deckel am Gehäuse|Cover to housing|端盖与尾箱",
  153: "Niederhalter am Deckel befestigen|Fasten keeper to cover|将压带轮固定到盖板|Fissa il pressore al coperchio|Fixer le presseur au couvercle",
  26: "Hinteren Halter befestigen|Fasten rear post|固定后支柱",
  36: "Reglerplatte befestigen|Fasten ESC tray|固定电调板",
  51: "FBL-Platte befestigen|Fasten FBL tray|固定飞控板",
  57: "Klemmen lose ansetzen|Start clamp screws loosely|松装夹座",
  69: "Rollenbrücke befestigen|Secure idler brace|固定导轮桥",
  47: "Lagerbock von unten|Bearing block from below|从下方固定轴承座",
  6: "Oberen Träger anschrauben|Fasten upper carrier|固定上支架",
  10: "Untere Halter anschrauben|Fasten lower mounts|固定下支架",
  22: "Träger von unten befestigen|Secure bracket from below|固定升降舵机座",
  17: "Brücke anschrauben|Attach bridge|固定连接桥",
  45: "Durch den Gegenlagerbock|Through the bearing block|穿过支座",
  46: "Durch die Motorplatte|Through the motor plate|穿过电机板",
  277: "Distanzstütze unten|Lower post fastening|下端固定",
  278: "Distanzstütze oben|Upper post fastening|上端固定",
  273: "Servostütze befestigen|Fasten servo brace|固定舵机支柱",
  48: "Hintere Platte anschrauben|Secure rear tray|固定后板",
  27: "Leisten und Motorplatte|Braces and motor plate|加强条和电机板",
  37: "Vordere Querbolzen|Front posts|前隔柱",
  40: "Führungsschiene verschrauben|Fasten the battery rail|固定电池导轨|Avvitare la guida|Visser le rail",
  55: "Heckrohrklemmen am Rahmen|Boom clamps to frame|尾管夹座与侧板",
  67: "Rollenhalter am Rahmen|Idler mount to frame|导轮座与侧板",
  248: "Kufenhalter seitlich|Skid mounts from sides|侧装起落架座",
  80: "Deckelschrauben über Kreuz sichern|Secure cover screws in a cross pattern|交叉锁固上盖螺钉|Serrare le viti a croce|Serrer les vis en croix",
  83: "Bordscheibe befestigen|Secure flange|固定挡片",
  20: "Führung · lange Schraube|Guide · long screw|导板 · 长螺钉",
  21: "Führung · kurze Schraube|Guide · short screw|导板 · 短螺钉",
  209: "Nur die Blattbolzen drehen|Turn blade bolts only|仅旋转主桨栓",
  140: "Nur die Heckblattbolzen drehen|Turn tail bolts only|仅旋转尾桨栓",
};
function instruction(n, ids) {
  const id = ids[0],
    t = partTypes[id],
    axis = ids.pass;
  const info = (title, spec = "", care = "", kind = "") => ({
    title: L(title),
    spec: decimal(L(spec)),
    care: L(care),
    kind,
  });
  if (n === 33 && (id === 9 || id === 12))
    return info(id === 9
      ? "Servohalter unten links|Lower left servo mount|左下舵机座|Supporto servo inferiore sinistro|Support inférieur gauche"
      : "Servohalter unten rechts|Lower right servo mount|右下舵机座|Supporto servo inferiore destro|Support inférieur droit",
      L("Schenkel nach aussen|Upright facing out|竖边朝外|Lato verticale all’esterno|Côté vertical vers l’extérieur"));
  if (n === 15 && id === 228)
    return axis === "V"
      ? info("Klemmschraube vorne herausdrehen|Remove front clamp screw|旋出前夹紧螺钉|Estrarre la vite di serraggio anteriore|Retirer la vis de serrage avant", L("Aussenring · schematisch|Outer ring · schematic|外环 · 示意|Anello esterno · schema|Bague extérieure · schéma"))
      : info("Klemmschraube leicht anziehen|Lightly tighten clamp screw|轻拧夹紧螺钉|Serrare leggermente la vite|Serrer légèrement la vis", L("Vordere Klemmung|Front clamp|前夹紧处|Serraggio anteriore|Serrage avant"), threadlocker, "lock");
  if (n === 22 && axis === "C" && id === 142) return info("Sackloch ausrichten|Align the blind hole|对准盲孔|Allineare il foro cieco|Aligner le trou borgne", "20T");
  if (n === 22 && id === 90) return axis === "s"
    ? info("Madenschraube nur ansetzen|Start the set screw loosely|稍旋入紧定螺钉|Avviare il grano senza serrare|Engager la vis sans serrer", "M3 × 4 mm", threadlocker, "lock")
    : info("Madenschraube festziehen|Tighten the set screw|拧紧紧定螺钉|Serrare il grano|Serrer la vis sans tête", "M3 × 4 mm");
  if (n === 22 && axis === "C" && id === 89) return info("Eingriff von Hand prüfen|Check engagement by hand|手动检查啮合|Verificare a mano|Contrôler à la main", L("Anschlag in beide Richtungen|Stops in both directions|双向止挡|Battuta in entrambi i sensi|Butée dans les deux sens"));
  if (n === 24 && axis === "C") {
    if (id === 151) return info("Erstes Lager auf die Schraube schieben|Slide first bearing onto screw|将第一个轴承套上螺钉|Inserisci il primo cuscinetto|Enfiler le premier roulement","M2 × 10 mm · MR52");
    if (id === 162) return info("Distanzscheibe aufschieben|Slide on spacer|套入垫片|Inserisci il rasamento|Enfiler la cale","0,5 mm");
    if (id === 150) return info("Zweites Lager aufschieben|Slide on second bearing|套上第二个轴承|Inserisci il secondo cuscinetto|Enfiler le second roulement","MR52 · 2 × 5 × 2,5 mm");
    if (id === 154) return info("In den Alu-Sechskant einschrauben|Thread into aluminium hex post|旋入铝六角支柱|Avvita nel distanziale esagonale|Visser dans l’entretoise hexagonale","M2 × 10 mm",threadlocker,"lock");
    if (id === 149) return info("Niederhalter als Einheit ansetzen|Position assembled keeper|装入压带轮总成|Posiziona il pressore assemblato|Positionner le presseur assemblé","#149 · 2 × MR52");
  }
  if (n === 36 && axis === "C" && id === 43) return info("Ritzel bis zum Anschlag absenken|Press pinion down to its stop|将齿轮下压到底|Premere il pignone a battuta|Pousser le pignon en butée","18T");
  if (n === 36 && axis === "C" && id === 45) return info("Ritzel am Anschlag sichern|Secure pinion at the stop|在止挡位置锁紧齿轮|Bloccare il pignone in battuta|Bloquer le pignon en butée","M3 × 4 mm",threadlocker,"lock");
  if (n === 50 && axis === "Y")
    return info("Aufbau des Hauptantriebs|Main drive layout|主传动结构|Componenti della trasmissione|Composition de la transmission","110T · HF1216 · 80T");
  if (n === 55) {
    if (id === 167)
      return info(
        "Sitz am Heckservo prüfen|Check the servo end|检查尾舵机端",
        "Vordere Kugelpfanne · Ø 4,5 mm|Front socket · Ø 4.5 mm|前球扣 · Ø 4.5 mm",
      );
    if (id === 147)
      return info(
        "Führungsclip prüfen|Check the guide clip|检查导向夹",
        "CFK-Stange in der 3,2-mm-Öse|Carbon rod in the 3.2 mm guide|碳杆穿过 3.2 mm 导向孔",
      );
    if (id === 168)
      return info(
        "Sitz am Heckhebel prüfen|Check the tail lever end|检查尾摇臂端",
        "Hintere Kugelpfanne · Ø 4,5 mm|Rear socket · Ø 4.5 mm|后球扣 · Ø 4.5 mm",
      );
    return info(
      "Gesamten Stellweg prüfen|Check full travel|检查全行程",
      "Motor getrennt · FBL-Setup|Motor disconnected · FBL setup|断开电机 · 飞控设置",
    );
  }
  if (n === 38 && id === 15)
    return info(
      "Nickservo-Einheit aufsetzen|Seat elevator assembly|放入升降舵机组件",
      "#15 + #16 + #263",
      "Beide Rollservos bereits verschraubt|Both aileron servos secured|先固定两只横滚舵机",
    );
  if (n === 38 && id === 16)
    return info(
      "Brücke auf den Träger setzen|Position bridge on bracket|放好桥板",
      "#16 → #15",
    );
  if (n === 38 && id === 263 && axis === "z")
    return info(
      "Nickservo am losen Träger|Fit servo to loose bracket|在独立支架上装舵机",
      "#263 → #15",
    );
  if (n === 37 && axis === "C")
    return info(
      "Beide Hebel auf 90° prüfen|Check both horns at 90°|检查两侧舵臂90°",
      "Servomitte · 90° zum Gestänge|Servo neutral · 90° to linkage|舵机中位 · 与连杆成90°",
      "Hilfslinien zeigen die Gestängerichtung|Dashed lines show linkage direction|虚线表示连杆方向",
    );
  if (n === 37 && axis === "x")
    return info(
      id === 266
        ? "Hebel links aufsetzen|Fit left horn|安装左舵臂"
        : "Hebel rechts aufsetzen|Fit right horn|安装右舵臂",
      "#" + id + " · 13 mm",
      "Servomitte · 90° zum Gestänge|Servo neutral · 90° to linkage|舵机中位 · 与连杆成90°",
      "caution",
    );
  if (n === 37 && axis === "H" && [266, 269].includes(id))
    return info(
      id === 266
        ? "Hebel links sichern|Secure left horn|固定左舵臂"
        : "Hebel rechts sichern|Secure right horn|固定右舵臂",
      "1 × M2 × 4 mm *",
      threadlocker,
      "lock",
    );
  if (n === 39 && id === 34)
    return info(
      "Heckaufnahme von unten anlegen|Offer boom mount from below|从下方装尾管夹组件",
      "#34 + #49 + #50",
      "Ohne Seitenplatten und Heckservo|Keep panels and tail servo off|暂不装侧板及尾舵机",
    );
  if (n === 43 && id === 173)
    return info(
      "Platte #173 seitlich ansetzen|Fit panel #173 from the side|从侧面装入 #173",
      "CFK · #173",
      "Vorher #48 und #62 prüfen|Check #48 and #62 first|先检查 #48 和 #62",
      "caution",
    );
  if (n === 37 && axis === "H")
    return info(
      id === 24
        ? "Rollservo links befestigen|Secure left aileron servo|固定左横滚舵机"
        : "Rollservo rechts befestigen|Secure right aileron servo|固定右横滚舵机",
      "4 × M2 × 4 mm *",
      threadlocker,
      "lock",
    );
  if (n === 41 && id === 86 && axis === "C")
    return info(
      "M2-Mutter aufschrauben|Thread on M2 nut|旋入 M2 螺母",
      "1 × M2 * · 13.5 mm",
      "Kugelbolzen gegenhalten|Hold the ball stud|固定球头螺栓",
    );
  if ((n === 31 || n === 41) && t === 43) {
    if (axis === "C")
      return info(
        "M2-Mutter hinten aufschrauben|Fit M2 nut on reverse|背面装M2螺母",
        ids.length + " × M2 *",
        "Kugelbolzen gegenhalten · Gewindeeingriff prüfen|Hold stud still · check thread engagement|固定球头螺栓，检查螺纹啮合",
      );
    return info(
      id === 267
        ? "Roll links / rechts|Left / right aileron|左右横滚"
        : id === 258
          ? "Nick · Kugel einsetzen|Elevator · fit ball|升降 · 安装球头"
          : "Aussenloch · Kugel einsetzen|Outer hole · fit ball|外孔 · 安装球头",
      (n === 31 ? L("Standard 13|Standard 13|标准 13") : "13.5") +
        " mm · " +
        ids.length +
        " × M2 × 4.5 mm",
      n === 31
        ? "Vorläufig ca. 12,5–15 mm · alle drei gleich|Approx. 12.5–15 mm, provisional · match all three|暂定约12.5–15毫米 · 三个相同"
        : "Servoachse bis Kugelmitte|Shaft centre to ball centre|轴心到球心",
    );
  }
  if (n === 12 && id === 242)
    return info(
      "Aluarme ansetzen|Position aluminium arms|装上铝臂",
      "A · #242 / B · #241",
      "Ausfräsung zum Zentralstück · glatte Seite zum Blatt|Recess towards hub · flat side towards blade|铣槽朝中央轮毂 · 平面朝桨叶",
      "caution",
    );
  if (n === 12 && id === 185)
    return info(
      "Sechskanthülsen einsetzen|Seat hex standoffs|安装六角套筒",
      "2 × M2.5 · 13.95 mm",
      "Kurzer Ansatz zum Aluarm|Short spigot towards arm|短凸台朝向铝臂",
    );
  if (n === 13 && id === 212)
    return info(
      "Distanzhülse zwischen den Lagern|Spacer between bearings|轴承间隔套|Distanziale tra i cuscinetti|Entretoise entre les roulements",
      "Ø 3 / 4.5 × 1 mm",
      "Hülse nicht verlieren|Do not lose the spacer|勿遗失隔套|Non perdere il distanziale|Ne pas perdre l’entretoise",
      "caution",
    );
  if (n === 14 && id === 214)
    return info("Schraube durch den Hebel stecken|Insert the screw through the arm|螺钉穿过随动臂|Inserire la vite nella leva|Passer la vis dans le bras",
      "2 × M3 × 18 mm");
  if (n === 14 && id === 189)
    return info("Passscheibe auf die Schraube schieben|Slide the shim onto the screw|将垫片套在螺钉上|Infilare il rasamento sulla vite|Enfiler la rondelle sur la vis",
      "2 × Ø 3 / 5.5 × 0.15 mm", "Passscheiben nicht verlieren|Do not lose the shims|勿遗失垫片|Non perdere i rasamenti|Ne pas perdre les rondelles", "caution");
  if (n === 14 && id === 190)
    return info("Mitnehmer am Zentralstück anschrauben|Fit the drivers to the hub|将随动臂装到中心座|Avvitare i trascinatori al mozzo|Visser les entraîneurs sur le moyeu",
      "2 × M3 × 18 mm", threadlocker, "lock");
  if (n === 13 && axis === "V")
    return info(
      "Gelenkschraube sichern · 2×|Secure pivot screw · 2×|锁固关节螺钉 · 2×",
      "1 × M2 × 10 mm / " + L("Mitnehmer|driver|随动臂"),
      threadlocker,
      "lock",
    );
  if (n === 17 && id === 113)
    return info(
      "Mitnehmerstifte eindrehen|Thread in both drive pins|旋入两枚拨销",
      "2 × M2.5 · 6.8 mm",
      "Glatte Enden zueinander|Smooth tips face one another|光滑端相对",
    );
  if (n === 24 && axis === "V")
    return info(
      "Achsschraube herausdrehen|Remove axle screw|旋出轴螺钉",
      "M2 × 20 mm",
      "Rolle zusammenhalten|Keep roller assembled|保持导轮整体",
    );
  if (n === 30 && axis === "V")
    return info(
      id === 69
        ? "Erste Achsschraube sichern|Secure first axle screw|锁固第一颗轴螺钉"
        : "Zweite Achsschraube sichern|Secure second axle screw|锁固第二颗轴螺钉",
      "1 × M2 × 16 mm",
      threadlocker,
      "lock",
    );
  if (n === 26 && axis === "G")
    return info(
      "Gegenplatte anlegen|Fit opposite plate|装对侧板",
      "1 × " + L("Stützplatte *|support plate *|支撑片 *"),
      kitCheck,
      "caution",
    );
  if (n === 26 && axis === "J")
    return info(
      "Gegenplatte verschrauben|Secure opposite plate|固定对侧板",
      "2 × M2.5 *",
      "Länge am Kit prüfen|Check length on kit|实物核实长度",
      "caution",
    );
  if (n === 26 && id === 147 && axis === "H")
    return info(
      "Gestängeführung festziehen|Tighten pushrod guide|拧紧导向座",
      "M2 × 12 mm * · " + L("Vorschlag|estimate|建议值"),
      "Ø 2,1 / 1,6 mm · Länge am Kit prüfen|Ø 2.1 / 1.6 mm · verify length|Ø 2.1 / 1.6 mm · 核实长度",
      "caution",
    );
  if (n === 41) {
    const micro = id === 174;
    if (axis === "C" && id !== 86)
      return info(
        "Neutralstellung prüfen|Check neutral|检查中位",
        "90° " + L("zum Heckrohr|to the boom|相对尾管"),
        "Parallel zur Hauptrotorwelle|Parallel to main shaft|平行于主轴",
      );
    if (axis === "Z" || axis === "P")
      return info(
        "Hebel aufsetzen|Fit horn|安装舵臂",
        "90° · " + (micro ? "Micro *" : "Mini"),
        "Heckservo vorher zentrieren|Centre servo first|先回中",
      );
    if (micro)
      return info(
        {
          K: "Kugel einsetzen|Fit ball|安装球头",
          W: "Mutter ansetzen|Fit nut|装螺母",
          H: "Hebelschraube einsetzen|Install centre screw|装中心螺钉",
        }[axis],
        "Micro · " +
          (axis === "H"
            ? "M2 × 4 mm *"
            : axis === "W"
              ? "M2 * · 13.5 mm *"
              : "13.5 mm * · M2 × 4.5 mm *"),
        kitCheck,
        "caution",
      );
  }
  if (n === 47) {
    const source = "TRON 7 Elite";
    if (axis === "C" && id === 249)
      return info(
        "Knopf ziehen und Träger einschieben|Pull knob and insert tray|拉出旋钮并插入托板",
        source,
      );
    if (axis === "C" && id === 84 && ids.includes(249))
      return info(
        "Einrasten und Zugprobe|Engage and pull-test|锁止并轻拉检查",
        source,
      );
    return info(
      ...{
        P: [
          "Raststück rechts anlegen|Fit right-side catch|安装右侧锁座",
          "1 × " + L("Raststück *|catch *|锁座 *"),
          kitCheck,
          "caution",
        ],
        H: [
          "Raststück verschrauben|Secure catch|锁紧锁座",
          "2 × " + L("Senkschraube *|countersunk screw *|沉头螺钉 *"),
          kitCheck,
          "caution",
        ],
        C: [
          "Gehäuse rechts einsetzen|Fit right-side housing|装入右侧锁体",
          source,
        ],
        K: [
          "Federscheibe innen auflegen|Fit spring washer inside|内侧装弹垫",
          source,
        ],
        W: [
          "Mutter innen sichern|Secure inner nut|固定内侧螺母",
          source,
          "Elite · Loctite 243",
          "lock",
        ],
        G: [
          "Deckelschraube herausdrehen|Remove cap screw|拧出盖螺钉|Svitare la vite del coperchio|Dévisser la vis du capuchon",
          source,
        ],
        J: [
          "Deckelschraube sichern|Secure centre screw|锁紧中心螺钉",
          "M2.5 · " + L("Länge am Kit prüfen|Check length on kit|核实长度"),
          "Elite · Loctite 243",
          "lock",
        ],
      }[axis],
    );
  }
  if (n === 56 && id === 29)
    return info(
      "Motorhalter beidseitig festziehen|Tighten both sides of mount|锁紧电机座两侧",
      "4 × " + screwName(t),
      "Erst nach Einstellen des Flankenspiels|Only after adjusting backlash|先调整齿隙",
      "caution",
    );
  if (n === 53)
    return axis === "C"
      ? info("Regler befestigen|Secure the ESC|固定电调|Fissare il regolatore|Fixer le contrôleur","1 × Sicherungsband|1 × safety strap|1 × 绑带|1 × fascetta di sicurezza|1 × sangle de sécurité")
      : info("Regler ausrichten|Align the ESC|对准电调|Allineare il regolatore|Aligner le contrôleur","80 A · XT60 · U / V / W");
  if (n === 16 && axis === "L") return LinkBench.instruction(id);
  if (n === 16 && id === 191)
    return info(
      "Mitnehmer aufclipsen|Clip on drivers|扣上随动臂",
      "2 × Ø 4.5 mm",
    );
  if (n === 16 && id === 227)
    return info(
      "Pitchgestänge aufclipsen|Snap pitch links onto balls|扣上变距连杆",
      "2 × Ø 4.5 mm",
      "Servogestänge erst auf Seite 52|Fit servo links on page 52|第52页装舵机连杆",
    );
  if (
    (n === 10 && (id === 182 || axis === "Q")) ||
    (n === 19 && (id === 125 || axis === "Q"))
  ) {
    const main = n === 10;
    return info(
      axis === "Q"
        ? "Einbaurichtung im Schnitt prüfen|Check orientation in section|剖视检查安装方向"
        : main
          ? "Drucklager F5-10M ausrichten|Orient F5-10M thrust bearing|确认 F5-10M 推力轴承方向"
          : "Drucklager F3-6M ausrichten|Orient F3-6M thrust bearing|确认 F3-6M 推力轴承方向",
      main
        ? "Grösserer Innen-Ø 5.2 mm zum Zentralstück|Larger bore 5.2 mm towards head block|大内径 5.2 mm 朝中心座"
        : "Grösserer Innen-Ø 3.2 mm zur Hecknabe|Larger bore 3.2 mm towards tail hub|大内径 3.2 mm 朝尾桨毂",
      main
        ? "Kleinerer Innen-Ø 5,0 mm zum Blatt|Smaller bore 5.0 mm towards blade|小内径 5.0 mm 朝桨叶"
        : "Kleinerer Innen-Ø 3,0 mm zum Heckblatt|Smaller bore 3.0 mm towards tail blade|小内径 3.0 mm 朝尾桨叶",
      "caution",
    );
  }
  if (n === 24 && axis === "Q")
    return info(
      "Abstand am Niederhalter prüfen|Check keeper clearance|检查压带轴承间隙",
      "2 × MR52 · 2 × 5 × 2.5 mm",
      "Von hinten prüfen · kein Kontakt zum Riemen|Rear view · no contact with belt|从后方检查 · 轴承不接触皮带",
      "caution",
    );
  if (axis === "Q" && [9, 15, 18, 35, 50].includes(n))
    return info(
      "Sitz und Freigang prüfen|Check seating and clearance|检查就位和间隙",
      {
        9: "Ø 5 × 63 mm",
        15: "6705ZZ + GE8C",
        18: "Ø 4 → 3 mm",
        35: "5 × 11 × 4 mm",
        50: "110T + 80T",
      }[n],
    );
  if (axis === "Q")
    return info(
      "Schnitt und Sitz prüfen|Inspect seating in section|剖视检查就位",
      {
        9: "Ø 5 × 63 mm",
        15: "6705ZZ + GE8C",
        17: "2 × 694ZZ",
        18: "Ø 4 → 3 mm",
        30: "4 × MR62 · 2 × 3.5 mm",
        32: "4 × MR148",
        35: "5 × 11 × 4 mm",
        48: "HF1216 · Ø 12 mm",
        50: "110T + 80T",
      }[n],
    );
  if (n === 40) {
    if (axis === "K")
      return info(
        "Klemmplatten hinterlegen|Fit backing plates|放置夹板",
        "2 × Zweilochplatte · innen *|2 × two-hole plate · inside *|2 × 双孔板 · 内侧 *",
        "Bohrungen zu den Laschen ausrichten|Align with ear holes|与舵耳孔对齐",
      );
    if (axis === "W")
      return info(
        "Erste Lasche befestigen|Fasten first ear|固定第一个舵耳|Fissare la prima linguetta|Fixer la première patte",
        "2 × Schraube mit Scheibe *|2 × screw with washer *|2 × 螺钉和垫圈 *|2 × vite con rondella *|2 × vis avec rondelle *",
        "Je eine pro Schraube|One per screw|每颗螺钉一片",
      );
    if (axis === "H")
      return info(
        "Zweite Lasche befestigen|Fasten second ear|固定第二个舵耳|Fissare la seconda linguetta|Fixer la seconde patte",
        "2 × Schraube mit Scheibe *|2 × screw with washer *|2 × 螺钉和垫圈 *|2 × vite con rondella *|2 × vis avec rondelle *",
        "Länge, Gewinde und Sicherung prüfen|Verify length, thread and locking|核实长度、螺纹及防松方式",
        "caution",
      );
    return info(
      "Heckservo von innen einsetzen|Insert servo from inside|从内侧装入尾舵机",
      id === 174 ? "Micro · 12 mm · #173" : "Mini · 15 mm · #84",
      id === 174
        ? "Lochversatz im CAD ca. 0,4 mm · Sitz prüfen|CAD holes offset by approx. 0.4 mm · check fit|模型孔位偏差约 0.4 mm · 核对配合"
        : "",
      id === 174 ? "caution" : "",
    );
  }
  if (n === 26) {
    if (axis === "H")
      return info(
        "Beide Schrauben durch die lose Finne|Pass both screws through the loose fin|将两颗螺钉穿过垂尾",
        "2 × M2.5 × 6 mm *",
        "Köpfe aussen · Länge am Kit prüfen|Heads outside · verify length on kit|螺钉头向外 · 核实长度",
        "caution",
      );
    if (id === 164)
      return info(
        "CFK-Plättchen aufschieben|Slide on the carbon shim|套上碳板",
        "#164 · 18 × 7 × 1.6 mm",
        "Auf beide Schrauben bis zur Finne|Slide over both screws, flush to fin|沿两颗螺钉推至贴紧垂尾",
      );
    if (id === 165)
      return info(
        "Stützplättchen aufschieben|Slide on the support plate|套上支撑片",
        "#165 · 18 × 7 mm",
        "Bündig auf #164 · Profil zum Rohr|Flush to #164 · profile towards boom|贴紧 #164 · 型面朝尾管",
      );
    if (axis === "C" && id === 166)
      return info(
        "Finne als Einheit ansetzen|Fit the fin assembly|整体安装垂尾",
        "#166 + #164 + #165",
        threadlocker,
        "lock",
      );
    if (axis === "F" || axis === "f")
      return info(
        axis === "F"
          ? "Vordere Schraube eindrehen|Turn the front screw|拧入前螺钉"
          : "Hintere Schraube eindrehen|Turn the rear screw|拧入后螺钉",
        "M2.5 × 6 mm *",
        axis === "F"
          ? "Paket bündig halten|Keep stack flush|保持贴合"
          : "Beide gleichmässig festziehen|Tighten both evenly|均匀拧紧两颗螺钉",
      );
  }
  if (axis === "H") {
    if (n === 52 && id === 240)
      return info(
        "Querbolzen von vorn einsetzen|Insert cross bolt from front|从正面穿入横栓",
        "1 × M3 *",
        kitCheck,
        "caution",
      );
    const [count, size] = addedScrews[id];
    const label =
      passLabels[id] ||
      ([266, 268, 269].includes(id)
        ? passLabels[172]
        : id === 271
          ? "Mittelplatte seitlich|Centre plate sides|中板侧面"
          : "Servolaschen verschrauben|Fasten mounting tabs|固定舵机耳");
    return info(label, count + " × " + size + " mm *", threadlocker, "lock");
  }
  if (n === 21 && axis !== "C" && ids.length < 4)
    return info(
      ...{
        92: ["Erstes Lager|First bearing|第一颗轴承", "MR85 · 5 × 8 × 2 mm"],
        94: ["Distanzhülse|Spacer sleeve|隔套", "5 × 6.2 × 2 mm"],
        95: ["Zweites Lager|Second bearing|第二颗轴承", "MR85 · 5 × 8 × 2 mm"],
        91: ["Schiebehülse|Sliding sleeve|滑动套筒", "#91"],
        96: ["Pitchplatte|Pitch plate|变距板", "#96"],
        102: ["Beide Anlenkungen|Both links|两侧连杆", "2 × Ø 4.5 mm"],
        103: ["Gelenkstifte|Pivot pins|铰接销", "2 × Ø 2 / 3 × 8.5 mm"],
        104: ["E-Ringe|E-clips|卡簧", "2 × 0.25 mm"],
      }[id],
    );
  if (n === 21) {
    if (id === 91)
      return info(
        "Schieber gedreht aufschieben|Slide on with sockets turned|旋转滑套后套入",
        "2 × MR85 · 5 × 8 × 2 mm",
      );
    if (id === 102)
      return info(
        "Zurückdrehen und aufclipsen|Turn back and snap on|转回扣合",
        "2 × Ø 4.5 mm",
        "Kugelflächen frei halten|Keep balls clean|保持球面清洁",
      );
    return info(
      "Stifte und E-Ringe prüfen|Check pins and E-clips|检查销及卡簧",
      "2 × Ø 2 / 3 × 8.5 mm · 2 × E 0.25 mm",
    );
  }
  if (n === 22 && id === 142)
    return info(
      "Riemenrad ohne Riemen einsetzen|Fit pulley without belt|先装带轮，不装皮带",
      "20T · Shim 4 × 7 × 0.15 mm",
      "Riemen erst auf Seite 24|Fit belt on page 24|第24页再装皮带",
    );
  if (n === 24 && id === 142)
    return info(
      "Riemen auf das 20T-Rad legen|Seat belt on the 20T pulley|将皮带套上20齿带轮",
      "Zwischen den Bordscheiben|Between the flanges|位于两挡边之间",
      "Zahneingriff vor Einbau der Rolle prüfen|Check tooth engagement before fitting roller|装导轮前检查齿形啮合",
      "caution",
    );
  if (n === 22 && id === 112)
    return info(
      "Gabel in die Ringnut schwenken|Swing fork into groove|拨叉转入环槽",
      "2 × Ø 1.98 / 3.5 × 6.8 mm",
    );
  if (n === 36 && id === 44)
    return info(
      "Ritzel lose aufschieben|Slide pinion on loosely|松套齿轮|Infilare senza serrare|Enfiler sans serrer",
      "18T · Ø 5 mm",
    );
  if (n === 56 && id === 28)
    return info(
      "Flankenspiel einstellen|Set backlash|调整齿隙|Regolare il gioco|Régler le jeu",
      "18T / 110T · 6.11 : 1",
    );
  if (n === 56 && id === 78)
    return info(
      "Zahneingriff prüfen|Check gear mesh|检查啮合|Verificare l’ingranamento|Vérifier l’engrènement",
      "18T / 110T · 360°",
    );
  if (n === 36 && id === 28)
    return info("Motor ausrichten|Align motor|对准电机", "3220 · Ø 25 mm");
  if (n === 52 && id === 177)
    return info(
      "Kopf mit Hauptwelle einsetzen|Insert head and main shaft|插入旋翼头及主轴",
      "Ø 8 mm",
      "Riemen noch lose lassen|Keep belt slack|暂不张紧皮带",
    );
  if (n === 52 && id === 19)
    return info(
      "Taumelscheibenführung anlegen|Seat swashplate guide|放置十字盘导板",
      "#19 → #16",
    );
  if (n === 52 && id === 167)
    return info(
      "Vordere Pfanne aufclipsen|Connect front socket|扣上前球扣",
      tailId() === 174 ? "Micro *" : "Mini · X15",
    );
  if (n === 52 && id === 259)
    return info(
      "Servogestänge einclipsen|Connect servo links|扣上舵机连杆",
      "1 × " + screwName(134),
      threadlocker,
    );
  if (n === 30 && id !== 69) {
    if (axis === "Y" && id === 254)
      return info(
        "Obere Lager einsetzen|Fit upper bearings|装入上轴承",
        "2 × MR62 · 2 × 6 × 2.5 mm",
      );
    const op = {
      252: [
        "Hülsen von unten einsetzen|Fit sleeves from below|从下方装入套筒",
        "2 × Ø 2 / 3.2 × 3.5 mm *",
      ],
      255: [
        "Untere Lager einsetzen|Fit lower bearings|装入下轴承",
        "2 × MR62 · 2 × 6 × 2.5 mm *",
      ],
      63: ["Halter bereitlegen|Set out the support|准备支座", "1 × #63"],
      64: [
        "Pro Sitz eine Scheibe|One shim per seat|每座一片垫片",
        "2 × Ø 2 / 3.2 × 0.5 mm",
        "Nennmass 1 mm · prüfen|Nominal 1 mm · verify|标称1毫米 · 核实",
        "caution",
      ],
      253: [
        "Komplette Rollen aufsetzen|Lower both complete rollers|装上两个完整导轮",
        "2 × (2 MR62 + 1 " + L("Hülse|sleeve|套筒") + ")",
      ],
      66: ["Brücke auflegen|Seat upper brace|放置上桥板", "1 × #66"],
    }[id];
    if (op) return info(...op);
  }
  if (n === 51)
    return info(
      ...{
        87: [
          "Schlaufe vorziehen, Rohr einschieben|Feed loop, slide in boom|拉出带环并插管",
          "2 × M3 × 15 mm · " + L("lose|loose|松装"),
        ],
        252: [
          "Zwischen den Rollen hindurch|Pass between the rollers|穿过两导轮之间",
          "2 × Ø 9 mm",
        ],
        146: [
          "Riemenlauf von Hand prüfen|Check the belt by hand|手动检查皮带",
          "90° · " +
            L(
              "Orange links, hinten unten|Orange on left, low at tail|橙色带段前左后下",
            ),
        ],
        89: [
          "Drehrichtung der Hecknabe prüfen|Check tail hub rotation|检查尾毂转向",
          "↺ " + L("Gegen den Uhrzeigersinn|Counterclockwise|逆时针"),
        ],
      }[id],
    );
  if (n === 52) {
    const op = {
      71: [
        "Antrieb einschieben, Riemen anheben|Insert drive, raise belt|插入传动组，提起皮带",
        "110T / 80T",
      ],
      81: [
        "Stoppmutter hinten einsetzen|Seat rear locknut|背面装入锁紧螺母",
        "1 × M3 *",
        kitCheck,
        "caution",
      ],
      146: [
        "Rohr ausrichten und Riemen spannen|Align boom and tension belt|对齐尾管并张紧皮带",
        "2 × M3 × 15 mm · " + L("noch lose|still loose|仍松装"),
      ],
      142: [
        "Spur und Spannung erneut prüfen|Recheck tracking and tension|复查带路和张力",
        L("Kein Klemmen oder Auflaufen|No binding or climbing|无卡滞或爬边"),
      ],
    }[id];
    if (op) return info(...op);
  }
  if ((n === 42 || n === 45) && id === 176)
    return info(axis === "V"
      ? "Madenschraube in den Haubenhalter drehen|Thread stud into canopy post|将紧定螺钉旋入头罩柱|Avvita il grano nel supporto|Visser la vis sans tête dans le support"
      : "Haubenhalter in den Querbolzen schrauben|Screw post into spacer|将头罩柱旋入横柱|Avvita il supporto nel distanziale|Visser le support dans l’entretoise",
      axis === "V" ? "M3 × 12 mm" : "#176 + M3 × 12 mm",threadlocker,"lock");
  if ([42, 43, 44, 45].includes(n)) {
    const op = {
      39: [
        "Akkuschiene innen anlegen|Position rail inside|导轨放内侧",
        "#39",
      ],
      32: [
        "Reglerauflage einsetzen|Seat ESC tray|装电调板",
        "2 × " + L("Querbolzen|posts|横柱"),
      ],
      279: [
        "Querbolzen innen anlegen|Fit inner cross post|内放横柱",
        "1 × 48 mm",
      ],
      63: [
        "Rollenhalter als Einheit|Complete idler assembly|完整导轮组件",
        "2 × Ø 9 mm · 4 × MR62",
      ],
      256: [
        "Haubenhalter ansetzen|Fit canopy bracket|安装头罩座",
        "#256 + #175 + M3 × 6",
      ],
      28: [
        "Motorgruppe von innen|Fit motor unit inside|从内侧装电机组",
        "3220 · 18T · Ø 25 mm",
      ],
      25: [
        "Verstärkung aussen auflegen|Place brace outside|外侧放加强条",
        "1 × #25",
      ],
      84: ["Zweite Seite ansetzen|Fit second panel|合拢第二侧板", "#84 · CFK"],
    }[id];
    if (op) return info(...op);
  }
  if (axis === "C" && [57, 59].includes(n))
    return info(
      "Blattwurzeln einschieben|Insert blade roots|插入桨根",
      n === 57 ? "2 × 5 mm" : "2 × 3 mm",
    );
  if (n === 24 && axis === "P")
    return info(
      "Heckrolle bereitlegen|Prepare tail idler|准备尾导轮",
      "1 × Ø 9 mm",
    );
  if (n === 24 && id === 157)
    return info(
      "Erstes Lager einsetzen|Seat first bearing|装第一只轴承",
      "1 × MR62 · 2 × 6 × 2.5 mm",
    );
  if (n === 24 && id === 158)
    return info(
      "Innenhülse zentrieren|Centre inner sleeve|对正内套",
      "1 × Ø 2 / 3.2 × 3.5 mm",
    );
  if (n === 24 && id === 159)
    return info(
      "Zweites Lager einsetzen|Seat second bearing|装第二只轴承",
      "1 × MR62 · 2 × 6 × 2.5 mm",
    );
  if (n === 24 && id === 160)
    return info(
      "Aussenhülsen anlegen|Position outer spacers|放置两侧外套",
      "2 × Ø 2 / 3.5 × 3.75 mm",
    );
  if (n === 24 && id === 156)
    return info(
      "Führungsrolle von oben|Lower guide roller into case|从上装导轮",
      "2 × MR62 · 2 × 6 × 2.5 mm",
      "Oberer Riemenstrang unter der Rolle|Upper run beneath the roller|上侧皮带从导轮下方通过",
      "caution",
    );
  if (n === 22 && id === 148)
    return info(
      "Deckel aufsetzen|Fit cover|装盖板|Posiziona il coperchio|Poser le couvercle",
      "#148",
    );
  if (n === 17 && [109, 110].includes(id) && axis !== "Q")
    return info(
      id === 109
        ? "Von innen zur Nabe|From inside towards hub|从内部朝向桨毂"
        : "Von aussen an der Finne|From outside on fin side|垂尾侧从外装入",
      "694ZZ · 4 × 11 × 4 mm",
      id === 109
        ? "Durch die offene Mitte absenken|Lower through open centre|从中间开口放入"
        : "",
    );
  if (n === 25) {
    if (axis === "E" || id === 169 && axis === "d" || id === 171 && axis === "D") {
      const end = id === 169 ? L("Vorne · Servo|Front · servo|前端 · 舵机|Davanti · servo|Avant · servo") : L("Hinten · Heckrotor|Rear · tail rotor|后端 · 尾旋翼|Dietro · rotore|Arrière · rotor");
      return axis === "E" ? info(end + " · " + L("innen verkleben|apply epoxy inside|内壁涂胶|incollare l’interno|encoller l’intérieur"), L("2K-Epoxidharz · gold|Two-part epoxy · gold|双组分环氧胶 · 金色|Epossidica · oro|Époxy · or"))
        : info(end + " · " + L("Rohr einsetzen|seat tube|插入碳管|inserire il tubo|insérer le tube"),"Ø 2 × 3 mm");
    }
    if (axis === "C")
      return info(
        "Endstücke trocken prüfen|Dry fit end fittings|试装端头",
        "2 × Ø 3.8 × 32 mm",
        "Hülse mit Gewindeansatz|Sleeve with threaded end|带螺纹端套",
      );
    if (axis === "L")
      return info(
        "Beide Enden fixieren|Restrain both ends|固定两端",
        "Gegen Verschieben sichern|Prevent axial movement|防止轴向移动",
        "Vollständig aushärten lassen|Allow full cure|等待完全固化",
        "caution",
      );
    return info(
      ids.includes(167)
        ? "Beide Kugelpfannen aufdrehen|Thread on both ball links|旋入两端球头扣"
        : "Hintere Pfanne aufdrehen|Thread on rear socket|旋入后球头扣",
      ids.includes(167)
        ? "Mini · CAD ≈ 502.5 mm Mitte–Mitte|Mini · CAD ≈ 502.5 mm centre to centre|Mini · 模型中心距约 502.5 mm"
        : "Micro · Vorderen Anschluss prüfen|Micro · verify front linkage|Micro · 核对前连接",
      "Erst nach Aushärtung · kein Loctite|After full cure · no threadlocker|完全固化后安装 · 不用螺纹胶",
      "factory",
    );
  }
  if (n === 26) {
    if (id === 147)
      return info(
        "Schwarze Führung aufschieben|Slide on black guide|套上黑色导向座",
        "CAD ≈ 249 mm ab vorderem Rohrende|CAD ≈ 249 mm from front end|模型距管前端约249 mm",
        "Schlitz schräg nach unten|Slot angled down|开口斜向下",
      );
    if (id === 146)
      return info(
        "Heckeinheit ins Rohr schieben|Insert tail unit into boom|将尾总成插入尾管",
        "Riemen vorher durchführen|Route belt first|先穿皮带",
      );
    if (ids.includes(170))
      return info(
        "Gestänge seitlich einklipsen|Snap pushrod in sideways|侧向卡入推杆",
        "CFK Ø 3 mm · Führung Ø 3.2 mm",
        "Pfannen bleiben montiert|Leave sockets fitted|保留球头扣",
      );
    if (id === 168)
      return info(
        "Hintere Pfanne aufclipsen|Clip on rear socket|扣上后球头",
        "Kugel Ø 4.5 mm|Ball Ø 4.5 mm|球头 Ø 4.5 mm",
        "Vorne noch frei lassen|Keep front end free|前端暂不连接",
      );
  }
  if ([11, 20].includes(n) && [198, 128].includes(id))
    return info(
      "Beide Muttern sichern|Secure both nuts|固定两螺母",
      "2 × " + part(t),
      dryCheck,
    );
  if ([210, 141, 217].includes(id))
    return info(
      "Mutter in die Fräsung setzen|Seat nut in hex pocket|将锁母放入六角槽",
      (id === 217 ? 1 : 2) + " × " + part(t),
      dryCheck,
    );
  if (axis === "B") {
    const size =
      t === 43
        ? "M2 × 4.5 mm"
        : t === 124
          ? "Ø 4.5 × 29.5 mm"
          : "Ø 4.5 mm · " + L("Schaft|Shank|杆") + " Ø 2.5 × 3 mm";
    return info(
      part(t),
      ids.length + " × " + size,
      t === 43
        ? "Loctite 243 nur am Metallhebel|Loctite 243 on metal horns only|Loctite 243 仅用于金属舵臂"
        : threadlocker,
      t === 43 ? "caution" : "lock",
    );
  }
  if (!screwTypes.includes(t) || !["S", "s", "C", "M"].includes(axis))
    return null;
  const count =
    {
      186: 2,
      187: 2,
      214: 2,
      36: 4,
      47: 4,
      45: 2,
      46: 2,
      273: 4,
      248: 4,
      80: 4,
      83: 4,
      209: 2,
      140: 2,
    }[id] || ids.length;
  let name = operations[id === 13 ? 10 : id],
    spec = count + " × " + screwName(t),
    care = threadlocker,
    kind = "lock";
  if (count > ids.length || axis === "M") spec += " *";


  if (n === 39 && (id === 48 || id === 62))
    name =
      (id === 48 ? "#48 · " : "#62 · ") +
      "FBL-Platte von unten|" +
      (id === 48 ? "#48 · " : "#62 · ") +
      "FBL tray from below|" +
      (id === 48 ? "#48 · " : "#62 · ") +
      "从下方固定飞控板";
  if (id === 29)
    return info(
      "Motorhalter lose ansetzen|Start mount screws loosely|预装电机座",
      spec,
      "Loctite 243 · Erst auf Seite 56 festziehen|Loctite 243 · Tighten on page 56|Loctite 243 · 第56页再拧紧|Loctite 243 · Serrare a pagina 56|Loctite 243 · Serrer à la page 56",
      "lock",
    );
  if (id === 27)
    name = "Leiste an Servoplattform|Brace to platform|加强条与平台";
  if (id === 58 && n === 52)
    name =
      "Zug halten und vordere Klemme festziehen|Keep pulling and tighten front clamp|保持拉力并拧紧前夹座";
  if (id === 57 && n === 52)
    name = "Hintere Klemme festziehen|Tighten rear clamp|拧紧后夹座";
  if ([218, 209, 140].includes(id)) {
    care = dryCheck;
    kind = "factory";
  }
  if (id === 218) {
    spec += " · CAD 17 mm ⚠";
    care = L(dryCheck) + " · " + L(pendingCheck);
    kind = "caution";
  }
  if (t === 18) {
    spec += " · CAD 7.5 mm ⚠";
    care = threadlocker;
  }
  if (id === 57 && n === 29) {
    care =
      L(
        "Noch kein Loctite · erst auf Seite |No Loctite yet · wait for page |暂不用螺纹胶 · 见第",
      ) + 52;
    kind = "caution";
  }
  if (id === 40) {
    care = "Loctite für POM-Gewinde|Loctite suitable for POM threads|适用于 POM 螺纹的 Loctite|Loctite per filetti in POM|Loctite adaptée aux filetages POM";
    kind = "lock";
  }
  return info(name, spec, care, kind);
}
function workshopRow(n, ids) {
  const a = instruction(n, ids);
  if (!a) return summary(ids);
  return (
    a.title +
    "<em>" +
    a.spec +
    "</em>" +
    (a.care ? '<em class="' + a.kind + '">' + a.care + "</em>" : "")
  );
}

const fixingKey =
  "* Gespiegelte oder ergänzte Befestigungen. Masse bei Zeichnungsbeispielen am Kit prüfen. Blau markiert Loctite 243. Nur auf das Metallgewinde auftragen. Lager und Kugeln frei halten.|* Mirrored or added hardware. Verify illustrative dimensions on the kit. Blue indicates Loctite 243. Apply to metal threads only. Keep bearings and balls clean.|* 镜像或补绘紧固件。示意尺寸需实物核对。蓝色表示 Loctite 243。仅涂于金属螺纹，避免接触轴承和球面。";

// Match the Elite task panel. Keep the full workshop text on the sheet,
// with only the current operation and its dimensions in the running view.
function phaseNote(p, k, optional) {
  if (optional) return;
  const notes = {
    53: [
      "Die orange markierte Reglerplatte sitzt vorne am Rahmen. Richte den Regler mittig darüber aus. Der XT60 zeigt zur Nase, die drei Motorleitungen zeigen zum Motor.|Centre the ESC over the orange tray at the front of the frame. The XT60 faces the nose and the three phase leads face the motor.|将电调对准机架前方橙色托板中央。XT60 朝机头，三根相线朝电机。|Centra il regolatore sopra la piastra arancione anteriore. Orienta il connettore XT60 verso il muso e i tre cavi verso il motore.|Centrer le contrôleur au-dessus de la platine orange à l’avant du châssis. Orienter le XT60 vers le nez et les trois fils vers le moteur.",
      "Führe die drei Motorleitungen mittig unter die Platte. Senke den Regler ab und befestige ihn nach Herstellervorgabe. Lege das Sicherungsband um Regler und Platte. Halte die Kühlrippen frei und klemme keine Kabel ein.|Route the three phase leads under the centre of the tray. Lower the ESC and mount it as specified by the manufacturer. Wrap the strap around the ESC and tray. Keep the fins clear and avoid pinching wires.|将三根相线穿过托板下方中央。放下电调并按厂家说明固定。用绑带绕过电调与托板，勿压线或挡住散热片。|Passa i tre cavi motore sotto il centro della piastra. Abbassa il regolatore e fissalo secondo le istruzioni del produttore. Avvolgi la fascetta attorno a regolatore e piastra. Lascia libere le alette e non schiacciare i cavi.|Passer les trois fils moteur sous le centre de la platine. Abaisser le contrôleur et le fixer selon les instructions du fabricant. Entourer la platine et le contrôleur avec la sangle. Dégager les ailettes sans pincer les fils.",
    ],
    25: [
      "Beide Endstücke trocken anpassen. Nur bei bestätigter Klebeausführung 2K-Epoxidharz nach Herstellerangabe verwenden.|Dry fit both ends. Use two-part epoxy per manufacturer instructions only for confirmed bonded fittings.|先试装两端。仅在确认胶接时按厂家要求用环氧胶。|Prova a secco e usa epossidica secondo istruzioni solo per terminali da incollare.|Essayer à sec. Utiliser l’époxy selon la notice uniquement pour les embouts à coller.",
      "Servoseite im Schnitt. Das Harz innen auf die Wand der Hülse auftragen. Die goldene Schicht zeigt die Klebefläche. Aussengewinde frei halten.|Servo end in section. Coat the inner sleeve wall as shown in gold. Keep external threads clean.|舵机端剖面，金色显示内壁涂胶处。外螺纹勿沾胶。|Lato servo in sezione. Applica la resina sulla parete interna dorata. Evita il filetto esterno.|Coupe côté servo. Appliquer sur la paroi intérieure dorée. Garder le filetage propre.",
      "Vorderes Endstück gerade bis zum Sitz auf das CFK-Rohr schieben. Gegen Zurückrutschen halten.|Seat the front fitting squarely on the carbon tube and keep it in place.|将前端套直推到底，防止回弹。|Infila il terminale anteriore fino in sede e trattienilo.|Emmancher l’embout avant à fond et le maintenir.",
      "Jetzt zum Heckrotor wechseln. Auch hier das Harz auf der Innenwand verteilen. Das Gewinde bleibt frei.|Move to the tail rotor end. Coat the inner wall and keep the threads clean.|尾旋翼端同样涂内壁，避开螺纹。|Lato coda. Distribuisci la resina sulla parete interna evitando il filetto.|Côté rotor arrière. Enduire la paroi intérieure sans toucher le filetage.",
      "Hinteres Endstück bis zum Sitz aufschieben. Kontrolliere nochmals beide Enden.|Seat the rear fitting and check both ends again.|后端套推到底并复查两端。|Inserisci il terminale posteriore e verifica entrambi i lati.|Emmancher l’embout arrière et vérifier les deux extrémités.",
      "Eingeschlossene Luft kann die Endstücke herausdrücken. Beide Enden bis zur vollständigen Aushärtung fixieren.|Trapped air can push fittings back. Restrain both ends until fully cured.|困气可能推出端套，固定两端直到完全固化。|L’aria può spingere fuori i terminali. Blocca entrambi fino a completa induritura.|L’air peut repousser les embouts. Maintenir les deux jusqu’au durcissement complet.",
      "Erst nach dem Aushärten beide Kugelpfannen aufdrehen.|Thread both sockets on only after curing.|待固化后再旋入两个球扣。|Avvita gli uniball solo dopo l’indurimento.|Visser les chapes après durcissement."
    ],
    24: [
      "Die Führungsrolle ist bereits montiert. Halte die Rolle mit beiden Distanzhülsen zusammen. Drehe die Achsschraube ganz heraus und hebe das komplette Paket nach oben ab.|Hold the installed roller with both spacers. Remove the axle screw completely, then lift the roller and spacers together.|托住已装导轮及两侧隔套。完全旋出轴螺钉后整组向上取下。|Tieni il rullo montato con entrambi i distanziali. Estrai la vite, poi solleva il gruppo completo.|Maintenir le galet monté avec ses deux entretoises. Retirer la vis d’axe puis soulever l’ensemble.",
      "Riemen zwischen die Bordscheiben legen. Prüfe den Zahneingriff, bevor die Rolle zurückkommt.|Fit the belt between the flanges. Check tooth engagement before refitting the roller.|将皮带放入挡边间，检查齿啮合。|Inserisci la cinghia tra le flange e verifica l’ingranamento.|Placer la courroie entre les flasques et contrôler l’engrènement.",
      "Setze die Rolle von oben über den oberen Riemenstrang. Auf jeder Seite bleibt eine Distanzhülse.|Lower the roller over the upper belt run with a spacer on each side.|从上方放回导轮，两侧各留一隔套。|Riposiziona il rullo sopra la cinghia con un distanziale per lato.|Reposer le galet sur le brin supérieur avec une entretoise de chaque côté.",
      "Die Achsschraube durch beide Hülsen und die Rolle schieben und sichern. Freien Lauf prüfen.|Refit and secure the axle through both spacers and roller. Check free movement.|穿过两侧隔套和导轮并锁紧轮轴，检查转动。|Fissa l’asse attraverso i distanziali e verifica la rotazione.|Fixer l’axe à travers les entretoises et vérifier la rotation.",
      "Die M2 × 10 bereitlegen. Das erste MR52 vom Gewindeende bis an den Schraubenkopf schieben.|Slide the first MR52 over the threaded end of the M2 × 10 up to its head.|将第一个 MR52 从 M2 × 10 螺纹端推至螺钉头部。|Infila il primo MR52 sulla M2 × 10 fino alla testa.|Enfiler le premier MR52 sur la M2 × 10 jusqu’à la tête.",
      "Die blau markierte Distanzscheibe auf die Schraube schieben, bis sie am ersten Lager anliegt.|Slide the blue spacer along the screw up to the first bearing.|将蓝色垫片推到第一个轴承处。|Infila il rasamento blu fino al primo cuscinetto.|Glisser la cale bleue jusqu’au premier roulement.",
      "Das zweite MR52 aufschieben. Die blaue Scheibe liegt jetzt zwischen den beiden Lagern.|Slide on the second MR52. The blue spacer sits between the bearings.|装上第二个 MR52，蓝色垫片位于两轴承之间。|Infila il secondo MR52. Il rasamento blu resta fra i cuscinetti.|Enfiler le second MR52. La cale bleue reste entre les roulements.",
      "Erst jetzt Loctite 243 auf das freie Gewinde der M2 × 10 geben. Die Lager frei von Loctite halten. Die Schraube mit beiden Lagern und der Scheibe in den Alu-Sechskant drehen.|Apply Loctite 243 to the exposed M2 × 10 thread, keeping it off the bearings. Screw the loaded bolt into the aluminium hex post.|仅在 M2 × 10 外露螺纹涂 Loctite 243，避开轴承。将带轴承和垫片的螺钉旋入铝六角支柱。|Applica Loctite 243 al filetto libero della M2 × 10 evitando i cuscinetti. Avvita la vite completa nel distanziale in alluminio.|Appliquer la Loctite 243 sur le filetage libre de la M2 × 10 sans toucher les roulements. Visser l’ensemble dans l’entretoise en aluminium.",
      "Den vormontierten Niederhalter von oben über den Riemen führen. Den Sechskant innen an der oberen Deckelbohrung ausrichten.|Lower the assembled keeper over the belt. Align the post with the upper hole inside the cover.|从上方放入压带轮总成，六角支柱对准盖板内侧上孔。|Abbassa il pressore completo sopra la cinghia. Allinea il distanziale al foro superiore interno del coperchio.|Descendre le presseur assemblé sur la courroie. Aligner l’entretoise sur le trou supérieur à l’intérieur du couvercle.",
      "Die Baugruppe festhalten. Die M2 × 6 von aussen durch den Deckel in den Sechskant schrauben.|Hold the unit in place. Drive the M2 × 6 from outside through the cover into the post.|扶住总成，从外侧将 M2 × 6 穿过盖板拧入六角支柱。|Tieni il gruppo e avvita la M2 × 6 dall’esterno nel distanziale attraverso il coperchio.|Maintenir l’ensemble. Visser la M2 × 6 de l’extérieur à travers le couvercle dans l’entretoise.",
      "Von hinten prüfen, dass zwischen Riemenrücken und Niederhalter ein kleiner Spalt sichtbar bleibt.|Check from behind for a small gap between the belt back and keeper.|从后方检查皮带背面与压带轮之间的间隙。|Verifica da dietro il piccolo spazio tra cinghia e pressore.|Vérifier de derrière le léger jeu entre courroie et presseur."
    ],
    15: [
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      "An der Vorderseite sitzt die Klemmschraube quer zum Schlitz. Drehe sie heraus und halte den Aussenring zusammen. Die Schraube ist schematisch dargestellt.|Remove the clamp screw across the front slot. Keep the outer ring together. Screw shown schematically.|旋出前侧跨槽夹紧螺钉，保持外环完整。螺钉为示意。|Svita la vite trasversale sulla fessura anteriore. Tieni unito l’anello esterno. Vite illustrativa.|Retirer la vis qui traverse la fente avant. Maintenir la bague extérieure assemblée. Vis schématique.",
      "Wenig Loctite 243 auf das Schraubengewinde geben. Die Schraube wieder eindrehen und den Schlüssel nur mit zwei Fingern führen. Zu festes Anziehen beschädigt das Lager.|Apply a little Loctite 243 to the threads. Refit the screw and turn the driver lightly using only two fingers. Overtightening damages the bearing.|在螺纹上少量涂 Loctite 243。装回螺钉，仅用两指轻拧工具。过紧会损坏轴承。|Applica poco Loctite 243 al filetto. Riavvita tenendo la chiave con due dita. Un serraggio eccessivo danneggia il cuscinetto.|Déposer un peu de Loctite 243 sur le filetage. Revisser en tenant la clé avec deux doigts seulement. Un serrage excessif endommage le roulement.",
      "Prüfe den freien Lauf nach dem Klemmen. Innenring und Unterring zusammenlassen.|Check free movement after clamping. Keep the inner and lower rings together.|检查夹紧后运动顺畅。内环和下环保持组装。|Verifica la scorrevolezza dopo il serraggio.|Contrôler la liberté de mouvement après serrage."
    ],
    33: [
      "Setze den vorbereiteten Lagerbock auf die Mittelplatte. Das lange Ende der Platte zeigt zum Heck.|Seat the bearing block on the centre plate, long end towards the tail.|将轴承座放到中板上，长端朝尾部。",
      "Befestige den Lagerbock von unten. Sichere jede Schraube einzeln.|Secure the bearing block from below, one screw at a time.|从下方逐颗固定轴承座。",
      "Setze den gemeinsamen Servoträger oben auf den Lagerbock.|Place the upper servo mount on the bearing block.|将上舵机座放到轴承座上。",
      "Befestige den oberen Träger an den drei gezeigten Bohrungen.|Fasten the upper mount at the three holes shown.|在所示三个孔处固定上支架。",
      "Richte den ersten unteren Halter so aus, dass der senkrechte Schenkel aussen steht. Die beiden Befestigungsbohrungen zeigen zur Mitte der Platte.|Position this lower mount with the upright leg on the outside and the two mounting holes towards the centre.|下支架竖边朝外，两固定孔朝中间。|Posiziona il lato verticale all’esterno e i due fori verso il centro.|Placer le côté vertical à l’extérieur et les deux trous vers le centre.",
      "Sichere beide Schrauben dieses Halters, bevor du zur Gegenseite wechselst.|Secure both screws before moving to the opposite side.|固定两颗螺钉后再换到另一侧。",
      "Richte den zweiten unteren Halter so aus, dass der senkrechte Schenkel aussen steht. Die beiden Befestigungsbohrungen zeigen zur Mitte der Platte.|Position this lower mount with the upright leg on the outside and the two mounting holes towards the centre.|下支架竖边朝外，两固定孔朝中间。|Posiziona il lato verticale all’esterno e i due fori verso il centro.|Placer le côté vertical à l’extérieur et les deux trous vers le centre.",
      "Befestige auch diesen Halter mit zwei Schrauben.|Secure this mount with two screws as well.|同样用两颗螺钉固定。"
    ],
    14: [
      "An beiden Hebeln gleich vorgehen. Die Schraube von aussen gerade durch die Lager schieben. Das Gewinde steht auf der Innenseite zum Zentralstück hin über.|Repeat on both arms. Push the screw straight through the bearings from outside. The thread projects on the hub side.|两侧相同。从外侧将螺钉穿过轴承，螺纹朝中心座伸出。|Ripetere su entrambe le leve. Inserire la vite dall’esterno attraverso i cuscinetti. Il filetto sporge verso il mozzo.|Répéter sur les deux bras. Passer la vis dans les roulements depuis l’extérieur. Le filetage dépasse côté moyeu.",
      "Je eine blaue Passscheibe auf das freie Schraubenende schieben, bis sie am inneren Lager anliegt. Beim Ansetzen festhalten, damit sie nicht herunterfällt.|Slide one blue-marked shim onto each exposed screw until it rests against the inner bearing. Hold it in place when fitting the arm.|每侧将蓝色标记的垫片套在螺钉上，推到内侧轴承处。安装时按住，防止掉落。|Infilare un rasamento evidenziato in blu su ogni vite fino al cuscinetto interno. Trattenerlo durante il montaggio.|Glisser une rondelle repérée en bleu sur chaque vis jusqu’au roulement intérieur. La maintenir en place pendant la pose.",
      "Auf beide freien Schraubenenden sparsam Loctite 243 geben. Passscheiben und Lager frei halten. Kugelpfannen nach unten richten und beide Einheiten am Zentralstück festschrauben. Nur die Schrauben drehen. Beide Hebel müssen frei schwenken.|Apply a small amount of Loctite 243 to both exposed threads. Keep the shims and bearings clean. Point the sockets down and fasten both assemblies to the hub. Turn only the screws. Check both arms swing freely.|在两个外露螺纹上少量涂 Loctite 243，避开垫片和轴承。球扣朝下，仅旋转螺钉，将两组随动臂锁紧在中央座上，确认摆动顺畅。|Applicare poco Loctite 243 sui due filetti esposti, evitando rasamenti e cuscinetti. Orientare gli uniball verso il basso e fissare i gruppi al mozzo girando solo le viti. Verificare il movimento libero.|Déposer un peu de Loctite 243 sur les deux filetages libres en évitant les rondelles et les roulements. Orienter les chapes vers le bas et fixer les bras au moyeu en tournant uniquement les vis. Vérifier leur liberté de mouvement.",
      "Hauptrotorwelle von unten ins Zentralstück schieben. Durch die Querbohrung schauen und die Welle drehen, bis beide Bohrungen fluchten.|Slide the main shaft into the hub from below. Look through the cross hole and rotate the shaft until the holes align.|从下方插入主轴，透过横孔观察并旋转主轴，直到两孔对齐。|Inserire l’albero dal basso nel mozzo. Guardare nel foro trasversale e ruotare l’albero finché i fori coincidono.|Insérer l’arbre dans le moyeu par le bas. Regarder dans le trou transversal et tourner l’arbre pour aligner les trous.",
      "Die Mutter vollständig in die Sechskantfräsung setzen. Die Bohrungen müssen dabei fluchten.|Seat the nut fully in the hex recess. Keep the holes aligned.|将螺母完全放入六角槽，保持孔位对齐。|Inserire a fondo il dado nella sede esagonale mantenendo i fori allineati.|Engager complètement l’écrou dans son logement hexagonal en gardant les trous alignés.",
      "Den Querbolzen von der Gegenseite durch Zentralstück und Welle führen und festziehen. Nur den Bolzen drehen. Die Mutter bleibt in der Ausfräsung. Anschliessend die Taumelscheibe vorbereiten.|Insert the cross bolt from the opposite side through the hub and shaft and tighten it. Turn only the bolt, keeping the nut seated. Next prepare the swashplate.|从另一侧穿过中央座和主轴并拧紧横栓。只转动横栓，螺母保持在槽内。接着准备十字盘。|Inserire la vite trasversale dal lato opposto attraverso mozzo e albero e serrarla. Girare solo la vite, lasciando il dado in sede. Preparare il piatto oscillante.|Passer la vis transversale de l’autre côté à travers le moyeu et l’arbre et la serrer. Tourner uniquement la vis en maintenant l’écrou dans son logement. Préparer ensuite le plateau cyclique.",
    ],
    22: [
      "Deckel aussen am Heckgehäuse aufsetzen und die seitlichen Bohrungen ausrichten. Die obere Bohrung bleibt frei.|Fit the cover to the outside of the case. Align the side holes and leave the top hole free.|将盖板装在尾箱外侧，对齐两侧孔，上孔留空。|Posiziona il coperchio all’esterno e allinea i fori laterali. Lascia libero il foro superiore.|Poser le couvercle à l’extérieur du boîtier. Aligner les trous latéraux et laisser libre le trou supérieur.",
      "Beide seitlichen Schrauben nacheinander eindrehen und festziehen. Der Deckel muss am Gehäuse anliegen.|Fit and tighten both side screws one at a time. The cover must sit flush against the case.|依次装入并拧紧两侧螺钉，确认盖板贴合尾箱。|Inserisci e serra le due viti laterali una alla volta. Il coperchio deve aderire alla scatola.|Poser et serrer les deux vis latérales l’une après l’autre. Le couvercle doit plaquer contre le boîtier.",
      "Lege die blaue Passscheibe auf der Finnenseite an das orange Riemenrad. Setze beides zusammen von unten ein. Die Bordscheiben bleiben montiert.|Place the blue shim against the orange pulley on the fin side. Insert both from below with flanges fitted.|蓝色垫片靠在橙色带轮的垂尾侧，从下方一起装入，保留挡片。|Appoggia il rasamento blu sul lato deriva della puleggia arancione. Inserisci entrambi dal basso senza smontare le flange.|Place la cale bleue côté dérive contre la poulie orange. Insère les deux par le bas sans retirer les flasques.",
      "Heckwelle von der Nabenseite durch Lager und Riemenrad schieben.|Slide the shaft through the bearing and pulley from the hub side.|从轮毂侧把轴穿过轴承和带轮。|Infila l’albero dal lato del mozzo attraverso cuscinetto e puleggia.|Introduire l’arbre côté moyeu à travers le roulement et la poulie.",
      "Beide Stifte in die Ringnut schwenken und die Welle ins zweite Lager führen.|Engage both pins in the groove and slide the shaft into the second bearing.|两个销转入环槽并将轴推入另一轴承。|Inserisci i perni nella gola e l’albero nel secondo cuscinetto.|Engager les deux axes dans la gorge et l’arbre dans le second roulement.",
      "Richte die Vertiefung der Heckwelle nach oben. Drehe das Riemenrad, bis die Gewindebohrung genau darüber steht. Der Schnitt zeigt den geschlossenen Grund der Bohrung in Blau.|Face the shaft recess upwards. Turn the pulley until its threaded hole is centred above it. The blue section outline shows the closed bottom.|将尾轴凹孔朝上，转动带轮使螺孔正对盲孔。蓝线表示孔底。|Orienta la sede verso l’alto. Allinea il foro filettato della puleggia. Il profilo blu mostra il fondo chiuso.|Orienter le logement vers le haut. Aligner le taraudage de la poulie. Le contour bleu montre le fond fermé.",
      "Loctite 243 auf das Gewinde geben. Die M3 × 4 von oben gerade eindrehen, bis die Spitze ins Sackloch greift. Noch nicht festziehen.|Apply Loctite 243. Start the M3 × 4 straight from above until the tip enters the blind hole. Leave it loose.|涂 Loctite 243，从上方旋入 M3 × 4，尖端进入盲孔即可，暂不拧紧。|Applica Loctite 243. Avvia la M3 × 4 dall’alto finché la punta entra nel foro cieco. Non serrare ancora.|Appliquer la Loctite 243. Engager la M3 × 4 par le haut dans le trou borgne sans serrer.",
      "Riemenrad festhalten. Heckrotor von Hand leicht nach links und rechts drehen. Wenig Spiel mit einem klaren Anschlag auf beiden Seiten deutet auf korrekten Eingriff hin. Fehlt ein Anschlag, Stift zurückdrehen und Bohrungen erneut ausrichten.|Hold the pulley and gently rock the rotor. Slight play with a clear stop both ways indicates engagement. If either stop is missing, back out the screw and realign the holes.|固定带轮，左右轻转尾旋翼。少许间隙且双向有明显止挡表示已接合。否则退回螺钉重新对孔。|Tieni ferma la puleggia e muovi il rotore nei due sensi. Un lieve gioco con arresti netti indica l’innesto. Se manca un arresto, svita e riallinea.|Tenir la poulie et tourner doucement le rotor dans les deux sens. Un léger jeu avec deux butées nettes indique l’engagement. Sinon dévisser et réaligner.",
      "Erst nach der Prüfung die Madenschraube festziehen. Die Spitze muss in der Vertiefung sitzen. Der Riemen folgt auf Seite 24.|Tighten only after checking that the tip sits in the blind hole. Fit the belt on page 24.|确认螺钉进入横孔后才锁紧。第24页装皮带。|Serra solo dopo aver verificato l’innesto nel foro. Cinghia a pagina 24.|Serrer uniquement après avoir vérifié l’engagement dans le trou. Courroie page 24."
    ],
    36: [
      "Ring zum Motor, Verzahnung zum freien Wellenende. Ritzel lose aufschieben. Die Madenschraube noch nicht anziehen.|Ring towards the motor, teeth towards the free shaft end. Slide on loosely. Leave the set screw loose.|环朝电机，齿朝轴端。松套齿轮，暂不锁紧。|Anello verso il motore, denti verso l’estremità libera. Non serrare il grano.|Bague côté moteur, dents vers le bout libre. Ne pas serrer la vis sans tête.",
      "Die vier Bohrungen am 25-mm-Lochkreis ausrichten. Motor mit Ritzel von oben absenken und das Wellenende ins Gegenlager führen.|Align the four holes on the 25 mm bolt circle. Lower the motor with its pinion and guide the shaft into the support bearing.|对准 25 mm 分布圆上的四孔。电机连同小齿轮从上方放入，轴端插入支撑轴承。|Allineare i quattro fori sul diametro di 25 mm. Abbassare il motore con il pignone e guidare l’albero nel cuscinetto.|Aligner les quatre trous sur le cercle de 25 mm. Descendre le moteur avec le pignon et guider l’arbre dans le roulement.",
      "Motor mit den beiden längeren Schrauben durch den Lagerbock befestigen. Das Ritzel bleibt verschiebbar.|Fit both longer screws through the bearing support. Leave the pinion free to slide.|穿过轴承座安装两颗长螺钉，齿轮保持可滑动。|Fissa le due viti lunghe nel supporto. Lascia scorrere il pignone.|Visser les deux vis longues à travers le support. Laisser le pignon libre.",
      "Beide kürzeren Schrauben durch die Motorplatte einsetzen. Alle vier Motorschrauben festziehen.|Fit both shorter screws through the plate. Tighten all four motor screws.|穿过电机板装两颗短螺钉。拧紧全部四颗。|Inserisci le due viti corte e serra tutte e quattro le viti motore.|Insérer les deux vis courtes et serrer les quatre vis du moteur.",
      "Drehe das Ritzel, bis die Madenschraube mittig auf die abgeflachte Stelle der Motorwelle zeigt. Lass sie lose und drücke das Ritzel bis zum Anschlag am Gegenlager nach unten.|Align the loose set screw with the centre of the motor shaft flat. Press the pinion down to the support bearing.|将松开的紧定螺钉对准电机轴扁位中心，齿轮向下压至支承轴承。|Allinea il grano allentato al centro del piano sull’albero motore. Premi il pignone fino al cuscinetto.|Aligner la vis desserrée au centre du méplat de l’arbre moteur. Pousser le pignon en butée contre le roulement.",
      "Halte das Ritzel am Anschlag. Drehe die M3 × 4 heraus und gib wenig Loctite 243 aufs Gewinde. Schraube sie wieder ein und ziehe sie mittig auf der Abflachung fest. Halte das Lager frei von Loctite.|Hold the pinion against the stop. Remove the M3 × 4, apply a little Loctite 243 to the thread and tighten against the centre of the shaft flat. Keep Loctite off the bearing.|保持齿轮到底，旋出 M3 × 4，螺纹上少量涂 Loctite 243，对准轴扁位中心重新拧紧。勿沾轴承。|Tieni il pignone a battuta. Estrai il grano M3 × 4, applica poca Loctite 243 sul filetto e serralo al centro del piano. Evita il cuscinetto.|Maintenir le pignon en butée. Retirer la M3 × 4, appliquer un peu de Loctite 243 sur le filet et serrer au centre du méplat. Éviter le roulement."
    ],
    55: [
      "Das Gestänge ist bereits montiert. Prüfe, ob die vordere Pfanne vollständig auf der Kugel des Servohebels sitzt. Bei Servomitte muss der Hebel im rechten Winkel zum Heckrohr stehen.|The pushrod is already installed. Check that the front socket is fully seated on the servo ball. At neutral the horn must be at 90° to the boom.|推杆已装好。确认前球扣完全扣在舵臂球头上。舵机回中时，舵臂应与尾管成 90°。",
      "Die Stange muss in der Öse liegen. Eine leichte Biegung ist normal. Prüfe, dass die Stange frei durch die Öse gleiten kann und nicht im seitlichen Schlitz festklemmt.|The rod belongs inside the eye. A slight bow is normal. Check that it slides freely through the eye and is not caught in the side slot.|推杆应位于导向孔内，略弯属正常。确认推杆可自由滑动，未卡在侧开口内。",
      "Prüfe die Pfanne am anderen Ende der Stange. Sie muss vollständig auf der Kugel des Heckhebels sitzen und sich frei schwenken lassen. Sie darf am Heckgehäuse nirgends anstossen.|Check the socket at the other end of the rod. It must sit fully on the tail lever ball and pivot freely without touching the tail case.|检查推杆另一端的球扣。球扣应完全扣在尾摇臂球头上，能自由转动，且不碰尾壳。",
      "Im FBL-Setup das Heck langsam aus der Mitte nach beiden Seiten und zurück steuern. Der Pitchschieber muss gleichmässig folgen. Bei Widerstand stoppen. Kabel, Clip und Endpunkte prüfen.|In FBL setup, slowly command the tail from neutral to both limits and back. The pitch slider must follow smoothly. Stop if it binds. Check wires, clip and endpoints.|在飞控设置中，从中位缓慢操控尾舵至两端再回中。尾滑套应平顺跟随。遇阻立即停止，检查线缆、导向夹和行程限位。",
    ],
    21: [
      "Die Einheit montiert lassen. Beide Pfannen zur freien Seite der Kugeln drehen und die Hülse vom freien Wellenende aufschieben.|Keep the unit assembled. Turn both sockets clear of the balls and slide the sleeve on from the free shaft end.|保持总成完整。转动两个球扣避开球头，从轴端套入。",
      "Auf Kugelhöhe zurückdrehen und beide Pfannen aufdrücken. Freie Bewegung prüfen.|Rotate back at ball height and snap on both sockets. Check free movement.|对准球头后转回并扣好两个球扣，检查活动顺畅。",
      "Beide Gelenkstifte und den Sitz der E-Ringe auf der Aussenseite prüfen.|Inspect both pivot pins and check that each outer E-clip is seated.|检查两个铰接销及外侧卡簧是否就位。",
    ],
    41: [
      "Antrieb trennen. Von der Servoachse bis zur Kugelmitte messen. Das Aussenloch verwenden.|Disconnect power. Measure from servo shaft centre to ball centre. Use the outer hole.|断开动力。从舵机轴心量到球心，使用外孔。",
      "Die M2-Mutter auf der Rückseite gerade auf das Gewinde setzen. Gewindeeingriff prüfen.|Start the M2 nut squarely on the back of the arm. Check thread engagement.|从背面对正旋入 M2 螺母，检查螺纹啮合。",
      "Antrieb getrennt lassen. Servo im FBL zentrieren und den Hebel rechtwinklig zum Heckrohr aufsetzen.|Keep power disconnected. Centre the servo in the FBL and fit the arm perpendicular to the boom.|保持动力断开。舵机在飞控中回中，舵臂与尾管垂直。",
      "Hebel auf der Verzahnung halten und Mittelschraube eindrehen. Schraube und Sicherung am Servo prüfen.|Hold the arm on the spline and install the centre screw. Verify screw and retention for the servo.|保持舵臂在花键上，旋入中心螺钉，核对螺钉和防松要求。",
      "Bei Servomitte den rechten Winkel prüfen. Beide Endlagen müssen ohne Klemmen erreichbar sein.|Check the right angle at neutral. Both limits must be reached without binding.|中位检查直角，两端行程均不得卡滞。",
    ],
    47: [
      "Den schwarzen Keil in Flugrichtung rechts unter den Träger legen. Die Spitze zeigt zum Heck. Die Sitzhöhe des Elite-Teils ist im Modell um 0,22 mm angepasst. Passung am 3.8-Kit prüfen.|Place the black catch under the right side of the tray, tip toward the tail. The Elite seat height is adjusted by 0.22 mm in this illustration. Check fit on the 3.8 kit.|将黑色锁座放在托板右侧下方，楔尖朝后。图中 Elite 锁座高度已调整 0.22 mm。请核对 3.8 实物配合。",
      "Beide Senkschrauben von oben einsetzen. Die Köpfe müssen bündig mit der CFK-Platte abschliessen.|Fit both countersunk screws from above. Heads must sit flush with the carbon tray.|从上方安装两颗沉头螺钉，头部与碳板齐平。",
      "In Flugrichtung rechts an der Seitenplatte #84 arbeiten. Das vormontierte Gehäuse mit Stift, Sicherungsring, Deckel und Schraube von aussen bis zum Anschlag einschieben.|Use panel #84 on the aircraft’s right. Insert the housing with its pin and retaining ring from outside until the shoulder seats against the panel.|在机体右侧板 #84 上操作。由外侧将带销和卡环的锁体装入，直至贴合侧板。",
      "Die Federscheibe von innen über das Gehäusegewinde bis an die Seitenplatte schieben.|Slide the spring washer over the housing thread from inside until it touches the panel.|从内侧将弹垫套过锁体螺纹，推至侧板。",
      "Das Gehäuse aussen halten. Die Mutter innen gegen die Federscheibe schrauben. Die Schraubensicherung gehört auf das Gehäusegewinde. Den beweglichen Stift frei halten.|Hold the housing from outside. Tighten the nut against the spring washer. Apply threadlocker to the housing thread. Keep it off the moving pin.|外侧扶住锁体，内侧将螺母拧至弹垫。螺纹胶仅用于锁体螺纹，避开活动销。",
      "Lass den Deckel auf dem Stift. Drehe die mittlere Schraube heraus.|Leave the cap on the pin and remove the centre screw.|保留销上的盖，拧出中心螺钉。|Lascia il coperchio sul perno e svita la vite centrale.|Laisse le capuchon sur la tige et dévisse la vis centrale.",
      "Prüfe zuerst die Schraubenlänge. Trage bei bestätigter Ausführung Loctite 243 auf das Gewinde auf und drehe die Schraube wieder ein. Die Elite-Zeichnung nennt 6 mm, das Elite-CAD zeigt 8 mm. Schraubenlänge am 3.8-Kit prüfen.|Verify the hardware, apply Loctite 243 to the thread and refit the screw. The Elite drawing specifies 6 mm and the Elite CAD shows 8 mm. Check the length on the 3.8 kit.|中心螺钉将旋钮固定到销上。Elite 图纸为 6 mm，CAD 为 8 mm。请核实 3.8 套件长度。",
      "Knopf nach aussen ziehen und festhalten. Den leeren Träger von vorn in beide Schienen schieben, bis das Raststück vor dem Stift steht.|Pull and hold the knob out. Slide the empty tray into both rails from the front until the catch aligns with the pin.|拉住旋钮，从前方将空托板推入两导轨，直至锁座对准锁销。",
      "Knopf loslassen. Der Stift muss in die Querbohrung einrasten. Am Träger leicht nach vorn ziehen und den sicheren Sitz prüfen. Zum Herausnehmen den Knopf wieder ziehen.|Release the knob. The pin must engage in the cross hole. Gently pull the tray forward to check retention. Pull the knob again to remove the tray.|松开旋钮，锁销须进入横孔。轻拉托板确认锁止。再次拉动旋钮即可取出托板。",
    ],
    51: [
      "Die Riemenschlaufe vor dem Heckrohr zwischen die beiden Rollen fädeln. Heckrohr und Riemen zusammen einschieben. Die vordere Pfanne erst nach dem Spannen am Servo aufclipsen.|Guide the belt loop between the two rollers ahead of the boom. Slide the boom and belt in together. Connect the front socket to the servo only after tensioning.|将尾管前方的皮带环穿过两导轮之间，再将尾管和皮带一起推入。皮带张紧后再将前球扣扣到舵机上。",
      "Beide Riemenstränge zwischen den Rollen durchführen. Heckrohr noch verschiebbar lassen.|Feed both belt runs between the idlers. Leave the boom free to slide.|两段皮带穿过导轮之间，尾管保持可滑动。",
      "Antrieb stromlos lassen. Den in Flugrichtung linken Strang (orange) von Hand zur Nase ziehen. Gleichzeitig die Hecknabe beobachten. Der orange Strang läuft am Heck unten.|Disconnect power. Pull the flight-left run (orange) towards the nose by hand while watching the tail hub. The orange run is at the bottom at the tail.|保持断电。用手将飞行方向左侧的橙色带段拉向机头，同时观察尾毂。橙色带段在尾端位于下方。",
      "Direkt auf die Nabe schauen und den orange markierten Strang von Hand zur Nase ziehen. Die Nabe soll sich gegen den Uhrzeigersinn drehen. Dreht sie andersherum, Riemenführung und Vierteldrehung prüfen und den Test wiederholen.|Face the hub and pull the orange run towards the nose by hand. The hub should turn counterclockwise. If it turns the other way, check the routing and quarter twist, then repeat the test.|正对尾毂，用手将橙色带段向机头拉。尾毂应逆时针转动。如果方向相反，检查走线和四分之一圈扭转，然后重新测试。",
    ],
    52: [
      "Schlaufe absenken. Hauptzahnrad mit Deckel oben einschieben. Den Riemen von unten auf das 80T-Rad heben und lose lassen.|Lower the loop. Slide the main gear in with its cover up. Lift the belt onto the 80T pulley from below and leave it slack.|放低带环，齿轮盖朝上插入主齿轮。从下方把皮带套上80齿轮，暂不张紧。",
      "Hauptzahnrad abstützen. Die Hauptwelle von oben durch Lagerbock und Freilaufhülse führen.|Support the gear and pass the shaft down through the bearing block and freewheel sleeve.|托住主齿轮，从上方穿过轴承座和单向轴套。",
      "Querbohrungen ausrichten. Die Stoppmutter mit der flachen Seite zuerst in die Sechskantaufnahme auf der Rückseite setzen. Der Sicherungsring zeigt nach aussen.|Align the cross holes. Seat the locknut flat face first in the rear hex pocket, with the locking collar facing out.|对齐横孔。将锁紧螺母平面朝内放入背面六角槽，锁紧圈朝外。",
      "Mutter in der Aufnahme halten. Den Querbolzen von der Gegenseite durch Hülse und Welle schieben. Nur den Bolzen drehen. Sitz der Welle und Zahneingriff des Riemens prüfen.|Hold the nut in its pocket. Slide the bolt through the sleeve and shaft from the opposite side. Turn only the bolt. Check shaft retention and belt engagement.|固定槽内的螺母。从另一侧将横栓穿过轴套和主轴。仅旋转横栓。检查主轴固定和带齿啮合。",
      "Erst mit gesicherter Hauptwelle das Heckrohr gerade nach hinten ziehen. Riemenspannung am Kit prüfen und den Zug halten. Der gezeigte Weg ist schematisch.|With the shaft secured, pull the boom straight back. Check belt tension on the kit and keep pulling. Travel is illustrative.|主轴锁紧后将尾管直向后拉。按实物检查皮带张力并保持拉力。位移仅为示意。",
      "Das Heckrohr weiter in Pfeilrichtung ziehen. Den Zug gleichmässig halten, bis die vordere Klemmschraube fest sitzt und das Rohr nicht mehr zurückgleitet.|Keep pulling the boom in the direction of the arrow. Maintain a steady pull until the front clamp screw is tight and the boom no longer slips forward.|沿箭头方向持续向后拉尾管。保持拉力，直至前夹座螺钉拧紧且尾管不再向前滑动。",
      "Wenn die vordere Klemme das Rohr sicher hält, den Zug lösen. Die hintere Klemmschraube festziehen, ohne das Rohr zu verdrehen. Beide Klemmen und die Riemenspannung prüfen.|Once the front clamp holds the boom securely, release the pull. Tighten the rear clamp screw without twisting the boom. Check both clamps and belt tension.|确认前夹座已夹紧尾管后再松手。拧紧后夹座螺钉，不要扭转尾管。检查两处夹座和皮带张力。",
      "Antrieb stromlos von Hand drehen. Läuft der Riemen am Rand auf, Führung und Fluchtung korrigieren.|With power disconnected, turn by hand. Correct routing and alignment if the belt climbs a flange.|断电手转。若皮带爬边，调整带路及对正。",
      "Erst jetzt die vordere Pfanne auf die Kugel am Heckservo drücken. Freien Lauf prüfen.|Now snap the front socket onto the tail servo ball. Check free travel.|此时才把前球扣扣上尾舵机球头，检查推杆运动。",
      "Führungsstift der Taumelscheibe in den Schlitz führen. Die Platte am Träger anlegen.|Engage the swashplate pin in the slot and seat the plate against its bracket.|将十字盘导销插入槽内，导板贴紧支架。",
      "Die längere Schraube ansetzen. Die Platte gerade halten.|Start the longer screw. Keep the plate straight.|先旋入长螺钉，导板保持平直。",
      "Die kurze Schraube einsetzen. Beide sichern und den freien Lauf des Führungsstifts prüfen.|Install the short screw. Secure both and check that the guide pin moves freely.|装入短螺钉并锁紧两颗，检查导销滑动顺畅。",
      "Beide Rollgestänge und das versetzte Nickgestänge einclipsen. Alle Pfannen auf vollständigen Sitz prüfen.|Snap on both aileron links and the offset elevator link. Check that all sockets are fully seated.|扣上两根横滚连杆和偏置升降连杆，检查所有球扣就位。",
    ],
  };
  if (p === 42 || p === 45) {
    const post = p === 42 ? 5 : 10;
    if (k === 1) return L("Gib wenig für POM geeignetes Loctite auf das Gewinde jeder Linsenkopfschraube. Schraube die Führungsschiene von aussen mit beiden M3 × 5 mm fest.|Apply a small amount of POM-compatible Loctite to each button-head screw. Fasten the rail from outside with both M3 × 5 mm screws.|在两颗 M3 × 5 mm 圆头螺钉的螺纹上涂少量适用于 POM 的 Loctite，从外侧固定导轨。|Applica poco frenafiletti Loctite adatto al POM sul filetto di ciascuna vite. Fissa la guida dall’esterno con le due viti a testa bombata M3 × 5 mm.|Appliquer un peu de Loctite adaptée au POM sur chaque filet. Fixer le rail de l’extérieur avec les deux vis à tête bombée M3 × 5 mm.");
    if (k === post) return L("Gib wenig Loctite 243 auf das Ende der Madenschraube, das in den vorderen Haubenhalter kommt. Drehe die M3 × 12 in den Halter. Das andere Ende bleibt frei.|Apply a little Loctite 243 to the end entering the front canopy post. Screw the M3 × 12 into the post, leaving the other end exposed.|在旋入前头罩柱的一端少量涂 Loctite 243。旋入 M3 × 12，另一端留在外面。|Applica poca Loctite 243 al filetto che entra nel supporto anteriore. Avvita il grano M3 × 12 lasciando libera l’altra estremità.|Appliquer un peu de Loctite 243 côté support avant. Visser la M3 × 12 dans le support en laissant l’autre extrémité libre.");
    if (k === post+1) return L("Gib wenig Loctite 243 auf das freie Gewinde. Führe es von aussen durch die CFK-Platte und schraube den Halter zusammen mit der Madenschraube in den 48-mm-Querbolzen.|Apply a little Loctite 243 to the exposed thread. Pass it through the carbon frame from outside and turn the post and stud together into the 48 mm spacer.|外露螺纹涂少量 Loctite 243，从外穿过碳板，将组件一起旋入 48 mm 横柱。|Applica poca Loctite 243 al filetto libero. Attraversa la piastra dall’esterno e avvita il gruppo nel distanziale da 48 mm.|Appliquer un peu de Loctite 243 sur le filet libre. Traverser la plaque par l’extérieur et visser l’ensemble dans l’entretoise de 48 mm.");
  }
  if (p === 40 && k === 2) return L("Schiebe die blau markierte Scheibe bis unter den Schraubenkopf. Drehe die Schraube von aussen in die Klemmplatte. Wiederhole das an der zweiten Bohrung.|Slide one blue washer under each screw head. Verify hardware on the kit.|每颗螺钉套上蓝色垫圈，推到螺钉头下。核对套件。|Infila una rondella blu fino alla testa di ogni vite. Verifica il kit.|Glisse une rondelle bleue sous chaque tête de vis. Vérifie le kit.");
  if (p === 40 && k === 3) return L("Schiebe auch hier zuerst die Scheibe auf jede Schraube und drehe sie dann von aussen ein. Prüfe Länge, Gewinde und Sicherung am Bausatz.|Fit each screw and washer from outside. Check length, thread and locking on the kit.|从外侧逐个装入螺钉和垫圈。核对长度、螺纹和防松方式。|Monta ogni vite con rondella dall’esterno. Controlla lunghezza, filetto e fissaggio.|Monte chaque vis avec sa rondelle par l’extérieur. Vérifie longueur, filetage et freinage.");
  return notes[p]?.[k] && L(notes[p][k]);
}
