// Coordinates in PDF points: detail rectangle, then highlighted centres and optional paths.
const guides = {
  H2: [
    [
      "Drucklager B",
      [235, 257, 245, 246],
      [
        [421, 424, 23],
        [423, 384, 38],
      ],
      "Nimm die Lager aus den Blatthaltern. Fette die Drucklager B beider Seiten.",
    ],
    [
      "Einbaurichtung",
      [350, 312, 132, 125],
      [
        [393, 383, 17],
        [423, 384, 15],
      ],
      "Prüfe die Scheibe mit der grösseren Bohrung und die Lage des Kugelkäfigs im Detailbild.",
    ],
    [
      "Lagerfolge",
      [101, 279, 254, 157],
      [
        [324, 320, 15, 300, 330],
        [300, 330, 11, 275, 341],
        [275, 341, 13, 250, 353],
        [141, 396, 14, 164, 387],
      ],
      "Vergleiche die Reihenfolge A, C und B auf der einen sowie A auf der anderen Seite. Setze die Lager wie abgebildet ein.",
    ],
  ],
  H3: [
    [
      "Arm ausrichten",
      [65, 289, 260, 197],
      [
        [113, 429, 18],
        [181, 393, 14],
      ],
      "Ordne jedem Blatthalter einen Arm zu. Richte den Arm wie in der oberen Abbildung aus.",
    ],
    [
      "D · M2,5 × 8 mm",
      [144, 294, 167, 128],
      [
        [270, 352, 7, 238, 365],
        [270, 365, 7, 238, 378],
      ],
      "Sichere beide Gewinde D mit Loctite 243. Setze die Schrauben von der markierten Seite in Richtung Arm ein.",
    ],
    [
      "Zweiter Blatthalter",
      [140, 285, 193, 139],
      [
        [270, 352, 7, 238, 365],
        [270, 365, 7, 238, 378],
      ],
      "Wiederhole die Befestigung am zweiten Blatthalter. Insgesamt sind vier Schrauben D vorgesehen.",
    ],
    [
      "Kugelbolzen",
      [46, 369, 157, 128],
      [[79, 462, 8, 109, 449]],
      "Sichere die Gewinde der Kugelbolzen mit Loctite 243 und schraube sie in die freien Enden der Arme.",
    ],
  ],
  H4: [
    [
      "B · 12 × 8 × 1 mm",
      [165, 514, 305, 193],
      [
        [232, 655, 12, 262, 643],
        [377, 597, 11, 356, 604],
      ],
      "Ordne die beiden Scheiben B zwischen Zentralstück und Blatthaltern an.",
    ],
    [
      "Blatthalter",
      [39, 517, 488, 248],
      [
        [154, 684, 32, 222, 657],
        [426, 575, 31, 387, 591],
      ],
      "Schiebe die vorbereiteten Blatthalter von beiden Seiten auf die Blattlagerwelle.",
    ],
    [
      "C · 12 × 5 × 2 mm",
      [39, 520, 488, 247],
      [
        [94, 714, 11, 117, 706],
        [478, 554, 10, 463, 560],
      ],
      "Lege je eine Scheibe C aussen zwischen Schraubenkopf und Blatthalter.",
    ],
    [
      "A · M5 × 12 mm",
      [39, 520, 488, 247],
      [
        [60, 730, 13, 101, 712],
        [505, 542, 12, 477, 554],
      ],
      "Setze die beiden Schrauben A von aussen an der Welle an. Beachte die Sicherungsmarkierung im Original.",
    ],
  ],
  H5: [
    [
      "E identifizieren",
      [185, 209, 224, 272],
      [[300, 439, 31]],
      "Suche die lange Schraube E unten am Mitnehmer. Die kurze, seitliche Schraube D bleibt montiert.",
    ],
    [
      "E · M3 × 16 mm",
      [216, 301, 187, 181],
      [[300, 391, 10, 300, 456]],
      "Drehe nur E nach unten heraus. Lass Lager, Scheiben und Kugelpfanne zusammengebaut.",
    ],
    [
      "Loctite 243",
      [232, 360, 164, 122],
      [
        [300, 418, 9],
        [342, 446, 16],
      ],
      "Trage Loctite 243 auf das Gewinde von E auf. Halte die Lager frei von Schraubensicherung.",
    ],
    [
      "E wieder einsetzen",
      [230, 207, 152, 275],
      [[300, 461, 9, 300, 249]],
      "Setze E von unten durch die Lagerseite des Mitnehmers wieder ins obere Anschlussstück ein.",
    ],
    [
      "Zweite Seite",
      [187, 211, 222, 272],
      [[300, 439, 31]],
      "Wiederhole den Vorgang am zweiten Mitnehmer. Beide E-Schrauben sind jetzt wieder eingesetzt.",
    ],
  ],
  H6: [
    [
      "Scheiben B",
      [196, 572, 269, 169],
      [
        [309, 663, 10],
        [379, 647, 10],
      ],
      "Ordne die dünnen Scheiben B zwischen Mitnehmer und Zentralstück zu.",
    ],
    [
      "A · noch lose",
      [123, 527, 416, 214],
      [
        [178, 675, 30],
        [495, 635, 23],
      ],
      "Vergleiche die beiden seitlichen Positionen A. Vor dem Anziehen muss die Hauptwelle sitzen. Die Schraubenlänge zuerst mit TRON klären.",
    ],
  ],
  H7: [
    [
      "B · M2 × 4 mm",
      [252, 160, 159, 152],
      [
        [309, 202, 6, 309, 238],
        [302, 234, 5, 302, 246],
        [356, 220, 6, 356, 246],
      ],
      "Lass die Taumelscheibe zusammengebaut. Bearbeite die markierten Schrauben B einzeln mit Loctite 243. Beachte die Scheiben D.",
    ],
    [
      "C · M2 × 14 mm",
      [97, 254, 147, 122],
      [
        [149, 303, 6, 149, 335],
        [162, 301, 6, 162, 335],
        [177, 303, 6, 177, 335],
        [191, 303, 6, 191, 335],
      ],
      "Sichere die vier Schrauben C einzeln. Die Zeichnung zeigt die Lage der Gewinde in der Baugruppe.",
    ],
    [
      "A · minimale Kraft",
      [98, 377, 367, 96],
      [[204, 416, 10]],
      "Sichere die seitliche Schraube A mit Loctite 243 und ziehe sie nur mit minimaler Kraft an.",
    ],
    [
      "Kugelbolzen",
      [183, 507, 352, 241],
      [
        [365, 565, 18, 365, 598],
        [232, 709, 11, 262, 700],
        [495, 709, 11, 468, 700],
      ],
      "Sichere die Gewinde aller Kugelbolzen. Die grössere Öffnung der Kugelpfanne zeigt beim Aufdrücken zur Kugel.",
    ],
  ],
  H17a: [
    [
      "Spezialscheibe C",
      [176, 152, 378, 211],
      [
        [356, 239, 11],
        [416, 312, 37],
      ],
      "Prüfe die Ausrichtung der gewölbten Scheibe C direkt am Blatthalter.",
    ],
    [
      "M3 · 5,5 mm",
      [143, 182, 252, 149],
      [
        [199, 291, 12],
        [221, 285, 8],
      ],
      "Die Zeichnung zeigt Mutter A und Scheibe B, der Text nennt Mutter B. Prüfe die Form. Schlüssel aussen höchstens 9,2 mm und mindestens 20 mm lang.",
    ],
  ],
  H20a: [
    [
      "Madenschraube A",
      [60, 551, 340, 205],
      [[211, 678, 14]],
      "Richte die abgeflachte Stelle der Welle zur Madenschraube A am Riemenrad aus. Nur sehr wenig Loctite 243 verwenden.",
    ],
    [
      "Stellring B",
      [100, 556, 289, 191],
      [[250, 651, 12]],
      "Schiebe den Stellring leicht nach rechts und die Welle nach links. Ziehe danach B am Stellring an.",
    ],
    [
      "Schraube C",
      [95, 545, 332, 195],
      [[176, 665, 15]],
      "Kontrolliere nach dem Spannen des Riemens das Spiel bei Schraube C. Das Manual nennt etwa 0,1 mm.",
    ],
  ],
  H23a: [
    [
      "Riemenführung",
      [85, 160, 434, 309],
      [[310, 354, 28, 230, 274]],
      "Fädle den Riemen durch das Heckrohr und prüfe die Verdrehung anhand der Riemenansicht auf Seite 55.",
    ],
    [
      "A · M3 × 10 mm",
      [38, 257, 266, 205],
      [
        [58, 385, 12, 207, 352],
        [76, 407, 12, 228, 372],
      ],
      "Ordne die beiden längeren A-Schrauben auf der Seite der Heckfinne den zwei Bohrungen zu.",
    ],
    [
      "B · M3 × 8 mm",
      [251, 242, 219, 171],
      [
        [375, 313, 10, 331, 324],
        [395, 333, 10, 350, 346],
      ],
      "Ordne B der Gegenseite zu. Das Bild zeigt zwei B-Schrauben, die Teileliste nennt vier. Kläre die Stückzahl vor dem Verschrauben.",
    ],
  ],
  H38a: [
    [
      "Lagerrohr",
      [166, 139, 253, 260],
      [
        [312, 213, 24],
        [312, 362, 25],
      ],
      "Die vier Lager B bleiben im Rohr. Keine Schraubensicherung an den Lagern verwenden.",
    ],
    [
      "Servoträger",
      [199, 523, 207, 248],
      [[294, 646, 40]],
      "Positioniere das vormontierte Lagerrohr zwischen den beiden Servoträgern.",
    ],
    [
      "Oben · 4 × A",
      [195, 479, 237, 146],
      [
        [269, 509, 6, 269, 548],
        [284, 499, 6, 284, 535],
        [307, 514, 6, 307, 553],
        [321, 503, 6, 321, 540],
      ],
      "Ordne dem oberen Träger vier M2,5 × 6 mm von oben zu. Beachte die Sicherungsmarkierung A.",
    ],
    [
      "Unten · 4 × A",
      [204, 654, 212, 151],
      [
        [271, 787, 6, 271, 751],
        [285, 772, 6, 285, 739],
        [307, 796, 6, 307, 758],
        [321, 778, 6, 321, 742],
      ],
      "Setze die übrigen vier A-Schrauben von unten ein. Vergleiche beide Träger mit der Zeichnung.",
    ],
  ],
  H56a: [
    [
      "Hauptzahnrad",
      [139, 481, 294, 176],
      [[329, 582, 32, 204, 563]],
      "Schiebe die Hauptzahnrad-Einheit seitlich in den Rahmen.",
    ],
    [
      "Scheibe E",
      [52, 284, 197, 260],
      [
        [81, 489, 15, 175, 478],
        [180, 403, 10, 180, 474],
      ],
      "Setze Scheibe E ein. Führe die Hauptwelle durch das Lagerrohr und die Freilaufhülse.",
    ],
    [
      "B und C",
      [222, 526, 252, 139],
      [
        [422, 615, 11, 344, 600],
        [246, 582, 7],
      ],
      "Richte die Querbohrungen aus. Setze den Spezialbolzen B ein und sichere ihn gegenüber mit der M3-Sicherungsmutter C.",
    ],
    [
      "A · M3 × 12 mm",
      [232, 332, 100, 136],
      [
        [264, 353, 6],
        [291, 407, 6],
      ],
      "Schiebe den Stellring nach unten, bis kein Axialspiel bleibt. Ziehe beide Schrauben A schrittweise bei gleichem Spalt an.",
    ],
  ],
  H59a: [
    [
      "A · M2,5 × 6 mm",
      [282, 148, 184, 174],
      [
        [331, 274, 6, 359, 264],
        [343, 281, 6, 373, 272],
      ],
      "Verbinde die Führung mit der Halterung über die beiden A-Schrauben.",
    ],
    [
      "B · vorläufig",
      [231, 462, 285, 339],
      [
        [298, 612, 10, 298, 710],
        [346, 651, 10, 346, 751],
      ],
      "Setze die Führung am Rahmen an. Für die Verkabelung bleiben die B-Schrauben vorerst ohne Schraubensicherung.",
    ],
  ],
  H62a: [
    [
      "Starterwelle B",
      [257, 271, 234, 153],
      [[370, 335, 13]],
      "Drehe die Starterwelle B von Hand gegen den Uhrzeigersinn gegen die Motorkompression.",
    ],
    [
      "A · M3 × 8 mm",
      [265, 270, 202, 167],
      [
        [356, 369, 9],
        [390, 369, 9],
      ],
      "Ziehe alle vier A-Schrauben an der Kupplungsstütze schrittweise über Kreuz an. Die Seitenansicht zeigt zwei davon.",
    ],
  ],
  N1: [
    [
      "Standard oder hart",
      [100, 170, 369, 148],
      [
        [260, 240, 13],
        [354, 197, 13],
      ],
      "Vergleiche die Dämpfer am Zentralstück. 70 Shore ist Standard, 90 Shore die optionale härtere Variante.",
    ],
    [
      "Blattlagerwelle",
      [107, 177, 288, 145],
      [[187, 272, 16, 251, 245]],
      "Vergleiche die Lage der Blattlagerwelle mit der Achse des Zentralstücks.",
    ],
  ],
  N2: [
    [
      "Drucklager",
      [345, 427, 156, 117],
      [[431, 480, 20]],
      "Fette das Drucklager und beachte die Ausrichtung des Kugelkäfigs.",
    ],
    [
      "Scheibenfolge",
      [101, 369, 179, 117],
      [
        [216, 423, 13],
        [232, 416, 8],
      ],
      "Vergleiche die Lagerstärke mit dem Ersatzteilhinweis. Die Zeichnung zeigt die ältere Ausführung.",
    ],
  ],
  N3: [
    [
      "1.6 · M2,5 × 8 mm",
      [79, 368, 194, 153],
      [
        [208, 439, 8, 179, 451],
        [108, 493, 6, 128, 486],
      ],
      "Verbinde die Blatthalterarme und die Kugelbolzen nach Zeichnung. Beachte die blaue Sicherungsmarkierung bei 1.6.",
    ],
    [
      "3.6 · M5 × 12 mm",
      [72, 562, 477, 229],
      [
        [110, 740, 12, 146, 728],
        [519, 584, 11, 494, 594],
      ],
      "Prüfe die Scheiben 5.8 und 6.2. Montiere die Blatthalter spiegelbildlich auf der Welle.",
    ],
  ],
  N4: [
    [
      "Lager und Scheiben",
      [142, 204, 257, 244],
      [
        [277, 284, 14],
        [357, 290, 14],
        [277, 364, 13],
        [357, 372, 14],
      ],
      "Prüfe Lager und Distanzstücke beider Seiten. Ordne die dünne Scheibe 5.1 zu.",
    ],
    [
      "2.2 · M3 × 8 mm",
      [153, 196, 216, 89],
      [[324, 238, 11, 287, 238]],
      "Die kurze Schraube 2.2 verbindet die Kugelpfanne mit dem Anschlussstück.",
    ],
    [
      "2.5 · M3 × 16 mm",
      [206, 211, 180, 242],
      [[276, 425, 8, 276, 246]],
      "Führe 2.5 von unten durch die Lager zum Anschlussstück. Beachte die blaue Markierung für Loctite 243.",
    ],
    [
      "2.6 · lose lassen",
      [96, 508, 370, 251],
      [
        [160, 678, 23],
        [391, 651, 22],
      ],
      "Lass die seitlichen Schrauben 2.6 bis zum Einsetzen der Hauptwelle lose. Vor dem Sichern die unterschiedlichen Angaben auf Seite 15 klären.",
    ],
  ],
  N5: [
    [
      "1.2 · M2 × 4 mm",
      [254, 178, 164, 130],
      [
        [309, 220, 7, 309, 257],
        [342, 205, 7, 342, 247],
        [376, 220, 7, 376, 257],
      ],
      "Lass die Taumelscheibe zusammengebaut. Sichere die Schrauben 1.2 einzeln mit Loctite 243.",
    ],
    [
      "1.4 · M2 × 14 mm",
      [104, 259, 165, 121],
      [
        [151, 306, 6, 151, 332],
        [166, 313, 6, 166, 337],
        [177, 303, 6, 177, 332],
        [193, 309, 6, 193, 334],
      ],
      "Sichere die vier Schrauben 1.4 einzeln mit Loctite 243.",
    ],
    [
      "Kugelbolzen",
      [165, 528, 281, 236],
      [
        [298, 592, 17],
        [209, 714, 11],
        [389, 714, 11],
      ],
      "Vergleiche die Position der Kugelbolzen mit der unteren Zeichnung.",
    ],
  ],
  N38a: [
    [
      "Zahnrad einsetzen",
      [211, 443, 307, 173],
      [[406, 536, 40, 304, 536]],
      "Setze das Hauptzahnrad ein.",
    ],
    [
      "Welle einführen",
      [187, 244, 173, 297],
      [[268, 405, 22, 268, 465]],
      "Führe die Hauptwelle durch Lagerrohr und Freilaufhülse.",
    ],
    [
      "3.0 und 3.9",
      [226, 465, 299, 132],
      [
        [490, 553, 10, 422, 553],
        [325, 553, 7],
      ],
      "Richte die Querbohrung aus und montiere den Bolzen 3.0 mit der Mutter 3.9.",
    ],
    [
      "Stellring",
      [202, 255, 161, 172],
      [[268, 350, 14]],
      "Stelle das Axialspiel am Ring ein. Ziehe die Schrauben 2.4 schrittweise an.",
    ],
  ],
};
Object.assign(guides, {
  H14a: [
    [
      "Gehäuse prüfen",
      [48, 371, 501, 282],
      [
        [213, 553, 61],
        [365, 457, 36],
      ],
      "Das Heckgehäuse ist vormontiert. Prüfe zuerst die Schraubenpositionen und kläre die Länge der Halterschrauben.",
    ],
    [
      "Schrauben einzeln sichern",
      [55, 407, 395, 340],
      [
        [177, 526, 9],
        [170, 553, 9],
        [203, 570, 9],
        [244, 609, 9],
      ],
      "Folge allen blauen Sicherungsmarkierungen im Original. Nimm jeweils eine Gehäuseschraube heraus, sichere sie mit Loctite 243 und setze sie wieder ein.",
    ],
    [
      "Blatthalter montiert lassen",
      [220, 357, 335, 179],
      [
        [299, 434, 32],
        [471, 480, 41],
      ],
      "Die Heckdrucklager eines neuen Kits sind gefettet. Nimm die Blatthalter dafür nicht ab.",
    ],
  ],
  H19a: [
    [
      "Anlenkungen einhängen",
      [156, 233, 403, 249],
      [
        [273, 378, 19],
        [370, 328, 23],
      ],
      "Verbinde die Pitchgestänge mit den Kugelbolzen der Heckblatthalter.",
    ],
    [
      "A · 2 × M2 × 6 mm",
      [67, 395, 337, 248],
      [
        [130, 595, 10, 172, 541],
        [181, 625, 11, 218, 577],
      ],
      "Ordne die beiden A-Schrauben der Carbonplatte zu. Vergleiche die Lage mit Abbildung 1 und beachte die Sicherungsmarkierung.",
    ],
    [
      "Vor dem Umlenklager",
      [49, 254, 461, 233],
      [[154, 369, 27]],
      "Lege jetzt den Riemen ein. Er muss vor dem Umlenklager sitzen.",
    ],
  ],
  H24a: [
    [
      "Verschlüsse · M2,5 × 6 mm",
      [162, 149, 251, 191],
      [
        [262, 205, 8, 262, 233],
        [355, 205, 8, 355, 233],
      ],
      "Setze je eine gesicherte Schraube von oben in jeden der beiden Verschlüsse ein.",
    ],
    [
      "Hintere Halter · M3 × 6 mm",
      [108, 364, 380, 192],
      [
        [270, 486, 9, 239, 486],
        [350, 486, 9, 377, 486],
      ],
      "Vergleiche die spiegelbildliche Anordnung von Abreissplatten und Haltern. Sichere die markierten Gewinde.",
    ],
    [
      "Vordere Halter · M3 × 12 mm",
      [106, 578, 387, 207],
      [
        [196, 740, 11, 196, 700],
        [406, 739, 11, 406, 700],
      ],
      "Setze die Madenschrauben von unten ein und sichere sie. Prüfe an beiden Haltern den Überstand von etwa 8 mm.",
    ],
  ],
  H27a: [
    [
      "Hebel · vormontiert",
      [111, 135, 345, 250],
      [
        [248, 180, 25],
        [319, 251, 12],
      ],
      "Lass die Einheit zusammengebaut. Sichere die einzeln markierten Gewinde am Hebel mit Loctite 243.",
    ],
    [
      "Führung · zwei Rollen",
      [192, 441, 293, 320],
      [
        [336, 686, 20],
        [380, 710, 21],
      ],
      "Auch die Riemenführung ist vormontiert. Prüfe die Lage der Distanzstücke und sichere die bezeichneten Schrauben einzeln von unten.",
    ],
  ],
  H32a: [
    [
      "Innenseite prüfen",
      [90, 178, 411, 566],
      [[276, 573, 47]],
      "Richte den vormontierten Umlenkhebel wie gezeigt an der Innenseite der rechten hinteren Platte aus.",
    ],
    [
      "A · 2 × M3 × 6 mm",
      [165, 380, 368, 238],
      [
        [475, 506, 10, 442, 514],
        [492, 519, 10, 452, 530],
      ],
      "Setze die beiden Schrauben A von der Aussenseite durch die Platte zur Hebelaufnahme ein. Beachte Loctite 243.",
    ],
  ],
  H41a: [
    [
      "Rahmenplatten zuordnen",
      [41, 333, 513, 395],
      [
        [148, 500, 63],
        [434, 550, 57],
      ],
      "Setze die Seitenplatten am Servoträger an. Vergleiche die Lage beider Hälften mit der Zeichnung.",
    ],
    [
      "Stütze · C",
      [117, 389, 323, 224],
      [[342, 534, 18]],
      "Der Text nennt für die Motorstütze zwei C-Schrauben mit Loctite. Die Teilelegende ist nicht eindeutig. Bestätige die Zuordnung vor dem Anziehen.",
    ],
    [
      "Vorerst lose",
      [192, 443, 250, 200],
      [
        [267, 551, 10],
        [294, 551, 10],
        [371, 573, 10],
        [400, 574, 10],
      ],
      "Die unten markierte Schraubengruppe mit Scheiben bleibt zunächst lose und ohne Schraubensicherung. Beachte die Motorposition auf Seite 50.",
    ],
  ],
  H45a: [
    [
      "Hinten rechts",
      [45, 306, 333, 326],
      [[180, 423, 43]],
      "Setze zuerst die hintere Rahmenplatte des Nickservos an den Servoträger.",
    ],
    [
      "Hinterer Haubenhalter",
      [41, 227, 195, 223],
      [
        [135, 290, 19],
        [166, 383, 11],
      ],
      "Montiere den hinteren Supersonic-Halter am markierten Punkt.",
    ],
    [
      "Vorn rechts · B lose",
      [159, 340, 391, 256],
      [
        [278, 484, 10],
        [302, 484, 10],
        [368, 509, 10],
        [399, 509, 10],
      ],
      "Setze die vordere Platte für das Heckservo an. Die markierten B-Schrauben zunächst nicht festziehen. Schraubensicherung folgt später.",
    ],
  ],
  H47a: [
    [
      "Lüfter · 4 × A",
      [211, 202, 220, 222],
      [
        [301, 234, 6, 301, 285],
        [321, 231, 6, 321, 283],
        [341, 237, 6, 341, 284],
        [357, 233, 6, 357, 284],
      ],
      "Ordne die vier M3 × 6 mm Flachkopfschrauben der Lüfterseite zu. Montiere den Lüfter auf der Nabe.",
    ],
    [
      "Unterlegscheibe",
      [165, 458, 248, 312],
      [[310, 576, 16]],
      "Setze die motorspezifische Scheibe ein. OS verwendet die Originalscheibe, YS die 1,5-mm-Scheibe aus dem Kit.",
    ],
    [
      "Mutter und Klemmung",
      [186, 457, 213, 180],
      [
        [309, 477, 10],
        [254, 549, 8],
        [350, 551, 8],
      ],
      "Verwende einen geeigneten Kolbenstopper zum Gegenhalten. Nicht auf die Lamellen drücken. Prüfe die Lage der seitlichen Schrauben B.",
    ],
  ],
  H48a: [
    [
      "Kupplung aufsetzen",
      [139, 263, 270, 299],
      [[270, 384, 44, 270, 438]],
      "Richte die Kupplung über der Lüfternabe aus. Vergleiche die beiden Befestigungsbohrungen.",
    ],
    [
      "2 × M4 × 8 mm",
      [189, 270, 156, 170],
      [
        [240, 334, 8, 240, 378],
        [297, 331, 8, 297, 372],
      ],
      "Setze beide Schrauben von oben durch die Kupplung ein. Sichere die markierten Gewinde mit Loctite 243.",
    ],
  ],
  H49a: [
    [
      "Motorträger ausrichten",
      [124, 169, 415, 249],
      [
        [373, 236, 39],
        [280, 391, 36],
      ],
      "Achte auf die Schräge unter dem Träger. Die Legende nennt abweichende Masse für A und C. Prüfe die Zuordnung zuerst.",
    ],
    [
      "Motorunterlage prüfen",
      [41, 451, 497, 284],
      [
        [232, 615, 40],
        [308, 608, 25],
      ],
      "Vergleiche die Motorunterlage mit der Zeichnung. Diese dient der Einstellung des Zahnflankenspiels.",
    ],
    [
      "Seitliche Schrauben C",
      [191, 529, 368, 226],
      [
        [531, 645, 11],
        [526, 679, 9],
        [510, 690, 9],
        [506, 721, 10],
      ],
      "Prüfe die vier seitlichen Schraubenpositionen. Montiere erst nach Klärung der abweichenden Angaben.",
    ],
  ],
  H50a: [
    [
      "Motor von unten einsetzen",
      [107, 337, 351, 421],
      [[284, 619, 41, 284, 500]],
      "Führe den Motor mit der Bodenplatte von unten an den Hauptrahmen.",
    ],
    [
      "A und B zuordnen",
      [64, 319, 434, 236],
      [
        [131, 443, 12],
        [138, 500, 10],
        [440, 419, 10],
        [440, 471, 10],
        [109, 493, 9],
        [405, 468, 9],
      ],
      "Vergleiche die seitlichen Positionen der A- und B-Schrauben mit der Legende. Beachte auch die zuvor lose angesetzten Rahmenschrauben.",
    ],
  ],
});
let cues = [],
  actionsNow = [],
  cue = 0,
  guided = false,
  key3d = "",
  position = 0,
  rate = 1,
  running = false,
  raf = 0;
let fitObserver;
let lastFrame = 0,
  modelError = false;
const motionOK = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function releaseView() {
  fitObserver?.disconnect();
  stopTour();
  window.Mechanics?.clear();
  $("main .view")?.cleanup();
  document.body.classList.remove("bigScene");
}
function stepPicker() {
  modal(
    "Schritt wählen",
    `<form class="jumpForm"><input type="number" min="1" max="${steps.length}" required placeholder="1 – ${steps.length}" aria-label="Schrittnummer"><button class="light">Öffnen</button></form>` +
      chapters
        .map(
          (c) =>
            `<h3>${c}</h3>` +
            steps
              .map((x, i) =>
                x.c === c
                  ? `<button class="hit ${i === idx ? "active" : ""}" onclick="go(${i})"><b>${pad(i + 1)}</b><span>${x.title}</span>${done.includes(i) ? icon("check") : ""}</button>`
                  : "",
              )
              .join(""),
        )
        .join(""),
  );
  dialog.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    go(dialog.querySelector("input").valueAsNumber - 1);
  };
}
function enhance(actions) {
  addStores();
  const code = m + (idx + 1),
    ref = m + s.p + "a";
  key3d = guides[code] ? code : ref;
  cues = guides[key3d] || [];
  const models = {
    H8: ["Welle einschieben", "Klemmung prüfen", "Scheibe E zurücklegen"],
    N6: ["Welle einschieben", "Klemmung prüfen"],
    H14: ["Pitchschieber ansehen", "Rückseite prüfen"],
  };
  if (models[code]) {
    key3d = code;
    cues = actions.map((text, i) => [models[code][i], null, null, text]);
  }
  if (hero()) {
    key3d = "H1";
    cues = actions.map((text, i) => [
      ["Zentralstück prüfen", "Dämpfer vergleichen", "Sitz kontrollieren"][i],
      null,
      null,
      text,
    ]);
  }
  actionsNow = cues.length
    ? cues.map(([label, , , text]) => ({ label, text }))
    : actions.map((text, i) => ({
        label: actions.length > 1 ? "Handgriff " + (i + 1) : "Montage",
        text,
      }));
  cue = Math.min(
    actionsNow.length - 1,
    Math.max(0, (parseInt(location.hash.split("-")[2], 10) || 1) - 1),
  );
  const modelAvailable = cues.length && window.Mechanics && !modelError;
  $(".sceneHead").innerHTML =
    `<div class="switcher">${modelAvailable ? `<button onclick="setGuide(true)">${icon("cube", 16)} 3D</button>` : ""}<button onclick="setGuide(false)">${icon("book", 16)} Zeichnung</button></div><div class="pair sceneRight"><span class="schema">3D-Schema</span>${btn("expand", "expandScene()", "Ansicht vergrössern")}</div>`;
  $(".player").innerHTML =
    `<div class="cameraBar"><span>Ziehen zum Drehen</span><div class="controls"><button title="Verkleinern" onclick="Mechanics.adjust(.8)">${icon("minus", 16)}</button><button title="Vergrössern" onclick="Mechanics.adjust(1.25)">${icon("plus", 16)}</button><button title="Ansicht zurücksetzen" onclick="Mechanics.reset()">${icon("reset", 16)}</button></div></div>
 <div class="timeline"><button class="play" onclick="togglePlayback()" aria-label="Abspielen"></button><input type="range" aria-label="Animationsposition" min="0" max="1000" step="1" value="0" oninput="stopTour();seekMovie(this.value/1000)"><button class="rate" title="Tempo ändern" onclick="changeSpeed()">${rate}×</button><button title="Wiederholen" onclick="startMovie(0)">${icon("reset", 17)}</button></div>`;
  $(".flowHead").innerHTML =
    `<div class="between"><b></b><button onclick="showActions()">${icon("list", 16)} Ablauf</button></div><div class="stepTicks">${actionsNow.map((x, i) => `<button class="task" aria-label="${i + 1} · ${htmlText(x.label)}" title="${htmlText(x.label)}" onclick="selectCue(${i})"></button>`).join("")}</div>`;
  guided = !!modelAvailable;
  selectCue(cue, false);
  const card = $(".stagecard"),
    desk = $(".desk"),
    instructions = $(".instructions");
  fitObserver = new ResizeObserver(() => {
    const h =
      innerHeight -
      (desk.getBoundingClientRect().top + scrollY) -
      instructions.offsetHeight -
      24;
    card.style.setProperty("--available", h + "px");
  });
  for (const e of [instructions, $(".heading"), document.documentElement])
    fitObserver.observe(e);
}
function showActions() {
  modal(
    s.title,
    actionsNow
      .map(
        (x, i) =>
          `<button class="hit ${cue === i ? "active" : ""}" onclick="dialog.close();selectCue(${i})"><b class="num">${i + 1}</b><span>${x.label}<small>${x.text}</small></span></button>`,
      )
      .join(""),
  );
}
function expandScene() {
  document.body.classList.toggle("bigScene");
  const expanded = document.body.classList.contains("bigScene"),
    b = $(".sceneRight .square");
  b.innerHTML = icon(expanded ? "close" : "expand");
  b.title = expanded ? "Ansicht verkleinern" : "Ansicht vergrössern";
  b.setAttribute("aria-label", b.title);
}
function selectCue(i, remember = true) {
  if (i < 0 || i >= actionsNow.length) return;
  stopTour();
  cue = i;
  const n = actionsNow.length,
    doneHere = done.includes(idx),
    end = i === n - 1;
  if (remember) {
    const fragment = "#" + m + "-" + (idx + 1) + (i ? "-" + (i + 1) : "");
    try {
      history.replaceState(null, "", fragment);
    } catch {}
  }
  $(".flowHead b").textContent = "Teil " + (i + 1) + " von " + n;
  document.querySelectorAll(".stepTicks button").forEach((b, j) => {
    b.classList.toggle("lit", j <= i);
    b.setAttribute("aria-current", j === i ? "step" : "false");
  });
  const a = actionsNow[i];
  $(".focusStep").innerHTML =
    `<h2>${a.label}</h2><p>${a.text}</p>${hero() && hard ? "<small>Optionale Dämpfer, separat erhältlich.</small>" : ""}`;
  $(".miniFlow").innerHTML =
    cues.length && n > 1
      ? "<div>" +
        actionsNow
          .map(
            (item, j) =>
              '<button onclick="selectCue(' +
              j +
              ')" aria-current="' +
              (i === j ? "step" : "false") +
              '"><b>' +
              (j + 1) +
              "</b>" +
              htmlText(item.label) +
              "</button>",
          )
          .join("") +
        "</div>"
      : "";
  if (hero() && !hard)
    $(".focusStep").insertAdjacentHTML(
      "beforeend",
      "<small>Explosionsansicht zur Orientierung. Vormontiert lassen.</small>",
    );
  $(".move").innerHTML =
    `<div class="pair">${btn("left", i ? "selectCue(cue-1)" : "go(idx-1)", "Zurück", !i && !idx)}
 <button class="primary" onclick="${!end ? "selectCue(cue+1)" : !doneHere ? "mark()" : idx + 1 === steps.length ? "service()" : "go(idx+1)"}">${!end ? "Weiter" : !doneHere ? "Abschliessen & weiter" : idx + 1 === steps.length ? "Zur Wartung" : "Nächster Schritt"} ${icon(end && !doneHere ? "check" : "arrow")}</button></div>
 <button class="direct" onclick="${doneHere || !end ? "mark()" : idx + 1 === steps.length ? "service()" : "go(idx+1)"}">${doneHere ? "✓ Erledigt · rückgängig" : !end ? "Schritt abschliessen & weiter" : "Ohne Abhaken weiter"}</button>`;
  setGuide(guided);
}
function setGuide(on) {
  stopTour();
  guided = on && !!cues.length && !modelError;
  $(".stagecard").classList.toggle("is3d", guided);
  document
    .querySelectorAll(".switcher button")
    .forEach((b, i, list) =>
      b.classList.toggle("chosen", guided ? i === 0 : i === list.length - 1),
    );
  if (!guided) {
    window.Mechanics?.clear();
    return;
  }
  try {
    Mechanics.open($(".space"), key3d, cue, hard);
    seekMovie(0);
    if (motionOK()) startMovie(0);
  } catch (error) {
    console.warn("3D nicht verfügbar", error);
    modelError = true;
    setGuide(false);
    $(".switcher").firstElementChild.remove();
    $(".schema").textContent = "3D nicht verfügbar";
    $(".schema").style.display = "inline";
  }
}
function seekMovie(t) {
  position = Math.min(1, Math.max(0, t));
  const range = $(".timeline input");
  range.value = position * 1000;
  range.style.setProperty("--played", position * 100 + "%");
  Mechanics.seek(position);
}
function changeSpeed() {
  rate = rate === 1 ? 0.5 : rate === 0.5 ? 0.25 : 1;
  $(".rate").textContent = rate + "×";
}
function stopTour() {
  running = false;
  cancelAnimationFrame(raf);
  const b = $(".play");
  if (b) {
    b.innerHTML =
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 3L21 12 6 21Z"/></svg>';
    b.setAttribute("aria-label", "Abspielen");
  }
}
function startMovie(start) {
  stopTour();
  running = true;
  seekMovie(start);
  const b = $(".play");
  b.innerHTML =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>';
  b.setAttribute("aria-label", "Pause");
  lastFrame = performance.now() + 150;
  const duration = key3d === "H4" && cue === 3 ? 8800 : 4600;
  function tick(now) {
    if (!running) return;
    if (now >= lastFrame) {
      seekMovie(position + (Math.min(100, now - lastFrame) * rate) / duration);
      lastFrame = now;
    }
    if (position < 1) raf = requestAnimationFrame(tick);
    else stopTour();
  }
  raf = requestAnimationFrame(tick);
}
function togglePlayback() {
  if (running) stopTour();
  else startMovie(position >= 1 ? 0 : position);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopTour();
});
