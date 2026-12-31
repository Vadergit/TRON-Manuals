// Each stage specifies displacement from STEP coordinates in mm.
// A part can travel in more than one stage. Its remaining offsets add up.
// Opposite signed offsets cancel before release. The loose clamp travels
// with the arm until the centre screw is seated. The tail arm has no clamp.
function hornStages(arm, travel, centre, clamp) {
  const seat = [
    "Servohebel aufsetzen",
    "Stelle das Servo auf Mitte. Richte den Hebel gemäss Seite 31 auf 90° aus und schiebe ihn auf die Verzahnung.",
    { [arm]: travel },
  ];
  const screw = [
    "Frontschraube eindrehen",
    clamp
      ? "Drehe die Frontschraube entlang der Servowelle ein. Die Klemmschraube bleibt dabei locker."
      : "Drehe die Frontschraube entlang der Servowelle ein. Prüfe die 90°-Stellung und die freie Bewegung des Heckservohebels.",
    { [centre]: "b15" },
  ];
  if (!clamp) return [seat, screw];
  return [
    [
      "Klemmschraube lösen",
      "Löse die kleine Klemmschraube am Servohebel, ohne sie ganz herauszudrehen. Die Frontschraube bleibt vorerst draussen.",
      { [clamp]: "b-1.35" },
    ],
    seat,
    screw,
    [
      "Klemmschraube anziehen",
      "Erst wenn die Frontschraube sitzt, ziehst du die kleine Klemmschraube an. Prüfe die 90°-Stellung und die freie Bewegung des Hebels.",
      { [clamp]: "b1.35" },
    ],
  ];
}
// Four independent copies of the release, each with its own nut at offset 10.
const releaseOrder = [626, 637, 615, 604];
const endCapStages = [
  [
    "Endkappe aufsetzen",
    "Setze die Endkappe auf den vormontierten Supersonic-Verschluss. Richte die mittlere Bohrung aus.",
    { 607: "x-10" },
  ],
  [
    "Endkappenschraube sichern",
    "Gib Loctite 243 auf das Gewinde der M2,5 × 6 und drehe die Schraube durch die Endkappe ein. Wiederhole das an allen vier Verschlüssen.",
    { 609: "s24" },
  ],
];
// Page 14. The second driver faces the opposite way in the STEP assembly.
function driverLayout(second) {
  const id = (n) => second ? n + 17 : n;
  const pair = (a, b) => id(a) + " " + id(b);
  const x = (mm) => "x" + (second ? -mm : mm);
  return {
    view: [second ? Math.PI + 0.3 : 0.3, 0.88],
    stages: [
      [
        "Innere Lager A",
        "An beiden Enden des Mitnehmers sitzt je ein inneres Lager A. Für die normale Kontrolle bleiben alle vier Lager eingebaut.",
        { [pair(422, 429)]: x(-8) },
      ],
      [
        "Distanzhülsen E",
        "In jeder Bohrung liegt eine 2 mm lange Hülse E zwischen den beiden Lagern A.",
        { [pair(421, 427)]: x(8) },
      ],
      [
        "Äussere Lager A",
        "Das äussere Lager A schliesst das Lagerpaar auf jeder Seite ab.",
        { [pair(420, 428)]: x(15) },
      ],
      [
        "Kurze Hülse B",
        "Die kürzere Hülse B sitzt nur auf der Seite von Schraube D, zwischen dem inneren Lager und dem Anlenkarm.",
        { [id(423)]: x(-14) },
      ],
      [
        "Kugelpfanne und Anlenkarm",
        "Die Kugelpfanne sitzt unten am Anlenkarm.",
        { [id(425)]: second ? [0, -11.96, 1] : [0, -11.97, -0.88] },
      ],
      [
        "Schraube C bleibt montiert",
        "Schraube C verbindet den Anlenkarm mit der Kugelpfanne. Lass diese Verbindung bei der Kontrolle geschlossen.",
        { [id(426)]: "s24" },
      ],
      [
        "Anlenkarm am Mitnehmer",
        "Der Anlenkarm liegt an der kurzen Hülse B an.",
        { [pair(424, 425) + " " + id(426)]: x(-22) },
      ],
      [
        "Schraube D und Lagerpaar",
        "Schraube D führt durch beide Lager A und die Hülsen E und B in den Anlenkarm. Nur diese Schraube wird bei der Kontrolle gelöst und gesichert.",
        { [id(430)]: "s40" },
      ],
    ],
  };
}
function gripCapSequence(remove) {
  const engage = "Setze das Werkzeug TR731-521 gerade an. Drehe das M3-Gewinde im Uhrzeigersinn in die Endkappe.";
  const insert = "Schiebe die Endkappe gerade durch die Gabel bis zum Sitz. Bleibt der O-Ring an der Kante hängen, bewege das Werkzeug leicht und prüfe den Ring rundum.";
  const pull = "Ziehe die Endkappe mit dem eingeschraubten Werkzeug gerade aus dem Blatthalter. Achte auf den O-Ring.";
  const release = remove
    ? "Halte die ausgebaute Endkappe fest. Drehe das Werkzeug gegen den Uhrzeigersinn heraus und ziehe es ab."
    : "Lass die Endkappe im Sitz. Drehe das Werkzeug gegen den Uhrzeigersinn heraus. Ziehe es erst ab, wenn das Gewinde frei ist.";
  return {
    gripTool: true, remove,
    view: [1.14,.14], focus: [20,99,90,150],
    warning: remove ? "Bei der Erstmontage beide Endkappen ausbauen. Erst wenn beide Sicherungsstifte entfernt sind, darfst du die Kappen herausziehen." : "",
    stages: [
      ...(remove ? [
        ["Ersten Stift entfernen", "Nimm montierte Rotorblätter ab. Der Sicherungsstift sitzt schräg im Blatthalter (ca. 45°). Löse ihn und drehe ihn vollständig heraus.", {}],
        ["Zweiten Stift entfernen", "Drehe den Sicherungsstift am gegenüberliegenden Blatthalter vollständig heraus. Prüfe, dass beide Bohrungen frei sind.", {}],
      ] : []),
      ...["Erste Kappe · M3","Zweite Kappe · M3"].flatMap(label => [
        [label,engage,{}],
        [remove ? "Kappe herausziehen" : "Kappe einsetzen",remove ? pull : insert,{}],
        ["Werkzeug lösen",release,{}],
      ]),
    ],
  };
}
function fitDriver(second) {
  const screw = second ? 448 : 433, shim = second ? 435 : 432;
  const side = second ? -1 : 1;
  // Washer B (431/434) stays against the hub. Only C rides on the screw.
  const group = second ? "435-448" : "419-430 432 433";
  return {
    driver: { screw, shim, side },
    view: [second ? .48 : .48 - Math.PI, -.18],
    focus: [20 + 62 * side, 63, -9.25 * side, 78],
    stages: [
      ["Schraube A durchstecken", "Stecke Schraube A von aussen durch den Mitnehmer. Das Gewinde zeigt zum Zentralstück.", { [screw]: "x" + 36 * side }],
      ["Passscheibe C aufschieben", "Schiebe die dünne Passscheibe C auf das herausstehende Gewinde der Schraube A. Sie sitzt später zwischen Mitnehmer und Zentralstück.", { [shim]: "x" + -31 * side }],
      ["Loctite 243 auftragen", "Gib einen Tropfen Loctite 243 auf die freie Gewindespitze der Schraube A. Die Passscheibe C bleibt auf der Schraube.", { [screw]: "s0" }],
      ["Mitnehmer anschrauben", "Setze den Mitnehmer mit der Passscheibe C am Zentralstück an. Drehe Schraube A nur lose ein. Ziehe beide Schrauben A erst nach dem Einbau von Hauptwelle und Querbolzen fest.", { [group]: "x" + 52 * side }],
    ],
  };
}
const assemblies = {
  fitDriver1: fitDriver(false),
  fitDriver2: fitDriver(true),
  greaseGrip: {
    view: [1.19, .26], focus: [20, 139, -51.1, 150],
    stages: [
      ["Fettspritze ansetzen", "Die Drucklager sind ab Werk gefettet. Zum Nachfetten müssen beide Öffnungen frei sein. Drücke die Spitze der Fettspritze TR731-520 auf die obere Öffnung des Blatthalters.", {}],
      ["Fett einpressen", "Drücke den Kolben langsam hinein. Stoppe, sobald unten an der gegenüberliegenden Öffnung Fett austritt. Der Schnitt zeigt den Fettweg schematisch in Blau.", {}],
      ["Fettaustritt prüfen", "Prüfe den Fettaustritt an der Unterseite. Nimm die Spritze ab und wische überschüssiges Fett ab. Wiederhole den Vorgang am zweiten Blatthalter. Im nächsten Schritt verschliesst du alle vier Öffnungen.", {}],
    ],
  },
  capFit: gripCapSequence(false),
  capOut: gripCapSequence(true),
  rodCheck: {
    warning: "Alle Stromquellen trennen! Nach dem Seitenwechsel den Servohebel vorsichtig von Hand über den gesamten vorgesehenen Stellweg bewegen. Kugelkopf und Kugelpfanne dürfen auch in beiden Endlagen nirgends anstossen. Bei Widerstand sofort stoppen, nichts erzwingen!",
    focus: [14,-104,540,1040], view: [Math.PI/2,-1.54],
    stages: [
      ["Zu wenig Bogen", "Hier verläuft das Gestänge fast gerade. Ohne genügend Vorspannung kann es im Flug schwingen und wie ein loser Riemen rattern.", {}],
      ["Kugelpfanne abnehmen", "Der Kugelkopf sitzt hier aussen am Servohebel. Prüfe zuerst, ob innen genug Platz für Kugelkopf und Kugelpfanne bleibt.", {}],
      ["Kugelkopf nach innen versetzen", "Bei diesem Servo wechseln Kugelkopf und Mutter die Seiten. Anschliessend wird die Kugelpfanne wieder aufgedrückt.", {}],
      ["Leichten Bogen prüfen", "Der leichte Bogen darf in beide Richtungen zeigen. Fehlt innen der Platz, verwende diese Montageposition nicht. Prüfe stattdessen, ob sich die mittlere Führung um 180° drehen lässt. Kontrolliere danach erneut den Freigang.", {}],
    ],
  },
  boomFeed: {
    focus: [20,-74,200,440], view: [1.35,.35],
    stages: [
      ["Schlaufe voranführen", "Schiebe die vorne aus dem Heckrohr ragende Riemenschlaufe durch beide offenen Klemmen. Führe das Heckrohr nach, ohne den Riemen zusätzlich zu verdrehen.", {}],
      ["Zwischen den Rollen einfädeln", "Drücke die Schlaufe schmal zusammen und führe sie mittig zwischen den beiden Umlenkrollen nach vorne. Falls nötig, ziehe sie mit einem Kabelbinder durch und entferne ihn wieder.", {}],
      ["Heckrohr nachschieben", "Schiebe das Heckrohr durch beide Klemmen und führe die Schlaufe weiter nach vorne. Lass die Klemmschrauben bis Seite 52 offen. Prüfe als Nächstes den Riemenlauf von Hand.", {}],
    ],
  },
  beltCheck51: {
    focus: [20,-74,365,1560], view: [Math.PI/2,.64],
    stages: [
      ["Riemenverlauf ansehen", "Die bewegten Markierungen zeigen, wie der Riemen im Heckrohr läuft. Prüfe die Drehrichtung vor dem Einsetzen des Hauptantriebs.", {}],
      ["Riemen von Hand ziehen", "Schau von oben auf den Rahmen. Ziehe den in Flugrichtung linken Riemenstrang langsam zur Nase. Der blaue Pfeil zeigt die Zugrichtung.", {}],
      ["Heckrotornabe beobachten", "Schau direkt auf die Heckrotornabe. Sie muss sich beim Ziehen gegen den Uhrzeigersinn drehen. Dreht sie im Uhrzeigersinn, korrigiere die Riemenlage und prüfe erneut.", {}],
    ],
  },
  rotationCheck: {
    focus: [20, 0, 120, 2360], view: [Math.PI / 2, .48],
    stages: [
      ["Beide Rotoren im Blick", "Drehe den Hauptrotor langsam von Hand. Der orange Pfeil zeigt die Drehrichtung des Hauptrotors, der blaue die des Heckrotors.", {}],
      ["Hauptrotor von oben", "Schau von oben auf den Rotorkopf. Drehe den Hauptrotor im Uhrzeigersinn und beobachte, wie sich der Heckrotor mitdreht.", {}],
      ["Blick auf die Heckrotornabe", "Schau von aussen direkt auf die Heckrotornabe. Wenn du den Hauptrotor von oben gesehen im Uhrzeigersinn drehst, muss sich der Heckrotor gegen den Uhrzeigersinn drehen.", {}],
    ],
  },
  mainBlades: {
    focus: [20, 99, 110, 146], view: [1.22, .35],
    stages: [
      ["Stoppmutter von unten einsetzen", "Drücke die Stoppmutter von unten in die Sechskantaufnahme jedes Blatthalters. Richte die Flächen so aus, dass die Mutter vollständig im Sitz anliegt.", {"664 669":"y-19"}],
      ["Blattscheiben anlegen", "Miss die Blattwurzel. Lege oben und unten je eine Scheibe mit der flachen Seite ans Blatt. Die Wölbung um die Bohrung zeigt jeweils zum Blatthalter (S. 57).", {"660 665":"y20", "661 666":"y-20"}],
      ["Blatt mit Scheiben einschieben", "Schiebe das Blatt mit beiden Scheiben in den Halter, bis alle Bohrungen fluchten.", {"660-662":"z50","665-667":"z-50"}],
      ["Blattbolzen einsetzen", "Führe die Blattschraube von oben durch Halter, Scheiben und Blattwurzel. Schraube sie in die bereits eingesetzte Stoppmutter.", {"663 668":"y44"}],
    ],
  },
  tailBlades: {
    focus: [70.75, -73.75, 1007, 70], view: [-.52,.89],
    stages: [
      ["Stoppmutter in den Sechskant drücken", "Setze zuerst die Stoppmutter in die Sechskantaufnahme des Heckblatthalters. Die Flächen müssen genau in die Aussparung passen.", {"664 669":"x-10"}],
      ["Heckblatt einschieben", "Prüfe zuerst, ob die Blattwurzel zum Halter passt. Schiebe das Blatt ein und richte die Bohrungen aus. Die Darstellung ist schematisch.", {"662":"z24","667":"z-24"}],
      ["Heckblatt befestigen", "Führe die Schraube von der Seite ohne Sechskantaufnahme durch Halter und Blatt. Drehe sie in die eingesetzte Stoppmutter ein.", {"663 668":"x20"}],
    ],
  },
  driverOne: driverLayout(false),
  driverTwo: driverLayout(true),
  gearMesh: {
    focus: [20, -47, -48, 200],
    view: [-1.32, 0.14],
    views: [[-1.32, 0.14], [-1.97, 0.16], [-4.31, 0.16],
      [-1.97, 0.16], [-4.31, 0.16], [-4.71, 0.06]],
    stages: [
      ["Motorträger verschieben", "Lass A und B auf beiden Seiten so weit gelöst, dass sich der Motorträger verschieben lässt. Schiebe ihn mit leichtem Druck zum Hauptzahnrad, bis die Zähne ohne Klemmen greifen.", {"123 124": "x0"}],
      ["Diagonal links · 1", "Drücke den Träger leicht nach unten und halte die Motorwelle im rechten Winkel zum Hauptzahnrad. Sichere die markierten Schrauben einzeln über Kreuz.", {"151 147": "r19"}],
      ["Diagonal rechts · 1", "Drücke den Träger leicht nach unten und halte die Motorwelle im rechten Winkel zum Hauptzahnrad. Sichere die markierten Schrauben einzeln über Kreuz.", {"222 217": "r19"}],
      ["Diagonal links · 2", "Drücke den Träger leicht nach unten und halte die Motorwelle im rechten Winkel zum Hauptzahnrad. Sichere die markierten Schrauben einzeln über Kreuz.", {"150 146": "r19"}],
      ["Diagonal rechts · 2", "Drücke den Träger leicht nach unten und halte die Motorwelle im rechten Winkel zum Hauptzahnrad. Sichere die markierten Schrauben einzeln über Kreuz.", {"221 218": "r19"}],
      ["Zahnflankenspiel prüfen", "Drehe das Hauptzahnrad langsam von Hand. Klemmt es, vergrössere den Achsabstand leicht. Bei zu viel Spiel schiebe den Träger näher heran. Prüfe danach erneut.", {"325 335": "x0"}],
    ],
  },
  escMount: {
    focus: [20, -34, -169, 208],
    view: [-1.06, 0.43],
    stages: [
      ["Regler ausrichten", "Die Reglerplatte sitzt vorne am Rahmen. Richte den Regler mittig über der Platte aus. Im Beispiel zeigen die Akkukabel nach vorne und die drei Motorkabel zum Motor.", {}],
      ["Regler befestigen", "Die Platte bietet mehrere Lochbilder. Schraube den Regler an den passenden Bohrungen fest. Alternativ kannst du doppelseitiges Klebeband mit einem zusätzlichen Halteband (Strap) oder Kabelbinder verwenden. Beachte die Herstellervorgaben und halte die Kühlrippen frei.", {}],
    ],
  },
  edgeTrim: {
    focus: [20, -177, -162, 190],
    view: [2.46, 0.18],
    stages: [
      [
        "Zwei Stücke zuschneiden",
        "Schneide zwei Stücke à 12 mm zu. Schräge bei Bedarf je ein Ende leicht an. Stecke beide Profile zur Probe auf und nimm sie wieder ab.",
        { "657 658": [0, -5, -5.5] },
      ],
      [
        "Erste Rahmenkante",
        "Trage Sekundenkleber oder Epoxidharz auf beide Innenseiten der U-Nut auf. Drücke den Kantenschutz direkt über dem vorderen Kufenhalter auf die schräge Rahmenkante.",
        { 657: [0, -11, -12.1] },
      ],
      [
        "Zweite Rahmenkante",
        "Bestreiche auch beim zweiten Profil beide Innenseiten der U-Nut mit Sekundenkleber oder Epoxidharz. Drücke es auf gleicher Höhe auf die gegenüberliegende Rahmenkante.",
        { 658: [0, -11, -12.1] },
      ],
    ],
  },
  supersonic: {
    repeatCount: releaseOrder.length,
    fixedFrame: true,
    view: [-0.57, 0.31],
    stages: endCapStages,
  },
  capNut: {
    repeatCount: releaseOrder.length,
    focus: [20, -80, -83, 690],
    view: [1.48, 1.18],
    stages: [
      ...endCapStages,
      ...releaseOrder.map((id, i) => [
        ["Vorne rechts", "Hinten rechts", "Hinten links", "Vorne links"][i],
        "Schiebe einen O-Ring auf den Verschluss und stecke ihn von aussen durch die Haube. Setze innen den zweiten O-Ring auf. Gib Loctite 243 dort auf das M9-Gewinde, wo die Mutter sitzt. Schraube die Mutter auf.",
        {
          [id + "-" + (id + 9)]: id < 626 ? "x-23" : "x23",
          [649 + 2 * ((id - 604) / 11)]: id < 626 ? "x-23" : "x23",
          [650 + 2 * ((id - 604) / 11)]: id < 626 ? "x9" : "x-9",
          [id + 10]: "N-15",
        },
      ]),
    ],
  },
  snapLocks: {
    focus: [20, -74, -168, 847],
    view: [1.26, 0.18],
    stages: [
      [
        "Vier Verschlüsse aufsetzen",
        "Richte die vier Verschlüsse auf die Kugelbolzen am Rahmen aus. Prüfe, ob alle vier einrasten.",
        {
          648: "z-210",
          "604-625": "x-14",
          "626-647": "x14",
          "649-652": "x-14",
          "653-656": "x14",
        },
      ],
    ],
  },
  batteryTray: {
    view: [1.23, 0.62],
    focus: [20, -116, -86, 365],
    views: [
      [1.23, 0.62],
      [1.16, -0.81],
    ],
    stages: [
      [
        "Halter ausrichten",
        "Setze den Halter auf die beiden Bohrungen an der Seite des Entriegelungsknopfs. Die Querbohrung muss zum Verriegelungsstift auf Seite 40 zeigen.",
        { 597: [0, 21.92, 1.92] },
      ],
      [
        "Von unten sichern",
        "Setze beide Senkschrauben A von unten mit Loctite 243 ein. Prüfe, ob die Querbohrung frei bleibt.",
        { "598-599": "s24" },
      ],
    ],
  },
  trayFit: {
    view: [1.22, 0.51],
    focus: [20, -105, -240, 685],
    stages: [
      [
        "Akkuträger einschieben",
        "Schiebe den Träger von vorne in beide Führungsschienen. Der Halter zeigt nach oben zur Verriegelung. Prüfe, ob der Stift in die Querbohrung greift.",
        { "596-599": [0, 27.89, -318.78] },
      ],
    ],
  },
  elevator: {
    hornBolt: 46,
    view: [-1.08, 0.23],
    views: [
      [-1.08, 0.23],
      [1.08, 0.23],
      [1.08, 0.23],
      [1.08, 0.23],
      [1.08, 0.23],
    ],
    focus: [21, -27, 58, 114],
    stages: [
      [
        "Servohalter anlegen",
        "Lege beide Gewindeleisten von aussen an die Rahmenplatte an.",
        { "34 35": "x-18" },
      ],
      [
        "Nickservo einsetzen",
        "Richte das Servo mit dem Abtrieb nach unten aus. Das X20-Beispiel zeigt die Einbaulage. Prüfe die Masse und die Verzahnung deines Servos.",
        { "29 600": [32, 0, 0] },
      ],
      [
        "Servoscheiben einsetzen",
        "Der zylindrische Absatz an der Unterseite der Scheibe zentriert das Servo in der Montagelasche. Passt der Absatz nicht in die Bohrung, verwende die ungeführte Scheibe ohne Absatz.",
        { "30-33": [42, 0, 0] },
      ],
      [
        "Vier Schrauben A einsetzen",
        "Setze die vier Schrauben A durch die Scheiben ein. Prüfe, ob alle vier Laschen gleichmässig aufliegen.",
        { "38-41": "s58" },
      ],
      ...hornStages("42-45", [21, 0, 0], 46, 45),
    ],
  },
  rollOne: {
    hornBolt: 299,
    view: [1.77, 0.24],
    focus: [66, -27, -8, 118],
    stages: [
      [
        "Erstes Rollservo einsetzen",
        "Richte das Servo mit dem Abtrieb nach unten aus. Das X20-Beispiel zeigt die Einbaulage. Prüfe die Masse und die Verzahnung deines Servos.",
        { "290 602": [22.627, 0, -22.627] },
      ],
      [
        "Servoscheiben einsetzen",
        "Der zylindrische Absatz an der Unterseite der Scheibe zentriert das Servo in der Montagelasche. Passt der Absatz nicht in die Bohrung, verwende die ungeführte Scheibe ohne Absatz.",
        { "291-294": [29.698, 0, -29.698] },
      ],
      [
        "Vier Schrauben A einsetzen",
        "Setze die vier Schrauben A durch die Scheiben ein. Prüfe, ob alle vier Laschen gleichmässig aufliegen.",
        { "300-303": "s58" },
      ],
      ...hornStages("295-298", [14.849, 0, -14.849], 299, 298),
    ],
  },
  rollTwo: {
    hornBolt: 313,
    view: [-1.77, 0.24],
    focus: [-26, -27, -8, 118],
    stages: [
      [
        "Zweites Rollservo einsetzen",
        "Richte das Servo mit dem Abtrieb nach unten aus. Das X20-Beispiel zeigt die Einbaulage. Prüfe die Masse und die Verzahnung deines Servos.",
        { "304 603": [-22.627, 0, -22.627] },
      ],
      [
        "Servoscheiben einsetzen",
        "Der zylindrische Absatz an der Unterseite der Scheibe zentriert das Servo in der Montagelasche. Passt der Absatz nicht in die Bohrung, verwende die ungeführte Scheibe ohne Absatz.",
        { "305-308": [-29.698, 0, -29.698] },
      ],
      [
        "Vier Schrauben A einsetzen",
        "Setze die vier Schrauben A durch die Scheiben ein. Prüfe, ob alle vier Laschen gleichmässig aufliegen.",
        { "314-317": "s58" },
      ],
      ...hornStages("309-312", [-14.849, 0, -14.849], 313, 310),
    ],
  },
  tailRod: {
    view: [1.43, 0.16],
    stages: [
      [
        "Gewindebolzen einschrauben",
        "Drehe den Gewindebolzen von der schmalen Seite in die Hülse. Lass aussen 12 mm für die Kugelpfanne frei. Wiederhole den Aufbau am zweiten Ende.",
        { 593: "z-33", 595: "z33" },
      ],
      [
        "Epoxidharz in die Hülse geben",
        "Gib das angemischte 2-Komponenten-Epoxidharz durch die offene Hülse an den innenliegenden Gewindebolzen. Der Schnitt zeigt die Klebestelle in Gold. Die äusseren 12 mm bleiben frei.",
        {},
      ],
      [
        "CFK-Stab einschieben",
        "Schiebe den CFK-Stab von links in die vorbereitete Hülse. Die Bohrung im Stab nimmt den Gewindebolzen auf. Halte beide Enden in Position.",
        { "591 593": "z-49", "594 595": "z49" },
      ],
      [
        "Beide Enden fixieren",
        "Eingeschlossene Luft kann Überdruck erzeugen und die Enden langsam herausdrücken. Fixiere beide Enden gegen axiales Verschieben, bis das Epoxidharz vollständig ausgehärtet ist.",
        {},
      ],
      [
        "Kugelpfannen aufdrehen",
        "Schraube beide Kugelpfannen erst nach dem Aushärten auf. Prüfe das Referenzmass von 777 mm zwischen den Pfannen. Kein Loctite.",
        { 589: "z-71", 590: "z71" },
      ],
    ],
    focus: [14.7, -104.8, 146, 80],
  },
  frontPost: {
    repeatCount: 2,
    view: [0.38, 0.3],
    stages: [
      [
        "Madenschraube zuerst",
        "Trage Loctite 243 am Gewinde der M3 × 12 auf. Drehe die Madenschraube zuerst von der Rahmenseite in den langen Halter.",
        { 57: "s18" },
      ],
      [
        "Verschluss einschrauben",
        "Gib Loctite 243 auf das kurze Gewinde. Drehe den Verschluss von der Haubenseite ein. Wiederhole beide Schritte am zweiten Halter.",
        { 58: "s18" },
      ],
    ],
  },
  rearPost: {
    repeatCount: 2,
    view: [0.36, 0.34],
    stages: [
      [
        "Sollbruchplatte anlegen",
        "Lege die Sollbruchplatte an den kurzen Halter. Richte die untere Bohrung auf das Gewinde aus.",
        { 83: "x9" },
      ],
      [
        "Platte sichern",
        "Führe die M3 × 6 mit Loctite 243 durch die Platte in den Halter.",
        { 85: "s24" },
      ],
      [
        "Verschluss aussen",
        "Sichere das kurze Gewinde mit Loctite 243. Schraube den Verschluss gegenüber der Platte ein. Wiederhole den Aufbau spiegelbildlich.",
        { 84: "s18" },
      ],
    ],
  },
  idlerCheck: {
    view: [-0.54, 0.36],
    focus: [20, -63.75, 939, 74],
    stages: [
      [
        "Schraube A mit Loctite sichern",
        "Drehe Schraube A vollständig heraus. Trage Loctite 243 auf ihr Gewinde auf und schraube sie wieder ein. Lass die vormontierte Rolle zusammen. Prüfe danach, ob auf jeder Seite eine Hülse B sitzt und die Rolle frei läuft.",
        { 580: "r32" },
      ],
    ],
  },
  tailIdler: {
    view: [-0.39, 0.22],
    focus: [20, -39.75, 939, 88],
    stages: [
      [
        "Erstes Lager E",
        "Setze das erste Lager E von der Schraubenseite in die Umlenkrolle ein.",
        { 576: "x-12" },
      ],
      [
        "Distanzhülse D",
        "Schiebe die Distanzhülse D von der offenen Seite bis zum ersten Lager.",
        { 575: "x12" },
      ],
      [
        "Zweites Lager E",
        "Setze das zweite Lager E ein. Die Distanzhülse D liegt jetzt zwischen den Lagern.",
        { 577: "x21" },
      ],
      [
        "Beide Hülsen B",
        "Lege auf jeder Seite der Umlenkrolle eine Hülse B an das Lager an.",
        { 579: "x-23", 578: "x32" },
      ],
      [
        "Rolle einsetzen",
        "Halte beide Hülsen an der Rolle. Setze die Einheit zwischen die Gehäusewangen und richte die Bohrungen aus.",
        { "574-579": "y24" },
      ],
      [
        "Rollenachse sichern",
        "Sichere das Gewinde von Schraube A mit Loctite 243. Führe sie durch beide Hülsen und die Umlenkrolle.",
        { 580: "s32" },
      ],
    ],
  },
  beltPusher: {
    view: [0.42, 0.23],
    focus: [19, -58.56, 955.82, 82],
    stages: [
      [
        "Äusseres Lager E",
        "Schiebe das äussere Lager E auf Schraube A bis an den Schraubenkopf.",
        { 571: "x-15" },
      ],
      [
        "Distanzring",
        "Schiebe den Distanzring auf Schraube A bis an das erste Lager.",
        { 570: "x-19" },
      ],
      [
        "Inneres Lager E",
        "Schiebe das innere Lager E auf Schraube A bis an den Distanzring.",
        { 569: "x-23" },
      ],
      [
        "Am Sechskant festschrauben",
        "Sichere das freie Gewinde von Schraube A mit Loctite 243. Schraube sie mit beiden Lagern und dem Distanzring in den Abstandshalter.",
        { 572: "s34" },
      ],
      [
        "Andruckrolle ansetzen",
        "Setze die komplette Andruckrolle von innen an den Halter. Der Sechskant liegt am Halter an.",
        { "569-573": "x8" },
      ],
      [
        "Niederhalter ausrichten",
        "Richte den Niederhalter knapp über dem Riemen aus, ohne dass er ihn berührt. Sichere Schraube C mit Loctite 243.",
        { 568: "s16" },
      ],
    ],
  },
  armLock: {
    view: [-.64,.65], focus: [20,-87,77,65],
    warning: "Schraube nicht fest anziehen! Die Stoppmutter auf der Gegenseite sichert die Verbindung.",
    stages: [
      ["Schraube leicht anziehen", "Prüfe das Spiel am Spannarm. Ziehe die durchgehende Schraube nur bei Spiel vorsichtig nach, bis der Arm gerade spielfrei sitzt. Zu viel Vorspannung kann den Arm blockieren.", {}],
      ["Stoppmutter unten kontern", "Halte den unteren Spannerhalter fest und kontere die Schraube mit der M3-Stoppmutter. Ziehe die Mutter mit dem Steckschlüssel fest, ohne die Schraube weiterzudrehen. Prüfe danach, ob sich der Spannarm leicht und ohne Spiel bewegen lässt.", {}],
    ],
  },
  idler: {
    view: [0.57, 0.26],
    stages: [
      [
        "Rollen und Lager",
        "Nur zur Ansicht, nicht zerlegen. In jeder Rolle sitzen zwei Lager C mit einer Distanzhülse F dazwischen.",
        { "24 26": "y7", "25 27": "y-7" },
      ],
      [
        "Spannarm und Feder",
        "Prüfe die Lage der Feder im Spannarm. Stelle sie auf Seite 30 mit der Madenschraube I bündig zur gegenüberliegenden Alufläche ein.",
        { 10: "x-24", 11: "x25", 15: "y7", 16: "y-7" },
      ],
      [
        "Lage der Scheiben",
        "Die dünnen Scheiben E liegen zwischen Rollen und Arm. Die untere Distanzhülse F sitzt zwischen Rolle und Halter.",
        { "9 10 11 14 15 16": "y29", "12 13": "y14", 23: "y-13", 8: "y-26" },
      ],
      [
        "Schrauben und Stoppmutter",
        "Prüfe zuerst die durchgehende Schraube A und die Stoppmutter H auf Seite 30. Sie bleiben montiert und werden ohne Loctite gesichert.",
        { 17: "y64", 18: "y-38", 28: "y-54" },
      ],
    ],
  },
  latch: {
    view: [0.45, 0.23],
    stages: [
      [
        "Gehäuse von aussen",
        "Führe das Gehäuse mit Stift und Sicherungsring von aussen durch die Rahmenplatte. Das Gewinde steht innen über.",
        { "174-176": "x20" },
      ],
      [
        "Scheibe innen auflegen",
        "Schiebe die Federscheibe (Shim) von innen über das Gehäusegewinde bis an die Rahmenplatte.",
        { 179: "x-15" },
      ],
      [
        "Mutter innen sichern",
        "Sichere das Gehäusegewinde mit Loctite 243. Schraube die Mutter von innen gegen die Scheibe.",
        { 180: "s29" },
      ],
      [
        "Deckel aufsetzen",
        "Setze den Deckel von aussen auf das Stiftende. Die mittlere Bohrung muss mit dem Stift fluchten.",
        { 177: "x32" },
      ],
      [
        "Wichtig · Deckelschraube C",
        "Sichere die Deckelschraube C (M2,5 × 8 mm) am Stift mit Loctite 243.",
        { 178: "s49" },
      ],
    ],
    focus: [50, -128, 66, 90],
    views: [
      [0.52, 0.23],
      [-0.64, 0.23],
      [-0.58, 0.18],
      [0.55, 0.26],
      [0.54, 0.24],
    ],
  },
  gripArms: {
    view: [1.14, 0.25],
    stages: [
      [
        "Kugelbolzen am ersten Arm",
        "Trage Loctite 243 auf das Gewinde des Kugelbolzens auf. Schraube ihn in den ersten Blatthalterarm.",
        { 412: "s25" },
      ],
      [
        "Kugelbolzen am zweiten Arm",
        "Sichere auch den zweiten Kugelbolzen. Beachte die spiegelbildliche Einbaurichtung.",
        { 418: "s25" },
      ],
      [
        "Beide Arme anlegen",
        "Führe die beiden Arme mit den montierten Kugelbolzen an die Blatthalter. Richte die Bohrungen aus.",
        { "411 412": "x37", "415 418": "x-37" },
      ],
      [
        "Kurze Schrauben A",
        "Sichere beide M3 × 8 mm einzeln und setze sie in die seitlichen Bohrungen ein.",
        { "413 416": "s64" },
      ],
    ],
  },
  boomGuide: {
    review: 8.74 / 9,
    view: [-1.53, -0.1],
    focus: [20, -82, 588.5, 116],
    stages: [
      [
        "Führung ausrichten",
        "Schau von oben auf die lose Führung TR733-216. Die seitlich weiter vorstehende Lasche zeigt zum Rahmen, die andere zum Heckrotor. Prüfe die Ausrichtung, bevor du die Lehre bestückst.",
        {},
      ],
      [
        "Lehre bestücken",
        "Stecke den unverklebten CFK-Stab der Heckanlenkung als Griff in die Lehre TR704-501. Setze die erste M3-Stoppmutter oben ein. Die blaue Markierung zeigt die Lehre schematisch.",
        { 505: "y-12" },
      ],
      [
        "Vom Rahmen einschieben",
        "Schiebe die Lehre vom Rahmenende ins Heckrohr. Halte die Mutter oben und richte sie auf die rahmenseitige Bohrung aus.",
        { 505: "z-518" },
      ],
      [
        "Führung auflegen",
        "Halte die Lehre fest. Lege die beiden Distanzscheiben B auf und richte die Führung TR733-216 aus. Die seitlich weiter vorstehende Befestigungslasche zeigt zum Rahmen.",
        { "503 504": "y-8", 501: "y-22" },
      ],
      [
        "Erste Schraube",
        "Halte die erste Mutter mit der Lehre fest und ziehe Schraube A auf der Rahmenseite an.",
        { 502: "s16" },
      ],
      [
        "Lehre herausziehen",
        "Ziehe die Lehre am CFK-Stab zum Rahmenende heraus. Die erste Mutter bleibt an der Schraube. Wechsle zum Heckrotorende.",
        {},
      ],
      [
        "Vom Heck einschieben",
        "Setze die zweite Stoppmutter oben in die Lehre. Schiebe die Lehre vom Heckrotorende bis zur zweiten Bohrung ein. Die erste Schraube bleibt fest.",
        { 506: "z365" },
      ],
      [
        "Zweite Schraube",
        "Halte die Lehre mit der Mutter nach oben an der zweiten Bohrung. Ziehe die zweite Schraube A auf der Heckrotorseite an. Beide Stoppmuttern bleiben ohne Loctite.",
        { 507: "s16" },
      ],
      [
        "Montagehilfe entfernen",
        "Ziehe Lehre und CFK-Stab zum Heckrotorende heraus. Nimm den Stab aus der Lehre und lege ihn für das Verkleben auf Seite 25 bereit.",
        {},
      ],
    ],
  },
  servoBalls: {
    focus: [15.7, -37.15, 49.5, 48],
    view: [0.56, 0.45],
    stages: [
      [
        "Hebellänge prüfen",
        "Miss von der Mitte der Servoachse bis zur Mitte der Bohrung für den Kugelbolzen. Optimal sind 17 mm. Wähle bei anderen Servohebeln die Bohrung zwischen 15 und 19 mm, die 17 mm am nächsten liegt.",
        {},
      ],
      [
        "Kugelbolzen montieren",
        "Sichere die Gewinde der Kugelbolzen und setze sie in die Servohebel ein. Prüfe die Seite jedes Hebels.",
        { "43 296 311 171": "s23" },
      ],
      [
        "M2-Muttern ansetzen",
        "Setze die normalen M2-Muttern auf die Gewindeenden. Die gezeigten Muttern sind keine Stoppmuttern.",
        { "44 297 312 172": "N18" },
      ],
    ],
  },
  collar: {
    view: [-0.22, 0.37],
    focus: [20, 5, 0, 115],
    views: [
      [-0.22, 0.37],
      [-0.75, 0.28],
      [2.4, 0.28],
    ],
    stages: [
      [
        "Ringhälften anlegen",
        "Lege beide Hälften um die Hauptwelle. Lass auf beiden Seiten einen gleich grossen Spalt.",
        { 487: [-24, 0, 2.476], 488: [24, 0, -2.476] },
      ],
      [
        "Erste Schraube C",
        "Setze die erste M3 × 14 mm von der Kopfseite aus ein. Lass sie lose.",
        { 489: "s46" },
      ],
      [
        "Zweite Schraube C",
        "Setze die zweite M3 × 14 mm von der Gegenseite ein. Beide Schrauben erst auf Seite 52 sichern.",
        { 490: "s46" },
      ],
    ],
  },
  pitchRods: {
    view: [0.13, 0.07],
    focus: [20, 68, 0, 168],
    links: true,
    stages: [
      [
        "Nut · Linksgewinde",
        "Die orange Markierung zeigt die Nut. Drehe die Kugelpfanne von diesem Ende aus gesehen gegen den Uhrzeigersinn auf.",
        { 472: "L474", 475: "L477" },
      ],
      [
        "Ohne Nut · Rechtsgewinde",
        "Drehe die zweite Kugelpfanne von der unmarkierten Stirnseite aus gesehen im Uhrzeigersinn auf.",
        { 473: "R474", 476: "R477" },
      ],
      [
        "Blatthaltergestänge ansetzen",
        "Prüfe den Abstand von 28 mm zwischen den Kugelpfannen. Verbinde die Blatthalterarme mit dem Innenring der Taumelscheibe.",
        { "472-474": "x28", "475-477": "x-28" },
      ],
    ],
  },
  servoRods: {
    view: [0.13, 0.07],
    focus: [20, 0, 0, 168],
    links: true,
    stages: [
      [
        "Nut · Linksgewinde",
        "Die orange Markierung zeigt die Nut. Drehe die Kugelpfanne von diesem Ende aus gesehen gegen den Uhrzeigersinn auf.",
        { 481: "L484", 479: "L485", 478: "L486" },
      ],
      [
        "Ohne Nut · Rechtsgewinde",
        "Drehe die zweite Kugelpfanne von der unmarkierten Stirnseite aus gesehen im Uhrzeigersinn auf.",
        { 480: "R484", 483: "R485", 482: "R486" },
      ],
      [
        "Servogestänge ansetzen",
        "Ordne die drei Gestänge den äusseren Kugelbolzen zu. Das Mass zwischen den Pfannen hängt vom Servo und Hebel ab. Die Einbaulage siehst du auf Seite 57.",
        {
          "480 481 484": [-27, 0, -16],
          "479 483 485": "z32",
          "478 482 486": [27, 0, -16],
        },
      ],
    ],
  },
  hub: {
    view: [1.13, 0.58],
    stages: [
      [
        "O-Ringe",
        "Je drei O-Ringe liegen in den Nuten der beiden Dämpfer. Die Ansicht zeigt ihre Lage ohne elastische Verformung.",
        {
          370: "z-15",
          371: "z-22",
          372: "z-29",
          374: "z15",
          375: "z22",
          376: "z29",
        },
      ],
      [
        "Wellenstütze",
        "Die Wellenstütze liegt quer im Zentralstück. Ihre Bohrung fluchtet mit der Achse der Blattlagerwelle.",
        { 367: "x-63" },
      ],
      [
        "Dämpfer",
        "Die beiden Dämpfer mit ihren O-Ringen sitzen spiegelbildlich in den seitlichen Öffnungen.",
        { "369-372": "z54", "373-376": "z-54" },
      ],
      [
        "Blattlagerwelle",
        "Die Blattlagerwelle verläuft durch beide Dämpfer und die Wellenstütze. Am Ende steht sie beidseitig gleich weit über.",
        { 368: "z165" },
      ],
    ],
  },
  guard: {
    view: [-1.07, 0.39],
    stages: [
      [
        "Crashguard",
        "Die Schutzplatte TR732-101 liegt seitlich am Blatthalter. Die zwei Senkschrauben A (M2,5 × 6 mm) sind ab Werk gesichert.",
        { "382-384": "x-14" },
      ],
      [
        "Schrauben A",
        "Die beiden Senkschrauben A (M2,5 × 6 mm) halten den Crashguard. Die Köpfe sitzen in den Senkungen der Schutzplatte. Lass die Werkssicherung intakt.",
        { "383 384": "x-12" },
      ],
    ],
  },
  grip: {
    view: [1.4, 0.1],
    focus: [20, 99, -51.1, 84],
    stages: [
      [
        "Drucklager B",
        "Die offene Seite des Kugelkäfigs zeigt zur blattseitigen Scheibe (Innen-Ø 10,0 mm). Die Scheibe mit 10,2 mm Innen-Ø hat mehr Spiel auf der Blattlagerwelle und gehört zum Zentralstück. Beide Laufrillen zeigen zu den Kugeln.",
        { 386: "z-64" },
      ],
      [
        "Stufenscheibe C",
        "Der schmale Absatz der Stufenscheibe C sitzt im Radiallager A. Der breite Bund zeigt zum Drucklager B.",
        { 388: "z13" },
      ],
      [
        "Radiallager A",
        "Radiallager A und Stufenscheibe C gleiten zusammen von der Blattseite bis ans Drucklager B.",
        { "387 388": "z-92" },
      ],
      [
        "Radiallager D",
        "Lager D sitzt zum Zentralstück hin. Lass den vormontierten Halter zusammengebaut.",
        { 385: "z14" },
      ],
    ],
  },
  swash: {
    view: [0.86, -0.3],
    stages: [
      [
        "Oberes Lager",
        "Das obere Lager sitzt im Aussenring. Die Taumelscheibe wird vormontiert geliefert. Lass sie beim Aufbau zusammen.",
        { 452: "y-25" },
      ],
      [
        "Unteres Lager",
        "Das zweite Lager sitzt direkt unter dem ersten im Aussenring.",
        { 451: "y-34" },
      ],
      [
        "Unterhülse",
        "Die Unterhülse führt durch beide Lager. Ihr Aussengewinde zeigt nach oben.",
        { 462: "y-59" },
      ],
      [
        "Innenring",
        "Der obere Innenring ist mit der Unterhülse verschraubt. Im Schnitt siehst du, wie die Gewinde ineinandergreifen.",
        { "460 461": "y26" },
      ],
      [
        "Spezialwerkzeug",
        "Nur zum Lagerwechsel löst du die Verbindung zwischen Innenring und Unterhülse. Zum Lösen und Wiederanziehen brauchst du das Spezialwerkzeug TR731-518.",
        { "460 461": "y5" },
      ],
    ],
  },
  spindle: {
    view: [1.12, 0.42],
    stages: [
      [
        "Dämpfung",
        "Auf jeder Seite des Heckwellenkopfs sitzt ein Dämpfer. Die Ansicht zeigt die Lage im vormontierten Bauteil.",
        { 525: "z-14", 526: "z14" },
      ],
      [
        "Hülsen",
        "Die beiden Hülsen sitzen auf einer Achse in der Dämpfung. Prüfe den Sitz der Scheiben auf beiden Seiten.",
        { 527: "z-29", 528: "z29" },
      ],
      [
        "Heckblattlagerwelle",
        "Die Welle verläuft quer durch den Kopf. Beim neuen Bausatz bleibt die Einheit zusammengebaut.",
        { 529: "z78" },
      ],
    ],
  },
  tailGrip: {
    view: [-1.36, 0.12],
    focus: [70.75, -73.75, 975.35, 44],
    stages: [
      [
        "Drucklager B",
        "Beide Laufrillen zeigen zu den Kugeln. Die offene Käfigseite zeigt zum Heckrotorblatt (4,0 mm), die Scheibe mit der grösseren Bohrung (4,2 mm) zum Zentralstück.",
        { 533: "z36" },
      ],
      [
        "Passscheibe C",
        "Die dünne Scheibe sitzt zwischen Drucklager und äusserem Lager.",
        { 534: "z46" },
      ],
      [
        "Radiallager A",
        "Die Radiallager sitzen auf den beiden Seiten des Blatthalters. Der Halter bleibt vormontiert.",
        { 531: "z-12", 535: "z54" },
      ],
    ],
  },
  tail: {
    view: [1.12, 0.35], focus: [70.75,-73.75,958.5,214],
    stages: [
      [
        "Heckblatthalter",
        "Beide vormontierten Halter sitzen auf der Heckblattlagerwelle. Die Drucklager bleiben beim neuen Bausatz eingebaut.",
        { "530-535": "z25", "536-541": "z-25" },
      ],
      [
        "Scheiben",
        "Schiebe auf jeder Seite eine Scheibe zwischen Lager und Stoppmutter.",
        { 542: "z-55", 543: "z55" },
      ],
      [
        "Erste Stoppmutter",
        "Setze die erste M3-Stoppmutter mit dem 5,5-mm-Steckschlüssel an. Drehe sie nur wenige Gewindegänge auf. Lass den Schlüssel auf der Mutter.",
        { 544: "N65" },
      ],
      [
        "Zweite Stoppmutter",
        "Setze die zweite M3-Stoppmutter mit dem zweiten Steckschlüssel von der Gegenseite an. Ziehe noch keine der beiden Muttern fest.",
        { 545: "N65" },
      ],
      [
        "Beide Stoppmuttern festziehen",
        "Die Heckblattlagerwelle kann sich in den Dämpfern mitdrehen. Halte beide Schlüssel angesetzt und ziehe die Muttern gegeneinander fest. Ziehe die Schlüssel anschliessend gerade ab.",
        {},
      ],
    ],
  },
  tailFit: {
    view: [-0.64, 0.38],
    focus: [17, -73.75, 993.5, 62],
    views: [
      [-0.64, 0.38],
      [-0.52, 0.62],
      [-0.29, 0.68],
      [0.08, 0.04],
    ],
    stages: [
      [
        "Passscheibe A anlegen",
        "Lege die Passscheibe A an die linke Stirnfläche des Riemenrads. Sie sitzt später zwischen Riemenrad und Gehäuselager.",
        { 559: "x-13" },
      ],
      [
        "Riemenrad einsetzen",
        "Schiebe das Riemenrad mit der Passscheibe zwischen die Gehäuseseiten. Halte die Scheibe mittig vor der Bohrung.",
        { "558-561": "z35" },
      ],
      [
        "Heckwelle einführen",
        "Halte den Heckhebel zur Seite. Führe die Heckwelle mit dem Pitchschieber durch das erste Gehäuselager ins Riemenrad. Lass noch Platz zum Einfädeln des Hebels.",
        { "524-557": "x42" },
      ],
      [
        "Heckhebel einfädeln",
        "Schwenke den Heckhebel ein und schiebe die Welle weiter durch die Passscheibe ins zweite Lager. Beide Schraubenköpfe müssen oben und unten in die Ringnut des Pitchschiebers greifen. Prüfe den Stellring und richte erst dann die Querbohrungen für den Stift auf Seite 22 aus.",
        {},
      ],
    ],
  },
  slider: {
    view: [-0.52, 0.3],
    stages: [
      [
        "Vorderes Lager",
        "Das vordere Radiallager sitzt auf der Seite der Schiebehülse. Die gegenüberliegende Seite bleibt für die Distanzhülse offen.",
        { 548: "x-16" },
      ],
      [
        "Distanzhülse",
        "Die Distanzhülse kommt von der offenen Seite in den Lagerring und liegt am vorderen Lager an.",
        { 549: "x14" },
      ],
      [
        "Hinteres Lager",
        "Das hintere Lager folgt von derselben Seite. Die Distanzhülse sitzt jetzt zwischen den beiden Lagern.",
        { 550: "x25" },
      ],
      [
        "Schiebehülse",
        "Die Schiebehülse gleitet mit dem Linksgewinde voraus durch das vordere Lager, die Distanzhülse und das hintere Lager.",
        { 547: "x-43" },
      ],
      [
        "Schieberplatte",
        "Die Schieberplatte sitzt auf dem Linksgewinde der goldenen Schiebehülse.",
        { 551: "x38" },
      ],
      [
        "Kunststoffanlenkungen",
        "Die beiden Kugelpfannen sitzen spiegelbildlich an der Schieberplatte.",
        { "552 554": "x20" },
      ],
      [
        "Gelenkstifte",
        "Die beiden Stifte verbinden die Kugelpfannen mit der Schieberplatte.",
        { 553: "z-18", 555: "z18" },
      ],
      [
        "C-Clips",
        "Die C-Clips sitzen in den Nuten der Stifte und sichern sie gegen Herausrutschen.",
        { 556: "y10", 557: "y-10" },
      ],
    ],
  },
  motor: {
    fixedFrame: true,
    view: [0.66, 0.55],
    stages: [
      [
        "Stützlager B",
        "Prüfe den Sitz des Stützlagers im unteren Motorträger.",
        { 116: "y18" },
      ],
      [
        "Stützplatten",
        "Die beiden Seitenplatten verbinden die Träger. Die Schrauben folgen im nächsten Teil.",
        { 114: "y25", 117: "x18", 118: "x-18" },
      ],
    ],
  },
  tube: {
    view: [0.73, 0.32],
    stages: [
      [
        "Innere Lager",
        "Je ein Lager liegt tiefer in den beiden Enden des Lagerrohrs. Das Rohr bleibt vormontiert.",
        { 95: "y19", 98: "y-19" },
      ],
      [
        "Äussere Lager",
        "Die beiden äusseren Lager sitzen an den Rohrenden. An den Lagern ist keine Schraubensicherung nötig.",
        { 96: "y25", 97: "y-25" },
      ],
    ],
  },
  block: {
    view: [0.69, 0.56],
    stages: [
      [
        "Stützlager A",
        "Das Lager sitzt im dritten Lagerbock. Der Lagerbock wird erst auf Seite 52 endgültig gesichert.",
        { 132: "y19" },
      ],
    ],
  },

  fin: {
    view: [-0.82, 0.62],
    stages: [
      [
        "Aluplatten ausrichten",
        "Lege beide Aluplatten mit der gekrümmten Seite zum Heckrohr an. Achte darauf, dass sie gleichmässig am Rohr anliegen. Die flache Seite zeigt jeweils nach aussen.",
        {
          581: "x-25",
          583: "x25",
        },
      ],
      [
        "Finne anlegen",
        "Lege die Finne aussen auf die flache Seite der Platte. Beide Bohrungen müssen fluchten.",
        {
          582: "x-51",
        },
      ],
      [
        "A · Finnenseite",
        "Die längeren Schrauben A gehen durch Finne und Aluplatte ins Heckgehäuse.",
        {
          "586 587": "s76",
        },
      ],
      [
        "B · Gegenseite",
        "Die kurzen Schrauben B gehen durch die zweite Aluplatte. Prüfe den bündigen Sitz beider Platten.",
        {
          "584 585": "s18",
        },
      ],
    ],
    focus: [20, -77, 916, 184],
    views: [
      [0.36, 1.12],
      [-0.89, 0.38],
      [-0.92, 0.31],
      [2.53, 0.55],
    ],
  },
  escPlate: {
    view: [0.61, 0.66],
    stages: [
      [
        "Reglerplatte auflegen",
        "Richte alle vier Senkungen über den beiden Distanzen aus.",
        {
          53: [0, 25, -5.32],
        },
      ],
      [
        "Vier Senkschrauben",
        "Setze die vier Senkschrauben A von oben ein und sichere sie mit Loctite 243.",
        {
          "49-52": "s48",
        },
      ],
    ],
  },
  gyro: {
    view: [0.66, 0.62],
    stages: [
      [
        "Kreiselplatte auflegen",
        "Lege die Platte auf beide Abstandshalter.",
        {
          62: "y23",
        },
      ],
      [
        "Vier Schrauben A",
        "Schraube die Platte von oben an beiden Abstandshaltern fest.",
        {
          "65-68": "s45",
        },
      ],
    ],
  },
  springPreload: {
    view: [1.03, .19], focus: [20,-55,-24,510],
    stages: [
      ["Zugang am Rahmen", "Suche die markierte Bohrung in der Seitenplatte. Führe hier den 2,5-mm-Inbusschlüssel gerade ein.", {}],
      ["Madenschraube I", "Der Schnitt zeigt den Zugang zur Madenschraube I. Setze den Schlüssel vollständig in den Innensechskant ein.", {}],
      ["Vier volle Umdrehungen", "Erst wenn beide Heckrohrklemmen fest sind und die Feder wie auf Seite 30 bündig steht, drehe die Madenschraube I vom Schlüssel aus gesehen vier volle Umdrehungen im Uhrzeigersinn.", {}],
    ],
  },
  boomTension: {
    view: [-1.4, .36], focus: [20,-83,142,158],
    stages: [
      ["Beide Klemmschrauben lösen", "Löse die beiden schrägen Schrauben A an den Heckrohrklemmen im Rahmen, bis sich das Rohr verschieben lässt.", {}],
      ["Heckrohr zurückziehen", "Ziehe das Heckrohr kräftig und gleichmässig nach hinten, bis der Riemen gespannt ist. Halte das Rohr in dieser Position.", {}],
      ["Drehrichtung prüfen", "Drehe den Hauptrotor stromlos von Hand von oben gesehen im Uhrzeigersinn. Von der Nabenseite muss der Heckrotor gegen den Uhrzeigersinn drehen. Bei falschem Lauf zuerst die Riemenführung korrigieren.", {}],
      ["Beide Klemmschrauben sichern", "Halte den Zug am Heckrohr aufrecht. Sichere beide Klemmschrauben A mit Loctite 243 und ziehe sie fest. Lass das Rohr erst los, wenn beide Klemmen halten.", {}],
    ],
  },
  boomClamps: {
    view: [0.65, 0.65],
    stages: [
      [
        "Versteifungsplatte auflegen",
        "Die Platte verbindet die Querstrebe und beide Heckrohrklemmen.",
        {
          "69-71": "y24",
        },
      ],
      [
        "Schrauben B",
        "Befestige die Platte mit den beiden Schrauben B an der Querstrebe.",
        {
          "75 76": "s46",
        },
      ],
      [
        "Schrauben A",
        "Befestige die Platte mit den vier Schrauben A an den beiden Heckrohrklemmen.",
        {
          "77-80": "s46",
        },
      ],
    ],
  },
  escFrame: {
    guidedFrame: true, fixedFrame: true,
    frontMount: [56, 57, 58],
    view: [-.92, .38],
    views: [[-.83,.42,-155,305],[-1.1,.31,-155,305],[-.85,.4,-162,280],[-1.09,.34,-162,280],[.91,-.24,-115,245],[-1.09,.32,-115,280]],
    stages: [
      ["Reglereinheit", "Setze die montierte Reglerplatte mit den Querstreben innen an.", {"47-53":"x62"}],
      ["Reglerplatte befestigen", "Trage Loctite 243 auf das Gewinde auf und drehe die Schrauben einzeln ein.", {"59 60":"s52"}],
      ["Rahmendistanz", "Setze das Distanzstück zwischen den beiden Querstreben der Reglerplatte an.", {54:"x48"}],
      ["Distanzstück sichern", "Gib Loctite 243 auf das Gewinde und verschraube das Distanzstück von aussen.", {61:"s52"}],
      ["Querstrebe am Haubenhalter", "Setze die Querstrebe innen an der Bohrung für den vorderen Haubenhalter an.", {55:"x48"}],
      ["Haubenhalter vorne", "Gib Loctite 243 auf das freie Gewinde der Madenschraube. Schraube den Haubenhalter von aussen in die Querstrebe.", {"56-58":"x-40"}],
    ],
  },
  joinLeft: {
    guidedFrame: true, fixedFrame: true,
    view: [-1.01, .32],
    views: [[.95, .32, 81, 245], [-1.07, 0.32, 86, 270], [-1.07, 0.32, 86, 270], [-0.86, 0.45, 114, 320], [-1.1, 0.32, 114, 320], [.91, -.34, 78, 236], [-1.1, 0.32, 78, 288], [-0.83, 0.45, 112, 320], [-1.1, 0.32, 117, 320]],
    stages: [
      ["Obere Querstrebe",
        "Setze die obere Sechskantstrebe von innen an die oberste Bohrung neben dem Nickservo. Halte sie in Position.",
        { "81": "x58" }],
      ["Haubenhalter hinten",
        "Lege das CFK-Plättchen mit dem vormontierten hinteren Haubenhalter von aussen an. Richte die obere Bohrung auf die Sechskantstrebe aus.",
        { "82-85": "x-43" }],
      ["Haubenhalter befestigen",
        "Trage Loctite 243 auf Schraube B auf. Führe sie von aussen durch das CFK-Plättchen und ziehe sie in der Sechskantstrebe fest.",
        { "86": "s54" }],
      ["FBL-Platte einsetzen",
        "Setze die Baugruppe von innen an die Seitenplatte. Richte die Bohrungen aus.",
        { "62-68": "x68" }],
      ["FBL-Platte sichern",
        "Trage Loctite 243 auf das Gewinde auf und drehe die Schrauben einzeln ein.",
        { "87 88": "s54" }],
      ["Riemenspanner einsetzen",
        "Setze die Baugruppe von innen an die Seitenplatte. Richte die Bohrungen aus.",
        { "8-28": "x65" }],
      ["Riemenspanner befestigen",
        "Trage Loctite 243 auf das Gewinde auf und drehe die Schrauben einzeln ein.",
        { "36 37": "s54" }],
      ["Heckrohrklemmung einsetzen",
        "Setze die Baugruppe von innen an die Seitenplatte. Richte die Bohrungen aus.",
        { "69-80": "x70" }],
      ["Heckrohrklemmung sichern",
        "Trage Loctite 243 auf das Gewinde auf und drehe die Schrauben einzeln ein.",
        { "93 90 92 89 91": "s54" }],
    ],
  },
  pinion: {
    fixedFrame: true,
    view: [0.8, -0.38],
    stages: [
      [
        "Ritzel durch das Lager",
        "Führe das Ritzel von oben in das Stützlager. Die Welle tritt unten aus.",
        {
          "123-125": "y55",
        },
      ],
      [
        "Ritzelmutter von unten",
        "Trage Loctite 243 dünn auf die Ritzelwelle auf. Schraube die Mutter von unten auf. Nach dem Motoreinbau leicht nachziehen.",
        {
          126: "n-24",
        },
      ],
    ],
  },
  motorFit: {
    warning: "Wicklungen schützen! M4 × 10 mm ragt beim Originalträger 6 mm in den Motor. Prüfe vor dem Einschrauben die verfügbare Tiefe am Motor und den tatsächlichen Überstand am Träger. Bei unklarer Länge nicht montieren.",
    focus: [20, -9, -73, 334],
    view: [0.65, -0.42],
    stages: [
      [
        "Motor aufsetzen",
        "Prüfe die Motorwelle (Ø 6 mm, mindestens 15 mm lang). Führe sie von oben ins Ritzel. Richte den Kabelausgang nach rechts und die Abflachung zur Madenschraube aus.",
        {
          127: "y70",
        },
      ],
      [
        "A · Motor befestigen",
        "Die beiden Motorschrauben A sind nicht im Bausatz enthalten. Wähle passend zum Motor M4 × 8 oder M4 × 10 mm. Setze beide von unten ein. Sie dürfen die Wicklungen nicht berühren.",
        {
          "128 129": "s31",
        },
      ],
      [
        "B · Madenschraube",
        "Richte die Madenschraube auf die Abflachung der Motorwelle aus. Sichere das Gewinde mit Loctite 243.",
        {
          130: "s24",
        },
      ],
      [
        "Ritzelmutter nachziehen",
        "Ziehe die Ritzelmutter leicht nach. Für das Zahnflankenspiel wird später der gesamte Motorträger verschoben. Ziehe seine seitlichen Befestigungsschrauben erst auf Seite 56 fest.",
        {
          126: "tighten",
        },
      ],
    ],
    views: [
      [0.65, 0.25],
      [0.65, -0.8],
      [0.2, -0.25],
      [0.69, -0.69],
    ],
  },
  driveFrame: {
    guidedFrame: true, fixedFrame: true,
    view: [-1.01, .32],
    washers: {144:142,145:143,146:140,147:141,150:139,151:138},
    views: [[-0.88, 0.45, 8, 288], [-1.1, 0.32, 8, 288], [-0.85, -1.07, 44, 288], [-0.84, 0.45, -68, 288], [-1.01, 0.32, -56, 288], [-1.1, 0.32, -71, 288], [-1.1, 0.32, -32, 288], [-1.1, 0.32, -72, 288], [-0.86, 0.45, 0, 288], [-1.1, 0.32, 0, 288]],
    stages: [
      ["Servorahmen einsetzen",
        "Setze die Baugruppe von innen an die Seitenplatte. Richte die Bohrungen aus.",
        { "94-113": "x78" }],
      ["Servorahmen befestigen",
        "Trage Loctite 243 auf das Gewinde auf und drehe die Schrauben einzeln ein.",
        { "134-137": "s54" }],
      ["Versteifungsplatte sichern",
        "Trage Loctite 243 auf das Gewinde auf und drehe die Schrauben einzeln ein.",
        { "152 153": "s35" }],
      ["Motorträger einsetzen",
        "Setze die Baugruppe von innen an die Seitenplatte. Richte die Bohrungen aus.",
        { "114-130": "x86" }],
      ["Motorstütze anlegen",
        "Lege die Motorstütze aussen an. Richte die vier Bohrungen am Motorträger und am Servorahmen aus.",
        { "133": "x-42" }],
      ["Motorstütze am Motorträger",
        "Schiebe die Unterlegscheibe auf, trage Loctite 243 auf das freie Gewinde auf und drehe die Schraube nur leicht ein. Wiederhole das an der zweiten Schraube. Der Motorträger muss verschiebbar bleiben. Ziehe beide erst nach dem Einstellen des Zahnflankenspiels auf Seite 56 fest.",
        { "151 150": "s54" }],
      ["Motorstütze am Servorahmen",
        "Trage Loctite 243 auf das Gewinde auf und drehe die Schrauben einzeln ein.",
        { "148 149": "s54" }],
      ["Unterer Stützlagerbock",
        "Schiebe die Unterlegscheibe auf, trage Loctite 243 auf das freie Gewinde auf und drehe die Schraube nur leicht ein. Wiederhole das an der zweiten Schraube. Der Motorträger muss verschiebbar bleiben. Ziehe beide erst nach dem Einstellen des Zahnflankenspiels auf Seite 56 fest.",
        { "146 147": "s54" }],
      ["Dritten Lagerbock einsetzen",
        "Setze die Baugruppe von innen an die Seitenplatte. Richte die Bohrungen aus.",
        { "131 132": "x66" }],
      ["Lagerbock lose ansetzen",
        "Schiebe je eine Unterlegscheibe auf die Schrauben. Setze beide nur lose ein. Erst auf Seite 52 mit Loctite 243 sichern und festziehen.",
        { "144 145": "s54" }],
    ],
  },
  railRight: {
    view: [0.87, 0.28],
    stages: [
      [
        "Schiene innen anlegen",
        "Führung nach oben ausrichten. Setze die Schiene von der Innenseite an.",
        {
          182: "x-66",
        },
      ],
      [
        "A · sechs Schrauben",
        "Alle sechs M3 × 6 mm greifen von aussen in die Führungsschiene.",
        {
          "183-188": "s56",
        },
      ],
    ],
  },
  tailBracket: {
    hornBolt: 173,
    view: [0.95, 0.28],
    stages: [
      [
        "Heckservoträger",
        "Setze den Heckservoträger innen an der Rahmenplatte an.",
        {
          160: "x-40",
        },
      ],
      [
        "Halter befestigen",
        "Schiebe auf jede Schraube eine Distanzscheibe. Trage Loctite 243 auf die Gewinde auf und setze beide Schrauben mit den Scheiben von aussen ein.",
        {
          "189 190": "x28",
          "191 192": "s28",
        },
      ],
      [
        "Heckservo einsetzen",
        "Schiebe das Heckservo von innen an den schrägen Träger. Der Abtrieb zeigt zur Rahmenmitte. Richte die vier Montagelöcher aus.",
        { "161 601": "x-35" },
      ],
      [
        "Servoscheiben einsetzen",
        "Der zylindrische Absatz an der Unterseite der Scheibe zentriert das Servo in der Montagelasche. Passt der Absatz nicht in die Bohrung, verwende die ungeführte Scheibe ohne Absatz.",
        { "162-165": "x-43" },
      ],
      [
        "Drei kurze Schrauben",
        "Setze die drei kurzen Schrauben durch die Scheiben ein. Der vierte Platz bleibt für die lange Schraube mit Stoppmutter frei.",
        { "166-168": "s59" },
      ],
      [
        "Heckservo · Stoppmutter",
        "Setze die lange Schraube von innen ein und die M2,5-Stoppmutter von aussen auf. Kein Loctite an dieser Verbindung.",
        { 169: "s59", 181: "N35" },
      ],
      ...hornStages("170-172", "x-21", 173),
    ],
    focus: [40, -118, 100, 208],
    views: [
      [0.95, 0.28],
      [0.95, 0.28],
      [-1.03, 0.26],
      [-1.03, 0.26],
      [-1.03, 0.26],
      [-1.03, 0.26],
      [-1.03, 0.26],
    ],
  },
  braceFix: {
    guidedFrame: true, fixedFrame: true,
    view: [.92, -.22],
    views: [-230,-141,-50,50,161].map(z => [.78, -.24, z, 245]),
    stages: Array.from({length: 5}, (_,i) => [
      "Querverbinder " + (i+1),
      "Halte den Querverbinder innen an die markierte Bohrung. Drehe von aussen eine M3 × 8 mm ohne Loctite ein. Sie hält den Querverbinder beim Schliessen des Rahmens in Position.",
      { [154+i]: "x58", [265+i]: "b43" },
    ]),
  },
  closeFrame: {
    guidedFrame: true, fixedFrame: true,
    view: [1.01, .32],
    frontMount: [225, 227, 226],
    washers: {217:216,218:215,219:205,220:206,221:207,222:208},
    views: [[1.02, 0.32, -8, 530], [1.02, 0.32, -120, 320], [1.1, 0.32, -150, 320], [1.01, 0.32, -56, 288], [1.1, 0.32, -71, 288], [1.1, 0.32, -32, 288], [1.1, 0.32, -72, 288], [1.1, 0.32, 0, 288], [1.1, 0.32, 10, 288], [1.07, 0.32, 86, 320], [1.1, 0.32, 86, 320], [1.1, 0.32, 114, 320], [1.1, 0.32, 78, 288], [1.1, 0.32, 117, 320]],
    stages: [
      ["Rahmenhälften verbinden",
        "Führe die komplette zweite Platte mit Schiene und Verriegelung an die Querstreben.",
        { "159-192 601": "x85" }],
      ["Haubenhalter vorne",
        "Gib Loctite 243 auf das freie Gewinde der Madenschraube. Schraube den Haubenhalter von aussen in die Querstrebe.",
        { "225-227": "x46" }],
      ["Reglerplatte und Querstrebe",
        "Trage Loctite 243 auf das Gewinde auf und drehe die Schrauben einzeln ein.",
        { "212-214": "s54" }],
      ["Motorstütze anlegen",
        "Lege die Motorstütze aussen an. Richte die vier Bohrungen am Motorträger und am Servorahmen aus.",
        { "204": "x42" }],
      ["Motorstütze am Motorträger",
        "Schiebe die Unterlegscheibe auf, trage Loctite 243 auf das freie Gewinde auf und drehe die Schraube nur leicht ein. Wiederhole das an der zweiten Schraube. Der Motorträger muss verschiebbar bleiben. Ziehe beide erst nach dem Einstellen des Zahnflankenspiels auf Seite 56 fest.",
        { "221 222": "s54" }],
      ["Motorstütze am Servorahmen",
        "Trage Loctite 243 auf das Gewinde auf und drehe die Schrauben einzeln ein.",
        { "224 223": "s54" }],
      ["Unterer Stützlagerbock",
        "Schiebe die Unterlegscheibe auf, trage Loctite 243 auf das freie Gewinde auf und drehe die Schraube nur leicht ein. Wiederhole das an der zweiten Schraube. Der Motorträger muss verschiebbar bleiben. Ziehe beide erst nach dem Einstellen des Zahnflankenspiels auf Seite 56 fest.",
        { "217 218": "s54" }],
      ["Lagerbock lose ansetzen",
        "Schiebe je eine Unterlegscheibe auf die Schrauben. Setze beide nur lose ein. Erst auf Seite 52 mit Loctite 243 sichern und festziehen.",
        { "220 219": "s54" }],
      ["Servorahmen befestigen",
        "Trage Loctite 243 auf das Gewinde auf und drehe die Schrauben einzeln ein.",
        { "193-196": "s54" }],
      ["Haubenhalter hinten",
        "Lege das CFK-Plättchen mit dem vormontierten hinteren Haubenhalter von aussen an. Richte die obere Bohrung auf die Sechskantstrebe aus.",
        { "228-231": "x43" }],
      ["Haubenhalter befestigen",
        "Trage Loctite 243 auf Schraube B auf. Führe sie von aussen durch das CFK-Plättchen und ziehe sie in der Sechskantstrebe fest.",
        { "209": "s54" }],
      ["FBL-Platte sichern",
        "Trage Loctite 243 auf das Gewinde auf und drehe die Schrauben einzeln ein.",
        { "211 210": "s54" }],
      ["Riemenspanner befestigen",
        "Trage Loctite 243 auf das Gewinde auf und drehe die Schrauben einzeln ein.",
        { "199 198": "s54" }],
      ["Heckrohrklemmung sichern",
        "Trage Loctite 243 auf das Gewinde auf und drehe die Schrauben einzeln ein.",
        { "197 200-203": "s54" }],
    ],
  },
  lower43: {
    view: [0.85, 0.25],
    stages: [
      [
        "Distanzstücke einsetzen",
        "Setze die fünf Distanzstücke von aussen in die untere Seitenplatte ein. Der Bund bleibt aussen.",
        {
          "235-239": "x45",
        },
      ],
      [
        "Hülsen aufschieben",
        "Schiebe die fünf Kunststoffhülsen von der Innenseite auf die Distanzstücke. Sie liegen später zwischen den Rahmenplatten.",
        {
          "240-244": "x-40",
        },
      ],
      [
        "Unterrahmen ansetzen",
        "Führe die Platte mit allen fünf Distanzstücken und Hülsen an den fertigen Oberrahmen.",
        {
          "232 235-239 240-244": "x94",
        },
      ],
      [
        "Kufenhalter anlegen",
        "Richte beide Kufenhalter innen an der Unterkante der Platte aus.",
        {
          "233 234": "x-42",
        },
      ],
    ],
  },
  lower44: {
    view: [-0.85, 0.25],
    stages: [
      ["Provisorische Schrauben entfernen", "Die erste untere Rahmenplatte hält die Querverbinder jetzt fest. Drehe auf der Gegenseite alle fünf provisorischen Schrauben von Seite 41 heraus. Lege sie für die Befestigung der zweiten unteren Rahmenplatte bereit.", { "265-269": "b38" }],
      [
        "Distanzstücke einsetzen",
        "Setze die fünf Distanzstücke von aussen in die untere Seitenplatte ein. Der Bund bleibt aussen.",
        {
          "254 256-259": "x-45",
        },
      ],
      [
        "Hülsen aufschieben",
        "Schiebe die fünf Kunststoffhülsen von der Innenseite auf die Distanzstücke. Sie liegen später zwischen den Rahmenplatten.",
        {
          "260-264": "x40",
        },
      ],
      [
        "Unterrahmen ansetzen",
        "Führe die Platte mit allen fünf Distanzstücken und Hülsen an den fertigen Oberrahmen.",
        {
          "255 254 256-259 260-264": "x-94",
        },
      ],
    ],
  },
  skids: {
    view: [0.9, -0.34],
    stages: [
      [
        "Kufenbügel anlegen",
        "Richte beide Bügel unter den bereits montierten Kufenhaltern aus.",
        {
          "274 277": "y-54",
        },
      ],
      [
        "B · von unten",
        "Setze die vier Schrauben B durch die Kufenbügel in die Halter ein.",
        {
          "275 276 278 279": "s92",
        },
      ],
    ],
  },
  skidTubes: {
    view: [0.88, 0.37],
    stages: [
      [
        "Kufenrohre einschieben",
        "Schiebe beide Rohre durch die Bügel. Richte die vorgebohrten Löcher aus.",
        {
          "280 281 286-289": [0, 16, -267],
        },
      ],
      [
        "A · Madenschrauben",
        "Drehe die vier Madenschrauben A ohne Loctite in die ausgerichteten Löcher ein.",
        {
          "282-285": "s39",
        },
      ],
    ],
  },
  mainGear: {
    view: [0.92, 0.18],
    focus: [20, -73, 0, 288],
    warning: "Niemals die äusseren Schrauben lösen! Ober- und Unterhälfte des Hauptzahnrads müssen immer verschraubt bleiben.",
    stages: [
      ["Zahnrad als Einheit", "Die beiden Zahnreihen bilden zusammen die Pfeilverzahnung. Der äussere Schraubenkreis hält sie zusammen. Die gesamte Einheit bleibt auch in der Explosionsansicht geschlossen.", {"325 335": "x0"}],
      ["Nabe mit Freilauf", "Die Nabe sitzt von unten im Hauptzahnrad. Ihr Flansch liegt an der Unterseite an. Den inneren Aufbau zeigt die separate Ansicht «Freilauf».", {"318-324": "y-40"}],
      ["Oberer Adapterring", "Der Adapterring liegt oben auf dem Hauptzahnrad. Seine acht Bohrungen fluchten mit den Gewinden der Nabe.", {"326": "y26"}],
      ["Innere Schrauben A", "Nur diese acht Schrauben verbinden den Adapterring mit der Nabe. Beim Sichern jeweils eine Schraube lösen, Loctite 243 auftragen und über Kreuz fortfahren.", {"327 334 329 332 328 333 330 331": "s56"}],
      ["Passscheiben A", "Zum Vergleich mit Seite 50 sind die beiden dünnen Scheiben mit dargestellt. Eine liegt oben auf dem Lager, die andere unter dem unteren Lager.", {"344": "y74", "345": "y-59"}],
      ["Kunststoffscheibe B", "Die dickere Kunststoffscheibe liegt unter der unteren Passscheibe A, zum Riemenrad hin. Die Montage der Scheiben folgt auf Seite 50.", {"346": "y-78"}],
    ],
  },
  freewheel: {
    view: [0.72, 0.29],
    focus: [20, -55, 0, 200],
    stages: [
      ["Oberer Deckel", "Nur zum Lagerwechsel den oberen Lagerhalter mit dem Spezialwerkzeug TR731-518 abschrauben. Das Kugellager sitzt im Deckel. Die äusseren Schrauben bleiben unberührt.", {"321": "y60"}],
      ["Oberes Kugellager", "Das obere Kugellager führt die Freilaufhülse im Deckel.", {"322": "y16"}],
      ["Freilauflager", "Das Freilauflager sitzt mittig in der Aussenhülse. Es sperrt in einer Richtung und läuft in der anderen frei. Das Lager ist vorgefettet. Kein zusätzliches Fett auftragen.", {"320": "y42"}],
      ["Äussere Lagerhülse", "Die Aussenhülse umschliesst das Freilauflager und sitzt in der Nabe. Sie ist hier zur Übersicht separat dargestellt.", {"319": "y20"}],
      ["Unterer Lagerhalter", "Der zweite Lagerhalter sitzt an der Unterseite der Nabe. Die Ansicht zeigt ihn mit dem unteren Kugellager. Für die normale Montage bleibt er eingebaut.", {"323": "y-20"}],
      ["Unteres Kugellager", "Das untere Kugellager führt die Hülse von unten.", {"324": "y-16"}],
      ["Freilaufnabe", "Die Freilaufnabe trägt beide Lagerhalter. Mit «Schnitt» siehst du den Lagersitz. Zum Verschrauben des oberen Deckels brauchst du wieder TR731-518.", {"318": "x0"}],
    ],
  },
  pulley: {
    warning: "Ziehe alle acht Senkschrauben mit Gefühl an. Nicht zu fest anziehen!",
    view: [0.68, 0.69],
    stages: [
      [
        "Flansche ausrichten",
        "Lege beide Flanschringe auf das Riemenrad. Die vier Bohrungen jeder Seite sind gegeneinander versetzt. Alle acht Schrauben bleiben zunächst draussen.",
        {
          348: "y17",
          349: "y-17",
        },
      ],
      [
        "Oben · vier Senkschrauben",
        "Trage Loctite 243 auf und setze die vier oberen Senkschrauben einzeln ein. Bereits eingesetzte Schrauben vorher einzeln von Hand lösen.",
        {
          "350-353": "s39",
        },
      ],
      [
        "Unten · vier Senkschrauben",
        "Setze die vier unteren Senkschrauben mit Loctite 243 einzeln ein. Prüfe den bündigen Sitz beider Flansche.",
        {
          "354-357": "s39",
        },
      ],
    ],
    views: [
      [0.32, 0.38],
      [0.32, 0.86],
      [0.32, -0.86],
    ],
  },
  adapter: {
    view: [0.75, 0.54],
    views: [[0.75, 0.54], [0.75, -0.68]],
    stages: [
      [
        "Adapter von oben einsetzen",
        "Setze den Adapter von oben in das Riemenrad ein. Richte die vier Bohrungen aufeinander aus.",
        {
          358: "y38",
        },
      ],
      [
        "Vier Befestigungspunkte",
        "Setze die vier Schrauben A von unten ein.",
        {
          "359-362": "s57",
        },
      ],
    ],
  },
  stack: {
    view: [0.8, -0.28],
    fixedFrame: true,
    stages: [
      [
        "Erste Scheibe A aufschieben",
        "Stelle die Freilaufhülse auf den breiten Absatz. Schiebe die erste dünne Scheibe A bis zum Absatz auf. Die Hülse zentriert beim Zusammenbau alle Teile.",
        { "344": "y-53" },
      ],
      [
        "Hauptzahnrad aufschieben",
        "Schiebe das vormontierte Hauptzahnrad auf die Hülse, bis das Lager auf der ersten Scheibe A aufliegt.",
        { "318-343": "y-55" },
      ],
      [
        "Zweite Scheibe A aufschieben",
        "Schiebe die zweite dünne Scheibe A auf die Hülse, bis sie am Lager anliegt.",
        { "345": "y-35" },
      ],
      [
        "Kunststoffscheibe B aufschieben",
        "Schiebe die dickere Kunststoffscheibe B direkt auf die zweite Scheibe A.",
        { "346": "y-31" },
      ],
      [
        "Riemenrad aufsetzen",
        "Setze das Riemenrad mit dem montierten Adapter auf die Hülse. Die Kunststoffscheibe B liegt jetzt zwischen der zweiten Scheibe A und dem Riemenrad.",
        { "347-362": "y-34" },
      ],
    ],
  },
  mainshaft: {
    focus: [20, -45, 0, 320],
    view: [1.12, 0.31],
    stages: [
      [
        "Riemen über dem Lagerbock vorbereiten",
        "Lege die Riemenschlaufe über den dritten Lagerbock. Drehe den orange markierten Strang auf der Einschubseite so, dass die Zähne nach oben zeigen. Drücke ihn dann nach unten. Der blaue Strang bleibt auf der gegenüberliegenden Seite.",
        {},
      ],
      [
        "Antrieb seitlich einsetzen",
        "Halte den orange markierten Strang unten und schiebe den Antrieb seitlich über den dritten Lagerbock. Führe den Riemen über den unteren Rand des Riemenrads und lege ihn rundum auf die Verzahnung.",
        {
          "318-363": "x162",
        },
      ],
      [
        "Scheibe E auflegen",
        "Lege die auf Seite 16 zurückgelegte Scheibe E auf das obere Lager.",
        {
          491: "y39",
        },
      ],
      [
        "Vollständigen Kopf einsetzen",
        "Führe die Hauptwelle mit dem ganzen Kopf von oben durch Lager und Antrieb. Mit Schnitt siehst du den Sitz im Rahmen.",
        {
          "366-490": "y175",
        },
      ],
    ],
  },
};
function sequence(row) {
  return assemblies[row[4]];
}

function assemblyWarning(r) {
  if (r[4] === "idler")
    return "Schraube A nicht zu fest anziehen! Bei Neumontage nur so weit anziehen, bis kein Spiel mehr spürbar ist. Dann mit der M3-Stoppmutter H kontern.";
  return sequence(r)?.warning;
}
