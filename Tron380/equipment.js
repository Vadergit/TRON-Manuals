function equipment(n) {
  const asset = (file, prefix = "../elite/intro/") =>
    typeof offlineImages === "undefined" ? prefix + file : offlineImages[file];
  const link = (i, label) => `<a href="#${i}">${L(label)} →</a>`;
  if (n === 6)
    return (

      [
        [
          "swash",
          "3 × Taumelscheibenservo|3 × cyclic servo|3 × 周期舵机",
          "12 mm · GDW 20G / SV12-12",
          38,
        ],
        [
          "tail",
          "1 × Heckservo|1 × tail servo|1 × 尾舵机",
          "Mini · 15 mm (X15) oder Micro · 12 mm (SV12-12)|Mini · 15 mm (X15) or Micro · 12 mm (SV12-12)|Mini · 15 mm (X15) 或 Micro · 12 mm (SV12-12)",
          40,
        ],
        [
          "esc",
          "Regler (ESC)|Speed controller (ESC)|电子调速器",
          "HW 80 A · CAD",
          53,
        ],
        ["motor", "Motor|Motor|电机", "3220 · Ø 5 mm · 18T", 36],
        ["fbl", "Flybarless-System|Flybarless system|飞控系统", "1 × FBL", 54],
      ]
        .map(
          ([file, name, spec, i]) =>
            `<div><img alt="" src="${file === "motor" ? asset("motor3220.png","") : asset(file + ".jpg")}"><div><strong>${L(name)}</strong><span>${L(spec)}</span>${file === "motor" ? `<a class="motorCalc" href="#60">${tr("RPM-Rechner")} →</a>` : file === "fbl" ? `<a class="motorCalc" href="#54-2">${tr("Kabelwege ansehen")} →</a>` : ""}</div></div>`,
        )
        .join("")
    );
  if (n === 7)
    return `<figure class="fitGuide batteryFit"><div class="sectionView"><img src="${asset("bay.png", "")}" alt="${L("Vorderansicht des Akkufachs|Battery bay, front view|电池舱正视图")}"><small>${L("Vorn · Blick entlang der Schiene|Front · View along rail|正面 · 沿导轨观察")}</small></div><figcaption><small>${L("Akkufach ohne Gurte|Battery bay without straps|未含绑带的电池舱")}</small><h2>6S LiPo · 2600 mAh</h2><strong>${L("48 mm zwischen den Seitenplatten|48 mm between frame plates|侧板内距 48 mm")}</strong>
 <p>${L("Am vorderen Kufensteg bleiben 50,9 mm unter dem Träger. Bis zur Unterkante des Stegs sind es 57,1 mm. Die Kufenhalter begrenzen die Breite unten auf 41 mm.|The front skid crossbar leaves 50.9 mm below the tray. Its lower edge is 57.1 mm below the tray. Mounts narrow the lower opening to 41 mm.|托板下至前横梁上缘50.9毫米，下缘57.1毫米。支座下部净宽41毫米。")}</p>
 <h3>${L("Akkugrösse prüfen|Check pack fit|检查电池尺寸")}</h3>
 <p>${L("Das STEP-Muster misst 130 × 42 × 45 mm. Seine unteren Ecken können die Halter berühren. Bei 130 mm Länge und 41 mm Breite bleiben im Modell bis zur Haube rund 49 mm Höhe. Für einen eckigen Akku kleiner planen und Platz für Gurte und Kabel abziehen.|The STEP example is 130 × 42 × 45 mm. Its lower corners can touch the mounts. At 130 mm length and 41 mm width, the canopy leaves about 49 mm height. Choose a smaller rectangular pack and allow for straps and wires.|STEP电池示例130 × 42 × 45毫米，下角可能触及支座。长130毫米、宽41毫米时至头罩约49毫米。方形电池应选更小尺寸并预留绑带和导线空间。")}</p>${link(45, pages[45].title)}</figcaption></figure>`;
  const prep = [
    ["Warum wir vormontieren", "Wir montieren die Baugruppen vor, um jedes Gewinde und jede Passung zu prüfen. So sehen wir auch, ob alle Teile an ihrem Platz sind."],
    ["Weniger Verpackung", "Die Baugruppen bleiben für den Versand zusammen. Wir verschweissen sie in Folie und verzichten auf Schaumstoff. So fällt beim Auspacken weniger Abfall an."],
    ["Was du lösen musst", "Lass Rotorkopf und Heckrotor so weit wie möglich zusammen. Eine komplette Demontage zur Kontrolle ist unnötig. Nimm nur die Teile ab, die der jeweilige Schritt nennt."],
    ["Schrauben sichern", "Löse die angegebenen Schrauben einzeln und setze sie wieder ein. Sichere Metallgewinde in Metall mit Loctite 243, sofern der Montageschritt nichts anderes vorgibt. Beachte besonders «Kein Loctite»."],
  ];
  return `<section class="kitPrep"><h2>${tr("Vormontierte Baugruppen")}</h2>
    <div>${prep.map(([heading,body]) => `<article><h3>${tr(heading)}</h3><p>${tr(body)}</p></article>`).join("")}</div>
  </section>` + '<div class="fitGuide bladeFit">' +
    [false, true]
      .map((tail) => {
        const i = tail ? 59 : 57;
        return `<figure>${bladeDrawing(tail)}<h2>${L(tail ? "Heckrotorblätter|Tail blades|尾桨" : "Hauptrotorblätter|Main blades|主桨")}</h2>
 <small>${L("Blattlänge|Blade length|桨长")}</small><strong>${tail ? L("Noch zu bestätigen|To be confirmed|待确认") : L("380–425 mm · vorläufig|380–425 mm · provisional|380–425毫米 · 暂定")}</strong>
 <h3>${L("Blattwurzel|Blade root|桨根")} · ${tail ? 3 : 5} mm</h3><p>${L(tail ? "Blattbolzen M2,5 × 15. Die 3-mm-Wurzel sitzt direkt zwischen den Gabelarmen. Beide Blätter müssen frei schwenken.|M2.5 × 15 blade bolt. The 3 mm root sits directly between the grip arms. Check free movement of both blades.|M2.5 × 15桨栓。3毫米桨根直接装在桨夹两臂之间。核实两片尾桨活动自如。" : "Blattbolzen M3 × 18. Zwischen den beiden eingesetzten Blattscheiben bleiben 5 mm. Dicke der Blattwurzel mit den Scheiben abgleichen.|M3 × 18 blade bolt. The fitted spacers leave a 5 mm gap. Check the root thickness against the spacers.|M3 × 18桨栓。两垫片间距5毫米。核对桨根与垫片厚度。")}</p>${link(i, pages[i].title)}</figure>`;
      })
      .join("") +
    "</div>";
}

// Resolution-independent plan and side views. Only root thickness is dimensioned.
function bladeDrawing(tail) {
  const id = tail ? "tail38" : "main38",
    prefix = "url(#" + id;
  const t = tail ? 3 : 5,
    h = 5 * t;
  const {
    length: l,
    chord: c,
    r,
    neck: n,
    radius: a,
    blendLength: b,
  } = Finish.dimensions(!tail);
  const outline = `M0 0 H${l - a} A${a} ${a} 0 0 1 ${l} ${a} V${c} H${n + b} C${n + b * 0.56} ${c} ${n + b * 0.44} ${2 * r} ${n} ${2 * r} H0 A${r} ${r} 0 0 1 0 0Z`;
  const scale = Math.min(594 / (l + r), 124 / c);
  return `<svg viewBox="0 0 640 310" role="img" aria-label="${L("Blattwurzel|Root thickness|桨根厚度")} ${t} mm">
  <defs>
  <pattern id="${id}weave" patternUnits="userSpaceOnUse" width="1.35" height="1.35" patternTransform="rotate(35)"><rect width="2" height="2" fill="#171a21"/><path d="M0 0h.68v.68H0ZM.68 .68h.68v.68H.68Z" fill="#30343a"/></pattern>
  <linearGradient id="${id}shine" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#162133" stop-opacity=".24"/><stop offset=".12" stop-color="#fff" stop-opacity=".38"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".95" stop-color="#2b3644" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient>
  <clipPath id="${id}clip"><path d="${outline}"/></clipPath></defs>
  <g transform="translate(${320 - ((l - r) * scale) / 2} ${78 - (c * scale) / 2}) scale(${scale})">
    <path d="${outline}" fill="#12203a" opacity=".11" transform="translate(0 ${4 / scale})"/>
    <g clip-path="${prefix}clip)">
      <path d="${outline}" fill="#f6f9fc"/>
      <path transform="matrix(0 ${c / (tail ? 144 : 49)} ${l / (tail ? 450 : 572)} 0 0 0)" fill="${prefix}weave)" d="${Finish.stripes[+!tail]}"/>
      ${tail ? "" : '<text x="45.2" y="24" transform="rotate(12 45 24)" font-family="Arial" font-weight="900" font-size="9" font-style="italic" fill="#fff">SB</text>'}
      <path fill="${prefix}shine)" d="${outline}"/>
    </g>
    <path d="${outline}" fill="none" stroke="#7a8797" stroke-width="${1.2 / scale}"/>
    <circle cy="${r}" r="${tail ? 1.25 : 1.5}" fill="#fff" stroke="#253044" stroke-width="${tail ? 0.45 : 0.85}"/>
  </g>
 <rect x="6" y="159" width="628" height="141" rx="14" fill="#f1f5f9"/>
 <g transform="translate(0 228)">
 <path fill="${prefix}weave)" d="M46 -${h}H231Q247 -${h} 281 -14H359V14H281Q247 ${h} 231 ${h}H46Q40 ${h} 40 ${h - 6}V-${h - 6}Q40 -${h} 46 -${h}Z"/>
 <path d="M40 -${h - 3}H230M40 ${h - 3}H230" fill="none" stroke="#747f8e" stroke-width="2"/>
 <rect x="101" y="-${h}" width="32" height="${h * 2}" fill="#e7edf3" stroke="#12223a" stroke-dasharray="5 4"/><path stroke="#557080" stroke-width="1.5" stroke-dasharray="14 4 3 4" d="M117 -50V50"/>
 <path d="M214 -${h}H453M214 ${h}H453M418 -52V52" fill="none" stroke="#df4a08" stroke-width="2"/>
 <path d="M418 -${h}l-6 -15h12ZM418 ${h}l-6 15h12Z" fill="#df4a08"/>
 <text x="478" y="11" fill="#18324c" font-size="44" font-family="Arial" font-weight="700">${t} mm</text>
 </g></svg>`;
}
