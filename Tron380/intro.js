const safetyNotes = [
  [
    "Vor der Montage",
    () =>
      L(
        "Prüfe alle Teile und vormontierten Verbindungen. Fehlt ein Teil oder ist es beschädigt, kläre das mit deinem Händler. Verwende Schraubensicherung nur nach Bestätigung für die jeweilige Verbindung.|Check all parts and preassembled joints. Ask your dealer about missing or damaged parts. Use threadlocker only where confirmed for the specific joint.|检查全部零件及预装连接。如有缺失或损坏，请联系经销商。仅在明确指定的连接处使用螺纹胶。",
      ),
  ],
  [
    "Flugplatz und Wetter",
    "Fliege nur draussen auf freiem Gelände ohne Personen in der Nähe. Meide Innenräume, enge Plätze, Wohngebiete, Parks, Wege und Spielplätze. Bei Wind, Nebel, Regen, Schnee oder anderem Niederschlag bleibt der Heli am Boden.",
  ],
  [
    "Vor dem Start",
    "Teste die Fernsteuerung vor jedem Flug. Prüfe alle Schrauben und Bolzen auf festen Sitz. Schon eine lose Schraube kann einen Unfall verursachen. Lass dir als Einsteiger bei den ersten Flügen von einem erfahrenen Piloten helfen.",
  ],
  [
    "Mindestens 5 m Abstand",
    "Nähere dich nie drehenden Rotorblättern. Halte mindestens 5 m Abstand und achte darauf, dass niemand in den Rotorbereich gelangt. Lass den Motor nach dem Flug abkühlen, bevor du ihn berührst. Es besteht Verbrennungsgefahr.",
  ],
  [
    "Bei einer Störung",
    "Beende den Flug sofort sicher. Warte, bis beide Rotoren stillstehen, und trenne die Akkus. Ermittle und behebe die Ursache. Ersetze defekte Teile durch neue und führe alle nötigen Wartungsarbeiten durch. Fliege erst wieder, wenn der Fehler behoben ist.",
  ],
  [
    "Verantwortung und Flugregeln",
    "Du bist für Aufbau, Einstellung, Kontrolle, Wartung und Betrieb verantwortlich. Beachte die örtlichen Flugregeln und prüfe, ob eine Vereinsmitgliedschaft nötig ist. Beachte in den USA auch den AMA National Model Aircraft Safety Code. Bei Verstössen kannst du für Schäden haften.",
  ],
];
const safetyIcons = [
  "M14 6a5 5 0 0 0-6 6l-5 5a2.8 2.8 0 0 0 4 4l5-5a5 5 0 0 0 6-6l-3 3-4-4 3-3Z",
  "M3 9h13a3 3 0 1 0-3-3M2 13h17a2 2 0 1 1-2 2M4 17h6a2 2 0 1 1-2 2",
  "M7 4h10v4H7zM6 6H4v15h16V6h-2M8 14l3 3 5-6",
  "M3 5v14M21 5v14M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4",
  "M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 8v5m0 3v.2",
  "M12 3l9 3v6q-1 6-9 10-8-4-9-10V6zM8 12l3 3 5-6",
];
const flightChecks = [
  [
    "Stromversorgung",
    "Akkus für die Elektronik vollständig laden und Stromverbrauch überwachen.",
  ],
  ["Rotorblätter", "Auf Schäden und festen Sitz prüfen."],
  [
    "Anlenkungen",
    "Alle Kugelpfannen nach dem Transport auf festen Sitz prüfen.",
  ],
  ["FBL-System", "Einstellungen und abgeschlossene Initialisierung prüfen."],
  ["Haube", "Verschlüsse und sicheren Sitz prüfen."],
  ["Erstflug", "Als Einsteiger einen erfahrenen Piloten hinzuziehen."],
];
const team = [
  [
    "Ricky Yin",
    "Entwicklung und Fertigung",
    "Ricky entwickelt und produziert seit vielen Jahren RC-Helikopter. Schon in der Anfangszeit von Synergy Helicopters war er am Aufbau der Marke beteiligt. Nach dem Tod von Stephen Fan übernahm er 2010 das Unternehmen.",
  ],
  [
    "Dario Neuenschwander",
    "Flugerprobung und Entwicklung",
    "Dario entwickelte und erprobte bei MSH die Protos-Helikopter und das Brain-Flybarless-System mit. Für SpinBlades arbeitete er viele Jahre als Werkspilot und in der Entwicklung. 2017 wechselte er in den FPV-Rennsport und wurde später FAI-Weltmeister.",
  ],
  [
    "Joachim Etter",
    "Produktdesign und Strategie",
    "Joachim verbindet Produktdesign mit der Planung von Produktion und Markteinführung. In Zusammenarbeit mit verschiedenen Herstellern begleitete er neue Produkte vom ersten Entwurf bis zur Serie. Als Gründer von Xnova Motors prägte er die Marke von Beginn an.",
  ],
];
function kitImage(id) {
  const file = typeof id === "string" ? "kit-" + id + ".png" : "kit" + id + ".jpg";
  return typeof offlineImages === "undefined"
    ? "../elite/intro/" + file
    : offlineImages[file];
}
// The shared TRON artwork stays unchanged. Only show the brand and tagline.
function coverWordmark(src = typeof offlineImages === "undefined"
  ? "../elite/intro/wordmark.png" : offlineImages["wordmark.png"]) {
  return `<svg class="cover38" role="img" aria-label="TRON Performance Helicopter 3.8"
    viewBox="0 0 1320 318" xmlns="http://www.w3.org/2000/svg">
    <image href="${src}" width="2106" height="318" style="clip-path:polygon(0 0,1236px 0,1236px 205px,1068px 205px,1068px 280px,0 280px)"/>
    <g fill="#1d1d1b" fill-rule="evenodd">
      <path d="M1079 212H1151Q1175 212 1175 234V239Q1175 250 1165 255Q1177 259 1177 272V277Q1177 300 1153 300H1079V280H1146Q1153 280 1153 274V271Q1153 265 1146 265H1101V247H1145Q1151 247 1151 241V238Q1151 232 1145 232H1079Z"/>
      <path d="M1186 279H1208V300H1186Z"/>
      <path d="M1240 212H1278Q1301 212 1301 234V239Q1301 250 1291 255Q1302 260 1302 272V278Q1302 300 1279 300H1239Q1216 300 1216 278V272Q1216 260 1227 255Q1217 250 1217 239V234Q1217 212 1240 212Z
        M1246 231Q1240 231 1240 237V241Q1240 247 1246 247H1272Q1278 247 1278 241V237Q1278 231 1272 231Z
        M1246 265Q1239 265 1239 271V275Q1239 281 1246 281H1272Q1279 281 1279 275V271Q1279 265 1272 265Z"/>
    </g>
  </svg>`;
}
function guidePage() {
  const body = (name, desc) =>
    "<b>" + tr(name) + "</b><span>" + tr(desc) + "</span>";
  if (p === 1) {
    const image = typeof offlineImages === "undefined" ? "preview.png" : offlineImages["preview.png"];
    return `${coverWordmark()}<img class="hero" src="${image}" alt="TRON 3.8">`;
  }
  if (p === 2) {
    const links = {
      2: ["#60-preflight", "Vorflugcheck"],
      4: ["#60-maintenance", Maintenance.title()],
    };
    return `<div role="note" class="risk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 3 1 21h22ZM12 10v4m0 3v.2"/></svg><div>${body(row[6], row[5])}</div></div>
      <div class="safetyGrid">${safetyNotes
        .map(([title, copy], i) => {
          const link = links[i];
          return `<article>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${safetyIcons[i]}"/></svg>
          <div>${body(title, typeof copy === "function" ? copy() : copy)}${link ? `<a href="${link[0]}">${tr(link[1])} →</a>` : ""}</div>
        </article>`;
        })
        .join("")}</div>`;
  }
  if ([6, 7, 8].includes(p)) return equipment(p);
  if (p === 3) return technicalData();
  if (p === 4) {
    const image =
      typeof offlineImages === "undefined"
        ? "preview.png"
        : offlineImages["preview.png"];
    return `<figure class="teamHero"><figcaption><small>TRON 3.8</small>
      <h2>${tr("Vom Entwurf zum Erstflug")}</h2><p>${tr(row[5])}</p></figcaption>
      <img src="${image}" alt="${tr("TRON 3.8")}"></figure>
      <div class="teamGrid">${team
        .map(
          ([name, role, txt]) =>
            `<article><small>${tr(role)}</small>${body(name, txt)}</article>`,
        )
        .join("")}</div>`;
  }
}
const Flight = (() => {
  const checked = new Set(),
    msg = tr;
  function checklist() {
    return `<section class="preflight"><div class="counter"><strong></strong><button onclick="Flight.reset()">↺ ${msg("Neue Prüfung")}</button></div>
      <progress max="6" value="0"></progress>
      <div class="tests">${flightChecks.map(([name, text], i) => `<label><input type="checkbox" data-test="${i}" onchange="Flight.check(this)" ${checked.has(i) ? "checked" : ""}><div><b>${msg(name)}</b><small>${msg(text)}</small></div></label>`).join("")}
      </div><div class="service"><strong>${msg("Regelmässige Wartung")}</strong><p>${msg("Prüfpunkte und Intervalle findest du in der {0}.", `<a href="#60-maintenance">${Maintenance.title()}</a>`)}</p></div>
      <div class="checkShortcuts">${[20,0].map(i => `<a href="#60-maintenance" onclick="Maintenance.prepare(${i})">${Maintenance.when(i)} →</a>`).join("")}</div>
      <p class="caution">${msg("Bei Schäden, Spiel oder unklarer Funktion nicht starten. Die Checkliste ersetzt keine Flugfreigabe.")}</p></section>`;
  }
  function count() {
    $("#intro .counter strong").textContent = msg(
      "{0} von 6 geprüft",
      checked.size,
    );
    $("#intro progress").value = checked.size;
  }
  return {
    show() {
      el("intro").innerHTML = checklist();
      ControlCheck.attach($("#intro .preflight"));
      RadioImages.addPreflightCard($("#intro .preflight"));
      count();
    },
    check(input) {
      const i = +input.dataset.test;
      if (input.checked) checked.add(i);
      else checked.delete(i);
      count();
    },
    reset() {
      checked.clear();
      el("intro")
        .querySelectorAll("[data-test]")
        .forEach((c) => (c.checked = false));
      count();
    },
    leave() {
      checked.clear();
    },
  };
})();
const provisional =
  "Entwurfswert · Freigabe offen|Provisional · unverified|暂定值 · 待确认";
function technicalData() {
  const data = [
    [
      36,
      "Motor und Ritzel|Motor and pinion|电机与小齿轮",
      [
        ["Motor CAD|CAD motor|电机模型|Motore CAD|Moteur CAO", "3220 · Ø 40.5 mm"],
        ["Welle|Shaft|电机轴|Albero|Arbre","Ø 5 × 23.25 mm"],
        ["Ritzel|Pinion|小齿轮|Pignone|Pignon", "18T · m 0.7"],
        ["Lochkreis|Bolt circle|孔距圆", "Ø 25 mm"],
        ["Gegenlager|Support bearing|支撑轴承", "5 × 11 × 4 mm"],
      ],
    ],
    [
      6,
      "Elektronik|Electronics|电子设备",
      [
        ["Taumelscheibe|Cyclic|周期舵机", "3 × 12 mm"],
        [
          "Heckservo|Tail servo|尾舵机",
          tailChosen()
            ? variants.find((v) => v[0] === tailId())[1]
            : L("Mini oder Micro|Mini or Micro|Mini 或 Micro"),
        ],
        ["Regler|ESC|电调", "HW 80 A"],
        ["Akku|Battery|电池", "6S · 2600 mAh"],
      ],
    ],
    [
      8,
      "Rotorsystem|Rotors|旋翼",
      [
        ["Hauptblätter *|Main blades *|主桨 *", "380–425 mm"],
        [
          "Blattwurzel Haupt / Heck|Main / tail root|主桨根 / 尾桨根",
          "5 mm / 3 mm",
        ],
        ["Hauptwelle|Main shaft|主轴", "Ø 8 × 130 mm"],
        ["Heckwelle|Tail shaft|尾轴", "Ø 4 × 53.5 mm"],
        ["Achsabstand|Shaft spacing|轴距", "570 mm"],
      ],
    ],
    [
      60,
      "Antrieb|Drive|传动",
      [
        ["Hauptzahnrad|Main gear|主齿轮", "110T · m 0.7"],
        ["Riemenräder|Pulleys|皮带轮", "80T / 20T"],
        ["Heckfaktor|Tail ratio|尾速比", "4.00"],
        ["Heckrohr|Boom|尾管", "15 × 21 × 497 mm"],
      ],
    ],
  ];
  const [motor, elect, rotor, drive] = data;
  const groups = [
    [16, tr("Abmessungen"), [rotor[2][4], rotor[2][2], rotor[2][3]]],
    [6, elect[1], elect[2].slice(0,3)],
    [8, rotor[1], rotor[2].slice(0,2)],
    [7, tr("Akku und Einbauraum"), [elect[2][3], ["CAD · L × B × H", "130 × 42 × 45 mm"], [tr("Einbauraum"), L("Siehe Seite 7|See page 7|见第7页|Vedi pagina 7|Voir page 7")]]],
    motor,
    [60, drive[1], drive[2]],
  ];
  return (
    '<section class="techGrid">' +
    groups
      .map(
        ([page, name, vals]) =>
          `<section><h3><a href="#${page}">${L(name)} →</a></h3><dl>${vals.map(([k, v]) => `<dt>${L(k)}</dt><dd>${decimal(v)}</dd>`).join("")}</dl></section>`,
      )
      .join("") +
    '</section><p class="advice">* ' +
    L(provisional) +
    "</p>"
  );
}
function toolsGuide() {
  const items = [
    [4, "Innensechskant", "M2 · M2,5 · M3"],
    [3, "Steckschlüssel", "M2 · M2,5 · M3"],
    [7, "Rollgabelschlüssel", tr("Verstellbare Maulweite")],
    [1, "Loctite 243", "Schraubensicherung · Metallgewinde|Threadlocker · metal threads|螺纹胶 · 金属螺纹"],
    [
      0,
      "2K-Epoxidharz",
      "Materialverträglichkeit prüfen|Verify compatibility|确认材料兼容",
    ],
    [2, "Lagerfett", "Drucklager|Thrust bearings|推力轴承"],
    [6, "Freilauffett", "HF1216 · " + L(provisional)],
    ["syringe", "Fettspritze", tr("Drucklager"), "TR731-520", "syringe-tr731-520"],
    [5, "Steckschlüsselpaar", "5,5 mm · " + L(provisional), "TR501-518", "nut-wrench-for-tail"],
  ];
  return (
    [
      [0, 3, "Werkzeug"],
      [3, 7, "Kleben und Schmieren"],
      [7, items.length, "Optionales Zubehör"],
    ]
      .map(
        ([a, b, h]) =>
          `<section><h3>${tr(h)}</h3>${items
            .slice(a, b)
            .map(
              ([n, k, v, sku, product]) =>
                `<article class="${sku ? "kitProduct" : ""}"><img src="${kitImage(n)}" alt=""><div><b>${tr(k)}</b><span>${L(v)}</span>${sku ? `<div class="kitLink"><span>${sku}</span><a href="https://tronhelicopters.com/produkt/${product}/" target="_blank" rel="noopener">${tr("Shop ↗")}</a></div>` : ""}</div></article>`,
            )
            .join("")}</section>`,
      )
      .join("") +
    "<p>" +
    L(fixingKey) +
    "</p><p>" +
    L(
      "Zusätzlich Kreuzschlitzschraubendreher, Messschieber, Kugelkopfzange und E-Ring-Werkzeug bereitlegen.|Also prepare a cross-head driver, calliper, link pliers and E-clip tool.|另备十字螺丝刀、卡尺、球头钳和卡簧工具。",
    ) +
    "</p>"
  );
}
// The Elite controls and CSS use the actual 3.8 drive train here.
const Drive38 = (() => {
  const styles = [
    ["Ruhiger Rundflug", 2600],
    ["Sport und 3D", 3000],
    ["Fortgeschrittenes 3D", 3400],
  ];
  const state = {
    target: 3000,
    kv: 1000,
    cells: 6,
    volts: 3.8,
    output: 80,
    all: false,
  };
  const msg = (s, ...args) => tr(s, ...args);
  function calculate({ kv, cells, volts, output, target }) {
    const motor = kv * cells * volts;
    const options = Array.from({ length: 9 }, (_, i) => {
      const teeth = i + 16,
        max = (motor * teeth) / 110;
      return {
        teeth,
        ratio: 110 / teeth,
        rpm: (max * output) / 100,
        required: (100 * target) / max,
      };
    });
    let index = -1;
    for (const [i, r] of options.entries()) {
      if (
        r.required <= 100 &&
        (index < 0 ||
          Math.abs(r.required - output) <
            Math.abs(options[index].required - output))
      )
        index = i;
    }
    return { options, index };
  }
  function panel() {
    function field(key, title, unit, min, max, step = 1) {
      return `<label>${msg(title)}<div><input id="rpm-${key}" type="number" inputmode="${step === 1 ? "numeric" : "decimal"}" required min="${min}" max="${max}" step="${step}" value="${Number.isFinite(state[key]) ? state[key] : ""}" name="${key}" data-key="${key}"><b>${unit}</b></div></label>`;
    }
    return `<div class="flight" oninput="Drive38.update(event)">
<div class="settings rpmGroup" role="group" aria-label="${msg("Flugstil")}">
        <h3>${msg("Flugstil")}<small>${L("Rechenbeispiele|Examples|计算示例")}</small></h3>
        <div class="styles">${styles.map(([label, a, b], i) => `<button onclick="Drive38.style(${i})"><i></i><b>${msg(label)}</b><small>${a} rpm</small></button>`).join("")}</div>
      <div class="inputs">

      ${field("kv", "Motor", "KV", 1, 10000)}
      <label>${msg("Akku")}<select aria-label="${msg("Akku")}" data-key="cells" id="rpm-cells">${Array.from(
        { length: 16 },
        (_, i) => i + 1,
      )
        .map(
          (s) =>
            `<option value="${s}" ${state.cells === s ? "selected" : ""}>${s}S</option>`,
        )
        .join("")}</select></label>
      ${field("target", "Zieldrehzahl", "rpm", 1, 10000)}
      </div>
      <details><summary></summary>
       <div class="inputs">${field("volts", "Spannung pro Zelle", "V", 1, 5, 0.01)}${field("output", "Reglerausgang", "%", 1, 100)}</div>
       <p>${L("Kopf = kV × Zellspannung × Zellen × Ritzel / 110 × ESC-Anteil. Heck = Ziel × 80 / 20. Der ESC-Anteil ist kein Senderwert.|Head = kV × volts per cell × cells × pinion / 110 × ESC fraction. Tail = target × 80 / 20. ESC fraction is not a transmitter setting.|主转速 = kV × 单节电压 × 串数 × 齿数 / 110 × 电调输出比例。尾转速 = 目标转速 × 80 / 20。电调比例并非遥控器油门设定。")}</p>
       <p>${L("Die Markierung zeigt, welches Ritzel dem eingestellten Reglerausgang am nächsten kommt. Alle Flugstile sind frei veränderbare Beispielwerte.|The highlight shows the closest match to the selected ESC output. Flight styles are editable examples.|高亮表示最接近所选电调输出的小齿轮。飞行风格转速仅为可调整的示例。")}</p>
      </details>

      </div>
      <div class="results">
        <div class="rpmGroup" role="group" aria-label="${msg("Motorritzel")}">
        <div class="calcLine"><div class="kitTitle"><h3>${msg("Motorritzel")}</h3><em class="kitBadge">CAD · 18T / 110T</em></div>
        <div class="choices"><button onclick="Drive38.more(false)">${msg("Nachbarn")}</button><button class="more" onclick="Drive38.more(true)">${msg("Alle Ritzel")}</button></div></div>
        <div class="gearHead"><small>${msg("Ritzel")}</small><small>${msg("Verhältnis")}</small><small class="basis"></small><small>${msg("ESC am Ziel")}</small></div>
        <div class="pinions" aria-live="polite"></div>
        <div class="rpmStatus" role="status"></div>
        </div>
        <div class="rpmGroup" role="group" aria-label="${msg("Heckriemenrad")}">
        <div class="calcLine tailTitle"><div class="kitTitle"><h3>${msg("Heckriemenrad")}</h3><em class="kitBadge">80T / 20T</em></div><small class="atTarget"></small></div>
        <div class="tails"><div class="fixedTail"><small>20T</small><strong>1 : ${decimal("4.00")}</strong><small class="tailSpeed"></small></div></div>
        </div>
      </div>
      <p class="limit">${L("Keine Drehzahlfreigabe. Grenzen von Modell und Blättern prüfen und Drehzahl am Modell messen.|No approved speed limits here. Check model and blade limits and measure actual rpm.|示例转速未获认证。核实机型及桨叶限制并实测。")}</p>
    </div>`;
  }

  function paint(print = false) {
    const root = $("#intro .flight");
    if (!root) return;
    const find = (q) => root.querySelector(q);
    const valid = [...root.querySelectorAll("[data-key]")].every(
      (c) => c.validity.valid,
    );
    const { target, volts, output, cells } = state;
    const { options, index } = valid
      ? calculate(state)
      : { options: [], index: -1 };
    find("summary").textContent =
      msg("Annahmen") +
      " · " +
      (Number.isFinite(volts) ? decimal(volts.toFixed(2)) : "–") +
      " V × " +
      cells +
      "S · " +
      (Number.isFinite(output) ? output : "–") +
      " % ESC";
    for (const [i, button] of root.querySelectorAll(".styles button").entries())
      button.setAttribute("aria-pressed", target === styles[i][1]);
    for (const [i, button] of root
      .querySelectorAll(".choices button")
      .entries())
      button.setAttribute("aria-pressed", Boolean(i) === state.all);
    const status = find(".rpmStatus");
    status.classList.toggle("warn", index < 0);
    status.textContent = !valid
      ? L("Eingaben prüfen|Check inputs|检查输入")
      : index < 0
        ? L(
            "Ziel mit 16–24T rechnerisch nicht erreichbar.|Target unavailable with 16–24T.|16–24齿无法达到目标转速。",
          )
        : "";
    find(".basis").textContent = msg(
      "rpm bei {0} %",
      Number.isFinite(output) ? output : "–",
    );
    const start = Math.max(0, Math.min(6, index < 0 ? 6 : index - 1));
    find(".pinions").innerHTML = options
      .map(({ teeth, ratio, rpm, required }, i) => {
        if (!print && !state.all && (i < start || i >= start + 3)) return "";
        const best = i === index;
        return `<div class="gear${best ? " best" : ""}"><strong>${teeth}T ${best ? "✓" : ""}</strong><small>${decimal(ratio.toFixed(2))} : 1</small><b>${Math.round(rpm)}</b><small>${required > 100 ? "&gt;100" : decimal(required.toFixed(1))} %</small></div>`;
      })
      .join("");
    find(".atTarget").textContent = valid
      ? msg("Bei {0} rpm am Kopf", target)
      : "";
    find(".tailSpeed").textContent = valid ? target * 4 + " rpm" : "–";
  }
  return {
    panel,
    paint,
    calculate,
    style(i) {
      el("rpm-target").value = state.target = styles[i][1];
      paint();
    },
    more(v) {
      state.all = v;
      paint();
    },
    update({ target }) {
      if (target.dataset.key) {
        state[target.dataset.key] =
          target.tagName === "SELECT" ? +target.value : target.valueAsNumber;
        paint();
      }
    },
  };
})();
const calculator = Drive38.panel,
  updateRPM = Drive38.paint;
