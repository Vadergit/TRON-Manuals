// Page, title, context, exploded groups (outward direction and mm), workshop text.
// Upper case is positive, lower case negative. T follows the angled tail spindle.
// H drives supplemental fasteners. M drives mirrored parts. Q inspects a section. P shows a seated detail. C checks an assembly in place.
const pages = [null];
function sheet(number, title, base, sequence, copy, view = "front") {
  const phases = sequence
    ? sequence.split(";").map((s) =>
        s.split(",").map((token) => {
          const [where, ...ids] = token.split(" ");
          return {
            axis: where[0],
            distance: +where.slice(1),
            ids: range(ids.join(" ")),
          };
        }),
      )
    : [];
  const fixed = Array.isArray(base)
    ? [...base]
    : base === "*"
      ? allParts
      : range(base);
  const ids = [...new Set([...fixed, ...phases.flat(2).flatMap((g) => g.ids)])];
  pages[number] = { number, title, copy, view, ids, phases, fixed };
}
sheet(
  1,
  "TRON 3.8",
  "*",
  "",
  "Lies zuerst die Sicherheitshinweise. Dekor und Blätter sind beispielhaft dargestellt. Die Montage beginnt auf Seite 9. Offene Punkte findest du auf Seite 58 und in der Massliste.|Read safety first. Graphics and blades are illustrative. Assembly starts on page 9. See page 58 and the dimension tables for open issues.|涂装及桨叶为示意。请先阅读安全须知。第9页开始组装，第58页列出缺件及待确认尺寸。",
  "hero",
);
sheet(
  2,
  "Sicherheit|Safety|安全",
  "",
  "",
  "Der TRON 3.8 ist kein Spielzeug. Fehler bei Aufbau oder Einstellung können schwere oder tödliche Verletzungen verursachen. Vor Arbeiten den Antrieb stromlos machen. Diese Fassung ist keine Montage- oder Flugfreigabe.|The TRON 3.8 is not a toy. Errors can cause serious or fatal injury. Isolate drive power before working. This draft does not authorise assembly or flight.|TRON 3.8 并非玩具。装配或设置错误可致重伤或死亡。操作前断开动力。本稿未经装配或飞行验证。",
  "front",
);
sheet(
  3,
  "Technische Daten|Specifications|技术参数",
  "",
  "",
  "CAD-Masse sind in mm angegeben. Bei Lagern und Scheiben gilt Innen-Ø × Aussen-Ø × Breite. Mengen zählen sichtbare CAD-Instanzen. Am Bausatz beide Seiten prüfen.|CAD dimensions in mm. Bearings and washers use bore × OD × width. Counts refer to visible CAD instances. Check both sides of the kit.|CAD 尺寸单位为毫米。轴承、垫片按内径 × 外径 × 宽度标注。数量按图中实例统计。请核对实物两侧。",
  "front",
);
sheet(
  4,
  "Über TRON Helicopters|About TRON Helicopters|关于 TRON",
  "",
  "",
  "Das Team verbindet Konstruktion, Fertigung und Flugerprobung.|The team brings design, manufacturing and flight testing together.|团队负责设计、生产与试飞。",
  "front",
);
sheet(
  5,
  "Werkzeug vorbereiten|Tools and supplies|准备工具",
  "",
  "",
  "Schlüssel am Schraubenkopf prüfen. Schraubensicherung, Klebstoff, Schmierstoffe und Drehmomente pro Verbindung bestätigen lassen. Keine vormontierte Einheit allein wegen der Explosion zerlegen.|Check tool fit at the head. Confirm threadlocker, adhesive, lubricants and torque for each joint. Exploded views do not require disassembly.|核实工具尺寸。逐处确认螺纹胶、胶粘剂、润滑剂和扭矩。勿仅因爆炸图拆开预装件。",
  "front",
);
sheet(
  6,
  "Elektronik auswählen|Electronics|电子设备",
  "",
  "",
  "Drei Taumelscheibenservos und genau ein Heckservo einplanen. Die Bilder zeigen Beispiele. BEC-Spannung, Impulstyp und Stecker aller Geräte abgleichen.|Use three cyclic servos and exactly one tail servo. Images show examples. Check BEC voltage, pulse type and connectors for all devices.|使用三只周期舵机及一只尾舵机。图片为示例。核对所有设备的BEC电压、脉冲和插头。",
  "front",
);
sheet(
  7,
  "Akku und Einbauraum|Battery envelope|电池空间",
  "",
  "",
  "Vorderansicht entlang der Akkuschiene. Die Masse zeigen den freien Raum am vorderen Kufensteg. Gurte, Kabel und Haube begrenzen ihn zusätzlich.|Front view along the battery rail. Dimensions show space at the front skid crossbar. Straps, wires and canopy reduce clearance.|沿电池导轨的前视图。尺寸为前起落架横梁处的空间。绑带、电线及头罩会进一步限制空间。",
  "front",
);
sheet(
  8,
  "Rotorblätter auswählen|Blade selection|选择桨叶",
  "",
  "",
  "Hauptrotor mit 5 mm und Heckrotor mit 3 mm Blattwurzel wählen. Freigang zwischen Haupt- und Heckrotor sowie Drehzahlgrenzen für genau diese Blattkombination bestätigen.|Use 5 mm roots on the main rotor and 3 mm on the tail. Confirm rotor clearance and speed limits for the chosen pair.|主桨根厚5毫米，尾桨根厚3毫米。确认所选主尾桨的间隙和转速上限。",
  "front",
);
sheet(
  9,
  "Zentralstück und Dämpfer|Head block and dampers|旋翼头与阻尼胶",
  "177",
  "a10 178,A10 179;A59 196;Q0 196",
  "Beide Dämpfer in den seitlichen Sitzen vergleichen. Die Blattlagerwelle liegt mittig durch beide Bohrungen. Ø 5 mm über 63 mm, Gesamtlänge 73,3 mm mit Enden. Im Namen stehen 66,3 mm. Vor Ersatzteilwahl nachmessen.|Check both damper seats. Centre the spindle in both bores. Ø 5 mm section is 63 mm long, overall 73.3 mm including ends. Name says 66.3 mm. Verify before ordering.|核对两侧阻尼胶座。横轴居中，直径5毫米段长63毫米，含两端总长73.3毫米，名称为66.3毫米。订购前复测。",
  "front",
);
sheet(
  10,
  "Lagerfolge im Blatthalter|Main grip bearing stack|主桨夹轴承顺序",
  "180",
  "x13 181;X36 182;X45 183;X54 184;Q0 183 182",
  "Die Scheibe mit der grösseren Bohrung (Ø 5,2 mm) zeigt zum Zentralstück, die kleinere (Ø 5,0 mm) nach aussen zum Blatt. Beide Laufrillen zeigen zum Kugelkäfig. Auf der Gegenseite spiegelbildlich einbauen. Reihenfolge von innen nach aussen · Radiallager, F5-10M, 0,15-mm-Shim, Radiallager.|The larger bore (Ø 5.2 mm) faces the head block. The smaller bore (Ø 5.0 mm) faces out towards the blade. Both grooves face the ball cage. Mirror on the opposite side. From the centre outwards fit radial bearing, F5-10M, 0.15 mm shim and radial bearing.|大内径垫圈（Ø 5.2 mm）朝中心座，小内径垫圈（Ø 5.0 mm）朝外侧桨叶。两条滚道均朝向滚珠保持架。另一侧镜像安装。从内向外依次为径向轴承、F5-10M、0.15 mm 垫片、径向轴承。",
  "front",
);
sheet(
  11,
  "Blatthalter auf der Welle|Grips on spindle|主桨夹与横轴",
  "177-179 196",
  "A8 207,a8 206;A26 180-184,a26 199-203;A46 197,a46 204;A55 198,a55 205",
  "Je Seite die 1-mm-Scheibe zwischen Dämpfer und innerem Lager anordnen. Drucklager beidseits mit Ø 5,2 mm zum Zentralstück und Ø 5,0 mm zum Blatt ausrichten. Aussen sitzen Scheibe 3 × 6 × 0,8 und M3-Stoppmutter. Die TRON-Steckschlüssel greifen von beiden Seiten auf die M3-Muttern. Schlüsselweite 5,5 mm am Kit prüfen.|Place a 1 mm washer between damper and inner bearing on each side. On both sides Ø 5.2 mm faces the head block and Ø 5.0 mm faces the blade. A 3 × 6 × 0.8 washer and M3 locknut sit outboard. Use opposite TRON sockets on the M3 nuts. Verify 5.5 mm across flats.|两侧阻尼胶与内轴承间各一片1毫米垫片。镜像排列。外侧为3 × 6 × 0.8垫圈和M3锁母。两侧用TRON套筒。核对5.5毫米对边。",
  "front",
);
sheet(
  12,
  "Blatthalterarme|Grip arms|主桨夹臂",
  "177-184 196-207",
  "Z15 242,z15 241;S14 186;D10 185 208;S14 187;B24 239;B24 238",
  "Die ausgefräste Seite beider Arme zeigt zum Zentralstück, die glatte Seite zum Blatt. Die Ausfräsung über die Lasche des Blatthalters schieben, bis die Bohrungen fluchten. Zuerst innen mit M2,5 × 4 befestigen. Dann den kurzen Ansatz der Sechskanthülse in die äussere Senkung setzen und von der Gegenseite mit M2,5 × 6 verschrauben. Zuletzt die Kugelbolzen einsetzen. Zweites Schraubenpaar gespiegelt ergänzt.|Face the recessed side of each arm towards the hub and the flat side towards the blade. Slide the recess over the grip tab until the holes align. Fit the inner M2.5 × 4 first. Seat the short spigot of the hex standoff in the outer counterbore and secure it with M2.5 × 6 from the opposite side. Fit the ball studs last. The second pair of screws is mirrored.|两侧铝臂的铣槽面朝向中央轮毂，平面朝向桨叶。将铣槽套入桨夹凸耳，对齐孔位。先用 M2.5 × 4 固定内孔，再把六角套筒短凸台放入外侧沉孔，从对侧用 M2.5 × 6 固定。最后装球头。另一侧螺钉为镜像补绘。",
  "top",
);
sheet(
  13,
  "Mitnehmer · optionaler Aufbau|Driver · optional parts view|随动臂 · 可选分解图",
  "190",
  "z11 211;Z13 212;Z22 213;z23 189;z11 193,Z13 219;Z21 220;z24 192 191;S29 221",
  "Die 0,15-mm-Scheibe liegt zum Kopf. Zwei 683ZZ mit 1-mm-Hülse und zwei MR52 mit 0,5-mm-Ring zuordnen. Der Ring heisst im STEP 1 mm. Nur zur Kontrolle des Aufbaus. Vormontierte Mitnehmer zusammenlassen.|Face the 0.15 mm shim toward the head. Pair two 683ZZ with the 1 mm spacer and two MR52 with the 0.5 mm shim, labelled 1 mm in STEP. For reference only. Leave preassembled drivers together.|0.15毫米垫片朝头部。两只683ZZ配1毫米套筒，两只MR52配0.5毫米垫片，模型名称为1毫米。仅供参考，请保留预装随动臂。",
  "side",
);
const driverDetail = { ...pages[13], optional: true };
sheet(
  13,
  "Mitnehmer sichern · 2×|Secure drivers · 2×|锁固随动臂 · 2×",
  "189-193 211-213 219-221",
  "V0 221",
  "Beide Mitnehmer einzeln prüfen. Die dünne Passscheibe auf der Innenseite des Hebels nicht verlieren. Lager, Distanzhülse und Kugelpfanne zusammenlassen. Die Gelenkschraube herausdrehen, wenig Loctite 243 aufs Gewinde geben und wieder eindrehen. Leichtlauf prüfen.|Check each driver. Keep the thin shim on the inner face of the arm. Leave the bearings, spacer and socket together. Remove the pivot screw, apply a little Loctite 243 to its thread and refit. Check free movement.|逐一检查两个随动臂。勿遗失臂内侧的薄垫片。轴承、隔套和球扣保持预装。旋出关节螺钉，螺纹涂少量 Loctite 243 后装回，检查转动顺畅。|Controllare i due trascinatori uno alla volta. Non perdere il rasamento interno. Lasciare insieme cuscinetti, distanziale e uniball. Svitare la vite dello snodo, applicare poco Loctite 243 e riavvitare. Verificare la scorrevolezza.|Contrôler chaque entraîneur. Ne pas perdre la rondelle fine du côté intérieur du bras. Laisser les roulements, l’entretoise et la chape en place. Dévisser la vis de pivot, appliquer un peu de Loctite 243 sur le filet et revisser. Vérifier la liberté de mouvement.",
  "front",
);
sheet(
  14,
  "Mitnehmer und Hauptrotorwelle|Drivers and main shaft|随动臂与主轴|Trascinatori e albero principale|Entraîneurs et arbre principal",
  "177-187 196-208 238 239 241 242",
  "Z54 214;Z14 189,z14 222;Z32 190 193 219-221 192 191 211-213,z32 223-226;y60 240;N15 217;S25 218",
  "Je eine M3 × 18 durch den Hebel stecken und die Passscheibe aufschieben. Beide Mitnehmer mit Loctite 243 am Zentralstück festschrauben. Hauptrotorwelle einschieben, Querbohrungen ausrichten, Mutter in die Ausfräsung setzen und Querbolzen eindrehen.|Pass each M3 × 18 through its arm and fit the shim. Secure both drivers to the hub with Loctite 243. Insert the main shaft, align the holes, seat the nut in the recess and tighten the cross bolt.|每侧穿入 M3 × 18 螺钉并套上垫片。使用 Loctite 243 将两臂锁紧在中央座上。插入主轴，对齐横孔，放入螺母并拧紧横栓。|Inserire ogni M3 × 18 nella leva e aggiungere il rasamento. Fissare entrambi i trascinatori al mozzo con Loctite 243. Inserire l’albero, allineare i fori, posizionare il dado nella sede e serrare la vite trasversale.|Passer chaque M3 × 18 dans le bras et enfiler la rondelle. Fixer les deux entraîneurs au moyeu avec de la Loctite 243. Insérer l’arbre, aligner les trous, loger l’écrou et serrer la vis transversale.",
  "side",
);
sheet(
  15,
  "Taumelscheibe und Kugelbolzen|Swashplate and ball studs|十字盘及球头",
  "188 194 195 228-230",
  "B15 233;B15 232;B6 235;B6 234;B6 236;B6 237;B24 231;V0 228;C0 228;Q0 229",
  "6705ZZ und Gelenklager GE8C als Einheit prüfen. Innenring und Unterring zusammenlassen. Jeden Kugelbolzen entlang seiner Bohrungsachse einsetzen. Die beiden äusseren Kugeln gehören zu den Rollservos. Führungsstift nach hinten ausrichten. Vordere Klemmschraube herausdrehen, Loctite 243 aufs Gewinde geben und nur mit zwei Fingern leicht anziehen. Zu festes Anziehen beschädigt das Lager.|Inspect the 6705ZZ and GE8C together. Keep the inner and lower rings together. Align each stud with its own bore. Outer studs connect to the roll servos. Point the guide pin aft. Remove the front clamp screw, apply Loctite 243 and tighten lightly with two fingers only. Overtightening damages the bearing.|整体检查6705ZZ和GE8C，不拆内圈和下环。球头沿各自孔轴装入。外侧球头连接横滚舵机，导销朝后。 旋出前夹紧螺钉，涂 Loctite 243，仅用两指轻轻拧紧，过紧会损坏轴承。|Verifica insieme 6705ZZ e GE8C. Mantieni uniti gli anelli interno e inferiore. Avvita le sfere in asse, con il perno guida verso la coda. Estrai la vite anteriore, applica Loctite 243 e serra leggermente con due dita per non danneggiare il cuscinetto.|Contrôler ensemble le 6705ZZ et le GE8C. Garder les bagues intérieure et inférieure assemblées. Visser les rotules dans leur axe, pion de guidage vers l’arrière. Retirer la vis avant, appliquer de la Loctite 243 et serrer légèrement avec deux doigts pour préserver le roulement.",
  "top",
);
sheet(
  16,
  "Taumelscheibe und Gestänge|Swashplate and linkages|十字盘与连杆|Piatto oscillante e tiranti|Plateau cyclique et tringles",
  "177-187 196-208 238 239 241 242 189-193 211-214 219-226 240 217 218",
  "y173 188 194 195 228-237;C0 191 226;L0 236 237;L0 232 233;L0 231;P0 227",
  "Die vormontierte Taumelscheibe leicht verdreht von unten auf die befestigte Hauptrotorwelle schieben. Zurückdrehen und beide Mitnehmer aufclipsen. Anschliessend die Gestänge vorbereiten.|Slide the assembled swashplate up the secured shaft at a slight rotation. Turn it back, clip on both drivers and prepare the links.|将已组装的十字盘稍微旋转，从下方套上已固定的主轴。转回后扣好两侧随动臂，准备连杆。|Ruotare leggermente il piatto assemblato e infilarlo dal basso sull’albero fissato. Riallinearlo, agganciare i due trascinatori e preparare i tiranti.|Tourner légèrement le plateau assemblé et le glisser par le bas sur l’arbre fixé. Le réaligner, clipser les deux entraîneurs et préparer les tringles.",
  "front",
);
sheet(
  17,
  "Heckgehäuse und Hebelgabel|Tail case and pitch fork|尾箱与变距叉",
  "87",
  "Z10 109;Z13 110;z14 108;S5 111 115;z16 112;Y7 117,y7 119;Y13 116,y13 120;S20 118;S20 121;Y9 113,y9 114",
  "Erstes 694ZZ von oben in den offenen Innenraum führen und seitlich in den nabenseitigen Sitz schieben. Zweites 694ZZ aussen auf der Finnenseite ansetzen. Danach den Träger anschrauben. Gabel von der Nabenseite ansetzen. Innen je eine 1,5-mm-Hülse, aussen je ein MR52. Die beiden Mitnehmerstifte zeigen zueinander. Die Gabel muss für Seite 22 frei schwenken. Vormontierte Teile zusammenlassen.|Lower the first 694ZZ into the open case and slide it sideways into the hub-side seat. Fit the second 694ZZ from outside on the fin side. Then fasten the bracket. Offer the fork from the hub side. Each pivot takes a 1.5 mm sleeve inside and an MR52 outside. Pins face each other. The fork must swing freely for page 22. Leave preassembled parts intact.|第一个694ZZ从上方放入空腔，再向桨毂侧推到位。第二个从垂尾侧外部装入。然后固定支架。由桨毂侧装叉臂，内侧各装1.5毫米套筒，外侧各装MR52。两销相对，确认叉臂可自由摆动，以便第22页装配。预装件勿拆。",
  "back",
);
sheet(
  18,
  "Hecknabe und Dämpfung|Tail hub and dampers|尾桨毂与阻尼",
  "89",
  "t8 97,T8 98;t15 99,T15 100;T27 101;Q0 101",
  "Die Querachse durchläuft zwei Dämpfer. Die Bundbuchsen reduzieren die Bohrungen von 4 auf 3 mm. Beide breiten Bunde weisen zu den Blatthaltern. Die 39-mm-Achse mittig prüfen.|Two dampers surround the cross shaft. Flanged bushes reduce 4 to 3 mm. Wide shoulders face the grips. Verify the 39 mm spindle is centred.|两侧阻尼胶配带肩轴套，孔径从4降至3毫米。凸缘朝桨夹。确认39毫米横轴居中。",
  "back",
);
sheet(
  19,
  "Heckblatthalter im Schnitt|Tail grip section|尾桨夹剖面",
  "138",
  "t10 137;T23 125;T29 126;T35 139;B12 124;Q0 126 125",
  "Die grössere Bohrung (Ø 3,2 mm) zeigt zur Hecknabe, die kleinere (Ø 3,0 mm) nach aussen zum Heckblatt. Beide Laufrillen zeigen zum Kugelkäfig. Gegenseite spiegelbildlich aufbauen. Von innen nach aussen · MR83, F3-6M, 0,15-mm-Shim, MR83. Kugelbolzen vor dem Aufschieben montieren.|The larger bore (Ø 3.2 mm) faces the tail hub. The smaller bore (Ø 3.0 mm) faces out towards the tail blade. Both grooves face the ball cage. Mirror the opposite side. Fit MR83, F3-6M, 0.15 mm shim and MR83 from inside out. Fit the ball stud before sliding on the grip.|大内径垫圈（Ø 3.2 mm）朝尾桨毂，小内径垫圈（Ø 3.0 mm）朝外侧尾桨叶。两条滚道朝滚珠保持架。另一侧镜像安装。由内向外依次为 MR83、F3-6M、0.15 mm 垫片和 MR83。套入前安装球头。",
  "back",
);
sheet(
  20,
  "Beide Heckblatthalter|Both tail grips|两侧尾桨夹",
  "89 97-101",
  "T20 137-139 125 126 124,t20 134-136 129 130 123;T32 127,t32 145;T42 128,t42 131",
  "Drucklager beidseits mit Ø 3,2 mm zur Hecknabe und Ø 3,0 mm zum Blatt ausrichten. Unter M2 sitzt die Scheibe mit Aussen-Ø 4,9 mm (Name 4 mm). Beide Kugeln bleiben montiert. Auf gleichmässigen Lauf unter leichtem Zug achten. Nabe und Heckwelle sind ein Teil. Die Steckschlüssel sind für die Darstellung auf 4 mm skaliert.|The hub is integral to the tail shaft. Sockets illustrated at 4 mm. On both sides Ø 3.2 mm faces the tail hub and Ø 3.0 mm faces the blade. M2 washer OD is 4.9 mm, labelled 4 mm. Keep both grip studs in place. Check uniform movement under slight tension and prevent over-centre travel.|尾轴与轮毂一体。套筒示例按4毫米缩放。两侧镜像排列。保留两侧球头。轻拉检查转动，避免越过死点。",
  "back",
);
sheet(
  21,
  "Heckpitchschieber · Einzelteile|Tail slider · parts view|尾变距滑套 · 分解图",
  "93",
  "Z8 92;z6 94;z12 95;Z20 91;z18 96;z26 102 105;T14 103 106;T8 104 107",
  "Optionale Explosionsansicht zur Kontrolle der vormontierten Einheit. Die Distanzhülse liegt zwischen den beiden MR85. Die beiden E-Ringe sichern die Gelenkstifte. Für den Einbau den Schieber zusammenlassen.|Optional view of the preassembled slider. The spacer sits between the two MR85 bearings. Two E-clips retain the pivot pins. Keep the slider assembled for installation.|预装滑套的可选分解示意。隔套位于两个 MR85 轴承之间，两个卡簧固定铰接销。安装时保持总成完整。",
  "back",
);
const sliderDetail = { ...pages[21], optional: true };
sheet(
  21,
  "Pitchschieber und Anlenkungen|Slider and links|滑套与连杆",
  "89 97-101 123-131 134-139 145",
  "Z55 91-96 102-107;C0 102 105;C0 103 106 104 107",
  "Schieber mit beiden MR85 und Hülse 5 × 6,2 × 2 mm zusammenlassen. Beide Pfannen zu den freien Kugelseiten drehen. Hülse vom freien Wellenende zur Nabe schieben. Erst auf Kugelhöhe zurückdrehen und beide Pfannen aufclipsen. Stifte und E-Ringe auf beiden Seiten prüfen.|Leave the slider, both MR85s and 5 × 6.2 × 2 mm sleeve assembled. Turn both sockets towards the free sides of the balls. Slide the sleeve from the shaft end to the hub. Rotate back at the balls, snap on both links and check both pins and E-clips.|保留两颗MR85和5 × 6.2 × 2毫米隔套，勿拆。将两球扣转向球头空侧，从轴端向桨毂推入。对准球头后转回扣合，检查两侧销及卡簧。",
  "back",
);
sheet(
  22,
  "Heckgehäuse schliessen und Heckwelle einsetzen|Close tail case and insert shaft|安装尾箱盖和尾轴|Chiudere la scatola e inserire l’albero di coda|Fermer le boîtier et insérer l’arbre de queue",
  "87 108-121 156-161 122",
  "Z10 148;S22 152 155;y23 142-144 88;z35 89 97-101 123-131 134-139 145 91-96 102-107;C0 112 113 114 93;C0 142;s12 90;C0 89;C0 90",
  "Deckel mit beiden seitlichen Schrauben befestigen. Gabel ausschwenken. Das verpresste 20T-Rad ohne Riemen von unten einsetzen. Shim 4 × 7 × 0,15 mm zur Finne. Welle von der Nabenseite einschieben, beide Stifte in die Ringnut schwenken und die Welle ins zweite Lager führen. Sackloch der Welle nach oben ausrichten. M3 × 4 von oben mit Loctite 243 nur ansetzen. Riemenrad halten und den Heckrotor vorsichtig in beide Richtungen bewegen. Erst bei deutlichem Anschlag auf beiden Seiten festziehen.|Secure the cover with both side screws. Swing the fork clear. Fit the pressed 20T pulley from below without the belt. Place the 4 × 7 × 0.15 mm shim on the fin side. Insert the shaft from the hub side, engage both pins in the groove and slide into the second bearing. Align the blind recess and start the M3 × 4 screw from above with Loctite 243. Hold the pulley and gently rock the rotor. Tighten only after feeling a distinct stop in both directions.|先用两颗侧面螺钉固定盖板。摆开叉臂，从下方装入压装好的20齿带轮，暂不装皮带。垂尾侧放4 × 7 × 0.15毫米垫片。从桨毂侧穿轴，将两销转入环槽，再将轴推入第二个轴承。对准盲孔，从上方稍旋入涂有 Loctite 243 的 M3 × 4。握住带轮轻转尾旋翼，确认两个方向均有明显止挡后再锁紧。|Fissa il coperchio con le due viti laterali. Inserisci la puleggia 20T dal basso senza cinghia, rasamento sul lato della deriva. Infila l’albero e porta i perni nella gola. Allinea il foro cieco e avvia il grano M3 × 4 dall’alto con Loctite 243. Tieni la puleggia e ruota leggermente il rotore nei due sensi. Serra solo dopo aver sentito due arresti netti.|Fixer le couvercle avec les deux vis latérales. Insérer la poulie 20T par le bas sans courroie, rondelle côté dérive. Introduire l’arbre et engager les axes dans la gorge. Aligner le trou borgne et engager la M3 × 4 par le haut avec la Loctite 243. Maintenir la poulie et tourner doucement le rotor dans les deux sens. Serrer seulement après avoir senti deux butées nettes.",
  "low",
);
sheet(
  23,
  "Heckhebel und Anlenkpunkt|Bellcrank and linkage|尾摇臂与球头",
  "87 108-111 115 88 90 142-144 89 97-101 123-131 134-139 145 91-96 102-107 112-114 116-121 148 152 155 156-161 122",
  "B18 163;y13 132;S24 133",
  "Kugelbolzen am unteren Hebel vor dem Ansetzen montieren. Hebel mit Kugel nach unten an der Gabel ausrichten und von unten verschrauben. Beide Stifte müssen in der Nut bleiben. Den Schieber von Hand über den ganzen Weg prüfen.|Fit the ball to the lower arm first. Offer the arm to the fork with the ball pointing down. Fasten from below. Keep both pins in the groove and check slider travel by hand.|先将球头装到下臂。球头向下，将下臂对准叉臂，从下方拧入螺钉。两销应在槽内，手动检查滑套全行程。",
  "back",
);
sheet(
  24,
  "Heckrolle · optionaler Aufbau|Tail roller · optional breakdown|尾导轮 · 可选分解图",
  "156",
  "P0 156;Z9 157;z10 158;z9 159;Z9 160,z9 161",
  "Nur zur Kontrolle. Die Heckrolle bleibt bei der Montage zusammen. Zwischen den beiden MR62 sitzt die Innenhülse. Auf jeder Seite liegt eine Aussenhülse an.|Reference only. Leave the roller assembled. The inner sleeve sits between the two MR62 bearings. An outer sleeve goes on each side.|仅供核对，安装时导轮保持整体。两只 MR62 轴承之间放内套筒，两侧各有外套筒。",
  "side",
);
const tailRollerDetail = { ...pages[24], optional: true };
sheet(
  24,
  "Riemen einlegen und Niederhalter montieren|Fit belt and keeper|安装皮带和压带轮|Montare cinghia e pressore|Poser la courroie et le presseur",
  "87 108-111 115 88 90 142-144 89 97-101 123-131 134-139 145 91-96 102-107 112-114 116-121 132 133 163 156-161 122 148 152 155",
  "V0 122;C0 142 143 144;C0 156-161;S23 122;C0 151 154;C0 162;C0 150;C0 154 149;C0 149 154 151 162 150;S22 153;Q0 150 151",
  "Rolle mit Hülsen abheben, Riemen auflegen und Rolle wieder sichern. Auf die M2 × 10 zuerst ein MR52, die 0,5-mm-Distanzscheibe und das zweite MR52 schieben. Loctite 243 auf das freie Gewinde geben und die Schraube in die Sechskantstütze drehen. Die komplette Einheit innen anlegen und von aussen mit M2 × 6 befestigen. Spalt prüfen.|Remove the roller with its spacers, fit the belt and refit the roller. Slide one MR52, the 0.5 mm spacer and the other MR52 onto the M2 × 10. Apply Loctite 243 to the exposed thread and screw into the hex post. Fit the unit inside and secure from outside with the M2 × 6. Check clearance.|取下导轮和两侧隔套，装入皮带并固定导轮。将一个 MR52、0.5 mm 垫片和第二个 MR52 依次套上 M2 × 10。外露螺纹涂 Loctite 243，旋入六角支柱。将总成放在盖板内侧，从外侧用 M2 × 6 固定。检查间隙。|Rimuovi il rullo con i distanziali, posa la cinghia e rimonta il rullo. Infila sulla M2 × 10 un MR52, il rasamento da 0,5 mm e il secondo MR52. Applica Loctite 243 al filetto libero e avvita nel distanziale esagonale. Accosta il gruppo all’interno e fissalo da fuori con la M2 × 6. Verifica il gioco.|Déposer le galet avec ses entretoises, poser la courroie et remonter le galet. Enfiler sur la M2 × 10 un MR52, la cale de 0,5 mm et le second MR52. Appliquer la Loctite 243 sur le filetage libre et visser dans l’entretoise hexagonale. Placer le tout à l’intérieur et fixer de l’extérieur avec la M2 × 6. Vérifier le jeu.",
  "side",
);
sheet(
  25,
  "Heckgestänge verkleben|Bond the tail pushrod|粘接尾推杆",
  "170 169 171",
  "C0 169 171;E0 169;d49 169;E0 171;D49 171;L0 170;d19 167,D19 168",
  "Die 3.8-Endstücke sind im STEP jeweils ein Teil. Sitz trocken prüfen. Nur bei bestätigter Klebeausführung 2K-Epoxidharz nach Herstellerangabe verwenden. Die Aussengewinde bleiben frei. Eingeschlossene Luft kann die Endstücke herausdrücken. Beide Enden bis zur vollständigen Aushärtung fixieren. Die Führung kommt auf Seite 26 ans Heckrohr.|Each 3.8 end fitting is one STEP part. Dry fit first. Use two-part epoxy per manufacturer instructions only if bonding is specified. Keep external threads clean. Trapped air may push the ends out. Restrain both ends until fully cured. The guide fits onto the boom on page 26.|3.8 每个端头在模型中均为一体件。先试装，确认需粘接后按厂家要求使用双组分环氧胶。保持外螺纹清洁。封闭空气可能顶出端头，完全固化前固定两端。第26页将导向座套上尾管。",
  "front",
);
sheet(
  26,
  "Heckrohr, Führung und Finne|Boom, guide and fin|尾管、导向座与垂尾",
  "87-139 142-145 148-163",
  "x266 147;P0 146;H12 166;Z0 164;Z0 165;C0 166 164 165;F0 166;f0 166;G0 165;J0 165;H15 147;y12 167-171;C0 168",
  "Führung aufschieben und Riemen durchführen. Heckeinheit einschieben. Beide Schrauben in die Finne stecken. #164 und #165 bündig aufschieben. Paket ansetzen und gleichmässig verschrauben. Gegenplatte mit zwei Schrauben befestigen. Führung ausrichten, klemmen und Gestänge einklipsen. Ergänzte Teile und Längen am Kit prüfen.|Slide on guide, thread belt and insert tail. Put both screws through the fin. Slide #164 and #165 flush against it. Fit and tighten evenly. Fit the opposite plate with two screws. Align and clamp guide, then clip in rod. Check added parts and lengths on kit.|先套导向座，穿皮带，插入尾箱。两颗螺钉穿过尾翼后套上 #164、#165，贴合并整体锁紧。用两颗螺钉固定对侧板。对齐并夹紧导向座后卡入推杆。核实补画零件和长度。",
  "front",
);
sheet(
  27,
  "Haubenhalter vorbereiten|Prepare canopy posts|准备头罩支柱",
  "256",
  "Z13 175;S15 26",
  "Hinteren Haubenhalter an der Trägerplatte befestigen. Für die Gegenseite spiegelbildlich vorbereiten. Vorderen Halter und 48-mm-Querbolzen erst an der CFK-Platte verbinden.|Fasten the rear canopy post to its bracket. Prepare the opposite pair as a mirror image. Join the front post and 48 mm cross member only at the carbon panel.|先将后头罩柱固定至支板，另一侧对称准备。前柱与48毫米横柱待安装碳板时再连接。",
  "front",
);
sheet(
  28,
  "Reglerauflage und Querbolzen|ESC tray and posts|电调板与横柱",
  "32 33",
  "Y18 35;S23 36",
  "Beide vorderen Querbolzen tragen die schräge Reglerplatte. Die 48-mm-Stütze am Haubenhalter liegt tiefer. Senksitz prüfen und fehlende Befestigungen mit dem Kit abgleichen.|Two front posts support the angled ESC plate. The 48 mm canopy post sits below. Check countersink and missing hardware against kit.|前两横柱支撑倾斜电调板。48毫米头罩柱在下方。核实沉孔及缺少的紧固件。",
  "front",
);
sheet(
  29,
  "Heckrohrklemmen und FBL-Platte|Boom clamps and FBL tray|尾管夹与飞控板",
  "49 50",
  "Y15 34;S24 51-54;S19 57 58",
  "Beide Klemmen fluchtend ausrichten. Die Köpfe der schrägen M3 × 15 zeigen zur Seitenplatte #84. Die CFK-Platte über den Klemmen verbindet vier Senkstellen. Die schrägen M3 × 15 bleiben bis zur Riemenkontrolle auf Seite 52 lose. Das Modell zeigt je Senkschraube 7,5 mm Gesamtlänge, der Name nennt 6 mm. Vor Auswahl klären.|Align both clamp bores with the angled M3 × 15 screw heads facing side plate #84. Carbon tray spans four countersinks. Leave both angled M3 × 15 screws loose until the belt check on page 52. Countersunk screws measure 7.5 mm overall but are labelled 6 mm. Confirm first.|两夹孔同轴，斜向 M3 × 15 螺钉头朝向 #84 侧板。碳板跨四个沉孔。斜向M3 × 15先松装，第52页检查皮带后再固定。沉头螺钉全长7.5毫米，名称6毫米，先核实。",
  "front",
);
sheet(
  30,
  "Führungsrollen · optionaler Aufbau|Preassemble frame idlers|预装机架导轮",
  "252 253",
  "Y10 254 255;C0 252 253;C0 255 254;P0 63;Y6 64 65;C0 253 252;Y12 66;S20 69 70",
  "Je Rolle oben ein MR62 einsetzen. Von unten die Hülse zentrieren und das zweite Lager einsetzen. Beide Rollen auf Leichtlauf prüfen. Erst jetzt je eine Scheibe auf den Halter legen und die fertigen Rollen aufsetzen. Untere Lager und Hülsen analog zur Heckrolle ergänzt. Scheiben am Kit prüfen, CAD 0,5 mm statt Nennmass 1 mm.|Seat one upper MR62 per roller. Centre the sleeve from below and fit the lower bearing. Check both rollers spin freely. Then place one shim per station on the support and lower the complete rollers. Lower bearings and sleeves illustrated from the tail idler. Check shims, CAD 0.5 mm vs nominal 1 mm.|每轮先装上方MR62，从下方对正套筒后装下轴承。检查转动顺畅。此时在支座两端各放一片垫片，再装完整导轮。下轴承及套筒参照尾导轮补绘。垫片模型0.5毫米，标称1毫米，请核实。",
  "side",
);
const frameRollerDetail = { ...pages[30], optional: true };
sheet(
  30,
  "Führungsrollen sichern|Secure guide rollers|锁固导轮",
  "63-66 69 70 252-255",
  "V0 69;V0 70",
  "Den vormontierten Halter zusammenlassen. Eine M2 × 16 herausdrehen, wenig Loctite 243 auftragen und wieder eindrehen. Erst dann die zweite Schraube sichern. Beide Rollen müssen frei laufen.|Leave the bracket assembled. Remove one M2 × 16, apply a little Loctite 243 and refit. Repeat for the other screw. Both rollers must spin freely.|支架保持预装。逐颗旋出 M2 × 16，涂少量 Loctite 243 后装回。确认两只导轮转动顺畅。",
  "side",
);
sheet(
  31,
  "Servohebel und Kugeln|Servo horns and studs|舵臂与球头",
  "266 269 268",
  "B10 267 257;C0 267 257;B10 258;C0 258",
  "Standard für beide Rollservos und das Nickservo ist 13 mm von der Servoachse bis zur Kugelmitte. Vorläufiger Bereich ca. 12,5 bis 15 mm. Für alle drei Hebel denselben Abstand wählen. Der linke Hebel #266 misst im CAD 13,5 mm. Die Masslinien zeigen den Standard. M2-Muttern hinten aufschrauben. Antrieb trennen, Servos nach FBL-Anleitung zentrieren und 90° sowie gleiche Wege prüfen.|Use 13 mm from shaft centre to ball centre on both aileron servos and the elevator servo. Provisional range approx. 12.5 to 15 mm. Use the same radius for all three. The CAD radius of left horn #266 is 13.5 mm. Dimension labels show the standard. Fit M2 nuts on the reverse. Isolate the drive, centre the servos per FBL instructions and check 90° and equal travel.|两只横滚舵机与升降舵机的标准轴心至球心距离均为13毫米。暂定范围约12.5至15毫米。三个舵臂使用相同孔距。左舵臂 #266 的模型孔距为13.5毫米，图中标注标准值。背面装上M2螺母。断开动力，按飞控说明回中，检查中位90°和三路行程一致。",
  "front",
);
sheet(
  32,
  "Hauptlagerbock|Main bearing block|主轴承座",
  "0",
  "Y9 3,y9 1;Y18 4,y18 2;Q0 3 1",
  "Oben und unten liegen je zwei MR148 unmittelbar nebeneinander. Beide Paare gerade an den Schultern ausrichten. Die 8-mm-Welle muss die vier Innenringe ohne seitliche Kraft durchlaufen.|Two adjacent MR148s at each end. Align both pairs squarely at their shoulders. Check the 8 mm shaft passes all four races without side load.|上下各两个相邻MR148。两对轴承对正台肩。8毫米主轴应无侧向力穿过四个内圈。",
  "front",
);
sheet(
  33,
  "Mittelplatte und Servositze|Centre plate and servo seats|中板与舵机座",
  "271",
  "Y17 0-4;S20 47 60 61;Y28 5;S38 6 7 8;Z16 9;S20 10 11;z16 12;S20 13 14",
  "Das lange Ende der Mittelplatte weist zum Heck. Oben sitzt der gemeinsame Servoträger auf dem Lagerbock. Unten bilden die zwei kleinen Halter ein Paar. Die kurzen M2,5 × 4 oben von den M2,5 × 8 unten trennen.|Long end of centre plate aft. Upper mount sits on the block. Lower mounts form a pair. Separate short M2.5 × 4 top screws from M2.5 × 8 below.|中板长端朝后。上座置于轴承座上，下方两小座成对。上部M2.5 × 4，下部M2.5 × 8。",
  "front",
);
sheet(
  34,
  "Stützen der Servoplattform|Servo platform supports|舵机平台支撑",
  "271 0-14 47 60 61",
  "X16 276;S20 277;S20 278;x17 272;S26 273 274",
  "Distanzstütze #276 zwischen den Platten ausrichten und unten und oben verschrauben. Vordere Stütze #272 befestigen. Den Nickservoträger #15 beiseitelegen, damit die Schrauben beider Rollservos frei zugänglich bleiben.|Fit spacer #276 between the plates and secure it at the bottom and top. Fit front brace #272. Set the elevator bracket #15 aside to keep the screws of both aileron servos accessible.|将隔柱 #276 放在两板之间，从下方和上方固定。安装前支撑 #272。暂不安装升降舵机座 #15，留出拧紧两个横滚舵机螺钉的空间。",
  "side",
);
sheet(
  35,
  "Motorplatte und Gegenlager|Motor plate and support|电机板和支撑轴承",
  "43",
  "Y14 44;Y34 28;Q0 44",
  "Das Gegenlager 5 × 11 × 4 von der offenen Seite in den Bock setzen. Bock unter der Platte am Lochbild ausrichten. Die Bohrung für die Motorwelle muss fluchten. Motor, Ritzel und Gegenlager vor dem Befestigen gemeinsam einpassen.|Seat the 5 × 11 × 4 bearing from the open side of its block. Align the block under the plate with the motor shaft bore. Dry-fit motor, pinion and support before fastening.|从支座开口侧装入5 × 11 × 4轴承，支座在板下对准电机轴孔。紧固前试配电机、小齿轮和支座。",
  "front",
);
sheet(
  36,
  "Motor und Ritzel vorbereiten|Prepare motor and pinion|准备电机与小齿轮",
  "28 43 44",
  "C0 44;C0 28;S18 45;S18 46;C0 43;C0 45",
  "18T-Ritzel lose auf die 5-mm-Welle schieben, Ring zum Motor. Motor mit 2 × M3 × 8 und 2 × M3 × 6 befestigen. Ritzel bis ans Gegenlager drücken. Madenschraube M3 × 4 mit Loctite 243 mittig auf der Abflachung der Motorwelle festziehen.|Slide the 18T pinion loosely onto the 5 mm shaft, ring towards the motor. Fasten motor with two M3 × 8 and two M3 × 6 screws. Press pinion against support bearing. Apply Loctite 243 to the M3 × 4 and tighten against the centre of the shaft flat.|18T 齿轮松套在 5 mm 轴上，环朝电机。用两颗 M3 × 8 和两颗 M3 × 6 固定电机后，将齿轮向支承轴承下压到底。M3 × 4 涂 Loctite 243 后对准轴扁位中心锁紧。|Infila il pignone 18T sull’albero da 5 mm, anello verso il motore. Fissa il motore con due M3 × 8 e due M3 × 6. Premi il pignone sul cuscinetto. Serra il grano M3 × 4 con Loctite 243 al centro del piano dell’albero.|Enfiler le pignon 18T sur l’arbre de 5 mm, bague vers le moteur. Fixer le moteur avec deux M3 × 8 et deux M3 × 6. Pousser le pignon contre le roulement. Serrer la M3 × 4 avec de la Loctite 243 au centre du méplat.",
  "low",
);
sheet(
  37,
  "Rollservos und Hebel auf 90°|Aileron servos and 90° horns|横滚舵机与舵臂90°对中",
  "271 0-14 47 60 61 272-274 276-278",
  "Z24 24;H11 24;z24 265;H11 265;x9 266 267;H7 266;x9 269 257;H7 269;C0 266 269",
  "Beide Rollservos von aussen einsetzen und mit je vier Schrauben befestigen. Antrieb trennen und die Servos nach FBL-Anleitung zentrieren. Die vorbereiteten Hebel von Seite 31 aufsetzen. Bei Servomitte muss jeder Hebel im 90°-Winkel zur Gestängerichtung stehen. Mittelschrauben sichern und beide Winkel prüfen, bevor der Nickservoträger dazukommt.|Fit both aileron servos from outside with four screws each. Isolate the drive and centre the servos per FBL instructions. Fit the horns prepared on page 31. At neutral each horn must be at 90° to the linkage direction. Secure the centre screws and check both angles before fitting the elevator bracket.|从外侧装两只横滚舵机，各用四颗螺钉固定。断开动力，按飞控说明回中。装上第31页预装的舵臂。中位时舵臂与连杆方向须成90°。固定中心螺钉，安装升降舵机座前复查两侧角度。",
  "mounts",
);
sheet(
  38,
  "Nickservo mit Träger montieren|Fit elevator servo and bracket|安装升降舵机组件",
  "271 0-14 47 60 61 272-274 276-278 24 265 266 267 269 257",
  "z26 263;H11 263;z10 268 258;H8 268;Y14 16;S24 17 18;X72 15;S17 22 23",
  "Nickservo #263 am losen Träger #15 mit vier Schrauben befestigen. Servo zentrieren, vorbereiteten Hebel und Brücke montieren. Erst nach Kontrolle beider Rollservos die Einheit auf die Mittelplatte setzen. Von unten mit #22 und #23 verschrauben. Die senkrechte Führung #19 folgt nach der Hauptwelle.|Secure elevator servo #263 to loose bracket #15 with four screws. Centre the servo and fit the prepared horn and bridge. Check both aileron servos before seating the unit on the centre plate. Secure from below with #22 and #23. Fit vertical guide #19 after the main shaft.|在独立支架 #15 上用四颗螺钉安装升降舵机 #263。舵机回中后装已备好的舵臂及桥板。检查两个横滚舵机后再将组件放在中板上。从下方拧入 #22 和 #23。装好主轴后再安装竖直导板 #19。",
  "back",
);
sheet(
  39,
  "Heckaufnahme mit Servoplattform verbinden|Join boom mount to servo platform|连接尾管夹组件与舵机平台",
  "271 0-14 47 60 61 272-274 276-278 24 265 266 267 269 257 15-18 22 23 263 268 258",
  "y30 34 49 50 51-54 57 58;S17 48;S17 62",
  "Die vormontierte Heckaufnahme von Seite 29 unter der Servoplattform ausrichten. FBL-Platte #34 von unten mit #48 und #62 an der Mittelplatte #271 verschrauben. Beide Schrauben jetzt sichern, solange der Zugang frei ist. Die Seitenplatten mit dem Heckservo erst danach ansetzen. Die schrägen Klemmschrauben #57 und #58 bleiben lose.|Align the boom mount from page 29 under the servo platform. Fasten FBL tray #34 to centre plate #271 from below with #48 and #62. Secure both while access is clear. Only then fit the side frames with the tail servo. Leave the angled clamp screws #57 and #58 loose.|将第29页预装的尾管夹组件对准舵机平台下方。趁底部无遮挡，用 #48 和 #62 从下方将飞控板 #34 固定到中板 #271。确认两颗螺钉已固定，再装带尾舵机的侧板。斜夹紧螺钉 #57 和 #58 保持松动。",
  "low",
);
sheet(
  40,
  "Heckservo wählen|Tail servo options|尾舵机选择",
  "84 173",
  "Z45 85;z45 174;K12 85 174;W9 85 174;H13 85 174",
  "Nur ein Servo montieren. Mini an #84 oder Micro an #173. Hinter jede Servolasche eine schwarze Klemmplatte legen. Aussen je eine Scheibe unter jeden Schraubenkopf setzen. Klemmteile und Schrauben sind nach Referenz ergänzt und fehlen im STEP. Ausführung am Kit prüfen.|Install one servo only. Mini on #84 or Micro on #173. Place a black backing plate behind each mounting ear and a washer under each screw head on the outside. Clamps and fasteners are illustrated from reference and absent from STEP. Verify hardware on the kit.|仅安装一个舵机。Mini 装于 #84 或 Micro 装于 #173。每个舵耳背面放一块黑色夹板，外侧每颗螺钉头下加一片垫圈。夹板和紧固件按参考图补绘，STEP 中缺失，请核对套件。",
  "compare",
);
sheet(
  41,
  "Heckservohebel|Tail horn|尾舵机臂",
  "84 85",
  "B10 86;C0 86;Z24 172;H9 172;C0 172",
  "Antrieb trennen, Heckservo im FBL zentrieren. Kugel am losen Hebel mit M2-Mutter sichern. Hebel aufsetzen, bei Neutralstellung 90° zum Heckrohr prüfen und Mittelschraube einsetzen. Beide Endlagen prüfen. Mini · aussen 13,5 mm, innen 10 mm. Micro · Hebel schematisch, Loch und Schraube am Servo prüfen.|Disconnect drive and centre the tail servo in the FBL. Secure ball to horn with M2 nut. Fit horn at 90° to the boom at neutral and install centre screw. Check both limits. Mini · outer 13.5 mm, inner 10 mm. Micro · horn illustrative, verify hole and screw on servo.|断开动力，在飞控中将尾舵机回中。用 M2 螺母固定球头，装舵臂并确认中位时与尾管成90°，再装中心螺钉。检查两端行程。Mini 外孔13.5 mm，内孔10 mm。Micro 舵臂为示意，核实孔位与螺钉。",
  "front",
);
sheet(
  42,
  "Erste CFK-Seitenplatte vorbereiten|Prepare the first carbon frame|准备第一块碳纤侧板",
  "173",
  "z13 39;S14 40 41;z26 32 33 35 36;S18 37 38;z18 279;V0 176;Z22 176;z25 63-66 69 70 252-255;S16 67 68",
  "Die lose Seitenplatte #173 abstützen. Akkuschiene innen anlegen und von aussen verschrauben. Reglerauflage, Querbolzen und vormontierte Rollenführung nacheinander befestigen. Die verbundene Servo- und Heckbaugruppe von Seite 39 bleibt bis zum nächsten Schritt auf der Werkbank.|Support loose panel #173. Fit the battery rail inside and secure from outside. Attach the ESC tray, cross post and complete idler assembly in turn. Leave the joined servo and boom assembly from page 39 on the bench until the next step.|支好独立侧板 #173。内侧装电池导轨，从外侧固定。依次装电调板、横柱和预装的导轮组件。第39页已连接的舵机与尾管夹组件留到下一步安装。",
  "back",
);
sheet(
  43,
  "Erste Seitenplatte ansetzen|Fit the first side frame|装第一块侧板",
  "271 0-14 47 60 61 272-274 276-278 24 265 266 267 269 257 15-18 22 23 263 268 258 34 49 50 51-54 57 58 48 62",
  "Z48 173 39-41 32 33 35-38 279 176 63-66 69 70 252-255 67 68;S16 55 56 59 270;Z16 256 175 26;H14 271",
  "Vor dem Ansetzen prüfen, dass #48 und #62 von unten fest sitzen. Die vorbereitete Platte #173 seitlich an die komplette Einheit führen. Zuerst die Heckrohrklemmen seitlich befestigen. Dann den hinteren Haubenhalter ausrichten und die Mittelplatte seitlich verschrauben. Die schrägen Klemmschrauben bleiben lose.|Check that #48 and #62 are secure underneath. Offer prepared panel #173 to the joined assembly from the side. Fasten the sides of the boom clamps first. Align the rear canopy bracket and bolt the centre plate to the frame. Leave the angled clamp screws loose.|确认底部 #48 和 #62 已固定。从侧面将预装的侧板 #173 对准整体组件。先从侧面固定尾管夹，再对齐后头罩座并固定中板。斜夹紧螺钉保持松动。",
  "front",
);
sheet(
  44,
  "Motorgruppe und Verstärkung|Motor assembly and brace|电机组与加强条",
  "271 0-14 47 60 61 272-274 276-278 24 265 266 267 269 257 15-18 22 23 263 268 258 34 49 50 51-54 57 58 48 62 173 39-41 32 33 35-38 279 176 63-66 69 70 252-255 67 68 55 56 59 270 256 175 26",
  "z31 28 43-46;Z12 25;S18 27 31;S18 29 30",
  "Die Motorgruppe von innen an #173 ansetzen. Die Verstärkung #25 aussen auflegen. Erst mit der Servoplattform, dann mit der Motorplatte verschrauben. Die Rollservohebel müssen frei bleiben. Motorhalter nur leicht anlegen. Erst nach dem Einstellen des Flankenspiels auf Seite 56 festziehen.|Fit the motor assembly to #173 from inside. Place brace #25 outside. Fasten it to the servo platform first, then to the motor plate. Keep both aileron horns clear. Leave the motor mount adjustable until gear mesh is set on page 56.|从内侧装电机组，外侧放加强条 #25。先固定到舵机平台，再固定到电机座。确保两侧横滚舵臂活动自如。 电机座先预紧，第56页调好齿隙后再锁紧。",
  "front",
);
sheet(
  45,
  "Zweite CFK-Seitenplatte|Second carbon side frame|第二块碳纤侧板",
  "271 0-14 47 60 61 272-274 276-278 24 265 266 267 269 257 15-18 22 23 263 268 258 34 49 50 51-54 57 58 48 62 173 39-41 32 33 35-38 279 176 63-66 69 70 252-255 67 68 55 56 59 270 256 175 26 28 43-46 25 27 29-31",
  "M12 39;M14 40 41;z36 84 85 86 172;M13 25;M18 27 31;M18 29 30;M18 37 38;M18 55 56 59 270;M18 67 68;M17 256 175 26;V0 176;M22 176;H14 271",
  "Zweite Akkuschiene innen an #84 befestigen. Mini sitzt an #84, Micro bleibt an #173. Platte gerade ansetzen. Die Bohrungen müssen ohne Zug fluchten. Verstärkung und Baugruppen von aussen befestigen. Vor dem Festziehen beide Seiten auf Verzug prüfen. Gespiegelte Befestigungen am Kit abgleichen. Motorhalter nur leicht anlegen. Erst nach dem Einstellen des Flankenspiels auf Seite 56 festziehen.|Fit the second rail inside #84. Mini rides on #84, Micro stays on #173. Bring the panel in square. Holes must line up without force. Secure brace and assemblies from outside. Check both sides for twist before tightening. Verify mirrored fasteners on the kit. Leave the motor mount adjustable until gear mesh is set on page 56.|在#84内侧固定第二条导轨。Mini随#84移动，Micro留在#173。平行合拢，孔位应自然对齐。由外侧固定加强条及各组件。紧固前检查两侧无扭曲，镜像件以实物为准。 电机座先预紧，第56页调好齿隙后再锁紧。",
  "back",
);
sheet(
  46,
  "Landegestell|Landing gear|起落架",
  "271 0-14 47 60 61 272-274 276-278 24 265 266 267 269 257 15-18 22 23 263 268 258 34 49 50 51-54 57 58 48 62 173 39-41 32 33 35-38 279 176 63-66 69 70 252-255 67 68 55 56 59 270 256 175 26 28 43-46 25 27 29-31 84 85 86 172",
  "Z10 244 245,z10 246 247;S17 248;y37 251;H14 251",
  "Vier Kufenhalter an den Seitenplatten ausrichten und verschrauben. Kufen spannungsfrei ansetzen. Befestigungen an den vier Aufnahmen und von unten prüfen. Die fehlenden Schrauben sind anhand der Bohrungen ergänzt.|Align and secure four skid mounts on the frame. Seat the skids without stress. Check fasteners on both sides and below. Missing screws are illustrated from the hole pattern.|四个起落架座与侧板对齐并固定。装入起落架，检查两侧和底部紧固件。缺失螺钉按孔位补绘。",
  "low",
);
sheet(
  47,
  "Akkuschiene und Träger|Battery rail and tray|电池导轨与托板",
  "271 0-14 47 60 61 272-274 276-278 24 265 266 267 269 257 15-18 22 23 263 268 258 34 49 50 51-54 57 58 48 62 173 39-41 32 33 35-38 279 176 63-66 69 70 252-255 67 68 55 56 59 270 256 175 26 28 43-46 25 27 29-31 84 85 86 172 244-248 251",
  "P0 249;H0 249;C0 84;K0 84;W0 84;G0 84;J0 84;C0 249;C0 84 249",
  "Knopf und Raststück in Flugrichtung rechts montieren. Keil nach hinten, Schrauben von oben. Gehäuse von aussen einsetzen, innen mit Federscheibe und Mutter sichern. Deckelschraube herausdrehen, sichern und wieder einsetzen. Knopf ziehen und Träger einschieben. Loslassen und Zugprobe machen. Elite-Keil im Modell um 0,22 mm in der Höhe angepasst. Passung und Schrauben am Kit prüfen.|Fit the release and catch on the aircraft’s right. Wedge aft, screws from above. Insert housing from outside, secure with spring washer and nut inside. Remove, secure and refit the cap screw. Pull the knob and slide the tray in. Release and pull-test. Elite catch seat adjusted by 0.22 mm for illustration. Check fit and screws on kit.|旋钮和锁座装在机体右侧，楔尖朝后，从上方拧紧。由外装入锁体，内装弹垫和螺母。取下盖螺钉，防松后装回。拉出旋钮后插入托板，松手并轻拉检查。图中 Elite 锁座高度调整了 0.22 mm，请核对实物配合和螺钉。",
  "front",
);
sheet(
  48,
  "Deckelschrauben sichern|Secure cover screws|锁固上盖螺钉|Bloccare le viti del coperchio|Freiner les vis du couvercle",
  "71-83",
  "S0 80",
  "Der Hauptantrieb ist vormontiert. Lass den Deckel auf dem Hauptzahnrad. Drehe nur die markierte Schraube heraus. Gib wenig Loctite 243 auf das Gewinde und ziehe sie wieder fest. Wechsle dann zur gegenüberliegenden Schraube. Prüfe zum Schluss den Freilauf von Hand.|Leave the cover in place. Remove only the highlighted screw. Apply a little Loctite 243 to its threads and retighten it before moving to the opposite screw. Check the clutch by hand afterwards.|保持上盖就位。只取出高亮螺钉，在螺纹上涂少量Loctite 243并拧紧，再处理对侧螺钉。最后手动检查单向轴承。|Lascia il coperchio in sede. Svita solo la vite evidenziata, applica poco Loctite 243 sul filetto e serrala prima di passare a quella opposta. Verifica a mano la ruota libera.|Laisse le couvercle en place. Retire uniquement la vis indiquée, applique un peu de Loctite 243 sur le filetage et resserre-la avant de passer à la vis opposée. Vérifie la roue libre à la main.",
);
sheet(
  49,
  "Unteres Riemenrad sichern|Secure lower pulley|锁固下皮带轮|Bloccare la puleggia inferiore|Freiner la poulie inférieure",
  "71-83",
  "S0 83",
  "Drehe den Antrieb um. Lass die Bordscheibe am Riemenrad. Drehe jede Schraube einzeln heraus, gib wenig Loctite 243 auf das Gewinde und ziehe sie wieder fest. Prüfe zum Schluss den Rundlauf.|Turn the drive over. Leave the flange on the pulley. Remove one screw at a time, apply a little Loctite 243 to its threads and retighten it. Check for wobble afterwards.|翻转传动组件，保持挡片就位。逐颗取出螺钉，涂少量Loctite 243再拧紧。最后检查转动是否平稳。|Capovolgi il gruppo senza rimuovere la flangia. Svita una vite alla volta, applica poco Loctite 243 sul filetto e serrala. Controlla la rotazione.|Retourne la transmission sans retirer le flasque. Retire une vis à la fois, applique un peu de Loctite 243 sur le filetage puis resserre-la. Vérifie la rotation.",
  "low",
);
// One axial reference view, independent of the factory-assembled workflow.
sheet(
  50,
  "Hauptantrieb · Explosionsansicht (optional)|Main drive · exploded view|主传动分解图|Trasmissione · esploso|Transmission · vue éclatée",
  "73",
  "Y84 71,Y46 72,Y38 75,y24 74,y39 76,y47 77,Y15 78,Y28 79,Y53 80,y15 81,y30 82,y57 83",
  "Nur zur Orientierung. Verschiebe den Regler, um die Lage der Teile zu sehen. Beidseits der Nabe liegt innen die Distanzscheibe (12 × 20 × 1,5 mm) und aussen die POM-Scheibe (12 × 16 × 0,75 mm).|For reference only. Drag the slider to inspect the stack. On each side of the hub the spacer (12 × 20 × 1.5 mm) lies inside the POM washer (12 × 16 × 0.75 mm).|仅供参考。拖动滑块查看零件。轮毂两侧内为隔圈，外为POM垫圈。|Solo per consultazione. Muovi il cursore per vedere i pezzi. Su ogni lato del mozzo il distanziale è interno e la rondella in POM esterna.|Vue de référence. Déplace le curseur pour voir les pièces. De chaque côté du moyeu, la cale est à l’intérieur et la rondelle en POM à l’extérieur.",
);
pages[50].optional = true;
pages[50].returnPage = 48;
sheet(
  51,
  "Riemen einziehen und prüfen|Thread and check the belt|穿入并检查皮带",
  "271 0-18 22 23 47 60 61 263 268 258 272-274 276-278 28 43-46 34 48-54 57 58 62-66 69 70 252-255 32 33 35 36 39 279 84 173 85 86 172 25-27 29-31 37 38 40 41 55 56 59 270 67 68 256 175 176 26 244-248 251 266 267 269 257 24 265",
  "X120 87-139 142-145 148-163 146 147 164-171;C0 252 253;C0 146;C0 89 142",
  "Antrieb stromlos lassen. Vordere Pfanne bis nach dem Spannen frei halten. Schlaufe zwischen den Rollen vorziehen, Heckrohr in die losen Klemmen schieben. Prüfbeispiel nach Elite, im 3.8-STEP fehlt der Riemen. Linken Strang (orange, in Flugrichtung) nach vorn ziehen. Dieser Strang läuft hinten unten. Beim Blick auf die Nabe soll sie gegen den Uhrzeigersinn drehen. Drehsinn am Kit bestätigen. Bei Abweichung Führung und Vierteldrehung prüfen.|Disconnect power. Leave the front socket off until tensioning is complete. Feed the loop between the rollers and slide the boom into the loose clamps. Elite check shown as an example, belt absent from 3.8 STEP. Pull the orange flight-left run forward. It runs low at the tail. Facing the hub, check for counterclockwise rotation. Confirm direction on kit. If different, check routing and quarter twist.|断电。张紧前不要扣上前球扣。将带环从两轮间拉出，尾管插入松开的夹座。3.8模型缺皮带，按Elite示范。向机头拉飞行方向左侧橙色带段，尾端应位于下方。正对尾毂观察应逆时针转动。实物确认转向，不符则检查走线及四分之一转扭向。",
  "front",
);
sheet(
  52,
  "Hauptwelle einsetzen und Riemen spannen|Fit main shaft and tension belt|安装主轴并张紧皮带",
  "271 0-18 22 23 47 60 61 263 268 258 272-274 276-278 28 43-46 34 48-54 57 58 62-66 69 70 252-255 32 33 35 36 39 279 84 173 85 86 172 25-27 29-31 37 38 40 41 55 56 59 270 67 68 256 175 176 26 244-248 251 266 267 269 257 87-139 142-145 148-163 146 147 164-171 24 265",
  "Z78 71-83;Y115 177-187 196-208 238 239 241 242 189-193 211-214 219-226 188 194 195 228-237 217 218 227 240;C0 81;H29 240;C0 146 49 50;C0 58;C0 57;C0 142 81;P0 167;X14 19;S16 20;S16 21;P0 259-261 264 262",
  "Riemen von unten auf das 80T-Rad legen. Hauptwelle einschieben, Bohrungen ausrichten und Stoppmutter hinten einsetzen. Querbolzen von vorn einschrauben. Heckrohr gerade zurückziehen. Zug halten, bis die vordere Klemmschraube fest sitzt. Hintere Klemme festziehen. Antrieb stromlos von Hand drehen. Riemenlauf und Spannung prüfen. Pfanne aufclipsen, Führung und Gestänge montieren.|Lift belt onto the 80T pulley. Insert the shaft, align the holes and seat the rear locknut. Tighten the bolt from the front. Pull the boom straight back. Maintain the pull until the front clamp screw is tight. Tighten the rear screw. With power off, turn by hand. Check belt tracking and tension. Snap on the front socket and fit the guide and links.|从下方将皮带套上80齿轮。插入旋翼头和主轴，对齐横孔，先在背面六角槽内放入锁紧螺母，再从另一侧旋紧横栓。此时方可直向后拉尾管。检查皮带张力。保持拉力直至前夹座螺钉拧紧，再拧紧后夹座螺钉。断电手转检查带路，再扣前球扣、装导板及连杆。",
  "front",
);
sheet(
  53,
  "Regler montieren|Mount the ESC|安装电调|Montare il regolatore|Monter le contrôleur",
  "271 0-23 47 60 61 263 268 258 272-274 276-278 28 43-46 34 48-54 57 58 62-66 69 70 252-255 32 33 35 36 39 279 84 173 85 86 172 25-27 29-31 37 38 40 41 55 56 59 270 67 68 256 175 176 26 244-248 251 24 266 267 265 269 257 87-139 142-145 148-163 146 147 164-171 71-83 177-187 196-208 238 239 241 242 189-193 211-214 219-226 188 194 195 228-237 217 218 227 240 259-262 264",
  "Y46 42 243;C0 42",
  "Regler mittig auf der vorderen Platte ausrichten. XT60 zur Nase, drei Motorleitungen zum Motor. Die Leitungen vor dem Absenken mittig unter die Platte führen. Regler nach Herstellervorgabe befestigen und mit einem Band um Regler und Platte sichern. Kühlrippen frei halten. Kabel und Freigang zum Akku prüfen.|Centre the ESC on the front tray with the XT60 facing forward and the three phase leads towards the motor. Route the leads under the centre of the tray before lowering the ESC. Mount as specified by the manufacturer and secure with a strap around the ESC and tray. Keep the cooling fins clear. Check leads and battery clearance.|将电调对准前托板中央，XT60 朝前，三根相线朝电机。落下前将相线从托板下方中央穿过。按厂家说明固定并用绑带绕过电调与托板。勿遮挡散热片，检查导线和电池间隙。|Centra il regolatore sulla piastra anteriore con XT60 verso il muso e tre cavi verso il motore. Prima di abbassarlo passa i cavi sotto il centro della piastra. Fissalo secondo le istruzioni del produttore e assicuralo con una fascetta attorno alla piastra e al regolatore. Lascia libere le alette e verifica lo spazio per cavi e batteria.|Centrer le contrôleur sur la platine avant, XT60 vers le nez et trois câbles vers le moteur. Passer les câbles sous le centre de la platine avant de descendre le contrôleur. Le fixer selon les instructions du fabricant et entourer le contrôleur et la platine d’une sangle. Dégager les ailettes et vérifier le passage des fils et de la batterie.",
  "front",
);
sheet(
  54,
  "Verkabelung und FBL|Wiring and FBL|布线与飞控",
  "271 0-23 47 60 61 263 268 258 272-274 276-278 28 43-46 34 48-54 57 58 62-66 69 70 252-255 32 33 35 36 39 279 84 173 85 86 172 25-27 29-31 37 38 40 41 55 56 59 270 67 68 256 175 176 26 244-248 251 24 266 267 265 269 257 87-139 142-145 148-163 146 147 164-171 71-83 177-187 196-208 238 239 241 242 189-193 211-214 219-226 188 194 195 228-237 217 218 227 240 259-262 264 42 243",
  "P0 34;P0 263;P0 24;P0 265;P0 85;P0 42;P0 243",
  "Reglerkabel tief am Motorträger führen. An der CFK-Lasche zwischen Motor und Servo mit Kabelbinder sichern. Zwischen Rollservo und Lagerrohr durchziehen und seitlich mit einer Schlaufe bündeln. Farben zeigen Funktionen. FBL-Anschlüsse prüfen.|Route the ESC lead low along the motor mount. Tie it to the carbon tab between motor and servo. Thread it between roll servo and bearing tube. Loop and secure at the side. Colours indicate function. Verify FBL ports.|电调线沿电机座低位走线，扎在电机和舵机之间的碳板耳片。穿过横滚舵机与轴承管之间，留弯并固定在侧面。颜色表示功能。核实飞控接口。",
  "wiring",
);
sheet(
  55,
  "Heckgestänge prüfen|Check tail linkage|检查尾连杆",
  "271 0-23 47 60 61 263 268 258 272-274 276-278 28 43-46 34 48-54 57 58 62-66 69 70 252-255 32 33 35 36 39 279 84 173 85 86 172 25-27 29-31 37 38 40 41 55 56 59 270 67 68 256 175 176 26 244-248 251 24 266 267 265 269 257 87-139 142-145 148-163 146 147 164-171 71-83 177-187 196-208 238 239 241 242 189-193 211-214 219-226 188 194 195 228-237 217 218 227 240 259-262 264 42 243",
  "C0 167;C0 147;C0 168;C0 170 169 171 91 93 96",
  "Nach der Verkabelung das montierte Gestänge prüfen. Beide Pfannen müssen vollständig auf den Kugeln sitzen. Die CFK-Stange darf im seitlichen Clip leicht gebogen sein. Bei getrenntem Motor im FBL-Setup langsam beide Endlagen anfahren. Bei Widerstand stoppen und Führung, Kabel und Endpunkte prüfen.|After wiring, check the installed pushrod. Both sockets must be fully seated. A slight bow at the side clip is normal. With the motor disconnected, slowly command both limits in FBL setup. Stop if the linkage binds and check the guide, wiring and endpoints.|布线后检查已安装的尾推杆。两端球扣应完全扣好。碳杆在侧夹处略弯属正常。断开电机，在飞控设置中缓慢操控至两端。如有卡滞，停止并检查导向夹、布线和行程限位。",
  "front",
);
sheet(
  56,
  "Ritzel und Zahneingriff|Pinion and gear mesh|小齿轮与啮合",
  "271 0-23 47 60 61 263 268 258 272-274 276-278 28 43-46 34 48-54 57 58 62-66 69 70 252-255 32 33 35 36 39 279 84 173 85 86 172 25-27 29-31 37 38 40 41 55 56 59 270 67 68 256 175 176 26 244-248 251 24 266 267 265 269 257 87-139 142-145 148-163 146 147 164-171 71-83 177-187 196-208 238 239 241 242 189-193 211-214 219-226 188 194 195 228-237 217 218 227 240 259-262 264 42 243",
  "P0 28 43 44;C0 29 30;P0 78",
  "Antrieb stromlos lassen. 18T-Ritzel über der Zahnbreite des 110T-Hauptzahnrads ausrichten. Flankenspiel an der engsten Stelle einstellen. Halter festhalten und seitliche Schrauben beidseits sichern und festziehen. Nach einer vollen Umdrehung erneut prüfen.|Disconnect the drive. Align the 18T pinion across the 110T main gear face. Set backlash at the tightest point. Hold the mount, secure and tighten both sides. Recheck through a full turn.|断开动力。18 齿小齿轮对齐 110 齿主齿轮齿宽。在最紧处调整齿隙。保持电机座位置，锁紧两侧螺钉。转动一整圈复查。|Scollegare il motore. Allineare il pignone 18T alla corona 110T. Regolare il gioco nel punto più stretto. Tenere fermo il supporto e serrare le viti su entrambi i lati. Ricontrollare per un giro completo.|Débrancher le moteur. Aligner le pignon 18T sur la largeur de la couronne 110T. Régler le jeu au point le plus serré. Maintenir le support et serrer les vis des deux côtés. Vérifier sur un tour complet.",
  "top",
);
sheet(
  57,
  "Blattbolzen und Scheiben|Blade bolts and shims|桨栓与垫片",
  pages[56].ids,
  "A19 215 216;C0 180 199;N6 210;S29 209",
  "Die 5-mm-Blattwurzel liegt zwischen den Scheiben. Die profilierten Scheiben messen Ø 3,05 / 16 und maximal 2,81 mm in der Höhe. Die Planflächen zeigen zum Blatt. 1,5 mm im Bauteilnamen beschreibt nicht die gesamte Höhe. Blatt einschieben. Stoppmutter von unten in die Sechskantfräsung setzen. Nur den Bolzen von oben eindrehen. Auf der Gegenseite wiederholen.|Fit the 5 mm root between the spacers. Profiled shims Ø3.05 / 16, maximum height 2.81 mm. Flats face blade. Name 1.5 mm does not describe total height. Insert the blade. Seat the locknut in the lower hex pocket. Turn only the bolt from above. Repeat on the other grip.|5毫米桨根在两垫片之间。异形垫片直径3.05 / 16，最大高度2.81毫米。平面朝桨叶。名称1.5毫米并非总高。插入桨根，从下方将锁母放入六角槽，仅旋转上方螺栓。另一侧重复。",
  "front",
);
sheet(
  58,
  "Haube und Halter|Canopy and mounts|头罩与支柱",
  "271 0-23 47 60 61 263 268 258 272-274 276-278 28 43-46 34 48-54 57 58 62-66 69 70 252-255 32 33 35 36 39 279 84 173 85 86 172 25-27 29-31 37 38 40 41 55 56 59 270 67 68 256 175 176 26 244-248 251 24 266 267 265 269 257 87-139 142-145 148-163 146 147 164-171 71-83 177-187 196-208 238 239 241 242 189-193 211-214 219-226 188 194 195 228-237 217 218 227 240 259-262 264 42 243 209 210 215 216",
  "P0 280",
  "Haube 348 × 83,6 × 145,39 mm. Vorn am 48-mm-Bolzen, hinten an der CFK-Platte ausrichten. Freigang von Motor, Kabeln und Anlenkung prüfen.|Canopy 348 × 83.6 × 145.39 mm. Align with the 48 mm front spacer and rear carbon plate. Check motor, wire and linkage clearance.|头罩 348 × 83.6 × 145.39 mm。对准前部 48 mm 隔柱和后部碳板。检查电机、线缆和连杆间隙。|Capottina 348 × 83,6 × 145,39 mm. Allineare al distanziale anteriore da 48 mm e alla piastra posteriore. Verificare lo spazio per motore, cavi e tiranti.|Bulle 348 × 83,6 × 145,39 mm. Aligner sur l’entretoise avant de 48 mm et la plaque arrière. Vérifier le dégagement du moteur, des câbles et des tringles.",
  "front",
);
sheet(
  59,
  "Heckblatt und Gesamtprüfung|Tail blade and final checks|尾桨与总检",
  pages[58].ids,
  "C0 136 138;N14 141;S22 140",
  "Die 3-mm-Blattwurzel mit der Bohrung des Heckhalters ausrichten. Ein M2,5 × 15 mit Stoppmutter stammt aus dem STEP. Stoppmutter gerade in die Sechskantfräsung setzen. Nur den Bolzen von der Gegenseite eindrehen. Schraubenlänge, Rotorabstand und Verriegelung beider Seiten bestätigen. Bei unklarer Bestückung nicht fliegen.|Align the 3 mm blade root with the tail grip bore. One M2.5 × 15 and locknut in STEP. Seat the locknut in the hex pocket. Turn only the bolt from the other side. Verify bolt length, rotor clearance and locking on both sides. Do not fly with unresolved hardware.|3毫米桨根与尾桨夹孔对齐。一套M2.5 × 15及锁母来自模型，将锁母放入六角槽。仅旋转对侧螺栓。核实栓长、旋翼间隙与双侧锁固。未确认不得飞行。",
  "side",
);
sheet(
  60,
  "Drehzahlrechner|RPM calculator|转速计算器",
  "",
  "",
  "CAD-Ritzel 18T. 1000 kV ist ein Rechenbeispiel. Den kV-Wert des verbauten Motors eingeben. 16–24T sind Rechenvarianten. Drehzahl am Modell messen und Bauteilgrenzen beachten.|CAD pinion 18T. 1000 kV is an example. Enter the installed motor rating. 16–24T are calculation options. Measure actual speed and check component limits.|模型使用 18 齿。1000 kV 仅为示例，请输入实际电机参数。16–24 齿为计算选项。实测转速并遵守部件限制。|Pignone CAD 18T. 1000 kV è un esempio. Inserire il valore del motore installato. 16–24T sono opzioni di calcolo. Misurare i giri e rispettare i limiti dei componenti.|Pignon CAO 18T. 1000 kV est un exemple. Saisir la valeur du moteur installé. 16–24T sont des options de calcul. Mesurer le régime et respecter les limites des composants.",
  "front",
);
// Context geometry stays in the scene. Focus limits the initial camera and parts index.
function focusPage(n, list) {
  pages[n].focus = range(list);
}
focusPage(26, "87 89 110 148 164-166");
focusPage(40, "85 174");
focusPage(41, "85 172 86 174");
focusPage(47, "39 40 41 249 173 84 251");
focusPage(52, "0 28 34 57 58 71-83 177 180 199 240");
focusPage(53, "32 33 35 42 28 243");
focusPage(54, "0 24 263 265 42 34 243 85 174 271 78");
focusPage(55, "86 163 167-171 147");
focusPage(56, "28 43 44 78 79");
focusPage(57, "177-187 196-210 215 216 241 242");
focusPage(59, "87-145 148-163 168");
focusPage(58, "84 173 175 176 256 279 280");
