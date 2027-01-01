// Each check has one shared result, whether found by interval or by assembly.
// Interval, assembly, manual page, CAD selection, camera [azimuth, elevation, x, y, z, width, height], Micro override, DE / EN / ZH.
const Maintenance = (() => {
  const data = [
    [
      50,
      0,
      16,
      "227",
      [0.39, 0.2, 0, 41.5, 0, 92, 73],
      null,
      "Gestänge am Rotorkopf|Prüfe, ob beide Gestänge an allen vier Kugeln vollständig eingerastet sind. Bewege jede Pfanne leicht, ohne sie abzuhebeln.|Schwenken ist normal. Spürbares Spiel auf der Kugel erfordert eine neue Pfanne. Bei Verdacht sofort die Detailprüfung durchführen.",
      "Head links|Check that both links are seated on all four balls. Gently move each socket without prying it off.|Pivoting is normal. Replace any socket with play on its ball. Do the detailed check immediately if in doubt.",
      "旋翼头连杆|检查两根连杆的四个球头扣是否完全扣好。轻轻活动球头扣，勿撬开。|正常摆动是允许的。球头扣如有间隙应更换。有疑问立即详细检查。",
    ],
    [
      50,
      0,
      57,
      "215 216",
      [0.08, 0.98, 0, 60, 0, 950, 390],
      null,
      "Hauptrotorblätter|Prüfe beide Seiten bei gutem Licht. Streiche vorsichtig mit der flachen Hand über die intakten Flächen. Kontrolliere Blattwurzeln, Kanten und Spitzen.|Bei Kerben, Rissen, losen Schichten oder abstehenden Fasern nicht weiter darüberstreichen. Beschädigte Blätter ersetzen.",
      "Main blades|Inspect both sides in good light. Gently run a flat hand over intact surfaces. Check roots, edges and tips.|Stop touching the surface if you see chips, cracks, delamination or exposed fibres. Replace damaged blades.",
      "主桨|在光线充足处查看两面，用手掌轻触完好的表面。检查桨根、边缘及桨尖。|如有缺口、裂纹、分层或纤维外露，请勿再触摸。更换损坏的桨叶。",
    ],
    [
      1,
      1,
      59,
      "136 138",
      [3.02, 0.17, 570, -55.5, -36, 177, 151],
      null,
      "Heckrotorblätter|Prüfe Wurzeln, Spitzen und Kanten beider Heckblätter. Achte auf Spuren von Bodenkontakt.|Beschädigte Blätter ersetzen. Nach Kontakt auch Welle, Nabe, Lager und Halter prüfen lassen.",
      "Tail blades|Check roots, tips and edges of both blades. Look for signs of ground contact.|Replace damaged blades. After a strike have the shaft, hub, bearings and grips checked too.",
      "尾桨|检查两片尾桨的桨根、桨尖和边缘，看是否触地。|更换损坏的桨叶。触地后还需检查尾轴、桨毂、轴承和桨夹。",
    ],
    [
      1,
      0,
      57,
      "209 210",
      [0.3, 0.5, 0, 60, 0, 142, 94],
      null,
      "Blattbolzen und Stoppmuttern|Prüfe Schraubenköpfe, Blattscheiben und Muttern an beiden Hauptblättern. Wiederhole die Kontrolle am Heck.|Wird ein Blatt wiederholt locker, kann der Nyloneinsatz verschlissen sein. Stoppmutter ersetzen, Bolzen und Sitz prüfen. Einfaches Nachziehen reicht nicht.",
      "Blade bolts and locknuts|Check bolt heads, spacers and locknut seats on both main blades. Repeat at the tail.|If a blade repeatedly loosens, the nylon insert may be worn. Replace the locknut and inspect the bolt and seat. Retightening alone is insufficient.",
      "桨叶螺栓与防松螺母|检查两片主桨的螺栓头、垫片和螺母座，尾桨也要检查。|桨叶反复松动可能是尼龙圈磨损。更换防松螺母并检查螺栓和安装座，不可只拧紧。",
    ],
    [
      50,
      2,
      52,
      "142 143 144",
      [2.61, 0.35, 564, -55.5, 0, 65, 49],
      null,
      "Heckriemen|Bei ungewohnten Geräuschen, Abrieb oder sichtbaren Schäden sofort prüfen. Prüfe Spannung und Lauf. Sieh dir Zähne und Kanten am ganzen Riemen an. Kontrolliere auch die beiden Führungsrollen.|Leicht gerundete Kanten können durch Gebrauch entstehen. Bei Fransen, herausstehenden Fasern, fehlenden Zähnen oder ausgebrochenen Stücken den Riemen ersetzen und die Führung prüfen.",
      "Tail belt|Inspect immediately for unusual noise, wear debris or visible damage. Check tension and tracking. Inspect the teeth and edges along the entire belt. Only sections are shown.|Slight rounding can occur in use. Replace a belt with fraying, protruding fibres, missing teeth or chunks. Check its guides.",
      "尾皮带|如有异响、磨屑或可见损伤请立即检查。检查张力和走向，查看整条皮带的齿和边缘。模型仅显示部分皮带。|使用后边缘可能略微变圆。如起毛、露丝、缺齿或掉块，应更换皮带并检查导向。",
    ],
    [
      50,
      3,
      54,
      "34 42 24 85 263 265",
      null,
      null,
      "Kabel und Antennen|Prüfe die Flybarless-Einheit, alle Antennenleitungen, Servo- und Reglerkabel sowie die Leitungen vom Regler zum Motor und zum Akku. Suche an Rahmenkanten, Durchführungen und unter Schutzschläuchen nach Abrieb.|Bei Scheuerspuren sofort die Ursache beseitigen. Beschädigte Leitungen ersetzen. Kanten schützen und Kabel so verlegen und fixieren, dass sie weder scheuern noch bewegliche Teile berühren.",
      "Cables and antennas|Inspect the flybarless unit, antenna leads, servo and ESC signal cables and the wiring from the ESC to the motor and battery. Check frame edges, openings and under sleeves for abrasion.|Address chafing immediately. Replace damaged leads, protect edges and reroute and secure wiring clear of rubbing points and moving parts.",
      "线缆与天线|检查飞控、天线、舵机线、电调信号线及电调至电机和电池的电线。重点检查机架边缘、穿线孔和护套下方有无磨损。|发现磨损立即消除原因。更换损坏的线缆，保护锐边，重新布线并固定，避免摩擦和接触活动部件。",
    ],
    [
      1,
      3,
      53,
      "243 42",
      [0.37, 0.58, -110, -34, 0, 165, 98],
      null,
      "Warme Stecker und Litzen|Achte auf ungewöhnliche Wärme, Geruch oder Verfärbung an Akku- und Reglersteckern. Erst stromlos und abgekühlt Kontakte, Kabelausgang und Lötstelle prüfen. Markiert ist der Reglerbereich.|Verbogene Kontakte, schlechter Sitz oder gebrochene Litzen können den Widerstand erhöhen. Die Wärme kann sogar Lötstellen lösen. Vor erneutem Betrieb fachgerecht instand setzen lassen.",
      "Hot connectors and strands|Watch for unusual heat, odour or discolouration at battery and ESC plugs. Disconnect and allow to cool before checking contacts, wire exits and solder joints. The ESC area is shown.|Bent or loose contacts and broken strands can raise resistance. Heat may even melt solder joints. Have faults repaired before use.",
      "插头发热与断股|注意电池和电调插头是否异常发热、有异味或变色。断电冷却后检查触点、出线处和焊点。图示为电调区域。|触点弯曲、接触不良或断股会增大电阻，发热甚至可能导致脱焊。修复后才能使用。",
    ],
    [
      -1,
      4,
      47,
      "249",
      [2.67, -0.53, -51, -75, 0, 270, 163],
      null,
      "Akkuträger und Entriegelung|Bei schwergängiger oder unsicherer Verriegelung sowie nach einem Crash prüfen. Prüfe den entnommenen Akku auf Schäden. Betätige den Entriegelungsknopf am leeren Träger und prüfe, ob er selbstständig zurückkehrt und sicher einrastet.|Beschädigte oder aufgeblähte Akkus nicht laden oder einsetzen. Schwergängigen Knopf reinigen, bei Bedarf die Gleitstelle sparsam mit geeignetem Schmierstoff behandeln und erneut prüfen.",
      "Battery tray and release|Check after impact or if the release sticks or fails to latch. Inspect the removed battery. Operate the release button on the empty tray and check that it returns and latches securely.|Never use or charge damaged or swollen batteries. Clean a stiff button, lightly lubricate its sliding surface with a compatible lubricant if needed and retest.",
      "电池托盘与解锁按钮|撞击后或卡滞、锁定异常时检查。检查取出的电池。按动空托盘的解锁按钮，确认自动回位并可靠锁定。|禁止使用或充电损伤、鼓包的电池。按钮发涩时清洁，必要时在滑动处少量使用适用润滑剂，再次检查。",
    ],
    [
      -2,
      4,
      58,
      "175 176",
      [0.35, 0.27, -4, -43, 0, 248, 155],
      null,
      "Haubenhalter|Beim Aufsetzen und Abnehmen alle Halter und Verschlüsse auf festen Sitz prüfen.|Bei Rissen, Spiel oder unsicherem Halt nicht starten.",
      "Canopy posts|Check all posts and latches when fitting or removing canopy.|No flight with cracks, play or insecure catches.",
      "头罩柱|装卸时检查支柱及锁扣。|破裂、松动或锁止不可靠不得起飞。",
    ],
    [
      50,
      5,
      45,
      "fasteners",
      null,
      null,
      "Alle Schrauben am Heli|Prüfe alle Schrauben am Heli. Schau besonders genau auf bewegliche Teile wie Taumelscheibe und Mitnehmer sowie auf die Verschraubungen an Rahmen und Heck. Achte auf vorstehende Köpfe, Abrieb und ausgefranste Bohrungsränder. Prüfe verdächtige Stellen mit passendem Werkzeug, ohne pauschal nachzuziehen.|Bei losen Schrauben Sitz und Gewinde prüfen. Nur dort, wo die Montageanleitung es verlangt, die Schraube herausnehmen, reinigen und mit frischem Loctite neu einsetzen. Aushärtezeit einhalten. Kufen-Madenschrauben bleiben ohne Loctite.",
      "All helicopter fasteners|Check all screws, especially at moving parts such as the swashplate and followers, on the frame and at the tail. Look for protruding screws, wear dust and frayed hole edges. Use the correct tool to check suspect spots without overtightening.|Check loose fasteners and threads. Only where specified, remove, clean and reinstall with fresh threadlocker. Observe curing time. No threadlocker on skid set screws.",
      "整机螺丝|检查所有螺丝，特别注意十字盘、随动臂等活动件以及机架和尾部。检查整机是否有螺丝突出、磨屑或孔边起毛。用合适工具检查可疑处，切勿盲目拧紧。|检查松动螺丝和螺纹。仅在装配说明要求处拆出清洁，重新涂螺纹胶并按要求固化。滑橇紧定螺丝不上胶。",
    ],
    [
      50,
      1,
      22,
      "89 91",
      [2.31, 0.2, 570, -55, -22, 138, 95],
      null,
      "Heckrotorwelle pflegen|Wische die freie Lauffläche der Heckwelle mit einem fusselfreien Tuch ab. Trage hauchdünn geeignetes Maschinenöl auf. Bei Staub früher reinigen.|Überschuss abwischen. Öl vom Riemen fernhalten. Bei Riefen oder klemmender Hülse die Ursache abklären.",
      "Tail shaft care|Wipe the exposed sliding surface with a lint-free cloth. Apply a thin film of suitable machine oil. Clean sooner in dusty conditions.|Wipe off excess. Keep oil off the belt. Investigate scoring or a binding sleeve.",
      "尾轴保养|用无绒布清洁尾轴外露的滑动面，薄涂适用的机械油。灰尘多时提前清洁。|擦去余油，勿污染皮带。检查划痕或滑套卡滞的原因。",
    ],
    [
      50,
      0,
      16,
      "240",
      [0.29, 0.15, 0, -9, 0, 165, 129],
      null,
      "Hauptrotorwelle pflegen|Reinige die freie Gleitfläche der Hauptwelle an der Taumelscheibe mit einem fusselfreien Tuch. Trage einen dünnen Film geeignetes Maschinenöl auf.|Bei Staub früher reinigen. Überschuss abwischen und Öl von Klemmflächen und Riemen fernhalten.",
      "Main shaft care|Clean the exposed sliding area at the swashplate with a lint-free cloth. Apply a thin film of suitable machine oil.|Clean sooner in dust. Remove excess oil. Keep clamping faces and the belt dry.",
      "主轴保养|用无绒布清洁十字盘处主轴外露的滑动面，薄涂适用的机械油。|灰尘多时提前清洁。擦去余油，夹紧面和皮带保持干燥。",
    ],
    [
      50,
      0,
      14,
      "190-193 211-214 217-226 234 235",
      [0.25, 0.38, 0, 36, 0, 73, 52],
      null,
      "Mitnehmer und Kopfschrauben|Zentralstück festhalten. Beide Mitnehmer leicht bewegen. Die beiden M3 × 18 sowie Querbolzen und Mutter auf festen Sitz prüfen.|Bei Spiel Gelenke, Lager und Schraubensitze kontrollieren. Die Sicherung der Mitnehmer ist auf Seite 14 beschrieben.",
      "Drivers and head fasteners|Hold the hub and move both drivers gently. Check both M3 × 18 screws, the cross bolt and the nut.|If there is play, inspect joints, bearings and seats. See page 14 for securing the drivers.",
      "随动臂和旋翼头螺钉|握住中央座，轻动两侧随动臂，检查两颗 M3 × 18 螺钉、横栓和螺母。|有松动时检查关节、轴承和螺钉座。随动臂锁固见第14页。",
    ],
    [
      50,
      2,
      24,
      "150 151 162",
      [Math.PI / 2, 0, 569.194, -48.05, 0, 23, 16],
      null,
      "Abstand am Niederhalter|Schau von hinten auf den Spalt zwischen den beiden Lagern und dem Heckriemen. Die Lager müssen knapp darüber stehen.|Wiederkehrende starke schwarze Abriebspuren können auf Kontakt hindeuten. Abstand und Riemenlauf prüfen. Die Lager dürfen den Riemen nicht berühren.",
      "Belt guide clearance|Look from behind at the gap between the two bearings and the tail belt. The bearings must sit just above it.|Persistent heavy black deposits can indicate rubbing. Check clearance and tracking. The bearings must not touch the belt.",
      "压带轮间隙|从后方观察两只轴承与尾皮带之间的间隙。轴承应略高于皮带。|反复出现大量黑色磨屑可能表示摩擦。检查间隙和走向，轴承不能接触皮带。",
    ],
    [
      50,
      0,
      16,
      "227",
      [0.29, 0.12, 0, 41.5, 0, 91, 69],
      null,
      "Kugelpfannen am Rotorkopf|Prüfe beide Enden der zwei Blatthaltergestänge bei gutem Licht von allen Seiten. Halte den Arm fest und bewege die Pfanne leicht quer zur Kugel. Nach Crash sofort prüfen.|Suche feine Risse am Rand und am Schaft, aufgeweitete oder ovale Öffnungen und Spiel. Verdächtige oder lose Pfannen ersetzen. Die häufige kurze Kontrolle bleibt wichtig.",
      "Ball links · rotor head|Inspect both ends of both grip links from all sides in good light. Hold the arm and gently rock the socket across the ball. Check immediately after a crash.|Look for hairline cracks at rim or stem, stretched or oval openings and play. Replace suspect or loose sockets. Continue frequent quick checks.",
      "仔细检查球头扣|在良好光线下从各角度检查两根桨夹连杆的两端。固定摇臂，轻轻横向晃动球头扣。炸机后立即检查。|查看边缘和柄部是否有细裂纹、孔口扩大、变椭圆或有间隙。更换可疑或松动的球头扣，平时仍需经常检查。",
    ],
    [
      50,
      2,
      56,
      "78",
      [0.39, 0.42, -15, -52, 0, 142, 102],
      null,
      "Ritzel und Hauptzahnrad|Bei getrenntem Antrieb das Hauptzahnrad von Hand eine volle Umdrehung drehen. Finger vom Zahneingriff fernhalten. Alle Zähne und das Flankenspiel prüfen.|Bei Spänen, ausgebrochenen Zähnen oder Klemmen die Ursache klären. Beschädigte Teile ersetzen.",
      "Pinion and main gear|Disconnect power and turn the main gear one full revolution by hand. Keep fingers out of the mesh. Check every tooth and the backlash.|Investigate debris, chipped teeth or binding. Replace damaged parts.",
      "马达齿和主齿轮|断电后手转主齿轮一整圈，手指远离啮合处。检查每颗齿和齿隙。|发现碎屑、缺齿或卡滞需查明原因，更换损坏件。",
    ],
    [
      50,
      0,
      32,
      "0 1-4",
      [0.39, 0.48, 0, -22, 0, 81, 62],
      null,
      "Hauptwellenlager|Rahmen halten und Kopf vorsichtig anheben und absenken. Welle am Lager beobachten.|Axialspiel oder Rauheit vor dem nächsten Flug klären.",
      "Main bearings|Support frame. Gently lift and lower head while watching shaft at bearings.|Investigate end play or roughness before flight.",
      "主轴承|固定机架，轻提放旋翼头，观察轴承处。|排除轴向间隙或卡涩。",
    ],
    [
      100,
      0,
      11,
      "180 199",
      [0.34, 0.3, 0, 55, 0, 168, 107],
      null,
      "Hauptrotor · Blatthalterlager unter Zug|Lass Rotorblätter und Hebel montiert. Hänge die Kugelpfannen an beiden Blatthalterarmen aus. Ziehe jeden Blatthalter leicht nach aussen und drehe ihn dabei von Hand. Raste danach beide Kugelpfannen wieder vollständig ein und prüfe ihren Sitz.|Ruckelt oder rastet ein Blatthalter unter Zug oder lässt er sich nur schwer drehen, ersetze seine Lager vor dem nächsten Flug. Prüfe sie auch bei unpräzisem Pitch oder Problemen beim Halten der Höhe.",
      "Main rotor · Grip bearings under tension|Leave the blades and arms installed. Disconnect the ball links at both grip arms with a link tool. Pull each grip gently outwards while turning it by hand. Reconnect both links fully and check their seating.|If a grip feels jerky, notchy or stiff under tension, replace its bearings before flying again. Check early if collective feels imprecise or holding altitude becomes difficult.",
      "主旋翼 · 桨夹轴承受拉检查|保留桨叶和摇臂，用球头钳脱开两侧桨夹臂的球头扣。逐一轻轻向外拉桨夹，同时用手转动。检查后将两侧球头扣完全扣回并确认牢固。|若向外拉时桨夹转动不顺、有卡点或阻力大，下次飞行前须更换该桨夹的轴承。总距不精准或难以保持高度时也应提前检查。",
    ],
    [
      100,
      0,
      14,
      "234 235",
      [0.32, 0.44, 0, 23, 0, 62, 43],
      null,
      "Kugelköpfe der Mitnehmer|Bewege beide Mitnehmer behutsam. Kontrolliere die Kugeln und Pfannen auf beiden Seiten auf sicheren Sitz und Spiel.|Bei ovalen, rissigen oder losen Pfannen ersetzen. Auch Kugelbolzen auf Verschleiss prüfen.",
      "Swash driver ball joints|Gently move both drivers. Check both sets of balls and sockets for seating and play.|Replace oval, cracked or loose sockets. Check ball studs for wear too.",
      "随动臂球头|轻动两个随动臂，检查两边球头和球头扣是否到位、有无间隙。|更换变椭圆、开裂或松动的球头扣，并检查球头螺栓磨损。",
    ],
    [
      100,
      0,
      31,
      "257-261 264 266-269",
      [0.45, 0.26, 11, 0, 0, 145, 103],
      null,
      "Servogestänge und Hebel|Prüfe alle drei Gestänge vom Servohebel bis zur Taumelscheibe an beiden Enden. Kontrolliere Kugelköpfe, Pfannen, Front- und Klemmschrauben. Keine Kraft gegen die Servos ausüben.|Ausgeschlagene Pfannen ersetzen. Gelöste Kugelbolzen oder verschobene Hebel vor dem nächsten Flug korrigieren.",
      "Servo links and arms|Inspect both ends of all three links from servo arms to swashplate. Check balls, sockets, centre and clamp screws. Do not force servos.|Replace worn sockets. Correct loose studs or shifted arms before flight.",
      "舵机连杆与舵臂|检查三根舵机连杆两端的球头、球头扣、中心和夹紧螺丝。勿强扭舵机。|更换磨损球头扣，飞行前修复松动的球头或移位的舵臂。",
    ],
    [
      100,
      0,
      15,
      "188 194 195 228-235",
      [0.47, 0.43, 5, 18, 0, 92, 54],
      null,
      "Spiel der Taumelscheibe|Halte den Kopf am Blatthalter fest. Bewege den Aussenring leicht auf und ab. Beobachte, ob er gegenüber dem Innenring kippt oder klackt. Bei deutlichem Spiel zuerst auf gelöste Teile prüfen.|Kratzen, Klacken oder Spiel abklären. Keine Vorspannung nach Gefühl einstellen.",
      "Swashplate play|Hold the head by a grip. Gently rock the outer ring up and down relative to the inner ring. If it tilts or clicks noticeably, check for loose parts first.|Investigate scraping, clicking or play. Do not guess preload.",
      "十字盘间隙|握住桨夹固定旋翼头，轻轻上下晃动外环。观察内外环之间有无明显晃动或敲击声。先检查部件是否松动。|排查异响或间隙，勿凭感觉预紧。",
    ],
    [
      100,
      2,
      30,
      "252-255 63-66 69 70",
      [2.85, 0.4, 46, -62, 0, 63, 42],
      null,
      "Riemenrollen|Vordere Rollen und hintere Umlenkung kontrollieren. Nur frei zugängliche Rollen stromlos drehen.|Achte auf Rauheit, Rattern, Schwergang oder seitliches Spiel. Defekte Lager vor dem Weiterflug ersetzen.",
      "Idlers|Check front and rear guides. Turn accessible rollers with power off.|Look for roughness, rumbling, drag or sideways play. Replace faulty bearings before flight.",
      "导轮|断电检查前后导轮。|检查粗糙感、异响、卡滞及侧向间隙。更换损坏的轴承后再飞。",
    ],
    [
      100,
      1,
      55,
      "91-96 103 104 106 107 112-121 132 133 163 168",
      [2.99, 0.18, 567, -62, -21, 86, 63],
      null,
      "Heckanlenkung und Kugelköpfe|Prüfe die Stange und beide Pfannen vom Heckservo bis zum Heckhebel. Kontrolliere Führung, Gelenke und Schiebehülse. Nicht gegen das Servo drücken.|Ausgeschlagene oder rissige Pfannen ersetzen. Scheuern, Klemmen oder lockere Anlenkungen sofort abklären.",
      "Tail linkage and ball joints|Check the rod and sockets at the servo and bellcrank. Inspect the guide, joints and slider. Do not force the servo.|Replace worn or cracked sockets. Investigate rubbing, binding and loose links immediately.",
      "尾连杆及球头|检查尾舵机至尾摇臂的连杆和两端球头扣、导向、关节及滑套。勿强扭舵机。|更换开裂或磨损的球头扣。立即排查摩擦、卡滞或松动。",
    ],
    [
      100,
      1,
      18,
      "89 97-107 123-131 134-141 145",
      [3.84, 0.47, 570, -55, -26, 104, 72],
      null,
      "Heckrotor · Blatthalterlager und Nabe|Prüfe beide Halter auf freien Lauf und Spiel an der Nabe. Kontrolliere die Blattbolzen und den Sitz der Stoppmuttern. Hänge nach einem Crash beide Anlenkungen des Pitchschiebers an den Heckblatthaltern aus. Ziehe jeden Halter leicht nach aussen und drehe ihn dabei von Hand. Raste beide Anlenkungen wieder ein und prüfe ihren Sitz.|Ruckelt ein Heckblatthalter unter Zug oder lässt er sich nur schwer drehen, ersetze seine Lager vor dem nächsten Flug. Prüfe die Lager auch bei neuem Spiel. Werden die Blätter wiederholt locker, ersetze die Stoppmuttern.",
      "Tail rotor · Grip bearings and hub|Check both grips for free movement and play at the hub. Check blade bolts and locknut seating. After a crash, disconnect both pitch slider links at the tail grips. Pull each grip gently outwards while turning it by hand. Reconnect both links and check their seating.|If a tail grip feels jerky or stiff under tension, replace its bearings before flying again. Check the bearings if new play develops. Replace locknuts if blades repeatedly loosen.",
      "尾旋翼 · 桨夹轴承与桨毂|检查两个桨夹的顺畅度和桨毂间隙，检查桨叶螺栓和防松螺母。炸机后，从两个尾桨夹上脱开变距滑套的连杆。逐一轻轻向外拉桨夹，同时用手转动。重新扣好两侧连杆并确认牢固。|若向外拉时尾桨夹转动不顺或阻力大，下次飞行前须更换该桨夹的轴承。出现新的间隙时也要检查轴承。桨叶反复松动时应更换防松螺母。",
    ],
    [
      200,
      0,
      9,
      "178 179",
      [0.42, 0.3, 0, 60, 0, 58, 35],
      null,
      "Kopfdämpfung|Ab etwa 200 Flügen den Zustand der Dämpfer je nach Flugstil beurteilen. Bei ungewohntem Schwingen schon früher kontrollieren.|Kein pauschaler Wechseltermin. Auch andere Ursachen für Schwingungen prüfen. Verschlissene Dämpfer ersetzen.",
      "Head dampers|Assess damper condition at around 200 flights depending on flying style. Check earlier if unusual oscillations appear.|No automatic replacement deadline. Check other causes of oscillation too. Replace worn dampers.",
      "旋翼头阻尼|约200次飞行时根据飞行风格评估阻尼件。出现异常振荡时提前检查。|不必按固定次数更换。也要排查其他振荡原因。磨损后更换。",
    ],
    [
      -1,
      4,
      47,
      "39 249",
      [2.81, -0.53, -62, -73, 0, 266, 167],
      null,
      "Akkuführungen und Schiene|Besonders nach Crash, Schlag oder schwergängigem Einschieben die POM-Führungen an den Verschraubungen am Carbonrahmen auf feine Risse prüfen. Die hintere Schienenkante längs anpeilen.|Gerissene Führungen ersetzen. Eine leicht verbogene Schiene nur fachgerecht und bei intaktem Material richten lassen. Im Zweifel ersetzen. Leeren Träger ohne Gewalt einschieben und Verriegelung prüfen.",
      "Battery guides and rail|After impact or difficult insertion inspect the POM guides at their frame screws for fine cracks. Sight along the rear end of the rail.|Replace cracked guides. Only have a slightly bent rail straightened if the material is sound. Replace if unsure. Slide in the empty tray without force and verify locking.",
      "电池导轨|撞击、炸机或推入困难后，检查碳机架螺丝处的 POM 导轨有无细裂纹。沿导轨观察后端是否弯曲。|开裂导轨必须更换。仅在材料完好且轻微弯曲时由专业人员校正，不确定则更换。勿强推空托盘，并验证锁定。",
    ],
    [
      100,
      1,
      22,
      "90",
      [-0.57, -0.62, 569, -56, -3, 81, 55],
      null,
      "Heckriemenrad · Gewindestift|Spätestens nach den ersten 20 Flügen, danach bei 100, 200, 300 … Flügen den radialen M3 × 4 auf festen Sitz prüfen, ohne ihn zu lösen. Welle und Rad auf Relativbewegung kontrollieren.|Bei Lockerung nicht fliegen. Sitz und Sicherung mit TRON klären.",
      "Tail pulley set screw|By flight 20 and then at flights 100, 200, 300 … inspect the radial M3 × 4 without loosening. Check for movement relative to shaft.|Do not fly if loose. Confirm retention with TRON.",
      "尾轮紧定螺钉|最迟在第20次飞行后，再在第100、200、300次等飞行后检查径向M3 × 4及轮轴相对位移，勿松开。|松动禁止飞行。向TRON核实锁固。",
    ],
    [
      0,
      1,
      51,
      "146",
      [Math.PI / 2, 0.17, 304, -58, 0, 174, 131],
      null,
      "Heckrohr · von hinten peilen|Schau vom Heck aus knapp über das Rohr in Richtung Rahmen. Folge den beiden Längskanten bis zum Rahmeneintritt. Prüfe auch von der Seite, ob das Rohr gerade verläuft.|Achte auf einen Knick, eine seitliche Abweichung oder eine Wölbung. Bei Verdacht auf Verformung nicht fliegen.",
      "Tail boom · sight from behind|From the tail, sight just over the boom towards the frame. Follow both edges to the frame and check the profile from the side too.|Look for a kink, sideways bend or bow. Do not fly if deformation is suspected.",
      "尾管 · 从后方观察|从尾部沿尾管上方朝机架看，沿两侧边缘检查至机架入口，再从侧面观察是否平直。|注意折痕、侧弯或拱起。怀疑变形时禁止飞行。",
    ],
    [
      0,
      1,
      29,
      "146",
      [0.38, 0.32, 85, -58, 0, 119, 78],
      null,
      "Heckrohr · Rahmeneintritt|Schau rund um die Stelle, an der das Heckrohr in die hintere Rahmenklemmung eintritt. Prüfe besonders die Kante direkt neben der Klemme.|Schon eine kleine Beule oder Falte kann auf ein verbogenes Heckrohr hinweisen. Beschädigtes Rohr ersetzen.",
      "Tail boom · frame entry|Inspect the entire circumference where the boom enters the rear frame clamp, especially along the clamp edge.|Even a small dent or crease can indicate a bent boom. Replace a damaged boom.",
      "尾管 · 机架入口|检查尾管进入机架后夹座处的整个圆周，尤其是夹座边缘附近。|小凹痕或褶皱也可能表明尾管弯曲。更换受损尾管。",
    ],
    [
      0,
      0,
      9,
      "196",
      [0.3, 0.27, 0, 60, 0, 105, 69],
      null,
      "Blattlagerwelle am Hauptrotor|Prüfe die quer durch das Zentralstück verlaufende Welle auf Verzug. Kontrolliere beide Enden an den Blatthaltern.|Eine Sichtprüfung allein schliesst Verzug nicht aus. Im Zweifel Rundlauf fachgerecht prüfen lassen. Verbogene Wellen ersetzen.",
      "Main rotor spindle|Check the spindle through the head block for bending. Inspect both ends at the grips.|A visual check alone cannot rule out bending. If in doubt, have runout checked professionally. Replace bent shafts.",
      "主旋翼横轴|检查穿过主旋翼头的横轴是否弯曲，检查两侧桨夹处的轴端。|仅靠目视不能排除弯曲。如有疑问，请专业人员检测跳动。弯曲的轴必须更换。",
    ],
    [
      0,
      0,
      16,
      "240",
      [0.44, 0.19, 0, -9, 0, 217, 161],
      null,
      "Hauptrotorwelle|Prüfe die senkrechte Welle vom Rotorkopf bis zum Hauptantrieb auf Verzug. Achte auch auf die Bereiche an den Lagersitzen.|Eine Sichtprüfung allein schliesst Verzug nicht aus. Im Zweifel Rundlauf fachgerecht prüfen lassen. Verbogene Wellen ersetzen.",
      "Main shaft|Check the vertical shaft from the rotor head to the main drive for bending, including the bearing seats.|A visual check alone cannot rule out bending. If in doubt, have runout checked professionally. Replace bent shafts.",
      "主轴|检查从旋翼头到主传动的主轴是否弯曲，包括轴承配合处。|仅靠目视不能排除弯曲。如有疑问，请专业人员检测跳动。弯曲的轴必须更换。",
    ],
    [
      0,
      1,
      22,
      "89",
      [2.12, 0.33, 570, -55, -14, 74, 53],
      null,
      "Heckrotorwelle|Prüfe die Welle vom Heckriemenrad bis zur Heckrotornabe auf Verzug. Achte besonders auf den Abschnitt neben dem Gehäuselager.|Eine Sichtprüfung allein schliesst Verzug nicht aus. Im Zweifel Rundlauf fachgerecht prüfen lassen. Verbogene Wellen ersetzen.",
      "Tail rotor shaft|Check the shaft from the tail pulley to the hub for bending, especially next to the case bearing.|A visual check alone cannot rule out bending. If in doubt, have runout checked professionally. Replace bent shafts.",
      "尾旋翼轴|检查从尾皮带轮至尾桨毂的尾轴是否弯曲，特别注意尾箱轴承旁的部位。|仅靠目视不能排除弯曲。如有疑问，请专业人员检测跳动。弯曲的轴必须更换。",
    ],
    [
      0,
      1,
      18,
      "101",
      [2.88, 0.27, 570, -55, -36, 57, 41],
      null,
      "Heckblattlagerwelle|Prüfe die kurze Querwelle zwischen den beiden Heckblatthaltern auf Verzug. Kontrolliere beide Seiten der Nabe.|Eine Sichtprüfung allein schliesst Verzug nicht aus. Im Zweifel Rundlauf fachgerecht prüfen lassen. Verbogene Wellen ersetzen.",
      "Tail rotor spindle|Check the short spindle between the tail grips for bending. Inspect both sides of the hub.|A visual check alone cannot rule out bending. If in doubt, have runout checked professionally. Replace bent shafts.",
      "尾桨横轴|检查两侧尾桨夹之间的短横轴是否弯曲，检查桨毂两侧。|仅靠目视不能排除弯曲。如有疑问，请专业人员检测跳动。弯曲的轴必须更换。",
    ],
    [
      50,
      0,
      52,
      "259 260",
      [0.84, 0.27, 7, 0, 0, 146, 103],
      null,
      "Kugelpfannen · Taumelscheibenservos|Prüfe alle sechs Pfannen an den drei Servogestängen. Gehe jede Stange vom Servohebel bis zur Taumelscheibe durch.|Prüfe den Rand und den Schaft auf Haarrisse, die Öffnung auf Aufweitung oder ovale Form und den Sitz auf Spiel. Beschädigte oder lockere Pfannen ersetzen.",
      "Ball links · cyclic servos|Inspect all six sockets on the three pushrods. Follow each rod from servo horn to swashplate.|Check the rim and stem for hairline cracks, the opening for stretching or ovality and the fit for play. Replace damaged or loose sockets.",
      "球头扣 · 十字盘舵机|从舵臂到十字盘逐一检查三根连杆上的六个球头扣。|检查边缘和柄部有无细裂纹，孔口有无扩大或变椭圆，连接有无间隙。更换损坏或松动的球头扣。",
    ],
    [
      50,
      1,
      41,
      "86 167",
      [0.53, 0.27, 69, -76, -4, 39, 31],
      [2.55, 0.27, 69, -76, 6, 39, 31],
      "Kugelpfanne · Heckservo|Prüfe die Pfanne am vorderen Ende der Heckanlenkung direkt am Servohebel. Kontrolliere auch den Kugelbolzen.|Prüfe den Rand und den Schaft auf Haarrisse, die Öffnung auf Aufweitung oder ovale Form und den Sitz auf Spiel. Beschädigte oder lockere Pfannen ersetzen.",
      "Ball link · tail servo|Inspect the front socket of the tail pushrod at the servo horn. Check the ball stud too.|Check the rim and stem for hairline cracks, the opening for stretching or ovality and the fit for play. Replace damaged or loose sockets.",
      "球头扣 · 尾舵机|检查尾连杆前端舵臂处的球头扣及球头螺栓。|检查边缘和柄部有无细裂纹，孔口有无扩大或变椭圆，连接有无间隙。更换损坏或松动的球头扣。",
    ],
    [
      50,
      1,
      21,
      "102 105 168",
      [2.61, 0.27, 566, -61, -19, 94, 65],
      null,
      "Kugelpfannen · Heckrotor|Prüfe das hintere Gestängeende am Heckhebel und beide Anlenkungen vom Pitchschieber zu den Heckblatthaltern. Kontrolliere jede Kugelverbindung.|Prüfe den Rand und den Schaft auf Haarrisse, die Öffnung auf Aufweitung oder ovale Form und den Sitz auf Spiel. Beschädigte oder lockere Pfannen ersetzen.",
      "Ball links · tail rotor|Inspect the rear socket at the bellcrank and both links from the pitch slider to the tail grips. Check every ball joint.|Check the rim and stem for hairline cracks, the opening for stretching or ovality and the fit for play. Replace damaged or loose sockets.",
      "球头扣 · 尾旋翼|检查尾摇臂处的连杆后端及从滑套到两个尾桨夹的所有球头连接。|检查边缘和柄部有无细裂纹，孔口有无扩大或变椭圆，连接有无间隙。更换损坏或松动的球头扣。",
    ],
    [
      50, 1, 17, "112-121 132 133 163", [2.9, .24, 560, -58, -15, 65, 55], null,
      "Heckhebel und Drehpunkte|Prüfe den Hebel auf Spiel und kontrolliere beide Schrauben am oberen und unteren Drehpunkt, ohne sie zu lösen.|Bei lockeren Schrauben vor dem nächsten Flug die Befestigung gemäss Seite 17 prüfen und korrigieren.",
      "Tail lever and pivots|Check for play and inspect the upper and lower pivot screws without loosening them.|If loose, correct the mounting as shown on page 17 before flying.",
      "尾摇臂和转轴|检查间隙及上下转轴螺钉，不要松开。|如有松动，飞行前请按第17页重新固定。"
    ],
    ...CablePoints.map(({name,how,shot,micro,channel}) => [
      100,3,54,channel === 2 ? "263 34" : "85 174 34",shot,micro,
      ...[0,1,2].map(i => [name,how,"Bei Kerben, Abrieb oder offenen Litzen das beschädigte Kabel ersetzen und die Scheuerstelle beseitigen.|Replace any damaged lead and eliminate the rubbing point before flying.|如有磨损、切口或裸露导线，请更换线缆并消除摩擦点。"].map(s=>s.split("|")[i]).join("|"))
    ]),
    [20,0,15,"236 237",[1.14,.49,0,22,0,88,64],null,
      "Lange Kugelbolzen der Taumelscheibe|Prüfe nach den ersten 20 Flügen beide langen Kugelbolzen am Innenring der Taumelscheibe auf festen Sitz. Von ihnen führen die Gestänge nach oben zu den Blatthaltern.|Prüfe beide Seiten einzeln. Sichere lose Kugelbolzen vor dem nächsten Flug wie auf Seite 15 beschrieben.",
      "Long swashplate ball studs|After the first 20 flights, check that both long ball studs on the inner swashplate ring are secure. Their links run up to the blade grips.|Check each side separately. Secure loose studs as shown on page 15 before flying again.",
      "十字盘长球头螺栓|首次飞满20次后，检查十字盘内圈上的两颗长球头螺栓是否牢固。两根连杆从这里向上连接至桨夹。|逐侧检查。下次飞行前按第15页说明固定松动的球头螺栓。",
    ],
  ];
  const damperCheck = 24;
  const isLink = i => [14,18,33,34,35].includes(i);
  const pinCheck = 26;
  // Keep the crash-only inspections together, followed by shared checks.
  const impactChecks = data.flatMap((row, i) => (row[0] === 0 ? [i] : []));
  const headHardware = "185-187 198 205 208-210 214 217 218 221 232-239";
  const frameHardware =
    "6-8 10 11 13 14 17 18 20-23 26 27 29-31 36-38 40 41 45-48 51-62 67-70 80 83 248 270 273 274 277 278";
  const tailHardware =
    "90 103 104 106 107 111 115 118 121-124 128 131 133 140 141 152-155 163";
  const guideHardware = "147";
  const zones = [
    [
      "Ganzer Heli|Whole helicopter|整机",
      [headHardware, frameHardware, guideHardware, tailHardware].join(" "),
    ],
    [
      "Taumelscheibe und Mitnehmer|Swashplate and followers|十字盘与随动臂",
      headHardware,
      "Prüfe die Kugelbolzen und beide Befestigungsschrauben an jedem Blatthalterarm. Kontrolliere auch die Kugelpfannen, Mitnehmerschrauben und alle Anlenkpunkte der Taumelscheibe auf festen Sitz.|Check ball studs and fasteners on each grip arm. Check that sockets, follower screws and all swashplate linkage points are secure.|检查每个桨夹臂的球头螺栓及两颗固定螺丝，确认球头扣、随动臂螺丝及十字盘各连接点牢固。",
    ],
    [
      "Rahmen und Kufen|Frame and skids|机架与起落架",
      frameHardware,
      "Prüfe beide Rahmenseiten von vorne nach hinten. Achte besonders auf die Lagerböcke, die Heckrohrklemmung, die Kufenhalter und die Schrauben unter den Kufenbügeln.|Inspect both frame sides from front to rear, especially bearing blocks, boom clamps, skid mounts and screws under the struts.|从前到后检查机架两侧，特别是轴承座、尾管夹、起落架固定座及支架底部螺丝。",
    ],
    [
      "Heck|Tail|尾部",
      tailHardware,
      "Prüfe die Kugelköpfe beider Heckblatthalter und am Heckhebel. Kontrolliere Anlenkungen, Führungsstifte, Schrauben am Heckgehäuse, Riemenführung und Finne. Prüfe auch die Schrauben der Gestängeführung am Heckrohr. Vormontierte Teile zur Sichtprüfung eingebaut lassen.|Check both tail grip ball studs and the bellcrank ball. Inspect links, guide pins, tail case fasteners, belt guide, fin and pushrod guide screws on the boom. Keep preassembled components in place during inspection.|检查两侧尾桨夹及摇臂球头、连杆、导销、尾箱、皮带导向、尾翼和尾管连杆导向座螺丝。目检无需拆卸。",
    ],
  ];
  let zoneIndex = 0;
  let guideDetail = false;
  const lang = () => ({ de: 0, en: 1, zh: 2 })[ManualLanguages.code] ?? 0;
  const t = L;
  const title = () => t("Nachflugkontrolle|Post-flight checks|飞行后检查");
  const times = [1, 20, 50, 100, 200, -2, -1, 0];
  const when = (n) =>
    n === -2 ? t("Bei Bedienung|When used|每次使用")
    : n === -1 ? t("Bei Auffälligkeiten|If abnormal|出现异常")
    : n === 0
      ? t("Nach Crash, Schlag oder Neuaufbau|After a crash, impact or rebuild|炸机、撞击或重新组装后")
      : n === 1
        ? t("Nach jedem Flug|After each flight|每次飞行后")
        : n === 20
          ? t("Erstkontrolle nach 20 Flügen|First check after 20 flights|首次检查（飞行20次后）")
          : lang() === 0 && ManualLanguages.code !== "de"
            ? tr("Alle {0} Flüge", n)
            : t("Alle " + n + " Flüge|Every " + n + " flights|每" + n + "次飞行");
  const wearParts = [4,7,8,10,11,13,14,15,16,17,18,19,20,21,22,23,24,25,33,34,35,36,37,38,39,40];
  const wearLabel = "Verschleissteile|Wear parts|易损件|Parti soggette a usura|Pièces d’usure";
  const areas = [
    "Hauptrotor|Main rotor|主旋翼",
    "Heck|Tail|尾部",
    "Antrieb|Drive|传动",
    "Elektronik|Electronics|电子设备",
    "Rahmen & Haube|Frame & canopy|机架与头罩",
    "Ganzer Heli|Whole helicopter|整机",
    wearLabel,
  ];
  const wearGroup = areas.indexOf(wearLabel);
  const timing = (i) => {
    const [interval] = data[i];
    if (interval === -1)
      return t(
        "Bei Auffälligkeiten oder nach Crash|If abnormal or after impact|出现异常或撞击后",
      );
    if (i === pinCheck)
      return t(
        "Bis Flug 20, dann alle 100 Flüge|By flight 20, then every 100 flights|第20次前，之后每100次",
      );
    return when(interval);
  };
  const fields = (i) => {
    const parts = data[i][6 + lang()].split("|");
    const result = lang() === 0 ? parts.map(field => tr(field)) : parts;
    if (isLink(i)) {
      result[1] += " " + BallLinks.direction();
      result[2] += " " + BallLinks.replaceNow();
      if (data[i][3] === "227") result[2] += " " + tr("Ersetze auch rissige oder oval verformte Pfannen.");
    }
    const [interval, , , shaft] = data[i];
    if (interval === 0 && ["196", "240", "89", "101"].includes(shaft)) {
      const grips = shaft === "196" || shaft === "101";
      const location = grips ? t("Prüfe bei ausgebauten Blatthaltern die Lager beider Seiten einzeln.|With the grips removed, check each bearing on both sides.|拆下桨夹后，逐一检查两侧桨夹的轴承。")
        : shaft === "240" ? t("Bei ausgebauter Hauptrotorwelle prüfe alle Wellenlager, besonders das obere Domlager.|With the main shaft removed, check all shaft bearings, especially the top one.|拆下主轴后，检查所有主轴轴承，尤其是顶部轴承。")
        : t("Bei ausgebauter Heckrotorwelle prüfe die Lager im Heckrotorgehäuse.|With the tail shaft removed, check the bearings in the tail rotor case.|拆下尾轴后，检查尾箱内的轴承。");
      result[1] += " " + location + " " + t("Drücke mit der Fingerkuppe leicht auf den Innenring und drehe ihn langsam.|Press lightly on the inner ring with a fingertip and turn it slowly.|用指尖轻压轴承内圈并缓慢转动。");
      result[2] += " " + t("Ersetze Lager, die rattern, haken oder rau laufen.|Replace bearings that rattle, catch or feel rough.|如有异响、卡顿或粗糙感，请更换轴承。");
      if (grips) result[2] += " " + t("Schwergängige Blatthalter erschweren die präzise Steuerung.|Stiff blade grips make precise control harder.|桨夹转动不畅会影响操控精度。");
      if (shaft === "240") result[2] += " " + t("Beschädigte Lager können Vibrationen verursachen, die Mechanik und Elektronik belasten.|Damaged bearings can cause vibration that stresses mechanical parts and electronics.|损坏的轴承可能引起振动，增加机械部件和电子设备的负担。");
    }
    return result;
  };
  const by = (row, mode) => (mode === "area" ? row[1] : row[0]);
  const all = data.map((_, i) => i);
  const results = new Map();
  let mode = "time",
    filter = null,
    current = 0,
    wide = false,
    mounted = false,
    timer;
  const panel = document.getElementById("tour");
  const get = (id) => panel.querySelector("#" + id);
  const btn = (id, label) =>
    '<button id="' + id + '">' + t(label) + "</button>";
  const resonanceTitle = () => t("Leichtes Wobbeln bei bestimmter Kopfdrehzahl|Slight wobble at a particular head speed|特定主旋翼转速下的轻微摆动");
  const resonanceCause = () => t("Leichtes Wobbeln kann je nach Setup durch eine Resonanz entstehen, auch wenn der Heli korrekt zusammengebaut ist. Prüfe zuerst, ob ein Bauteil der Mechanik ungewöhnlich viel Spiel hat.|Depending on your setup, resonance can cause a slight wobble even when the helicopter is assembled correctly. First check the mechanical parts for excessive play.|即使直升机装配正确，也可能因配置不同而产生共振，引起轻微摆动。先检查各机械部件是否存在过大的间隙。");
  const resonanceExample = () => t("Wenn du kein ungewöhnliches Spiel feststellst und der Spurlauf stimmt, kann es schon helfen, die Kopfdrehzahl leicht zu erhöhen oder zu senken. Wobbelt der Heli bei 1 300 U/min, teste zum Beispiel 1 250 oder 1 350 U/min. Die 50 U/min sind ein Richtwert. Auch kleinere Schritte können genügen. Bleib im zulässigen Drehzahlbereich deines Setups.|If there is no excessive play and the blades track correctly, slightly raising or lowering the head speed may be enough to stop the wobble. If it occurs at 1,300 rpm, try 1,250 or 1,350 rpm. The 50 rpm step is a guide. Smaller changes may work too. Stay within the permitted speed range for your setup.|若无异常间隙且主桨轨迹一致，略微提高或降低主旋翼转速就可能消除摆动。例如，在 1,300 转/分时出现摆动，可试用 1,250 或 1,350 转/分。50 转/分仅供参考，更小的调整也可能有效。请保持在当前配置允许的转速范围内。");
  const initialNote = () => t("Prüfe nach den ersten 20 Flügen einmalig den gesamten Heli. Achte besonders auf lose Schrauben, falsche Einstellungen, Spiel und ungewöhnlichen Verschleiss.|Inspect the whole helicopter once after the first 20 flights. Look for loose screws, incorrect settings, play and unusual wear.|完成最初20次飞行后，对整机进行一次全面检查。特别注意螺丝松动、设置不当、间隙和异常磨损。");
  const impactNote = () => t("Prüfe nach einem Crash, Schlag oder Neuaufbau vor dem nächsten Flug den gesamten Heli. Kontrolliere alle Kugelpfannen und prüfe die Blatthalterlager am Haupt- und Heckrotor unter Zug. Die Liste ersetzt keine vollständige Crash-Inspektion. Bei alten Häkchen zuerst «Neue Prüfung» wählen.|After a crash, impact or rebuild, inspect the entire helicopter before the next flight. Check all ball links and test the main and tail blade grip bearings under tension. This list does not replace a full post-crash inspection. Select “New check” to clear old results.|炸机、撞击或重新组装后，下次飞行前检查整机。检查所有球头扣，并在向外拉动桨夹时检查主旋翼和尾旋翼的桨夹轴承。本清单不能替代完整的炸机后检查。如有旧记录，请先选择“重新检查”。");
  const initial = () => mode !== "area" && filter === 20;
  const ids = () => {
    if (mode === "area" && filter === wearGroup) return wearParts;
    if (mode === "time" && filter === 0)
      return [...impactChecks, ...all.filter(isLink), ...all.filter(i => data[i][0] !== 0 && !isLink(i))];
    if (mode === "time" && filter === -1)
      return [damperCheck, ...all.filter(i => data[i][0] === -1 || [4, 6, 8].includes(i))];
    if (initial()) return all.filter(i => data[i][0] !== 0)
      .sort((a,b) => Number(data[b][0] === 20) - Number(data[a][0] === 20));
    return all.filter((i) => {
      const [period] = data[i];
      if (mode === "due") return period !== 20 && period > 0 && filter % period === 0;
      if (filter === null) return true;
      return by(data[i], mode) === filter;
    }).sort((a,b) => mode === "area" ? data[a][1] - data[b][1]
      : times.indexOf(data[a][0]) - times.indexOf(data[b][0]));
  };
  function layout() {
    panel.innerHTML = `<div class="tourWrap">
   <div class="tourFilters">${btn("byTime", "Intervall|Interval|按周期")}${btn("byArea", "Baugruppe|Assembly|按部件")}
    <select id="compactRange" aria-label="${t("Prüfpunkte filtern|Filter checks|筛选检查项目")}"></select>
    <form id="flightForm"><label>${t("Flug Nr.|Flight no.|飞行次数")} <input id="flights" type="number" min="1" max="99999" required placeholder="100" inputmode="numeric"></label>${btn("due", "Was ist fällig?|Due now|应检查")}</form>
   </div><div id="ranges"></div>
   <dialog id="resonanceDialog" aria-labelledby="resonanceHeading">
     <form method="dialog"><strong id="resonanceHeading">${resonanceTitle()}</strong>
       <button aria-label="${tr("Schliessen")}">×</button></form>
     <p>${resonanceCause()}</p>
     <p class="tracking"><strong>${t("Spurlauf der Hauptrotorblätter prüfen|Check main blade tracking|检查主桨轨迹")}</strong>${t("Beide Blattspitzen sollen auf derselben Höhe laufen. Ein ungenauer Spurlauf kann die Schwingungen verstärken und den Drehzahlbereich vergrössern, in dem der Heli wobbelt. Korrigiere den Spurlauf, bevor du die Kopfdrehzahl änderst.|Both blade tips should track at the same height. Poor tracking can intensify oscillations and widen the speed range in which the helicopter wobbles. Correct the tracking before changing head speed.|两片主桨的桨尖应在同一高度运行。桨叶轨迹不一致可能加剧振荡，并扩大出现摆动的转速范围。调整主旋翼转速前，先校正桨叶轨迹。")}</p>
     <p>${resonanceExample()}</p>
   </dialog>
   <div id="explain"></div>
   <div class="tourGrid">
    <div class="tourModel">
     <div class="modelBar">${btn("near", "Detail|Detail|局部")}${btn("wide", "Ganzer Heli|Whole model|全机")}<strong id="zone"></strong></div>
     <select id="tourCable" aria-label="${t("Kabelweg|Cable route|走线")}" hidden></select>
     <div id="cadSpot"><span>${tr("3D-Modell wird geladen …")}</span></div>
     <div class="modelBar lower"><span>${t("Ziehen zum Drehen · Mit zwei Fingern zoomen|Drag to rotate · Pinch to zoom|拖动旋转 · 双指缩放")}</span>
     <button id="minus" aria-label="Zoom −">−</button><button id="plus" aria-label="Zoom +">+</button><button id="reframe" aria-label="${t("Zentrieren|Centre|居中")}">↺</button></div>
     <div id="tourZone" role="group" aria-label="${t("Prüfbereich|Inspection area|检查区域")}" hidden>
       ${zones.map(([label], i) => `<button data-zone="${i}">${t(label)}</button>`).join("")}
     </div>
    </div>
    <div class="tourInfo">
     <div class="tourCount"><b id="counter"></b><span id="score"></span></div>
     <progress id="tourProgress"></progress>
     <select id="picker" aria-label="${title()}"></select>
     <div class="checkText"><div id="how" aria-live="polite"></div><button id="resonanceInfo" aria-haspopup="dialog" aria-controls="resonanceDialog" hidden>${t("Wobbeln und Spurlauf|Wobble and blade tracking|摆动与桨叶轨迹")}</button><button id="linkExamples" class="ballLinkButton" aria-haspopup="dialog" hidden>${BallLinks.label()}</button><button id="guideDetail" hidden></button><button id="runout" hidden></button><div id="warn"></div></div>
     <div class="tourActs"><button id="prevCheck" aria-label="${t("Zurück|Back|上一项")}">←</button>${btn("pass", "In Ordnung|OK|正常")}${btn("fail", "Auffällig|Issue|异常")}<button id="nextCheck" aria-label="${t("Weiter|Next|下一项")}">→</button></div>
     <div id="outcome" role="status"></div>
    </div>
   </div>
   <div class="tourListTitle"><h3>${t("Prüfliste|Checklist|检查表")}</h3><span>${t("Ergebnisse gelten bis zum Neuladen.|Results last until reload.|刷新页面后清空结果。")}</span>${btn("clearTour", "Neue Prüfung ↺|New check ↺|重新检查 ↺")}</div>
   <div id="checklist"></div>
   <details id="evidence"><summary>${t("Hinweise zu den Intervallen|About these intervals|周期说明")}</summary>
   <p>${t("Die Flugzahlen sind Prüfempfehlungen für dieses Manual. Die Liste ersetzt weder die Vorflugkontrolle noch die vollständige Inspektion nach einem Crash. Bei Staub, hoher Belastung oder Auffälligkeiten früher prüfen. Bei Unsicherheit fachkundige Hilfe holen.|Flight counts are suggested inspection intervals for this guide. This list cannot replace preflight checks or a full post-crash inspection. Check sooner in dust, under high loads or if anything seems wrong. Seek expert help when unsure.|飞行次数为本手册建议的检查周期。本清单不能代替飞行前检查及炸机后的全面检查。多尘、重载或异常时提前检查。有疑问请寻求专业帮助。")}</p>
   <p class="advice">${t("Prüfintervalle aus dem Elite als Entwurf. Antrieb stromlos machen. Bei fehlenden CAD-Teilen ist der Anschlussbereich markiert.|Provisional Elite intervals. Isolate drive power. For missing parts the attachment area is marked.|暂用Elite检查周期。断开动力。未建模零件显示连接区域。")}</p>
   </details></div>`;
  }
  function fitZones() {
    if (panel.hidden || get("tourZone").hidden) return;
    const grid = panel.querySelector(".tourGrid");
    const top = grid.getBoundingClientRect().top + window.scrollY;
    grid.style.setProperty(
      "--zone-height",
      Math.floor(innerHeight - top - 14) + "px",
    );
  }
  function focus(instant = false) {
    if (!mounted) return;
    const item = data[current];
    const zone = item[3] === "fasteners" && zones[zoneIndex];
    Viewer.tour(
      zone && guideDetail ? guideHardware : zone ? zone[1] : item[3],
      wide,
      CablePoints[current-37] ? 5 : current,
      CablePoints[current-37]?.channel ?? Number(get("tourCable").value),
      zone ? (guideDetail ? 4 : zoneIndex) : CablePoints[current-37] ? current-37 : null,
      instant,
      tailId() === 174 && item[5] ? item[5] : item[4],
    );
    get("near").classList.toggle("chosen", !wide);
    get("wide").classList.toggle("chosen", wide);
  }
  function render() {
    const list = ids(),
      pos = list.indexOf(current),
      [interval, area, page] = data[current];
    const [, how, warn] = fields(current);
    const keys = mode === "area" ? areas.map((_, i) => i) : times;
    const label = (k) => (mode === "area" ? t(areas[k]) : when(k));
    const allLabel = t("Alle|All|全部");
    get("ranges").innerHTML =
      mode === "due"
        ? "<b>" +
          t("Fällig nach Flug |Due after flight |本次检查 ") +
          filter +
          " · " +
          list.length +
          " " +
          t("Punkte|checks|项") +
          "</b>"
        : [null, ...keys]
            .map(
              (k) =>
                `<button data-filter="${k}" aria-pressed="${filter === k}">${k === null ? allLabel : label(k)}</button>`,
            )
            .join("");
    const compact = get("compactRange");
    compact.hidden = mode === "due";
    compact.replaceChildren(
      ...[null, ...keys].map(
        (k) =>
          new Option(
            k === null ? allLabel : label(k),
            String(k),
            false,
            k === filter,
          ),
      ),
    );
    get("byTime").setAttribute("aria-pressed", mode === "time");
    get("byArea").setAttribute("aria-pressed", mode === "area");
    get("explain").textContent = initial() ? initialNote()
      : mode === "time" && filter === 0 ? impactNote()
      : mode === "due" ? t("Auswahl nach Flugzahl. Frühere Prüfungen werden nicht gespeichert.|Based on flight count. Previous results are not saved.|按飞行次数选择，不保存历史结果。") : "";
    get("resonanceInfo").hidden = current !== damperCheck;
    if (mode === "time" && filter === 0) {
      const examples = get("linkExamples").cloneNode(true);
      examples.removeAttribute("id");
      examples.hidden = false;
      examples.onclick = BallLinks.open;
      get("explain").append(document.createElement("br"), examples);
    }
    get("linkExamples").hidden = !isLink(current);
    get("linkExamples").disabled = !mounted;
    el("tailChoice").hidden = ![5,22,34,38,39].includes(current);
    get("tourCable").hidden = current !== 5;
    get("tourZone").hidden = data[current][3] !== "fasteners";

    get("zone").innerHTML =
      '<a href="#' + page + '">' + tr("S. {0}", page) + " ↗</a>";
    get("counter").textContent =
      t(areas[area]) +
      " · " +
      (initial() ? when(20) : mode === "time" && filter === 0 ? when(0) : timing(current));
    const count = list.filter((i) => results.has(i)).length;
    get("score").textContent = count + " / " + list.length;
    get("tourProgress").max = list.length;
    get("tourProgress").value = count;
    get("picker").innerHTML = list
      .map((i) => `<option value="${i}">${fields(i)[0]}</option>`)
      .join("");
    get("picker").value = current;
    const hardware = data[current][3] === "fasteners";
    get("wide").hidden = get("near").hidden = hardware;
    panel.querySelector(".checkText").scrollTop = 0;
    get("how").textContent = guideDetail
      ? t(
          "Schau von unten auf die Gestängeführung am Heckrohr. Prüfe den Sitz und achte auf Abrieb an der Führung.|Look underneath the boom. Check the pushrod guide for security and inspect the guide for wear.|从尾管下方检查连杆导向座的固定处是否牢固，注意导向座磨损。",
        )
      : hardware && zoneIndex
        ? t(zones[zoneIndex][2])
        : how;
    for (const button of get("tourZone").children)
      button.setAttribute(
        "aria-pressed",
        Number(button.dataset.zone) === zoneIndex,
      );
    get("runout").hidden = ![29,32].includes(current);
    get("runout").disabled = !mounted;
    get("runout").onclick = () => SpindleDemo.open(current === 32);
    get("runout").textContent = "▶  " + SpindleDemo.label();
    get("guideDetail").hidden = !hardware || zoneIndex !== 3;
    get("guideDetail").textContent = guideDetail
      ? t("Zur Heckeinheit|Tail assembly|尾部总成")
      : t("Gestängeführung ansehen|Show pushrod guide|查看连杆导向座");
    if (hardware)
      get("zone").textContent = tr(
        "S. {0}",
        guideDetail ? 26 : [59, 16, 45, 24][zoneIndex],
      );
    get("warn").innerHTML =
      "<b>" + t("Worauf achten?|What to look for|注意事项") + "</b>" + warn;
    get("prevCheck").disabled = pos === 0;
    get("nextCheck").disabled = pos === list.length - 1;
    if (tailId() === 174 && data[current][3] === "86 167")
      get("how").textContent += " " + L(microNote);
    get("pass").setAttribute("aria-pressed", results.get(current) === true);
    get("fail").setAttribute("aria-pressed", results.get(current) === false);
    const issues = all.filter((i) => results.get(i) === false);
    get("outcome").classList.toggle("danger", !!issues.length);
    get("outcome").innerHTML = issues.length
      ? t(
          "Nicht fliegen. Zuerst klären|Do not fly. Resolve first|暂停飞行，先排查",
        ) +
        " · " +
        issues
          .map((i) => `<button data-issue="${i}">${fields(i)[0]} ↗</button>`)
          .join(" ")
      : count === list.length
        ? t(
            "Auswahl geprüft. Vorflugkontrolle bleibt erforderlich.|Selection checked. Preflight still required.|已检查所选项目。仍须进行飞行前检查。",
          )
        : t(
            "Antrieb stromlos lassen. Bei unklarer Funktion nicht fliegen.|Isolate power. Do not fly if unsure.|断开动力。有疑问时不要飞行。",
          );
    const groupMode = mode === "area" ? "area" : "time";
    const event = initial() || (mode === "time" && (filter === 0 || filter === -1));
    get("checklist").innerHTML = (event ? [filter] : keys)
      .map((k) => {
        const part = mode === "area" && filter === wearGroup ? (k === wearGroup ? list : []) : list.filter(i => event || by(data[i], groupMode) === k);
        if (!part.length) return "";
        return (
          "<section><h4>" +
          label(k) +
          "</h4>" +
          part
            .map(
              (i) =>
                `<button data-point="${i}" class="${current === i ? "active" : ""}"><b>${String(i + 1).padStart(2, "0")}</b><span>${fields(i)[0]}<small>${groupMode === "area" || (!event && i === pinCheck) ? timing(i) : t(areas[data[i][1]])}</small></span><i>${results.has(i) ? (results.get(i) ? "✓" : "!") : ""}</i></button>`,
            )
            .join("") +
          "</section>"
        );
      })
      .join("");
    fitZones();
  }
  function show(i, instant = false) {
    current = i;
    wide = false;
    zoneIndex = 0;
    guideDetail = false;
    get("tourCable").value = "0";
    render();
    focus(instant);
  }
  function choose(m, k) {
    mode = m;
    filter = k;
    const items = ids();
    show(items.find((i) => !results.has(i)) ?? items[0]);
  }
  function bind() {
    const cableNames = [
      t("Alle Kabel · Beispiel|All leads · example|全部线缆 · 示例"),
      "Flybarless",
      tr("Nickservo"),
      tr("Rollservo links"),
      tr("Rollservo rechts"),
      tr("Heckservo"),
      tr("Reglersignal"),
      t("Antennen · Einbaubereich|Antennas · mounting area|天线安装区域"),
      t("Regler → Motor|ESC → motor|电调 → 电机"),
      t("Regler → Akku|ESC → battery|电调 → 电池"),
    ];
    cableNames.forEach((s, i) =>
      get("tourCable").add(
        new Option(i > 1 && i <= 6 ? Wiring.port(i - 2) + " · " + s : s, i),
      ),
    );
    get("tourCable").onchange = () => {
      wide = false;
      focus();
    };
    get("tourZone").onclick = (e) => {
      const key = e.target.closest("[data-zone]")?.dataset.zone;
      if (key === undefined) return;
      zoneIndex = Number(key);
      guideDetail = wide = false;
      render();
      focus();
    };
    get("guideDetail").onclick = () => {
      guideDetail = !guideDetail;
      wide = false;
      render();
      focus();
    };
    get("byTime").onclick = () => choose("time", null);
    get("resonanceInfo").onclick = () => get("resonanceDialog").showModal();
    get("linkExamples").onclick = BallLinks.open;
    get("byArea").onclick = () => choose("area", null);
    get("flightForm").onsubmit = (e) => {
      e.preventDefault();
      choose("due", +get("flights").value);
    };
    get("compactRange").onchange = (e) =>
      choose(mode, e.target.value === "null" ? null : +e.target.value);
    get("ranges").onclick = (e) => {
      const key = e.target.dataset.filter;
      if (key !== undefined) choose(mode, key === "null" ? null : +key);
    };
    get("picker").onchange = (e) => show(+e.target.value);
    get("checklist").onclick = (e) => {
      const button = e.target.closest("[data-point]");
      if (button) {
        show(+button.dataset.point);
        panel.querySelector(".tourGrid").scrollIntoView({ block: "start" });
      }
    };
    get("outcome").onclick = (e) => {
      if (e.target.dataset.issue !== undefined) {
        mode = "time";
        filter = null;
        show(+e.target.dataset.issue);
      }
    };
    get("pass").onclick = () => {
      results.set(current, true);
      const list = ids(),
        pos = list.indexOf(current);
      const next = [...list.slice(pos + 1), ...list.slice(0, pos)].find(
        (i) => !results.has(i),
      );
      if (next === undefined) render();
      else show(next);
    };
    get("fail").onclick = () => {
      results.set(current, false);
      render();
    };
    get("clearTour").onclick = () => {
      if (
        !results.size ||
        confirm(
          t("Alle Prüfergebnisse löschen?|Clear all results?|清空所有结果？"),
        )
      ) {
        results.clear();
        show(ids()[0]);
      }
    };
    get("prevCheck").onclick = () => {
      const a = ids();
      show(a[a.indexOf(current) - 1]);
    };
    get("nextCheck").onclick = () => {
      const a = ids();
      show(a[a.indexOf(current) + 1]);
    };
    get("near").onclick = () => {
      wide = false;
      focus();
    };
    get("wide").onclick = () => {
      wide = true;
      focus();
    };
    get("reframe").onclick = () => focus();
    get("plus").onclick = () => {
      if (mounted) {
        Viewer.stopTour();
        Viewer.adjust(1.25);
      }
    };
    get("minus").onclick = () => {
      if (mounted) {
        Viewer.stopTour();
        Viewer.adjust(0.8);
      }
    };
    get("cadSpot").addEventListener("pointerdown", Viewer.stopTour, true);
    get("cadSpot").addEventListener("wheel", Viewer.stopTour, true);
    get("cadSpot").ondblclick = () => focus(true);
  }
  function start() {
    pause();
    if (!get("picker") || panel.lang !== ManualLanguages.code) {
      panel.lang = ManualLanguages.code;
      layout();
      bind();
    }
    render();
    for (let i = 2; i <= 6; i++) {
      const opt = get("tourCable").options[i];
      opt.text = Wiring.port(i - 2) + " · " + opt.text.split(" · ").at(-1);
    }
    if (mode === "due") get("flights").value = filter;
    document.body.classList.add("inTour");
    panel.hidden = false;
    fitZones();
    requestModel();
    function mount() {
      if (panel.hidden) return;
      if (err) {
        get("cadSpot").firstElementChild.textContent = t(
          "3D nicht verfügbar|3D unavailable|无法显示三维模型",
        );
        return;
      }
      if (!ready) {
        timer = setTimeout(mount, 100);
        return;
      }
      get("cadSpot").append(el("space"));
      el("space").hidden = false;
      Viewer.classic(false);
      const assembly = configured(completeModel);
      Viewer.open({
        ...assembly,
        ids: assembly.ids.filter((i) => i !== 280),
        service: true,
      });
      mounted = true;
      get("runout").disabled = get("linkExamples").disabled = false;
      focus();
    }
    mount();
  }
  function exit() {
    get("resonanceDialog")?.close();
    document.getElementById("ballLinkGuide")?.close();
    document.getElementById("spindleDemo")?.close();
    clearTimeout(timer);
    Viewer.stopTour();
    if (mounted) {
      mounted = false;
      el("space").hidden = true;
      el("stage").prepend(el("space"));
    }
    document.body.classList.remove("inTour");
    panel.hidden = true;
  }
  window.addEventListener("resize", () => {
    if (mounted) {
      fitZones();
      Viewer.resize();
      focus(true);
    }
  });
  function changeServo() {
    data.forEach((r, i) => {
      if (
        [22,38,39].includes(i) ||
        (r[3] !== "fasteners" &&
          range(r[3]).some((id) => [85, ...miniHardware].includes(id)))
      )
        results.delete(i);
    });
  }
  function prepare(interval) {
    mode = "time";
    filter = interval;
    current = ids()[0];
    zoneIndex = 0;
    guideDetail = wide = false;
  }
  function select(i) {
    mode="time"; filter=null; current=i; zoneIndex=0; guideDetail=wide=false;
  }
  function wear() {
    select(wearParts[0]);
    mode = "area";
    filter = wearGroup;
  }
  return { wear, wearLabel, select, start, exit, title, data, timing, fields, changeServo, prepare, when };
})();

// Motion is deliberately exaggerated, not a tolerance gauge.
const SpindleDemo = (() => {
  const copy = {
    de: [
      "Rundlauf prüfen · Animation", "Rundlauf der Blattlagerwelle", "Zugang", "Blattspitze", "Spalt",
      "Die Blattlagerwelle verbindet die beiden Blatthalter. Ihre Stoppmuttern sind orange markiert. Prüfe den Rundlauf nur, wenn sich die Welle drehen lässt, ohne die Stoppmuttern zu lösen.",
      "Drehe die Welle langsam. Beobachte die gegenüberliegende Blattspitze. Bewegt sie sich auf und ab oder im Kreis, kann die Welle verbogen sein.",
      "Achte beim Drehen auf den Spalt zwischen Zentralstück und Blatthalter. Wird er abwechselnd enger und weiter, kann auch das auf eine verbogene Welle hinweisen. Montiere anschliessend alle ausgebauten Teile wieder gemäss Anleitung.",
      "Nur für Erfahrene. Die Bewegung ist überhöht dargestellt. Auch ohne sichtbare Bewegung kann die Welle verbogen sein. Im Zweifel vor dem nächsten Flug ersetzen.",
      "Pause", "Abspielen", "Wiederholen", "Schliessen"
    ],
    en: [
      "Check runout · Animation", "Main rotor spindle runout", "Access", "Blade tip", "Gap",
      "The orange spindle connects both grips. Only check runout if the spindle can turn without loosening either locknut.",
      "Turn the spindle slowly. If the opposite blade tip moves up and down or traces a circle, the spindle may be bent.",
      "Watch the gap between the hub and blade grip as you turn the spindle. A gap that alternately narrows and widens can also indicate a bent spindle. Reinstall all removed parts according to the manual.",
      "For experienced users only. Motion is exaggerated. A spindle can be bent even without visible movement. If in doubt, replace it before flying again.",
      "Pause", "Play", "Replay", "Close"
    ],
    fr: [
      "Contrôler le faux-rond · Animation", "Faux-rond de l’axe de pieds de pales", "Accès", "Bout de pale", "Écart",
      "L’axe orange relie les deux pieds de pales. Ne le fais tourner que si les écrous restent serrés.",
      "Tourne lentement l’axe. Si le bout de la pale opposée monte et descend ou décrit un cercle, l’axe peut être faussé.",
      "Observe l’écart entre le moyeu et le pied de pale en tournant l’axe. S’il diminue puis augmente, l’axe peut aussi être voilé. Remonte ensuite toutes les pièces déposées en suivant la notice.",
      "Réservé aux personnes expérimentées. Le mouvement est amplifié. Même sans mouvement visible, l’axe peut être voilé. En cas de doute, remplace-le avant le prochain vol.",
      "Pause", "Lecture", "Revoir", "Fermer"
    ],
    it: [
      "Controllo dell’asse · Animazione", "Controllo dell’asse portapale", "Accesso", "Punta pala", "Spazio",
      "L’asse arancione unisce i portapale. Ruotalo solo se i dadi autobloccanti restano serrati.",
      "Ruota lentamente l’asse. Se la punta della pala opposta oscilla o descrive un cerchio, l’asse potrebbe essere piegato.",
      "Mentre ruoti l’asse, osserva lo spazio tra il mozzo e il portapala. Se si restringe e si allarga, anche questo può indicare un asse piegato. Rimonta tutti i componenti seguendo il manuale.",
      "Solo per utenti esperti. Il movimento è amplificato. L’asse può essere piegato anche senza movimenti visibili. In caso di dubbio sostituiscilo prima del prossimo volo.",
      "Pausa", "Riproduci", "Ripeti", "Chiudi"
    ],
    zh: [
      "检查跳动 · 动画", "主旋翼横轴跳动检查", "准备", "桨尖", "间隙",
      "橙色横轴连接两侧桨夹。仅在不松动锁紧螺母的情况下转动横轴。",
      "慢慢转动横轴。如果对侧桨尖上下移动或画圈，横轴可能弯曲。",
      "转动时观察旋翼头中心座与桨夹之间的间隙。间隙时大时小也可能表示横轴弯曲。检查后按说明书装回所有拆下的零件。",
      "仅限有经验的用户。动画放大了运动幅度。即使看不到跳动，横轴也可能已弯曲。如有疑问，请在下次飞行前更换横轴。",
      "暂停", "播放", "重播", "关闭"
    ]
  };
  const words = () => copy[ManualLanguages.code] || copy.en;
  function studio(canvas,tail) {
    const T = THREE, V = T.Vector3, scene = new T.Scene();
    const renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true});
    renderer.setSize(1440,720,false);
    const camera = new T.OrthographicCamera(-1,1,1,-1,1,2600);
    scene.add(new T.HemisphereLight(0xf1f7ff,0x8298b8,1.25));
    for (const [x,y,z,color,intensity] of [
      [3,6,4,0xfff6eb,2.1],[-4,3,-5,0xcbe4ff,2.6],[2,-4,1,0x93bdff,.85]
    ]) {
      const light = new T.DirectionalLight(color,intensity);
      light.position.set(x,y,z);
      scene.add(light);
    }
    function view(x,y,z,az,el,width) {
      Object.assign(camera,{left:-width/2,right:width/2,top:width/4,bottom:-width/4});
      camera.position.set(x+1200*Math.sin(az)*Math.cos(el),y+1200*Math.sin(el),z+1200*Math.cos(az)*Math.cos(el));
      camera.lookAt(x,y,z);
      camera.updateProjectionMatrix();
    }
    const {pieces,blades,copies} = Viewer.rotorSource();
    const spindle = tail ? 101 : 196;
    const root = new T.Group();
    scene.add(root);
    const axis = new V(), hub = new V();
    // Centre on the CAD axis, using blade root positions to avoid end-based origins.
    const pair = blades.children.filter(o => o.userData.main === !tail);
    hub.copy(pair[0].userData.home).lerp(pair[1].userData.home,.5);
    axis.subVectors(pair[0].userData.home,pair[1].userData.home).normalize();
    const normal = tail ? new V(0,0,1) : new V(0,1,0);
    const depth = new V().crossVectors(axis,normal).normalize();
    root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(axis,new V().crossVectors(depth,axis),depth)).invert();
    const moving = new T.Group();
    root.add(moving);
    const orange = new T.MeshStandardMaterial({color:0xff681b,roughness:.38});
    const rotating = [];
    const materials = [];
    const fixed = tail ? [89,97,98,99,100] : [177,178,179,240];
    const ids = tail ? "89 97-101 123-131 134-141 145" : "177-187 196-210 215 216 238-242";
    for (const id of range(ids)) {
      const src = pieces.get(id);
      const mat = src.material.clone();
      materials.push(mat);
      mat.color.copy(src.userData.base);
      mat.metalness = Math.min(.43,mat.metalness);
      mat.emissive.set(0);
      mat.opacity=1; mat.transparent=false; mat.depthWrite=true;
      const spin = [spindle,128,131,198,205].includes(id);
      const o = new T.Mesh(src.geometry,spin ? orange : mat);
      o.position.subVectors(src.userData.origin,hub);
      o.quaternion.copy(src.userData.rest);
      o.scale.copy(src.scale);
      (fixed.includes(id) ? root : moving).add(o);
      if (spin) rotating.push([o,o.quaternion.clone()]);
      // The source contains a single blade bolt per rotor. Use the same
      // opposing grip transform as the full assembly for the other side.
      for (const copy of copies.filter(e=>e.src === src && e.xform)) {
        const twin = o.clone();
        twin.position.add(hub);
        twin.applyMatrix4(copy.xform);
        twin.position.sub(hub);
        moving.add(twin);
      }
    }
    for (const blade of pair) {
      const o = blade.clone();
      o.visible=true;
      o.position.subVectors(blade.userData.home,hub);
      moving.add(o);
    }
    const size = tail ? 100 : 430;
    const close = tail ? 73 : 135;
    const pivot = new V().crossVectors(axis,normal).normalize();
    function render(t,ramp) {
      const turn=t*Math.PI*.72;
      const wobble=.038*ramp(2,3);
      const tilt=pivot.clone().applyAxisAngle(axis,turn);
      moving.quaternion.setFromAxisAngle(tilt,wobble);
      for (const [mesh,q] of rotating)
        mesh.quaternion.copy(q).premultiply(new T.Quaternion().setFromAxisAngle(axis,turn));
      const wide=ramp(9,3)-ramp(21,3);
      const gap=ramp(21,3);
      const width=close*(1-wide)+size*1.26*wide-gap*close*.59;
      view(size*.49*wide+gap*(tail?7:14),0,0,.22*(1-wide),.22,width);
      renderer.render(scene,camera);
    }
    return {render,dispose(){
      materials.forEach(m=>m.dispose());
      orange.dispose();
      renderer.dispose();
    }};
  }
  function open(tail = false) {
    const w = words().slice(), dialog = document.createElement("dialog");
    if (tail) w[1] = L("Rundlauf der Heckblattlagerwelle|Tail spindle runout|尾横轴跳动|Asse del rotore di coda|Axe du rotor arrière");
    dialog.id = "spindleDemo";
    dialog.setAttribute("aria-labelledby", "sdTitle");
    dialog.innerHTML = `<div class="sdHead"><strong id="sdTitle">${w[1]}</strong><button aria-label="${w[12]}">×</button></div>
      <canvas width="1440" height="720" aria-hidden="true"></canvas>
      <section><div class="sdKeys"><button></button>${w.slice(2,5).map(label => `<button>${label}</button>`).join("")}</div>
      <p aria-live="polite"></p><div class="sdNote">${w[8]}</div></section>`;
    document.body.append(dialog);
    const [close, play, ...tabs] = dialog.querySelectorAll("button");
    const model = studio(dialog.querySelector("canvas"),tail);
    const duration = 12;
    let time = 0, step = -1, frame, last, playing = false;
    function draw() {
      const index = Math.min(2, Math.floor(time / duration));
      if (step !== index) {
        step = index;
        tabs.forEach((tab,i) => tab.setAttribute("aria-current", i === step));
        dialog.querySelector("p").textContent = w[5 + step];
      }
      const ramp = (start, length) => {
        const t = Math.max(0, Math.min(1, (time-start)/length));
        return t*t*(3-2*t);
      };
      model.render(time,ramp);
    }
    function tick(now) {
      time = Math.min(duration*3,time + Math.max(0,Math.min(100,now-last))/1000);
      last = now;
      draw();
      if (time === duration*3) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    }
    function setPlaying(on) {
      cancelAnimationFrame(frame);
      playing = on;
      const ended = time === duration*3;
      if (on) {
        if (ended) time = 0;
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
      play.textContent = on ? "Ⅱ" : ended ? "↻" : "▶";
      play.setAttribute("aria-label", w[on ? 9 : ended ? 11 : 10]);
    }
    close.onclick = () => dialog.close();
    play.onclick = () => setPlaying(!playing);
    tabs.forEach((tab,i) => tab.onclick = () => {
      time = i*duration;
      draw();
      setPlaying(true);
    });
    dialog.onkeydown = e => {
      e.stopPropagation();
      if (e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) play.click();
      }
    };
    dialog.onclose = () => {
      cancelAnimationFrame(frame);
      model.dispose();
      dialog.remove();
    };
    draw();
    dialog.showModal();
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  return { label: () => words()[0], open };
})();
