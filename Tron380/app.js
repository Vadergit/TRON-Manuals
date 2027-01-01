const $ = (s) => document.querySelector(s),
  el = (id) => document.getElementById(id);
const chapters = [
  [1, 8, "Vorbereitung|Preparation|准备"],
  [9, 16, "Rotorkopf|Rotor head|旋翼头"],
  [17, 26, "Heckrotor und Heckrohr|Tail rotor and boom|尾旋翼与尾管"],
  [
    27,
    38,
    "Rahmen, Motor und Lager|Frame, motor and bearings|机架、电机与轴承",
  ],
  [
    39,
    47,
    "Chassis, Kufen und Servos|Chassis, skids and servos|机身、起落架与舵机",
  ],
  [
    48,
    53,
    "Hauptantrieb und Endmontage|Main drive and final assembly|主传动与总装",
  ],
  [54, 55, "Verkabelung|Wiring|布线"],
  [56, 58, "Einstellung und Haube|Setup and canopy|调整与头罩"],
  [59, 59, "Rotorblätter und Drehrichtung|Blades and rotation|桨叶与转向"],
  [
    60,
    60,
    "Wartung und Vorflugkontrolle|Maintenance and preflight|维护与飞行前检查",
  ],
];
const groups = [
  ["head", chapters[1][2], "177-242"],
  ["tail", chapters[2][2], "87-145 148-163"],
  ["drive", chapters[5][2], "25 27-31 43-46 63-66 69-83 252-255"],
  ["boom", "Heckrohr|Boom|尾管", "49-54 57 58 146 147 164-171"],
  ["frame", chapters[4][2], ""],
];
groups[4][2] = instances
  .filter((i) => !groups.slice(0, 4).some((g) => range(g[2]).includes(i)))
  .join(" ");
const draft =
  "CAD-Prüffassung · keine Montage- oder Flugfreigabe|CAD draft · not cleared for assembly or flight|CAD 校核稿 · 未经装配或飞行验证";
const completeModel = pages[1],
  storage = "Tron380Manual";
let state = {
  done: [],
  auto: true,
};
try {
  Object.assign(state, JSON.parse(localStorage.getItem(storage)));
} catch {}
// Previous builds also stored a false value inferred from the OS.
if (!state.autoChosen) state.auto = true;
// Migrate only equivalent pages. Split or newly sequenced work needs review.
if ((state.order ?? 0) < 2) {
  const equivalent = {
    1: 1,
    2: 2,
    3: 3,
    4: 4,
    5: 5,
    6: 6,
    7: 7,
    8: 8,
    9: 9,
    10: 10,
    11: 11,
    25: 18,
    30: 30,
    31: 32,
    32: 33,
    36: 35,
    48: 48,
    60: 60,
  };
  state.previousOrderDone = state.done.slice();
  state.done = state.done.map((n) => equivalent[n]).filter(Boolean);
  state.order = 2;
}
// Keep completed work across the frame sequence change. A combined
// operation is complete only if all of its original operations were done.
if (state.order === 2) {
  const done = new Set(state.done);
  const source = {
    37: [37, 46, 47],
    39: [42],
    42: [39],
    43: [39, 42],
    44: [42],
    45: [43],
    46: [44],
    47: [45],
  };
  state.done = pages
    .slice(1)
    .map((k) => k.number)
    .filter((n) => (source[n] || [n]).every((i) => done.has(i)));
  state.order = 3;
}
// Preserve completed screw operations when the separate check is retired.
if (state.order === 3) {
  state.done = state.done.filter(n => n !== 48).map(n => n === 49 || n === 50 ? n-1 : n);
  state.order = 4;
}
let p = 1,
  row,
  page,
  ready = false,
  err = false,
  requested = false,
  t = 0,
  frame = 0,
  rate = 1,
  step = 0,
  classic = new URLSearchParams(location.search).get("view") === "classic";
const save = () => {
  try {
    localStorage.setItem(storage, JSON.stringify(state));
  } catch {}
};
const link = (key, label) => `<a href="#${key}">${label} →</a>`;
const chapter = (i) => chapters.find(([a, b]) => i >= a && i <= b);
function nav() {
  function entry(h, name, current = false, complete = false) {
    return `<a class="sub${current ? " current" : ""}" ${current ? 'aria-current="step"' : ""} href="#${h}"><b>${parseInt(h) || "·"}</b><span>${name}</span>${complete ? "<i>✓</i>" : ""}</a>`;
  }
  const html =
    chapters
      .map(([a, b, label], j) => {
        const open = p >= a && p <= b;
        const links = pages
          .slice(a, b + 1)
          .map((k) =>
            k.number === 54
              ? Wiring.ids()
                  .map((_, i) =>
                    entry(
                      Wiring.address(i),
                      Wiring.navName(i),
                      p === 54 && i === Wiring.index(),
                      state.done.includes(54),
                    ),
                  )
                  .join("")
              : entry(
                  k.number,
                  L(k.title),
                  k.number === p && !special(),
                  state.done.includes(k.number),
                ),
          )
          .join("");
        const more =
          j === 9
            ? entry(
                "60-preflight",
                tr("Vorflugcheck"),
                location.hash === "#60-preflight",
              ) +
              entry(
                "60-maintenance",
                Maintenance.title(),
                location.hash.startsWith("#60-maintenance"),
              )
            : "";
        return `<details ${open ? "open" : ""}><summary><b>${String(j + 1).padStart(2, "0")}</b><span>${L(label)}</span></summary>${links}${more}</details>`;
      })
      .join("") +
    entry("59-model", tr("Gesamtmodell"), location.hash === "#59-model") +
    entry(
      "explosion/head",
      tr("Ersatzteile"),
      location.hash.includes("explosion"),
    );
  $("nav").innerHTML =
    '<div class="eyebrow">' + tr("Bauanleitung") + "</div>" + html;
  el("workNav").innerHTML = html;
  $("progress").max = pages.slice(1).filter(k => !k.optional).length;
  $("progress").value = state.done.length;
  el("progress").textContent = state.done.length + " / " + $("progress").max;
  $(".skip").textContent = state.done.includes(p)
    ? L("Erledigt|Completed|已完成") + " ✓"
    : L("Als erledigt markieren|Mark complete|标记完成");
  const a = $("nav .current");
  if (a) $("aside").scrollTop = Math.max(0, a.offsetTop - innerHeight * 0.53);
}
function special() {
  return /explosion|model|preflight|maintenance/.test(location.hash);
}
function openWorkshop() {
  el("workMenu").showModal();
  $("#workNav .current")?.scrollIntoView({ block: "center" });
}
function mark() {
  if (requireTail()) return;
  state.done = state.done.includes(p)
    ? state.done.filter((x) => x !== p)
    : [...state.done, p];
  save();
  nav();
}
function go(n) {
  location.hash = String(n);
}
function jump(d) {
  let dest = p + d;
  while (pages[dest]?.optional) dest += d;
  go(Math.min(60, Math.max(1, dest)));
}
function move(d) {
  if (d < 0 && step > 0 && !page.repair) single(step - 1);
  else jump(d);
}
// Keep model time, deep links and print numbering on the full sequence.
// A stop always lands on the assembled side of the last operation in a group.
const assemblyGroups = {
  10: [2, 3],
  12: [2, 2, 2],
  14: [3, 3],
  15: [4, 3, 3],
  16: [2, 4],
  17: [4, 3, 3],
  19: [4, 2],
  22: [2, 3, 4],
  24: [4, 4, 3],
  25: [3, 2, 2],
  36: [2, 2, 2],
  26: [2, 3, 3, 2, 3],
  33: [2, 2, 2, 2],
  34: [3, 2],
  37: [4, 2, 3],
  38: [4, 4],
  41: [2, 3],
  42: [2, 2, 3, 2],
  45: [3, 4, 3, 3],
  47: [2, 3, 2, 2],

  52: [4, 4, 1, 4],
  54: [2, 3, 2],
};
const groupNames = {
  26: [
    "Heckrohr|Tail boom|尾管",
    "Finne vorbereiten|Prepare fin|准备垂尾",
    "Finne befestigen|Secure fin|固定垂尾",
    "Gegenplatte|Backing plate|背板",
    "Heckgestänge|Tail pushrod|尾推杆",
  ],
  47: [
    "Raststück|Tray catch|锁座",
    "Gehäuse|Housing|锁体",
    "Entriegelungsknopf|Release knob|解锁旋钮",
    "Verriegelung prüfen|Check latch|检查锁止",
  ],
  52: [
    "Hauptantrieb|Main drive|主传动",
    "Riemenspannung|Belt tension|皮带张力",
    "Heckgestänge|Tail pushrod|尾推杆",
    "Taumelscheibe|Swashplate|十字盘",
  ],
};
function batch(k = step) {
  const n = page.phases.length;
  if (!n)
    return { start: 0, stop: n, end: 1, total: 1, index: 0 };
  let sizes = !page.optional && assemblyGroups[p];
  if (!sizes || sizes.reduce((a, b) => a + b, 0) !== n) {
    const total = Math.ceil(n / 4);
    sizes = Array.from(
      { length: total },
      (_, i) => Math.floor(n / total) + (i < n % total ? 1 : 0),
    );
  }
  let index = 0,
    start = 0;
  while (index + 1 < sizes.length && start + sizes[index] <= k)
    start += sizes[index++];
  const stop = start + sizes[index];
  return {
    sizes,
    index,
    start,
    stop,
    total: sizes.length,
    end: stop === n ? 1 : stop / n - 0.000001,
  };
}
function revealAssembly() {
  el("taskBody").scrollTop = 0;
  if (phoneLayout.matches) window.scrollTo(0, 0);
}
function startGroup(i) {
  if (page.wiring || !state.auto || page.optional) return single(i);
  if (!ready || i >= page.phases.length) return;
  pause();
  revealAssembly();
  Viewer.reset();
  seek(i / page.phases.length);
  play();
}
// Keep absolute step numbers in the range tabs, printed sheets and deep links.
function groupTabs(k, describe) {
  const { sizes, index, total } = batch(k);
  const bar = el("stepGroups");
  bar.hidden = total < 2;
  if (bar.hidden) return;
  if (!bar.childElementCount) {
    let first = 0;
    sizes.forEach((size, j) => {
      const i = first;
      first += size;
      const tab = document.createElement("button");
      tab.type = "button";
      const name = !page.optional && groupNames[p]?.[j];
      tab.textContent = size === 1 ? String(first) : (i + 1) + "–" + first;
      tab.title = [name && L(name), ...Array.from({length:size}, (_, offset) => describe(i + offset))].filter(Boolean).join(" · ");
      tab.setAttribute("aria-label", tab.textContent + " · " + tab.title);
      tab.onclick = () => startGroup(i);
      bar.append(tab);
    });
  }
  [...bar.children].forEach((tab, j) => tab.setAttribute("aria-pressed", String(j === index)));
}
function batchPanel(k) {
  const { index, start, stop } = batch(k);
  el("count").textContent =
    (!page.optional && groupNames[p]?.[index] ? L(groupNames[p][index]) : p === 55 ? L("Prüfung|Check|检查") : L("Montage|Assembly|装配")) +
    " · " +
    (k + 1 - start) +
    " / " +
    (stop - start);
  groupTabs(k, i => {
    const ids = phaseIds(page.phases[i]);
    return instruction(p, ids)?.title || summary(ids, false);
  });
  const list = el("phases"),
    ticks = el("ticks");
  if (list.dataset.start !== String(start)) {
    list.dataset.start = start;
    const groups = page.phases.slice(start, stop);
    list.innerHTML = groups
      .map((g, i) => {
        const ids = phaseIds(g),
          op = instruction(p, ids);
        return `<button onclick="single(${start + i})"><b>${start + i + 1}</b><span>${op?.title || summary(ids, false)}</span></button>`;
      })
      .join("");
    ticks.innerHTML = groups
      .map((g, i) => `<a onclick="single(${start + i})"></a>`)
      .join("");
  }
  [...list.children].forEach((c, i) => {
      c.classList.toggle("current", i + start === k);
      if (i + start === k) c.setAttribute("aria-current", "step");
      else c.removeAttribute("aria-current");
  });
  [...ticks.children].forEach((c, i) =>
    c.classList.toggle("lit", i + start <= k),
  );
  el("jumpLinks").hidden = p === 55 || (p === 52 && k < 8);
  el("taskBody").scrollTop = 0;
}
function complete() {
  if (page.optional && step + 1 >= page.phases.length) return go(page.returnPage ?? p);
  if (page.repair) {
    go(page.source);
    return;
  }
  if (special()) {
    go(location.hash === "#60-preflight" ? "60-maintenance" : 1);
    return;
  }
  if (step + 1 < page.phases.length) {
    if (!page.wiring && (step + 1 === batch().stop || (state.auto && [22, 23].includes(p)))) startGroup(step + 1);
    else single(step + 1);
    return;
  }
  // Preview navigation never confirms a servo choice.
  if (!state.done.includes(p) && (p !== 40 || tailChosen())) mark();
  if (p === 60) go("60-preflight");
  else jump(1);
}
function findStep() {
  el("finder").showModal();
  el("query").value = "";
  results();
  el("query").focus();
}
const normal = (s) =>
  s
    .toLowerCase()
    .replace(/shim(s)?/g, "scheibe")
    .replaceAll(",", ".")
    .replaceAll("×", "x")
    .replace(/\s+/g, "");
const byType = (ids) => [...new Set(ids.map((i) => partTypes[i]))];
const references = (i) =>
  i === 250
    ? [7]
    : pages
        .slice(6, 60)
        .filter(
          (k) =>
            indexIds(k).includes(i) ||
            (i === 174 && indexIds(configured(k, 174)).includes(i)),
        )
        .map((k) => k.number);
function results() {
  const q = normal(el("query").value);
  const serviceHits = [
    ["60-maintenance/wear",L(Maintenance.wearLabel),"Verschleißteile"],
    ["60-preflight",tr("Vorflugcheck"),"preflight FBL Steuerung 3D"],
    ["1-radio",RadioImages.title(),"RadioMaster EdgeTX Senderbilder TX16S"],
    ["1-splash",RadioImages.bootTitle(),"Splash"],
    ...Maintenance.data.map((r,i)=>["60-maintenance/"+i,Maintenance.fields(i)[0],[...Maintenance.fields(i),i===24?"Resonanz Wobbeln Spurlauf":"",Maintenance.timing(i)].join(" ")])
  ];
  el("hits").innerHTML =
    (q ? serviceHits.filter(r=>normal(r.join(" ")).includes(q)).map(([key,name])=>link(key,name)).join("") : "") +
    pages
      .slice(1)
      .map((k) => configured(k))
      .filter((k) =>
        normal(
          [
            k.number,
            k.title,
            k.copy,
            chapter(k.number)[2],
            ...k.phases.map((g) =>
              Object.values(instruction(k.number, phaseIds(g)) || {}).join(" "),
            ),
            ...byType(k.number === 1 ? [] : indexIds(k)).map(
              (t) =>
                labels[t] +
                " " +
                (rings[t] ? "Lager bearing shim " : "") +
                measure(t) +
                " " +
                (conflicts[t] || ""),
            ),
          ].join(" "),
        ).includes(q),
      )
      .map((k) => `<a href="#${k.number}"><b>${k.number}</b>${L(k.title)}</a>`)
      .join("") || L("Kein Treffer|No results|无结果");
}
function requestModel() {
  if (requested) return;
  requested = true;
  const fail = (e) => {
    err = true;
    console.warn(e);
    el("retry").hidden = false;
    el("loadMessage").textContent = L(
      "3D nicht verfügbar. WebGL und Web Crypto prüfen.|3D unavailable. Check WebGL and Web Crypto.|请检查WebGL和Web Crypto。",
    );
  };
  async function load(data) {
    try {
      await Viewer.init(el("space"), data);
      ready = true;
      if (!el("tour").hidden) return;
      display();
    } catch (e) {
      fail(e);
    }
  }
  if (typeof offlinePayload !== "undefined") return load(offlinePayload);
  const script = document.createElement("script");
  script.src = "elite.tron3d.js?v=" + edition.revision;
  if (location.protocol === "https:") script.integrity = edition.integrity;
  script.onload = () => {
    load(script.tron3d);
    script.remove();
  };
  script.onerror = fail;
  document.body.append(script);
}
function full() {
  document.body.classList.toggle("full");
  placeOptions();
  Viewer.resize();
}
function chooseStyle(v) {
  classic = v;
  el("viewport").classList.toggle("ink", v);
  el("model").classList.toggle("chosen", !v);
  el("classic").classList.toggle("chosen", v);
  Viewer.classic(v);
}
function indexIds(k) {
  if (!k.focus && k.ids.length < 50) return k.ids;
  return [
    ...new Set([
      ...(k.focus || []).filter((i) => k.ids.includes(i)),
      ...k.phases.flat().flatMap((a) => a.ids),
    ]),
  ];
}
const phaseIds = (groups) =>
  Object.assign(
    groups.flatMap((g) => g.ids),
    { pass: groups[0].axis },
  );
const passLabels = {
  166: "Finne|Fin screws|垂尾螺钉",
  240: "Querbolzen unten|Lower cross bolt|下横栓",
  251: "Kufenbefestigung|Skid screws|起落架螺钉",
  172: "Hebelschraube|Horn screw|舵臂螺钉",
};

function summary(ids, withSizes = true) {
  const id = ids[0];
  const op = instruction(p, ids);
  if (op) return op.title + (withSizes ? " · " + op.spec : "");
  if (p === 22 && ids.includes(142))
    return L(
      "20T mit beiden Bordscheiben + 4 × 7 × 0,15 mm|20T with both flanges + 4 × 7 × 0.15 mm|20齿带轮含双挡片及4 × 7 × 0.15毫米垫片",
    );
  if (p === 22 && ids.includes(89))
    return L(
      "Komplette Heckwelle mit Nabe und Schieber|Complete shaft, hub and slider|完整尾轴、桨毂与滑套",
    );
  if (p === 26 && ids.includes(146))
    return L(
      "Heckrohr mit Führung und Stange|Boom with guide and pushrod|尾管、导向座与推杆",
    );
  if (p === 51 && ids.includes(87))
    return L(
      "Heckrohr mit komplettem Heckrotor|Boom and complete tail rotor|尾管与完整尾桨",
    );
  if (p === 52 && ids.includes(240) && ids.length > 1)
    return L(
      "Kompletter Rotorkopf mit Hauptwelle|Complete head and shaft|旋翼头与主轴总成",
    );
  if (p === 52 && ids.includes(71))
    return L(
      "Hauptantrieb · 110T / 80T|Main drive · 110T / 80T|主传动 · 110T / 80T",
    );
  if (p === 16 && id === 227)
    return L(
      "Kugelpfannen einrasten · Pitchgestänge ergänzt|Seat sockets · pitch links illustrated|扣好球扣，变距杆为示意",
    );
  if (p === 16 && ids.includes(228))
    return L("Vormontierte Taumelscheibe|Complete swashplate|十字盘总成");
  if (p === 14 && ids.includes(190))
    return L(
      "2 × Mitnehmer mit Kugelpfannen|2 × drivers with ball sockets|两套随动臂及球扣",
    );
  if (p === 54 && ids.length === 1) {
    const tag = {
      34: "Flybarless-Einheit|Flybarless unit|飞控系统",
      263: "Nickservo → FBL|Elevator → FBL|升降舵机 → 飞控",
      24: "Roll A → FBL|Aileron A → FBL|横滚 A → 飞控",
      265: "Roll B → FBL|Aileron B → FBL|横滚 B → 飞控",
      42: "Reglersignal → FBL|ESC signal → FBL|电调信号 → 飞控",
      243: "XT60 und drei Motorleitungen|XT60 and three phase leads|XT60及三相线",
    }[ids[0]];
    if (tag) return L(tag);
    if ([85, 174].includes(ids[0]))
      return tr("Heckservo") + " · " + part(partTypes[ids[0]]) + " → FBL";
  }

  if (ids.includes(142)) ids = ids.filter((i) => ![143, 144].includes(i));
  return byType(ids)
    .map((t) => {
      const n = ids.filter((i) => partTypes[i] === t).length;
      return (
        (n > 1 ? n + " × " : "") +
        part(t) +
        (withSizes && measure(t) ? " · " + measure(t) : "") +
        (conflicts[t] ? " ⚠" : "")
      );
    })
    .join(" + ");
}
function cue(k) {
  step = k;
  if (page.wiring) return Wiring.present(k);
  const phases = page.phases;
  if (phases.length) {
    const ids = phaseIds(phases[k]);
    el("title").textContent = summary(ids, false);
    const sizes = byType(ids)
      .map((t) => measure(t))
      .filter(Boolean);
    el("supply").textContent =
      (sizes.length
        ? sizes.join(" · ")
        : "CAD · " + ids.map((i) => "#" + i).join(" ")) +
      (ids.some((i) => conflicts[partTypes[i]])
        ? " · ⚠ " + L("Mass prüfen|Verify size|核对尺寸")
        : "");
    if (ids.length > 10)
      el("supply").textContent = L(
        "Vormontierte Einheit|Complete assembly|预装总成",
      );

    if (p === 54)
      el("supply").textContent = L(
        "Kabelweg · Beispiel|Example routing|走线示意",
      );
    const op = instruction(p, ids);
    if (op)
      el("supply").innerHTML =
        "<span>" +
        op.spec +
        "</span>" +
        (op.care
          ? '<span class="' +
            op.kind +
            '">' +
            (op.kind === "lock" ? doseSymbol() : "") +
            op.care +
            "</span>"
          : "");
    if (p === 15 && (k === 7 || k === 8)) {
      const warning = document.createElement("strong");
      warning.className = "clampWarning";
      warning.textContent = L("Achtung! Nur mit zwei Fingern leicht anziehen!|Caution! Tighten lightly with two fingers only!|注意！仅用两指轻轻拧紧！|Attenzione! Serrare leggermente con due dita!|Attention ! Serrer légèrement avec deux doigts seulement !");
      el("supply").append(warning);
    }
    const note =
      p === 55 && page.micro && k === 0
        ? L(
            "Der Micro-Hebel ist schematisch dargestellt. Prüfe am Modell, ob die vordere Pfanne vollständig auf der Kugel sitzt. Bei Servomitte muss der Hebel im rechten Winkel zum Heckrohr stehen.|The Micro horn is illustrative. On your model, check that the front socket is fully seated on the ball. At neutral the horn must be at 90° to the boom.|Micro 舵臂为示意。请在实物上确认前球扣完全扣合，舵机回中时舵臂与尾管成 90°。",
          )
        : phaseNote(p, k, page.optional);
    el("text").textContent = note || L(page.copy);
    el("individual").innerHTML = ids
      .map(
        (i) =>
          `<button type="button" onclick="pause();Viewer.pick(${i},true)">#${i}</button>`,
      )
      .join("");

    el("stepDetails").hidden = false;
    if (p === 16) {
      const studying = ids.pass === "L";
      for (const btn of document.querySelectorAll("[data-link]"))
        btn.setAttribute("aria-pressed", Number(btn.dataset.link) === k);
      el("stepDetails").hidden =
        el("cut").hidden =
        el("detail").hidden =
          studying;
    }
    batchPanel(k);
  }
  if (p === 16) el("text").textContent = LinkBench.copy(k) || L(page.copy);
  el("next").textContent =
    page.optional && k + 1 === phases.length
      ? L("Zur Montage|Back to assembly|返回装配") + " →"
      : page.repair
        ? L("Montage|Assembly|装配") + " · " + page.source + " →"
        : k + 1 < phases.length
          ? tr("Weiter") + " →"
          : p === 60 && !special()
            ? tr("Vorflugcheck") + " →"
            : location.hash === "#60-preflight"
              ? Maintenance.title() + " →"
              : special()
                ? tr("Start")
                : L("Nächste Seite|Next page|下一页") + " →";
}
function seek(x) {
  t = Math.max(0, Math.min(x, 1));

  Viewer.seek(t);
  const n = page.phases.length,
    k = Math.min(n - 1, Math.floor(t * n + 1e-9));
  if (n && step !== k) cue(k);
  // Display the same interval as the assembly panel. Viewer time stays page-relative.
  const group = batch(k);
  const grouped = group.total > 1 && !page.wiring && !page.repair;
  el("seek").value = Math.round(1000 * (grouped ? (t*n-group.start)/(group.stop-group.start) : t));
  if (grouped) {
    const done = t >= group.end;
    const label = L("Abschnitt|Section|分段|Sezione|Section") + " " + (group.index+1) + "/" + group.total;
    el("run").textContent = label + (done ? " ✓" : " ▶");
    el("seek").setAttribute("aria-valuetext", label + " · " + Math.round(el("seek").value/10) + " %");
    if (done && group.stop < n) el("next").textContent = L("Nächster Abschnitt|Next section|下一段|Sezione successiva|Section suivante") + " →";
    else if (step+1 < n) el("next").textContent = tr("Weiter")+" →";
  } else el("seek").removeAttribute("aria-valuetext");
  const counter = el("fixingCount");
  const label = Viewer.fixingLabel();
  if (counter.textContent !== label) counter.textContent = label;
}
let playbackEnd;
function pause() {
  playbackEnd = undefined;
  cancelAnimationFrame(frame);
  frame = 0;
  el("play").textContent = "▶";
}
function locate(x) {
  if (!ready) return;
  pause();
  seek(x);
}
function play(end) {
  if (!ready) return;
  if (frame) {
    const limit = playbackEnd;
    pause();
    playbackEnd = limit;
    return;
  }
  if (document.querySelector('#options [data-wire][aria-pressed="true"]'))
    Viewer.reset();
  const group = batch();
  if (end == null && playbackEnd == null && t >= group.end && group.stop < page.phases.length && !page.repair && !page.wiring) {
    Viewer.reset();
    seek(group.stop / page.phases.length);
    return play(batch().end);
  }
  end ??= playbackEnd ?? group.end;
  playbackEnd = end;
  if (t >= end) {
    Viewer.reset();
    seek(group.start / (page.phases.length || 1));
  }
  let last = performance.now();
  el("play").textContent = "Ⅱ";
  const loop = (now) => {
    // The first frame can predate the click. Ignore time spent in a suspended tab.
    const elapsed = Math.min(150, Math.max(0, now - last));
    seek(
      Math.min(
        end,
        t +
          (elapsed * rate) /
            ((Viewer.fixingCount(step) ? Viewer.fixingCount(step) * (p === 40 ? 4800 : p === 56 ? 2400 : [48,49].includes(p) ? 5600 : 3650)
              : p === 53 ? (step === 0 ? 5600 : 6100)
              : p === 22 ? [3900,7300,5400,4100,3700,4000,4700,4900,3900][step]
              : p === 51 && step >= 2
              ? step === 2
                ? 5900
                : 8950
              : p === 55
                ? 6800
                : p === 13 && !page.optional ? 7800
                : p === 14 ? [7400, 6300, 8800, 5600, 7300, 7400][step]
                : p === 15 ? [5400, 4900, 4200, 4200, 4700, 4400, 5100, 5300, 7500, 3300][step]
                : p === 25 ? [5200,7200,5300,8500,5300,4900,6400][step]
                : p === 24 && !page.optional && step < 10 ? [6900,4500,4200,4500,5300,3600,3600,6400,5300,4400][step]
                : p === 33 && [4,6].includes(step) ? 6400
                : [42,45].includes(p) && page.phases[step]?.[0].ids[0] === 176 ? 5900
                : p === 36 && step >= 4 ? (step === 5 ? 7600 : 5400)
                : p === 16 && step <= 1 ? 6100
                : (p === 12 && [0, 5].includes(step)) ||
                    ([51, 52].includes(p) && step === 0) ||
                    (p === 52 && [2, 3, 4, 5, 6].includes(step)) ||
                    (p === 47 && step >= 2)
                  ? 5600
                  : p === 24 &&
                      !page.optional &&
                      step === page.phases.length - 1
                    ? 5300
                    : [140, 209, 218].includes(page.phases[step]?.[0].ids[0]) ||
                        ["L", "v", "V"].includes(page.phases[step]?.[0].axis)
                      ? 5700
                      : [
                            10, 15, 17, 19, 21, 22, 25, 26, 30, 39, 40, 42, 43,
                            51, 52, 53,
                          ].includes(p)
                        ? 3150
                        : page.phases[step] &&
                            instruction(p, phaseIds(page.phases[step]))
                              ?.kind === "lock"
                          ? 3450
                          : 2250) *
              Math.max(1, page.phases.length)),
      ),
    );
    last = Math.max(last, now);
    if (t >= end) pause();
    else frame = requestAnimationFrame(loop);
  };
  frame = requestAnimationFrame(loop);
}
function single(i, arm) {
  revealAssembly();
  if (page.wiring) return go(Wiring.address(i));
  if (!ready) return;
  pause();
  if (p === 12 && i === 0) Viewer.gripView(arm);
  Viewer.reset();
  let n = page.phases.length;
  seek(i / n);
  play(i + 1 === n ? 1 : (i + 1) / n - 0.000001);
}
function speed() {
  rate = rate === 1 ? 0.5 : rate === 0.5 ? 2 : 1;
  el("speed").textContent = rate + "×";
}
function runAssembly() {
  revealAssembly();
  if (!ready) return;
  Viewer.reset();
  locate(batch().start / (page.phases.length || 1));
  play();
}
function inventory(ids) {
  if (ids.includes(142)) ids = ids.filter((i) => ![143, 144].includes(i));
  const unique = byType(ids);
  return (
    '<div class="inventory">' +
    unique
      .map((t) => {
        const items = ids.filter((i) => partTypes[i] === t);
        return `<div class="item"><b>${items.length} × ${screwTypes.includes(t) ? screwName(t) : part(t)}</b><span>${measure(t)}</span><div>${items.map((i) => `<button data-id="${i}">#${i}</button>`).join("")}</div>${conflicts[t] ? "<em>⚠ " + L("CAD-Name|CAD label|模型名称") + " · " + decimal(conflicts[t]) + "</em>" : ""}</div>`;
      })
      .join("") +
    "</div>"
  );
}
const measureTitle = "Teile und Masse|Parts and dimensions|零件与尺寸";
function partsList() {
  let ids = page.repair || page.number === 1 ? page.ids : indexIds(page);
  const text = L(
    "CAD-Position wählen · Ergänzte Schrauben und gespiegelte Bauteile sind in den CAD-Mengen nicht mitgezählt.|Select a STEP position. Added screws and mirrored components are excluded from CAD counts.|选择模型编号。补绘螺钉和镜像零件不计入CAD数量。",
  );
  el("parts").hidden = !ids.length;
  el("parts").innerHTML = ids.length
    ? "<h2>" + L(measureTitle) + "</h2><p>" + text + "</p>" + inventory(ids)
    : "";
  if (p === 5) {
    el("measurements").hidden = false;
    el("measurements").innerHTML =
      "<h2>" +
      L("Schrauben nach Montageschritt|Fasteners by stage|分步螺钉表") +
      "</h2><p>" +
      L(fixingKey) +
      '</p><div class="register">' +
      pages
        .slice(9, 60)
        .flatMap((k) =>
          configured(k).phases.map((g, j) => {
            const a = instruction(k.number, phaseIds(g));
            if (!a || !a.care || !a.spec.includes("M")) return "";
            return (
              "<div><b>" +
              a.title +
              " · " +
              a.spec +
              "</b><span>" +
              a.care +
              '</span><div><a href="#' +
              k.number +
              "/" +
              (j + 1) +
              '">' +
              k.number +
              " · " +
              (j + 1) +
              "</a></div></div>"
            );
          }),
        )
        .join("") +
      "</div>";
  } else if (p === 3) {
    el("measurements").hidden = false;
    el("measurements").innerHTML =
      "<h2>" +
      L(measureTitle) +
      "</h2><p>" +
      L(
        "Alle Positionen im STEP · Seitenzahlen öffnen die Einbaulage|All STEP instances · page numbers open assembly views|全部STEP实例 · 点击页码查看安装位置",
      ) +
      '</p><div class="register">' +
      [
        ...Object.keys(rings).map(Number),
        50,
        109,
        110,
        ...screwTypes,
        ...nutTypes,
      ]
        .map((t) => {
          const items = instances.filter((i) => partTypes[i] === t);
          const refs = [...new Set(items.flatMap(references))].sort(
            (a, b) => a - b,
          );
          return `<div><b>${items.length} × ${screwTypes.includes(t) ? screwName(t) : part(t)}</b><span>${measure(t)} ${conflicts[t] ? "⚠" : ""}</span><div>${refs.map((i) => '<a href="#' + i + '">' + i + "</a>").join(" ")}</div></div>`;
        })
        .join("") +
      "</div>";
  } else if (p === 58 && !page.repair) {
    el("measurements").hidden = false;
    el("measurements").innerHTML =
      "<h2>⚠ " +
      L("Abweichende Angaben|Discrepancies|尺寸差异") +
      "</h2>" +
      Object.keys(conflicts)
        .map((t) => {
          let i = instances.find((i) => partTypes[i] === +t);
          return link(
            references(i)[0],
            part(+t) +
              " · " +
              (measure(t) || "CAD") +
              " / " +
              decimal(conflicts[t]),
          );
        })
        .join("<br>");
  } else el("measurements").hidden = true;
}
function display() {
  if (!ready || !page.ids.length || !el("tour").hidden) return;
  el("space").hidden = true;
  Viewer.open(page);
  el("space").hidden = false;
  Viewer.resize();
  chooseStyle(classic);
  el("modelStatus").hidden = true;
  if (page.wiring) {
    seek((Wiring.index() + 0.5) / 7);
  } else if (page.repair) {
    seek(0.32);
    if (page.selected !== undefined) Viewer.pick(page.selected);
  } else if (page.phases.length) {
    const requested = Number(location.hash.split("/")[1]) - 1;
    const specific =
      p === 24 && !page.optional && requested === 13
        ? page.phases.length - 1
        : requested;
    if (
      Number.isInteger(specific) &&
      specific >= 0 &&
      specific < page.phases.length
    ) {
      if (state.auto && !(p === 16 && page.phases[specific][0].axis === "L"))
        [22, 23].includes(p) ? startGroup(specific) : single(specific);
      else
        seek(
          (specific +
            (p === 24 && !page.optional && specific === page.phases.length - 1
              ? 1
              : page.phases[specific][0].axis === "L"
                ? 0.96
                : 0.31)) /
            page.phases.length,
        );
    } else {
      seek(0);
      if (state.auto && !page.optional) play();
    }
  } else seek(1);
}
function render() {
  const code = ManualLanguages.code;
  if (typeof offlineBooks === "undefined")
    el("pdf").href = "../output/pdf/TRON-3.8-Classic-" + code + ".pdf?v=public38";
  else {
    el("pdf").removeAttribute("target");
    el("pdf").href = "#";
    el("pdf").onclick = (e) => {
      e.preventDefault();
      const dl = document.createElement("a");
      dl.download = "TRON-3.8-Classic-" + code + ".pdf";
      const bytes = Uint8Array.from(atob(offlineBooks[code]), (c) =>
        c.charCodeAt(0),
      );
      dl.href = URL.createObjectURL(
        new Blob([bytes], { type: "application/pdf" }),
      );
      dl.click();
      setTimeout(() => URL.revokeObjectURL(dl.href), 60000);
    };
  }
  pause();
  el("fixingCount").textContent = "";
  Maintenance.exit();
  document.body.classList.remove("full");
  placeOptions();
  if (location.hash === "#48-detail") history.replaceState(null, "", "#50");
  const hash = location.hash.slice(1) || "1",
    [key, group, id] = hash.split("/");
  const repair = key === "explosion",
    pre = key === "60-preflight",
    tour = key === "60-maintenance";
  el("controlCheck").close();
  RadioImages.close();

  p = repair ? 1 : parseInt(key) || 1;
  if (!pages[p]) p = 1;
  RadioImages.update(repair ? 0 : p, ["1-radio","1-splash"].includes(key) && hash);
  page = configured(pages[p]);
  if (p === 54) page = Wiring.scenes(page);
  const details = {
    13: driverDetail,
    21: sliderDetail,
    24: tailRollerDetail,
    30: frameRollerDetail,

  };
  if (key === p + "-detail" && details[p]) page = details[p];
  Wiring.mount(!!page.wiring);
  el("orbit").hidden = false;
  if (key === "59-model")
    page = {
      ...configured(completeModel),
      title: "Gesamtmodell|Full model|整机",
      copy: "Wähle oben ein Heckservo. Blende die Haube aus, um die Mechanik zu sehen. Klicke ein Teil und danach seinen Namen an, um es zu zentrieren.|Choose one tail servo above. Hide the canopy to inspect the mechanics. Select a part and then its name to centre it.|显示已有STEP几何。上方选择尾舵机。点零件后再点名称居中。",
    };
  const full = key === "59-model";
  const introPage = p <= 8 && !repair && !full;
  document.body.classList.toggle("introPage", introPage);
  if (introPage && p === 1) page = { ...page, ids: [] };
  if (full && !shellVisible)
    page = { ...page, ids: page.ids.filter((i) => i !== 280) };
  modelOptions(full, full);
  tailMenu(
    full ||
      pre ||
      tour ||
      tailPages.includes(p) ||
      (repair && group === "frame"),
  );
  if (!pre && hash !== "60-maintenance") Flight.leave();
  if (pre)
    page = {
      ...pages[60],
      title: "Vorflugcheck|Preflight|飞行前检查",
      copy: "Den Antrieb bis zur Funktionskontrolle gesichert lassen. Alle offenen Punkte vor dem Flug klären.|Keep drive isolated during setup. Resolve all open points before flight.|设置时断开动力。飞行前确认所有待定项。",
    };
  if (repair) {
    const [slug, label, list] = groups.find((g) => g[0] === group) || groups[0],
      allowed = new Set(configured(completeModel).ids),
      ids = range(list).filter((i) => allowed.has(i)),
      selected = ids.includes(+id) ? +id : undefined;
    const source =
      references(selected ?? ids[0]).find((n) => n >= 9) ||
      references(selected ?? ids[0])[0];
    page = {
      repair: true,
      ids,
      phases: [],
      source,
      selected,
      slug,
      view: slug === "tail" ? "back" : "front",
      title: label,
      copy: "Mit dem Schieber die Baugruppe öffnen. Teil anklicken und zum Zentrieren auf den Namen tippen. Positionsnummern sind CAD-Instanzen, keine Bestellnummern.|Spread the assembly using the slider. Select a part then its name to centre. IDs refer to CAD instances, not order codes.|拖动滑块展开。点零件再点名称居中。编号为CAD实例，非订货号。",
    };
  }
  if (!special()) {
    state.page = p;
    save();
  }
  nav();
  const name = tour ? Maintenance.title() : L(page.title);
  $("h1").textContent = introPage && p === 1 ? tr("Montagehandbuch") : name;
  document.title = "TRON 3.8 · " + name;
  el("chapter").textContent =
    String(chapters.indexOf(chapter(p)) + 1).padStart(2, "0") +
    "   /   " +
    (repair ? tr("Ersatzteile") : L(chapter(p)[2]));
  el("page").textContent = p + " / 60";
  $(".paging").hidden = repair;
  el("notice").textContent =
    L(draft) +
    " · " +
    L(
      "Animationen zeigen die Zuordnung. Wege und Reihenfolge sind schematisch. Vor dem Aufbau mit TRON klären.|Motion and order are illustrative. Confirm with TRON before building.|动画路径及顺序为示意。组装前向TRON核实。",
    );
  scrollTo(0, 0);
  if (tour) {
    if (group === "wear") Maintenance.wear();
    else if (group != null && Maintenance.data[+group]) Maintenance.select(+group);
    Maintenance.start();
    return;
  }
  const cad = !!page.ids.length,
    n = page.phases.length,
    animated = n > 0 || repair;
  const options = el("options");
  options.hidden = true;
  options.replaceChildren();
  if ([12, 37, 38, 40].includes(p) && !repair) {
    const sides = {
      12: [
        [242, L("Arm A|Arm A|臂 A")],
        [241, L("Arm B|Arm B|臂 B")],
      ],
      38: [[263, tr("Nickservo")]],
      37: [
        [24, "Roll A"],
        [265, "Roll B"],
      ],
      40: [[tailId(), tr("Heckservo")]],
    };
    options.hidden = false;
    options.innerHTML =
      "<span>" +
      L("Schrauben|Screws|螺钉") +
      "</span>" +
      [...sides[p], [0, L("Übersicht|Overview|总览")]]
        .map(([id, name]) => `<button data-wire="${id}">${name}</button>`)
        .join("");
    options.onclick = (e) => {
      const b = e.target.closest("button[data-wire]");
      if (!b || !ready) return;
      locate(1);
      Viewer.fastenerView(+b.dataset.wire);
      b.setAttribute("aria-pressed", "true");
    };
  }
  if (p === 16 && !repair) {
    options.hidden = false;
    options.innerHTML =
      "<span>" +
      L("Gestänge|Links|连杆") +
      "</span>" +
      [
        "Pitch|Pitch|变距",
        "Roll|Aileron|横滚",
        "Nick|Elevator|升降",
        "Einbau|Fit|安装",
      ]
        .map((name, i) => `<button data-link="${i + 2}">${L(name)}</button>`)
        .join("");
    options.onclick = (e) => {
      const btn = e.target.closest("[data-link]");
      if (!ready || !btn) return;
      const k = Number(btn.dataset.link);
      if (k === 5) single(k);
      else locate((k + 0.96) / page.phases.length);
    };
  }
  if (p === 55 && !repair) {
    options.hidden = false;
    options.innerHTML = [
      [147, L("Führungsöse|Guide eye|导向孔")],
      [0, L("Gesamtansicht|Overview|总览")],
    ]
      .map(([id, name]) => `<button data-wire="${id}">${name}</button>`)
      .join("");
    options.onclick = (e) => {
      const choice = e.target.closest("button[data-wire]");
      if (!ready || !choice) return;
      locate(+choice.dataset.wire ? 1.75 / page.phases.length : 1);
      Viewer.reset();
      if (+choice.dataset.wire) Viewer.wireView(+choice.dataset.wire);
      for (const b of options.querySelectorAll("button"))
        b.setAttribute("aria-pressed", b === choice);
    };
  }
  el("selection").textContent = "";
  el("space").hidden = true;
  el("modelStatus").hidden = !cad || ready;
  el("loadMessage").textContent = tr("CAD wird geladen …");
  el("intro").hidden = cad;
  el("intro").innerHTML = "";
  el("intro").className =
    introPage && [1,6].includes(p) ? "" :
    "reading page" + p + ((introPage && [2,3,4,7,8].includes(p)) || (p === 60 && !pre && !tour) ? " wideGuide" : "");
  $(".switch").hidden = !cad;
  el("camera").hidden = !cad;
  el("introHelp").hidden = !introPage || p !== 1;
  el("introHelp").querySelector("strong").textContent = tr("3D-Modell bedienen");
  el("introHelp").querySelector("span").textContent = tr("Ab Seite 9 kannst du die 3D-Modelle drehen, vergrössern und bewegliche Teile selbst an ihren Platz ziehen.");
  el("gestureHelp").title = tr("3D-Modell bedienen");
  el("gestureHelp").setAttribute("aria-label", tr("3D-Modell bedienen"));
  $("#gestureHelp .brief").textContent = tr("3D-Hilfe");
  $("#gestureHelp .wide").textContent = tr("Drehen · Zoomen · Auswählen");
  el("time").hidden = el("sequenceBar").hidden = !animated;
  const serviceDriver = [13, 30, 48, 49].includes(p) && !page.optional;
  $("#sequenceBar button").textContent = serviceDriver
    ? L("Vormontiert|Preassembled|预装")
    : p === 55
      ? L("Servo|Servo|舵机")
      : tr("Explodiert");
  el("run").textContent = serviceDriver
    ? L("Schrauben sichern ▶|Secure screws ▶|锁固螺钉 ▶")
    : batch(0).total > 1
      ? L("Abschnitt ▶|Section ▶|本段 ▶")
      : p === 55
        ? L("Prüfablauf ▶|Review checks ▶|查看检查步骤 ▶")
        : tr("Zusammenbauen ▶");
  $("#sequenceBar button:last-child").textContent = serviceDriver
    ? L("Gesichert|Secured|已锁固")
    : p === 55
      ? L("Übersicht|Overview|总览")
      : tr("Montiert");
  el("cut").dataset.compact = tr("Schnitt");
  el("cut").hidden = !cad || ([17, 24, 30].includes(p) && !repair);
  el("orbit").title = L("Ansicht einmal drehen|Orbit once|旋转一周");
  el("orbit").setAttribute("aria-label", el("orbit").title);
  el("detail").hidden = !n;
  el("tip").textContent = L(
    "Ziehen zum Drehen · Teil antippen|Drag to rotate · select a part|拖动旋转 · 点击零件",
  );
  el("stepDetails").hidden = !n || !!page.wiring;
  el("stepDetails").open = false;
  el("stepCaption").textContent = L("Einzelteile|Individual parts|单个零件");
  el("individual").hidden = !n;
  el("phases").hidden = el("ticks").hidden = $(".autoplayControl").hidden = !n;
  el("autoplay").checked = state.auto;
  $(".skip").hidden = special();
  $(".skip").style.visibility = page.optional ? "hidden" : "";
  el("paper").hidden = !n;
  el("count").textContent = p < 9 && !repair
    ? L(chapters[0][2]) + " · " + p + " / 8"
    : "TRON 3.8 · CAD";
  el("title").textContent =
    repair && page.selected !== undefined
      ? part(partTypes[page.selected])
      : name;
  el("supply").textContent =
    repair && page.selected !== undefined
      ? measure(partTypes[page.selected])
      : p === 2
        ? L("Ab 14 Jahren|Ages 14+|14岁以上")
        : (p === 60 && !pre) || p === 8 || p === 3
          ? L(provisional)
          : L(draft);
  el("text").textContent = L(page.copy);
  el("jumpLinks").innerHTML = repair
    ? groups
        .map(([slug, label]) => link("explosion/" + slug, L(label)))
        .join(" ")
    : p === 5
      ? '<a href="#measurements" onclick="event.preventDefault();el(&quot;measurements&quot;).scrollIntoView()">' +
        L("Schraubenübersicht ↓|Fastener index ↓|螺钉表 ↓") +
        "</a>"
      : p === 55
        ? ""
        : p === 25
          ? link(55, L(pages[55].title))
          : [36, 56, 3].includes(p)
            ? link(60, tr("RPM-Rechner"))
            : p === 1
              ? link("59-model", tr("Gesamtmodell")) + link(58, "CAD ⚠")
              : p === 60
                ? link("60-preflight", tr("Vorflugcheck")) +
                  link("60-maintenance", Maintenance.title())
                : "";
  if (p === 12 && !repair)
    el("jumpLinks").innerHTML = [242, 241]
      .map(
        (id, i) =>
          '<button type="button" data-grip="' +
          id +
          '" onclick="single(0,' +
          id +
          ')">↻ ' +
          L(
            i === 0
              ? "Arm A aufsetzen|Fit arm A|装上 A 臂"
              : "Arm B aufsetzen|Fit arm B|装上 B 臂",
          ) +
          "</button>",
      )
      .join("");
  if ((details[p] || p === 48 || p === 50) && !repair)
    el("jumpLinks").innerHTML = page.optional
      ? link(page.returnPage ?? p, L("Zur Montage|Back to assembly|返回装配"))
      : link(
          p === 48 ? 50 : p + "-detail",
          L(
            "Optional · Explosionsansicht|Optional · exploded view|可选 · 分解图",
          ),
        );
  if (p === 52)
    el("jumpLinks").innerHTML = link(
      "16/4",
      L("Gestängemasse|Link dimensions|连杆尺寸"),
    );
  el("phases").replaceChildren();
  delete el("phases").dataset.start;
  el("ticks").replaceChildren();
  el("stepGroups").replaceChildren();
  el("stepGroups").hidden = true;
  el("taskBody").scrollTop = 0;
  el("jumpLinks").hidden = false;
  el("flow").innerHTML = "";
  cue(page.wiring ? Wiring.index() : 0);
  partsList();
  if (cad) {
    requestModel();
    display();
  } else {
    row = [, , , , , L(page.copy), el("supply").textContent];
    if (pre) {
      Flight.show();
    } else if (p === 60) {
      el("intro").innerHTML = calculator();
      updateRPM();
    } else el("intro").innerHTML = p === 5 ? toolsGuide() : guidePage();
    if (introPage) {
      el("parts").hidden = true;
      const next = ["Zur Sicherheit|Safety|安全|Sicurezza|Sécurité", ...pages.slice(3,9).map(k => k.title), "Zur Montage|Start assembly|开始组装|Montaggio|Montage"];
      el("next").textContent = L(next[p-1]) + " →";
      if (p === 1) {
        el("flow").innerHTML = [1,2,4].map(i => {
          const [number, , label] = chapters[i];
          return `<a href="#${number}">${String(i+1).padStart(2,"0")} · ${L(label)} →</a>`;
        }).join("");
        el("title").textContent = tr("Vor dem Aufbau");
        el("supply").textContent = "TRON 3.8 · " + L(draft);
        el("jumpLinks").innerHTML = link("59-model", tr("Gesamtmodell"));

      }
      if (p === 6) {
        el("title").textContent = tr("Elektronik im Überblick");
        el("supply").textContent = tr("4 Servos · Regler · Motor · FBL");
      }
    }
  }
}
function plate() {
  if (!ready) return;
  pause();
  const wasClassic = classic,
    progress = t;
  chooseStyle(p !== 54);
  Viewer.reset();
  if (page.wiring) {
    const saved = step;
    const cards = Wiring.ids().map((_, i) => {
      Viewer.seek((i + 0.5) / 7);
      return `<button onclick="el('plates').close();single(${i})"><img src="${Viewer.capture(800, 480)}">${Wiring.code(i)} · ${Wiring.names(i)}</button>`;
    });
    el("platePages").innerHTML =
      "<h2>" +
      L(page.title) +
      " · " +
      el("fbl").selectedOptions[0].textContent +
      '</h2><div class="cards">' +
      cards.join("") +
      "</div>";
    Viewer.seek((saved + 0.5) / 7);
    chooseStyle(wasClassic);
    el("plates").showModal();
    return;
  }
  el("platePages").innerHTML =
    "<h2>" +
    L(page.title) +
    "</h2><p>" +
    L(page.copy) +
    '</p><div class="cards">' +
    page.phases
      .map((g, i) => {
        seek(
          p === 24 && !page.optional && i === page.phases.length - 1
            ? 1
            : (i + (p === 12 && i === 0 ? 0.2 : 0.35)) / page.phases.length,
        );
        return `<button onclick="el('plates').close();single(${i})"><img src="${Viewer.capture(800, 480)}">${i + 1} · ${workshopRow(p, phaseIds(g))}</button>`;
      })
      .join("") +
    "</div>";
  el("plates").showModal();
  chooseStyle(wasClassic);
  seek(progress);
}
window.addEventListener("beforeprint", () => {
  el("printSheet").innerHTML = el("plates").open
    ? el("platePages").innerHTML
    : "<h2>TRON 3.8 · " +
      $("h1").textContent +
      "</h2>" +
      (!el("tour").hidden
        ? el("tour").innerText
        : (!el("intro").hidden
            ? el("intro").innerHTML
            : ready
              ? '<img style="max-width:100%" src="' +
                (page.wiring || p === 16
                  ? Viewer.capture(1280, 800)
                  : $("canvas").toDataURL()) +
                '">'
              : "") +
          "<p>" +
          el("text").textContent +
          "</p>" +
          (page.wiring
            ? el("supply").textContent + el("flow").innerHTML
            : page.phases
                .map(
                  (g, i) =>
                    `<div>${i + 1} · ${workshopRow(p, phaseIds(g))}</div>`,
                )
                .join(""))) +
      "<p>" +
      L(draft) +
      "</p>";
});
el("seek").oninput = (e) => {
  const group = batch(), x = +e.target.value / 1000;
  locate(group.total > 1 && !page.wiring && !page.repair
    ? Math.min(group.end, (group.start+x*(group.stop-group.start))/page.phases.length)
    : x);
};
el("autoplay").onchange = (e) => {
  state.autoChosen = true;
  state.auto = e.target.checked;
  save();
  if (!state.auto) pause();
};
el("query").oninput = results;
el("parts").onclick = (e) => {
  const x = e.target.closest("[data-id]");
  if (!x || !ready) return;
  pause();
  const id = +x.dataset.id;
  Viewer.pick(id, true);
  if (page.repair) {
    history.replaceState(null, "", "#explosion/" + page.slug + "/" + id);
    page.source = references(id).find((n) => n >= 9) || references(id)[0];
    el("title").textContent = part(partTypes[id]);
    el("supply").textContent = measure(partTypes[id]);
    cue(0);
  }
  el("viewport").scrollIntoView({ block: "center" });
};
for (const id of ["finder", "workMenu"])
  el(id).onclick = (e) => {
    if (e.target.closest("a")) el(id).close();
  };
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("full")) full();
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    findStep();
    return;
  }
  if ($("dialog[open]") || e.target.isContentEditable || e.target.matches("input:not(#seek):not(#autoplay),select,textarea")) return;
  if (!el("tour").hidden) {
    if (["ArrowLeft","ArrowUp","ArrowRight","ArrowDown"].includes(e.key)) {
      e.preventDefault();
      el(["ArrowLeft","ArrowUp"].includes(e.key) ? "prevCheck" : "nextCheck").click();
    }
    return;
  }
  if (e.target === el("autoplay") && e.code === "Space") return;
  if (e.code === "Space" && !el("time").hidden && !e.altKey && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    e.preventDefault();
    if (ready && !e.repeat) play();
    return;
  }
  if (e.target === el("seek")) return;
  if (e.key === "ArrowRight") {
    if (step + 1 < page.phases.length) complete();
    else jump(1);
  }
  if (e.key === "ArrowLeft") move(-1);
});
document.addEventListener("click", (e) => {
  if (!page?.wiring || !ready) return;
  const link = e.target.closest("a[href^='#54-']");
  if (link && link.hash === location.hash) {
    e.preventDefault();
    Viewer.reset();
  }
});
window.addEventListener("hashchange", () => {
  if (page?.wiring && /^#54(-[2-8])?$/.test(location.hash)) {
    pause();
    const k = Wiring.index();
    nav();
    if (ready) seek((k + 0.5) / 7);
    else cue(k);
    return;
  }
  render();
});
function openGestureHelp() {
  const dialog = el("gestures");
  const running = !!frame,
    end = playbackEnd,
    origin = page;
  if (running) pause();
  el("gestureTitle").textContent = tr("3D-Modell bedienen");
  dialog.querySelector("button").setAttribute("aria-label", tr("Schliessen"));
  const items = [
    [
      "↻",
      tr("Modell drehen"),
      tr("Ziehe mit dem Finger oder der Maus am Hintergrund."),
    ],
    [
      "＋",
      tr("Zoomen"),
      tr(
        "Spreize zwei Finger oder führe sie zusammen. Mit dem Mausrad oder den Tasten + und − geht es auch.",
      ),
    ],
    ...(page.phases.length && !page.wiring && p !== 55
      ? [
          [
            "⇄",
            tr("Teil bewegen"),
            tr(
              "Ziehe ein bewegliches Teil entlang seiner Einbaurichtung vor oder zurück. Der Regler unter dem Modell bewegt die gesamte Montage.",
            ),
          ],
        ]
      : []),
    [
      "◎",
      tr("Teil näher ansehen"),
      tr(
        "Tippe auf ein Teil und dann auf seinen eingeblendeten Namen. Mit ⟲ kommst du zur Ausgangsansicht zurück.",
      ),
    ],
    [
      "✥",
      tr("Ansicht verschieben"),
      tr(
        "Ziehe mit zwei Fingern oder halte beim Ziehen mit der Maus die Umschalttaste gedrückt.",
      ),
    ],
  ];
  dialog.querySelector("dl").innerHTML = items
    .map(
      ([symbol, action, instruction]) =>
        `<dt><span aria-hidden="true">${symbol}</span>${action}</dt><dd>${instruction}</dd>`,
    )
    .join("");
  dialog.onclose = () => {
    if (
      running &&
      origin === page && ready && !document.hidden
    ) {
      play(end);
    }
  };
  dialog.showModal();
}
el("gestureHelp").onclick = el("introHelp").onclick = openGestureHelp;
const phoneLayout = matchMedia("(max-width:760px), (orientation:landscape) and (max-height:540px)");
function placeOptions() {
  if (phoneLayout.matches && !document.body.classList.contains("full")) el("stepGroups").before(el("options"));
  else el("stage").before(el("options"));
}
phoneLayout.addEventListener("change", placeOptions);
placeOptions();
window.addEventListener("manual-language", render);
render();
