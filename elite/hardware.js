// Elite manual 1.0.1. Each entry follows the corresponding exploded stage.
// Dimensions are ID × OD × width (mm), unless marked otherwise. CAD values
// describe the supplied geometry and are not replacement part specifications.
// CAD race dimensions in mm, from rotor centre to blade. The two assemblies
// point in opposite world Z directions. Rim radii are only for leader placement.
const thrustRaces = {
  grip: {
    part: 386,
    towardCentre: 1,
    offset: 2.3,
    bore: 10.2,
    bladeBore: 10,
    rimRadii: [10.5, 10.4],
  },
  tailGrip: {
    part: 533,
    towardCentre: -1,
    offset: 1.3,
    bore: 4.2,
    bladeBore: 4,
    rimRadii: [5, 4.9],
  },
};
const clampSize = ["M2,5 × 8 mm", "M2,5 × 8 mm"];
const armHardware = [
  ["90°", "90°"],
  ["M3 × 6 mm", "M3 × 6 mm"],
];
const clampingArmHardware = [clampSize, ...armHardware, clampSize];
const endCapHardware = [
  ["TR701-180", "TR701-180"],
  ["4 × M2,5 × 6 mm", "4 × M2,5 × 6 mm", "Loctite 243"],
];
const driverHardware = [
  ["2 × A", "A · 2 × 3 × 8 × 3 mm"],
  ["2 × E", "E · 2 × 3 × 4,5 × 2 mm"],
  ["2 × A", "A · 2 × 3 × 8 × 3 mm"],
  ["B", "B · 3 × 4,5 × 1,3 mm"],
  ["TR730-105", "TR730-105"],
  ["M2,5 × 10 mm", "C · M2,5 × 10 mm"],
  ["TR730-105", "TR730-105"],
  ["M3 × 20 mm", "D · M3 × 20 mm"],
];
// List, active specification and single screw shown in the 3D inset.
function screwGroup(letter, count, size) {
  const quantity = count + " × " + size;
  return [quantity, letter + " · " + quantity, "Loctite 243", letter + " · " + size];
}
const gearFasteners = ["A · M3 × 12 mm", "B · M3 × 8 mm"];
const driverWashers = "C · 3 × 5,5 × 0,15 mm → B · 3 × 6,9 × 0,5 mm";
const driverFitHardware = [
  ["M3 × 28 mm", "A · M3 × 28 mm"],
  [driverWashers, driverWashers],
  ["Loctite 243", "A · M3 × 28 mm", "Loctite 243"],
  ["", "A · M3 × 28 mm · Noch nicht anziehen"],
];
const phaseData = {
  braceFix: Array.from({length: 5}, () => ["M3 × 8 mm", "TR701-219 · A · M3 × 8 mm", "Kein Loctite"]),
  lower44: [
    ["5 × M3 × 8 mm", "A · 5 × M3 × 8 mm"],
    ["", "Distanzstücke einsetzen"],
    ["", "Hülsen aufschieben"],
    ["", "Unterrahmen ansetzen"],
  ],
  closeFrame: [
    ["", "Rahmenhälften verbinden"],
    ["M3 × 12 mm", "M3 × 12 mm", "Loctite 243"],
    ["A · 3 × M3 × 6 mm", "A · 3 × M3 × 6 mm", "Loctite 243"],
    ["", "Motorstütze anlegen"],
    ["D · 2 × M3 × 12 mm", "D · 2 × M3 × 12 mm", "Loctite 243"],
    ["C · 2 × M3 × 10 mm", "C · 2 × M3 × 10 mm", "Loctite 243"],
    ["B · 2 × M3 × 8 mm", "B · 2 × M3 × 8 mm", "Loctite 243"],
    ["2 × M3 × 10 mm", "2 × M3 × 10 mm", "Kein Loctite"],
    ["A · 4 × M3 × 6 mm", "A · 4 × M3 × 6 mm", "Loctite 243"],
    ["", "Haubenhalter hinten"],
    ["B · M3 × 8 mm", "B · M3 × 8 mm", "Loctite 243"],
    ["A · 2 × M3 × 6 mm", "A · 2 × M3 × 6 mm", "Loctite 243"],
    ["A · 2 × M3 × 6 mm", "A · 2 × M3 × 6 mm", "Loctite 243"],
    ["A · 5 × M3 × 6 mm", "A · 5 × M3 × 6 mm", "Loctite 243"],
  ],
  driveFrame: [
    ["", "Servorahmen einsetzen"],
    ["D · 4 × M3 × 6 mm", "D · 4 × M3 × 6 mm", "Loctite 243"],
    ["2 × M3 × 8 mm", "2 × M3 × 8 mm", "Loctite 243"],
    ["", "Motorträger einsetzen"],
    ["", "Motorstütze anlegen"],
    ["A · 2 × M3 × 12 mm", "A · 2 × M3 × 12 mm", "Loctite 243"],
    ["C · 2 × M3 × 10 mm", "C · 2 × M3 × 10 mm", "Loctite 243"],
    ["B · 2 × M3 × 8 mm", "B · 2 × M3 × 8 mm", "Loctite 243"],
    ["", "Dritten Lagerbock einsetzen"],
    ["2 × M3 × 10 mm", "2 × M3 × 10 mm", "Kein Loctite"],
  ],
  joinLeft: [
    ["", "Obere Querstrebe"],
    ["", "Haubenhalter hinten"],
    ["B · M3 × 8 mm", "B · M3 × 8 mm", "Loctite 243"],
    ["", "FBL-Platte einsetzen"],
    ["A · 2 × M3 × 6 mm", "A · 2 × M3 × 6 mm", "Loctite 243"],
    ["", "Riemenspanner einsetzen"],
    ["A · 2 × M3 × 6 mm", "A · 2 × M3 × 6 mm", "Loctite 243"],
    ["", "Heckrohrklemmung einsetzen"],
    ["A · 5 × M3 × 6 mm", "A · 5 × M3 × 6 mm", "Loctite 243"],
  ],
  fitDriver1: driverFitHardware,
  fitDriver2: driverFitHardware,
  boomClamps: [
    ["", "TR735-311"],
    screwGroup("B", 2, "M2,5 × 8 mm"),
    screwGroup("A", 4, "M3 × 6 mm"),
  ],
  driverOne: driverHardware,
  driverTwo: driverHardware,
  mainGear: [
    ["TR733-125", "TR733-125 · 125T"],
    ["TR730-514", "TR730-514 · TR706-154"],
    ["TR731-206", "TR731-206"],
    ["8 × M2,5 × 12 mm", "A · 8 × M2,5 × 12 mm"],
    ["2× · 15 × 18,5 × 0,875 mm", "A · 2 × 15 × 18,5 × 0,875 mm"],
    ["15 × 22 × 3,6 mm", "B · 15 × 22 × 3,6 mm"],
  ],
  freewheel: [
    ["TR731-207", "TR731-207 · TR731-518"],
    ["15 × 21 × 4 mm", "15 × 21 × 4 mm"],
    ["TR706-154", "TR706-154"],
    ["TR730-514", "TR730-514"],
    ["TR731-207", "TR731-207"],
    ["15 × 21 × 4 mm", "15 × 21 × 4 mm"],
    ["TR730-514", "TR730-514 · TR731-518"],
  ],
  gearMesh: [
    ["13T / 125T", "13T / 125T"],
    ...Array.from({ length: 4 }, () => ["M3 × 12 / 8 mm", gearFasteners.join(" · "), "Loctite 243"]),
    ["", "13T / 125T"],
  ],
  edgeTrim: [
    ["2 × 12 mm", "TR694-601 · Schere · 2 × 12 mm"],
    ["12 mm", "TR694-601 · 12 mm", "Sekundenkleber oder Epoxidharz"],
    ["12 mm", "TR694-601 · 12 mm", "Sekundenkleber oder Epoxidharz"],
  ],
  supersonic: endCapHardware,
  capNut: [
    ...endCapHardware,
    ...releaseOrder.map(() => [
      "M9",
      "TR734-245 · 2 × O-Ring · M9",
      "Loctite 243",
    ]),
  ],
  snapLocks: [["TR734-245", "TR732-151 · 4 × TR734-245"]],
  batteryTray: [
    ["TR700-711", "TR700-711"],
    ["M2,5 × 8 mm", "A · 2 × M2,5 × 8 mm", "Loctite 243"],
  ],
  elevator: [
    ["", "2 × Servohalter"],
    ["X20", "X20 · 40 × 20 × 40 mm"],
    ["", "4 × Servoscheibe"],
    ["M2,5 × 10 mm", "A · 4 × M2,5 × 10 mm", "Loctite 243"],
    ...clampingArmHardware,
  ],
  rollOne: [
    ["X20", "X20 · 40 × 20 × 40 mm"],
    ["", "4 × Servoscheibe"],
    ["M2,5 × 10 mm", "A · 4 × M2,5 × 10 mm", "Loctite 243"],
    ...clampingArmHardware,
  ],
  rollTwo: [
    ["X20", "X20 · 40 × 20 × 40 mm"],
    ["", "4 × Servoscheibe"],
    ["M2,5 × 10 mm", "A · 4 × M2,5 × 10 mm", "Loctite 243"],
    ...clampingArmHardware,
  ],
  tailRod: [
    ["12 mm", "TR730-513 · 2 × 12 mm"],
    ["", "2-Komponenten-Epoxidharz"],
    ["", "CFK-Stab · TR730-513"],
    ["12 mm", "2 × 12 mm"],
    ["TR704-100", "TR704-100 · 777 mm"],
  ],
  escFrame: [
    ["", "Reglerplatte"],
    ["2 × M3 × 6 mm", "2 × M3 × 6 mm", "Loctite 243"],
    ["", "Rahmendistanz"],
    ["M3 × 6 mm", "M3 × 6 mm", "Loctite 243"],
    ["", "Querstrebe am Haubenhalter"],
    ["M3 × 12 mm", "M3 × 12 mm", "Loctite 243"],
  ],
  frontPost: [
    ["M3 × 12 mm", "M3 × 12 mm", "Loctite 243"],
    ["TR734-245", "TR734-245", "Loctite 243"],
  ],
  rearPost: [
    ["TR505-106", "TR505-106"],
    ["M3 × 6 mm", "M3 × 6 mm", "Loctite 243"],
    ["TR734-245", "TR734-245", "Loctite 243"],
  ],
  tailIdler: [
    ["E", "E · 3 × 8 × 3 mm"],
    ["D", "D · 3 × 5 × 4 mm"],
    ["E", "E · 3 × 8 × 3 mm"],
    ["2 × B", "B · 2 × 3 × 4,5 × 5 mm"],
    ["TR730-402", "TR730-402"],
    ["M3 × 25 mm", "A · M3 × 25 mm", "Loctite 243"],
  ],
  beltPusher: [
    ["E", "E · 3 × 8 × 3 mm"],
    ["TR730-406", "TR730-406"],
    ["E", "E · 3 × 8 × 3 mm"],
    ["M3 × 12 mm", "A · M3 × 12 mm", "Loctite 243"],
    ["TR730-406", "TR730-406"],
    ["M3 × 6 mm", "C · M3 × 6 mm", "Loctite 243"],
  ],
  armLock: [
    ["A · M3 × 36 mm", "A · M3 × 36 mm", "Kein Loctite"],
    ["H · M3", "H · M3", "Kein Loctite"],
  ],
  idler: [
    ["C", "C · 4 × 3 × 8 × 3 mm"],
    ["I · M4 × 12 mm", "I · M4 × 12 mm · B · 2 × 3 × 7 × 3 mm"],
    ["E", "E · 2 × 3 × 5 × 0,2 mm"],
    ["H", "H · M3", "Kein Loctite"],
  ],
  latch: [
    ["TR730-420", "TR730-420"],
    ["", "Federscheibe"],
    ["", "Gehäusemutter", "Loctite 243"],
    ["M2,5 × 8 mm", "C · M2,5 × 8 mm", "Loctite 243"],
  ],
  tailBracket: [
    ["", "Heckservoträger"],
    ["2 × M2,5 × 6 mm", "2 × M2,5 × 6 mm", "Loctite 243"],
    ["X20", "X20 · 40 × 20 × 40 mm"],
    ["", "4 × Servoscheibe"],
    ["M2,5 × 8 mm", "3 × M2,5 × 8 mm"],
    ["M2,5 × 12 mm", "M2,5 × 12 mm", "Kein Loctite"],
    ...armHardware,
  ],
  gripArms: [
    ["M3", "TR730-003 · M3", "Loctite 243"],
    ["M3", "TR730-003 · M3", "Loctite 243"],
    ["", "2 × TR730-003"],
    ["M3 × 8 mm", "A · 2 × M3 × 8 mm", "Loctite 243"],
  ],
  boomGuide: [
    ["TR733-216", "TR733-216"],
    ["TR704-501 · M3", "TR704-501 · M3", "Kein Loctite"],
    ["TR704-501", "TR704-501"],
    ["B · 2 × 3 × 6 × 2,5 mm", "TR733-216 · B · 2 × 3 × 6 × 2,5 mm"],
    ["M3 × 12 mm", "A · M3 × 12 mm", "Kein Loctite"],
    ["TR704-501", "TR704-501"],
    ["TR704-501 · M3", "TR704-501 · M3", "Kein Loctite"],
    ["M3 × 12 mm", "A · M3 × 12 mm", "Kein Loctite"],
    ["TR704-501", "TR704-501"],
  ],
  servoBalls: [
    ["17 ± 2 mm", "17 ± 2 mm · Mitte bis Mitte"],
    ["M2", "TR700-112 · M2", "Loctite 243"],
    ["M2", "M2"],
  ],
  collar: [
    ["TR731-550", "TR731-550"],
    ["M3 × 14 mm", "C · M3 × 14 mm · Noch nicht anziehen"],
    ["M3 × 14 mm", "C · M3 × 14 mm · Noch nicht anziehen"],
  ],
  pitchRods: [
    ["Ø 2,5 mm", "2 × TR702-245 · Ø 2,5 × 45 mm"],
    ["Ø 2,5 mm", "2 × TR702-245 · Ø 2,5 × 45 mm"],
    ["28 mm", "Abstand zwischen den Pfannen · 28 mm"],
  ],
  servoRods: [
    ["Ø 2,5 mm", "3 × TR732-260 · Ø 2,5 × 60 mm"],
    ["Ø 2,5 mm", "3 × TR732-260 · Ø 2,5 × 60 mm"],
    ["34–44 mm", "Abstand zwischen den Pfannen · 34–44 mm"],
  ],
  fin: [
    ["2 × Alu", "2 × Alu"],
    ["TR735-408", "TR735-408"],
    ["2 × M3 × 10 mm", "A · 2 × M3 × 10 mm", "Loctite 243"],
    ["2 × M3 × 8 mm", "B · 2 × M3 × 8 mm", "Loctite 243"],
  ],
  motorFit: [
    ["", "Motor"],
    [
      "2 × M4 × 8 oder M4 × 10 mm",
      "A · 2 × M4 × 8 oder M4 × 10 mm",
      "Loctite 243",
    ],
    ["M4 × 6 mm", "B · M4 × 6 mm", "Loctite 243"],
    ["", "Ritzelmutter"],
  ],
  pinion: [
    ["13T", "TR731-013 · 13 Zähne"],
    ["", "Ritzelmutter", "Loctite 243 dünn auf die Ritzelwelle"],
  ],

  guard: [
    ["Schutzplatte TR732-101", "Crashguard · TR732-101", "Ab Werk gesichert"],
    [
      "2 × M2,5 × 6 mm",
      "A · 2 × M2,5 × 6 mm · Senkkopf",
      "Ab Werk gesichert · nicht lösen",
    ],
  ],
  grip: [
    ["10 × 21 × 7 mm", "10 × 21 × 7 mm · TR730-107", "Ab Werk gefettet"],
    [
      "10 × 18 × 6,45 mm",
      "Ø innen 10 · Bund Ø 18 × 1,5 mm · Gesamthöhe 6,45 mm",
      "Sonderteil · TR730-107",
    ],
    ["12 × 21 × 5 mm", "12 × 21 × 5 mm · TR736-102"],
    ["10 × 19 × 5 mm", "10 × 19 × 5 mm · TR506-105"],
  ],
  hub: [
    ["3 je Dämpfer", "6 O-Ringe · TR730-800"],
    ["TR703-204", "Wellenstütze · TR703-204"],
    ["2 Stück · TR730-800", "2 Dämpfer mit O-Ringen · TR730-800"],
    ["TR702-103", "Blattlagerwelle · TR702-103"],
  ],
  swash: [
    ["30 × 37 × 4 mm", "30 × 37 × 4 mm · TR506-808 · von unten"],
    ["30 × 37 × 4 mm", "30 × 37 × 4 mm · TR506-808 · von unten"],
    ["TR701-008", "TR701-008 · Aussengewinde"],
    ["TR730-009", "TR730-009 · Innengewinde"],
    ["TR731-518", "TR731-518", "Nur beim Lagerwechsel"],
  ],
  tailGrip: [
    ["4 × 10 × 4 mm", "4 × 10 × 4 mm · TR736-409", "Ab Werk gefettet"],
    ["4 × 7 × 0,15 mm", "4 × 7 × 0,15 mm"],
    ["2 × (4 × 10 × 3 mm)", "2 Stück · 4 × 10 × 3 mm · TR736-494"],
  ],
  tail: [
    ["TR730-525", "2 Heckblatthalter · TR730-525"],
    ["3 × 6 × 0,8 mm", "2 Stück · 3 × 6 × 0,8 mm"],
    [
      "M3",
      "M3 · Steckschlüssel 5,5 mm · Aussen-Ø ≤ 9,2 mm · Länge ≥ 20 mm",
      "Kein Loctite",
    ],
    [
      "M3",
      "M3 · Steckschlüssel 5,5 mm · Aussen-Ø ≤ 9,2 mm · Länge ≥ 20 mm",
      "Kein Loctite",
    ],
    ["2 × 5,5 mm", "2 × 5,5 mm · TR501-518", "Kein Loctite"],
  ],
  tailFit: [
    ["6 × 8 × 0,15 mm", "A · TR507-601 · 6 × 8 × 0,15 mm"],
    ["TR730-322", "TR730-322 · 22 Zähne"],
    ["TR732-407", "TR732-407 · TR730-428"],
    ["Beide Schraubenköpfe", "Beide Schraubenköpfe"],
  ],
  slider: [
    ["8 × 12 × 2,5 mm", "8 × 12 × 2,5 mm"],
    ["8 × 10 × 4 mm", "8 × 10 × 4 mm"],
    ["8 × 12 × 2,5 mm", "8 × 12 × 2,5 mm"],
    ["TR730-428 · Linksgewinde", "TR730-428 · Linksgewinde"],
    ["TR730-428 · Linksgewinde", "TR730-428 · Linksgewinde"],
    ["2×", "2×"],
    ["2×", "2×"],
    ["2×", "2×"],
  ],
  motor: [
    ["10 × 22 × 6 mm", "B · 10 × 22 × 6 mm"],
    ["TR730-210", "Stützplatten · TR730-210"],
  ],
  tube: [
    ["15 × 24 × 5 mm", "B · 2 Stück · 15 × 24 × 5 mm", "Kein Loctite am Lager"],
    ["15 × 24 × 5 mm", "B · 2 Stück · 15 × 24 × 5 mm", "Kein Loctite am Lager"],
  ],
  block: [
    [
      "12 × 24 × 6 mm",
      "A · 12 × 24 × 6 mm · TR706-127",
      "Lagerbock erst auf S. 52 sichern",
    ],
  ],
};
const articleSpecs = {
  "TR732-101": "Crashguard · 2 × M2,5 × 6 mm",
  "TR730-107": "Lagersatz · Drucklager B 10 × 21 × 7 mm und Stufenscheibe C",
  "TR506-105": "Radiallager D · 10 × 19 × 5 mm",
  "TR736-102": "Radiallager A · 12 × 21 × 5 mm",
  "TR702-715": "Wellenschraube · M7 × 0,75 (Steigung)",
  "TR732-103": "Sicherungsstift · Ø 2,5 mm",
  "TR732-102": "Verschlussschraube · M2 × 3 mm",
  "TR730-105": "Mitnehmer · Lager 3 × 8 × 3 mm",
  "TR506-808": "Taumelscheibenlager · 30 × 37 × 4 mm",
  "TR736-615": "Heckwellenlager · 6 × 15 × 5 mm",
  "TR736-409": "Drucklager B · 4 × 10 × 4 mm",
  "TR736-494": "Lagersatz · Radiallager A 4 × 10 × 3 mm",
  "TR736-155": "Hauptwellenlager · 15 × 24 × 5 mm",
  "TR706-127": "Stützlager · 12 × 24 × 6 mm",
  "TR733-262": "Blattscheibe 2 mm · Blattwurzel 14 mm",
  "TR733-263": "Blattscheibe 3 mm · Blattwurzel 12 mm",
};
// Additional callouts sharing the same drawing. Letters are local to each figure.
const extraHardware = {
  14: [
    "Mitnehmer oben · 4 Lager A je 3 × 8 × 3 mm",
    "Hülsen B und E · 3 × 4,5 × 1,3 und 3 × 4,5 × 2 mm",
    "Schraube C · M2,5 × 10 mm · nur D lösen",
    "Am Kopf · B 3 × 7 × 0,5 mm · C 3 × 5,5 × 0,15 mm",
  ],
  15: ["Scheibe C unter A · 2 × 4 × 0,5 mm"],
  19: ["Heckhebel · Lager B 3 × 7 × 3 mm"],
  23: [
    "Lager E · 3 × 8 × 3 mm",
    "Hülse B · 3 × 4,5 × 5 mm · Distanzstück D · 3 × 5 × 4 mm",
  ],
  30: [
    "Lager B · 3 × 7 × 3 mm · Lager C · 3 × 8 × 3 mm",
    "D · 3 × 5,5 × 1 mm · E · 3 × 5 × 0,2 mm · F · 3 × 5,5 × 4 mm",
    "A · M3 × 36 mm · G · M3 × 18 mm · H · Sicherungsmutter M3 · I · M4 × 12 mm",
  ],
  39: ["A M3 × 12 · B M3 × 8 · C M3 × 10 · D M3 × 6 mm"],
  48: [
    "Freilaufstütze · Lager 15 × 21 × 4 mm",
    "Passscheibe · 15 × 18,5 × 0,875 mm",
  ],
  50: ["A · 15 × 18,5 × 0,875 mm · B · 15 × 22 × 3,6 mm"],
};
function phaseMeasure(r, i) {
  return ManualLanguages.spec(phaseData[r[4]]?.[i]?.[0] || "");
}
function stepMeasure(r) {
  if (r[4] === "motorFit") return phaseMeasure(r, 1);
  if (r[3] === "28 11") return ManualLanguages.spec(r[6].split(" · Loctite")[0]);
  const match = r[6].match(
    /(?:[ABCD] · )?(?:\d+ × )?M\d+(?:,\d+)? × \d+(?:,\d+)?(?: mm)?|\d+(?:,\d+)? × \d+(?:,\d+)? × \d+(?:,\d+)? mm/,
  );
  return ManualLanguages.spec(match?.[0] || "");
}
function hardwareText(spec, note = "", singleSpec = "") {
  const fields = spec.split(" · ");
  const index = fields.findIndex((x) =>
    /Loctite|Werkseitig gesichert|Noch nicht anziehen/.test(x),
  );
  if (index >= 0) note = fields.splice(index).join(" · ");

  const supply = el("supply");
  supply.classList.toggle("activeScrew", !!singleSpec);
  supply.textContent = ManualLanguages.spec(fields.join(" · "));
  if (note) {
    const tag = document.createElement("span");
    tag.className = note.includes("Loctite 243")
      ? "lock"
      : /Kein|nicht|klären|erst /.test(note)
        ? "caution"
        : "factory";
    tag.textContent =
      (note === "Loctite 243" && p !== 5 ? tr("Gewinde sichern") + " · " : "") +
      ManualLanguages.spec(note).replace(
        "Loctite 243",
        "Loctite 243 · " + tr("blau") + " · " + tr("mittelfest"),
      );
    // On reference drawings, illustrate the action without guessing a CAD
    // location. Inspection-only page 29 defers to the following step.
    if (
      tag.className === "lock" &&
      p > 5 &&
      (!cad || !row[4]) &&
      !(p === 29 && !row[4])
    ) {
      tag.insertAdjacentHTML("afterbegin", doseSymbol());
    }
    if(row[4]==="inspect" && p===18){
      tag.className="factoryCheck";
      tag.textContent="✓ " + tr("Ab Werk gesichert");
      const keep=document.createElement("em");
      keep.textContent = tr("Eingebaut lassen");
      tag.appendChild(keep);
    }
    supply.append(" ", tag);
  }
}
function renderMeasurements() {
  const section = el("measurements");
  const entries = [];
  if (p < 9) {
    section.hidden = true;
    return;
  }
  for (const [i, r] of list.entries()) {
    const stages = sequence(r)?.stages;
    if (stages && phaseData[r[4]])
      stages.forEach(([name], k) => {
        const [, detail, note] = phaseData[r[4]][k];
        entries.push([name, [detail, note].filter(Boolean).join(" · "), i, k]);
      });
    else if (/mm|M\d|Loctite/.test(r[6])) entries.push([r[1], r[6], i]);
  }
  if (extraHardware[p])
    for (const line of extraHardware[p]) {
      const [label, ...rest] = line.split(" · ");
      entries.push([label, rest.join(" · ")]);
    }
  section.hidden = !entries.length;
  if (section.hidden) return;
  section.innerHTML =
    "<h2>" +
    tr("Teile und Masse · S. {0}", p) +
    "</h2><p>" +
    tr(
      "Masse in mm",
    ) +
    "</p>";
  for (const [name, details, i, k] of entries) {
    const item = document.createElement(i === undefined ? "div" : "button");
    item.innerHTML =
      "<b>" +
      tr(name) +
      "</b><span>" +
      ManualLanguages.spec(details) +
      "</span>";
    if (i !== undefined)
      item.onclick = () => {
        clearArticle();
        if (i !== j) go(p, i);
        if (row[2] && ready && !cad) switchView(true);
        if (k !== undefined && cad) {
          locate(k / sequence(row).stages.length);
        }
        el("viewport").scrollIntoView({ block: "nearest" });
      };
    section.append(item);
  }
}

// Shared by the animation, its navigation controls and the classic sheet.
function fastenerInfo(step, index) {
  const id = expand(step[3])[index];
  if (step[3] === "28 11")
    return id === 11
      ? [
          "Feder bündig einstellen",
          "I · M4 × 12 mm · Loctite 243",
          "Drehe die Madenschraube I (M4 × 12 mm) ein, bis das Federende auf der gegenüberliegenden Seite bündig mit der Alu-Stirnfläche des Spannarms abschliesst. Die Feder darf weder vorstehen noch zurückliegen.",
        ]
      : ["Rollenschraube G sichern", "G · M3 × 18 mm · Loctite 243", "Lass den Riemenspanner zusammen. Drehe nur die Rollenschraube G heraus. Gib Loctite 243 auf das Gewinde und drehe die Schraube wieder ein."];
  const ball = "Kugelbolzen";
  const secure =
    "Drehe das Teil heraus, gib Loctite 243 auf das Gewinde und schraube es wieder ein.";
  const dry = "Stoppmutter gegenüber";
  if (id === 470 || id === 364)
    return [
      partName(id),
      partName(id) + " · " + dry + " · Kein Loctite",
    ];
  if ([405, 406].includes(id)) return ["Sicherungsstift", step[6]];
  if ([463, 464, 466, 467, 468, 469].includes(id))
    return [ball, "TR730-110 · M3 · Loctite 243", secure];
  if (id === 465)
    return ["Führungsstift", "Führungsstift · Loctite 243", secure];
  if (id === 517) return [ball, "M3 · Loctite 243", secure];
  if ([532, 538].includes(id)) return [ball, step[6], secure];
  if ([518, 519].includes(id))
    return [
      "Gewindestift",
      "TR702-308 · Ø 3 mm · Loctite 243",
      "Drehe den Stift heraus. Gib Loctite 243 nur auf das Gewinde an der Schulter. Die glatte Spitze bleibt frei. Drehe den Stift wieder ein.",
    ];
  if ([522, 523].includes(id))
    return [id === 523 ? "Obere Schraube" : "Untere Schraube", "M2,5 · Loctite 243", secure];
  if (id === 516) return ["Schraube", "A · M3 × 8 mm · Loctite 243", secure];
  if ([489, 490].includes(id)) return ["Klemmring", "M3 × 14 mm · Loctite 243", secure];
  return ["Schraube", step[6]];
}
