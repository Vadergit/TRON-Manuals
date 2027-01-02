const $ = (s) => document.querySelector(s),
  el = (id) => document.getElementById(id);
const expand = (s) =>
  s
    ? s.split(" ").flatMap((a) => {
        let [l, r = l] = a.split("-").map(Number);
        return Array.from({ length: r - l + 1 }, (_, i) => l + i);
      })
    : [];
// Keep the original PDF page numbers in URLs and printed references.
const pages = [...new Set(rows.map((r) => +r[0]))];
const menuLabels = {
  9: "Endkappen ausbauen",
  10: "Blatthalter und Drucklager",
  11: "Blattlagerwelle",
  12: "Endkappen und Stifte",
  13: "Fettöffnungen und Arme",
  14: "Mitnehmer und Hauptwelle",
  15: "Taumelscheibe",
  16: "Taumelscheibe und Gestänge",
  19: "Heckhebel und Lager",
  20: "Blatthalter und Pitchschieber",
  21: "Heckwelle",
  22: "Querstift und Riemen",
  23: "Umlenk- und Andruckrolle",
  26: "Heckrohr und Finne",
  27: "Haubenhalter",
  28: "Akkuträger und Platten",
  29: "Heckrohrklemmung",
  30: "Spannarm",
  32: "Erste Führungsschiene",
  33: "Nickservo und Reglerplatte",
  35: "Motorträger",
  36: "Ritzel und Motor",
  37: "Lagerrohr und Servoträger",
  38: "Servorahmen und Lager",
  40: "Führung und Heckservo",
  43: "Unterrahmen / Teil 1",
  44: "Unterrahmen / Teil 2",
  45: "Landegestell und Akkuträger",
  48: "Hauptzahnrad und Nabe",
  50: "Adapter und Scheiben",
  52: "Hauptwelle und Antrieb",
  53: "Verdrehsicherung und Führung",
  57: "Gestänge und Scheiben",
  58: "Haubenverschlüsse",
  59: "Hauptrotorblätter",
};
const bladeTitle = "Rotorblätter montieren";
const isDirectionCheck = r => ["rotationCheck", "beltCheck51"].includes(r?.[4]);
const menuSteps = rows.flatMap((r, i) => {
  const page = +r[0], first = rows.findIndex(a => a[0] === r[0]);
  if (i === first) return [{page, step: 0, label: menuLabels[page] || r[1]}];
  if (page === 54) {
    const step = i - first;
    const label = step === 1 ? "Kabelwege im Überblick" : step === 2 ? "Flybarless-Anschlüsse" : r[1];
    return [{page, step, label}];
  }
  if (r[4] === "escMount" || isDirectionCheck(r)) return [{page, step: i - first, label: r[1]}];
  if (r[4] === "hub") return [{page, step: i-first, label: "Zentralstück und Dämpfer"}];
  if (r[4] === "tailBlades") return [{page, step: i-first, label: "Heckrotorblätter"}];
  return [];
});
const chapters = [
  [1, "Vorbereitung"],
  [9, "Rotorkopf"],
  [18, "Heckrotor und Heckrohr"],
  [27, "Rahmen, Motor und Lager"],
  [39, "Chassis, Kufen und Servos"],
  [48, "Hauptantrieb und Endmontage"],
  [54, "Verkabelung", 1],
  [56, "Einstellung und Haube"],
  [59, "Rotorblätter und Drehrichtung"],
  [60, "Wartung und Vorflugkontrolle"],
];
// A chapter can start partway through a PDF page. Steps are zero-based.
const group = (page, step = 0) => chapters.findLast(
  ([start, , first = 0]) => start < page || (start === page && first <= step),
)[1];
let p,
  j,
  row,
  list,
  ready = false,
  err = false,
  cad = false,
  wantsModel = false,
  driveReturn = 0,
  serviceRequested = false,
  t = 0,
  raf = 0,
  resumeRotation = null,
  rate = 1,
  n = 1,
  cache = {};
try {
  cache = JSON.parse(localStorage.eliteManual || "{}");
} catch {}
let done = new Set((cache.done || []).filter((a) => pages.includes(a)));
const save = () => {
  try {
    localStorage.eliteManual = JSON.stringify({
      page: p,
      done: [...done],
      step: j,
    });
  } catch {}
};
const address = (a, b = 0) => "#" + a + (b ? "-" + (b + 1) : "");
function go(a, b = 0) {
  if (a >= 1 && a <= 60 && location.hash !== address(a, b)) {
    // Commit navigation in the click handler so a second tap sees the new step.
    history.pushState(null, "", address(a, b));
    route();
  }
  el("finder").close();
}
const flightPages = ["#60", "#60-preflight", "#60-maintenance"];
function jump(d) {
  if (p === 60) {
    const next = flightPages[flightPages.indexOf(location.hash) + d];
    if (next) { location.hash = next; return; }
  }
  const dest = pages[pages.indexOf(p) + d];
  if (dest) go(dest);
}
// Optional views follow the required assembly steps.
const driverSource = (step) => ["driverOne", "driverTwo"].indexOf(step?.[4]);
const optionalService = (step) => driverSource(step) >= 0 || ["swash", "idler", "tailIdler", "freewheel", "mainGear", "slider"].includes(step?.[4]);
const hasNextStep = () => !!list[j + 1] && !optionalService(list[j + 1]);
function move(d) {
  if (row[4] === "slider") return go(20, 1);
  if (row[4] === "idler") return go(30);
  if (p === 12 && row[4] === "capOut") return go(12);
  if (p === 48 && optionalService(row)) return go(48, driveReturn);
  if (driverSource(row) >= 0) return go(p, driverSource(row) + (d > 0 ? 1 : 0));
  if (d > 0 ? hasNextStep() : list[j + d]) go(p, j + d);
  else jump(d);
}
function revealAssembly() {
  if (document.body.classList.contains("full")) return;
  if (matchMedia("(orientation: landscape) and (max-height:540px)").matches)
    $(".task").scrollTop = 0;
  else if (innerWidth > 760) return;
  window.scrollTo(0, 0);
}
function complete() {
  if (p === 60) return jump(1);
  pause();
  clearArticle();
  const animate = el("autoplay").checked;
  if (cad && row[4] && !optionalService(row) && t < 1) {
    // The boundary is the CAD end pose of this operation and the exact
    // starting pose of the next. Never wait for another animation frame.
    const count = sequence(row)?.stages.length || n;
    const next = Math.floor(t * count) + 1;
    seek(next / count, true);
    if (next < count) {
      revealAssembly();
      if (animate) play();
      return;
    }
  }
  if (row[4] === "slider" || row[4] === "idler" || row[4] === "capOut" || (p === 48 && optionalService(row)) || driverSource(row) >= 0) move(1);
  else if (row[4] === "tailIdler") go(p, 1);
  else if (hasNextStep()) move(1);
  else {
    done.add(p);
    save();
    jump(1);
  }
}
function normalNext() {
  if (row[4] === "capOut" && p === 9) return tr("Zentralstück und Dämpfer") + " →";
  if (row[4] === "idler" || row[4] === "capOut") return tr("Zur Montage") + " →";
  if (p === 51 && row[4] === "boomFeed") return tr("Weiter") + " · " + tr("Riemenlauf prüfen") + " →";
  if (row[4] === "slider" || (p === 48 && optionalService(row))) return tr("Zurück zur Montage") + " →";
  if (p < 9)
    return (
      {
        1: tr("Zur Sicherheit"),
        2: tr("Technische Daten"),
        3: tr("Über TRON"),
        4: tr("Zum Werkzeug"),
        5: tr("Zur Elektronik"),
        6: tr("Zum Akku"),
        7: tr("Zu den Rotorblättern"),
        8: tr("Zum Rotorkopf"),
      }[p] + " →"
    );
  return hasNextStep() || row[4] === "tailIdler" || driverSource(row) >= 0
    ? tr("Weiter →")
    : p === 60
      ? (location.hash === "#60-preflight" ? Maintenance.title() : tr("Vorflugcheck")) + " →"
      : done.has(p)
        ? tr("Nächste Seite →")
        : tr("Abschliessen & weiter →");
}
function mark() {
  if (p === 1) return go(9);
  if (done.has(p)) {
    done.delete(p);
    save();
    route();
  } else {
    done.add(p);
    save();
    if (p < 60) jump(1);
    else route();
  }
}
function updateGestureHelp() {
  const intro = el("introHelp");
  intro.hidden = p !== 1;
  if (p === 1) {
    intro.querySelector("strong").textContent = tr("3D-Modell bedienen") + " →";
    intro.querySelector("span").textContent = tr(
      "Ab Seite 9 kannst du die 3D-Modelle drehen, vergrössern und bewegliche Teile selbst an ihren Platz ziehen.",
    );
  }
  const movable = !!sequence(row) && !["idlerCheck", "escMount", "boomFeed", "rodCheck", "armLock"].includes(row[4]);
  const help = el("gestureHelp");
  help.title = tr("3D-Modell bedienen");
  help.setAttribute("aria-label", help.title);
  help.querySelector(".brief").textContent = tr("3D-Hilfe");
  help.querySelector(".wide").textContent = movable
    ? tr("Drehen · Zoomen · Teile ziehen")
    : tr("Drehen · Zoomen · Auswählen");
  el("tip").hidden = !!sequence(row) || !row[4] || row[4] === "gearCheck";
}
function openGestureHelp() {
  const dialog = el("gestures");
  const running = !!raf,
    end = stopAt,
    origin = row;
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
    ...(p === 1 || (sequence(row) && !["idlerCheck", "boomFeed", "rodCheck", "armLock"].includes(row[4]))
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
      origin === row &&
      cad &&
      !document.hidden &&
      !Repair.active
    ) {
      play();
      stopAt = end;
    }
  };
  dialog.showModal();
}
el("gestureHelp").onclick = el("introHelp").onclick = openGestureHelp;
function stepContent(i, label, measure) {
  return `<b>${i + 1}</b><span>${tr(label)}${measure ? `<em>${measure}</em>` : ""}</span>`;
}

function compareWashers() {
  el("tailWasherNote").hidden = p !== 40;
  showAssemblyDialog(el("washerDialog"));
}
function showAssemblyDialog(dialog) {
  const running = !!raf, origin = row, end = stopAt;
  pause();
  dialog.onclose = () => {
    if (running && origin === row && cad && !document.hidden && !Repair.active) {
      play();
      stopAt = end;
    }
  };
  dialog.showModal();
  dialog.scrollTop = 0;
}

function route() {
  const back = el("manualReturn");
  queueMicrotask(()=>window.innovationStep?.());
  const tip = el("bearingTip");
  tip.hidden = true;
  tip.open = false;
  el("cageOpen").hidden = true;
  if (el("cageDialog").open) el("cageDialog").close();
  el("washerCompare").hidden = true;
  el("socketOpen").hidden = true;
  if (el("socketDialog").open) {
    el("socketDialog").onclose = null;
    el("socketDialog").close();
  }
  if (el("washerDialog").open) {
    el("washerDialog").onclose = null;
    el("washerDialog").close();
  }
  el("controlCheck").close();
  RadioImages.close();
  if (!el("tour").hidden) Maintenance.exit();
  if (el("gestures").open) {
    el("gestures").onclose = null;
    el("gestures").close();
  }
  if (el("plates").open) el("plates").close();
  if (el("hubTool").open) el("hubTool").close();
  clearArticle();
  pause();
  el("rpmParts").hidden = true;
  if (location.hash.startsWith("#explosion/")) {
    Flight.leave();
    cad = wantsModel = false;
    document.body.classList.remove("full", "introPage");
    back.hidden = false;
    Repair.open();
    requestModel();
    return;
  }
  Repair.close();
  const openRadio = ["#1-radio", "#1-splash"].includes(location.hash) && location.hash;
  if (openRadio) history.replaceState(null, "", "#1");
  const openLever = location.hash === "#60-maintenance-tail-lever";
  const openResonance = location.hash === "#60-maintenance-resonance";
  if (openLever || openResonance) history.replaceState(null, "", "#60-maintenance");
  const tourPage = location.hash === "#60-maintenance";
  const preflight = location.hash === "#60-preflight";
  const m = location.hash.slice(1).split("-").map(Number);
  // Old end-cap bookmarks now open the same phase of the canopy assembly.
  if (m[0] === 27 && m[1] === 3) {
    m.splice(0, 2, 58, 1);
    history.replaceState(null, "", m[2] ? "#" + m.join("-") : "#58");
  }
  // Preserve old elevator servo links, including individual animation phases.
  if (m[0] === 32 && m[1] === 3) {
    m.splice(0, 2, 33, 1);
    history.replaceState(null, "", m[2] ? "#" + m.join("-") : "#33");
  }
  if (m[0] === 17 || m[0] === 55) {
    m.splice(0, m.length, m[0] === 17 ? 18 : 36);
    history.replaceState(null, "", address(m[0]));
  }
  p = pages.includes(m[0]) ? m[0] : 1;
  el("spares").href = "#explosion/" + Repair.groupFor(p);
  if (p !== 60) Flight.leave();
  else if (!flightPages.includes(location.hash)) history.replaceState(null, "", "#60");
  document.body.classList.toggle("introPage", p < 9);

  list = location.hash === "#59-model" ? [completeModel] : rows.filter((r) => +r[0] === p);
  j = (m[1] || 1) - 1;
  if (!list[j]) j = 0;
  if (list[j][4] === "capFit" && location.hash === "#12-1-out") {
    list[j] = [...list[j]];
    list[j][1] = "Endkappen ausbauen";
    list[j][2] = rows.find(r => r[4] === "capOut")[2];
    list[j][4] = "capOut";
    list[j][5] = "Beide Kappen sind ausgebaut. Prüfe die O-Ringe vor dem Wiedereinbau.";
  }
  row = list[j];
  back.hidden = p !== 60;
  if (back.hidden) back.setAttribute("href", ["#59-model", "#12-1-out"].includes(location.hash) ? location.hash : address(p,j));
  if (!optionalService(row)) serviceRequested = false;
  updateGestureHelp();
  el("autoplay").parentElement.hidden = !row[4] || optionalService(row);
  save();
  const [, rawTitle, ids, , path, txt] = row;
  const title = tourPage ? Maintenance.title() : p === 60
    ? tr(preflight ? "Vorflugcheck" : "RPM-Rechner") : tr(rawTitle);

  document.title =
    (p === 1 ? tr("Montagehandbuch") : title) + " · TRON 7.0 Elite";

  $("h1").textContent = p === 1 ? tr("Montagehandbuch") : title;
  el("title").textContent = !ids
    ? title
    : path
      ? path === "r"
        ? tr("Lösen und sichern")
        : ["inspect", "gearCheck"].includes(path) ? tr("Sichtprüfung")
        : path === "s"
          ? tr("Schrauben einsetzen")
          : tr("Teile einsetzen")
      : tr(row[1] === "Pitchschieber" ? "Ab Werk montiert" : row[1] === "Riemenspanner vorspannen" ? "Vier volle Umdrehungen" : "Sichtprüfung");
  el("page").textContent = tr("S. {0}", p) + " / 60  ⌄";
  $(".paging button").disabled = p === 1;
  $(".paging button:last-child").disabled = tourPage;
  el("text").textContent = tr(txt);
  if (row[4] === "tube" && p === 37) {
    tip.hidden = false;
    tip.querySelector("summary").textContent = tr("Tipp zum Lagerwechsel");
    tip.querySelectorAll("p")[0].textContent = tr("Nur zum Wechseln der Lager. Trage hitzebeständige Handschuhe. Lege das ausgebaute Lagerrohr auf eine temperaturgeregelte Heizplatte und erwärme es auf 60–80 °C.");
    tip.querySelectorAll("p")[1].textContent = tr("Oft lösen sich die Lager von selbst. Falls nötig, drücke das alte Lager von der Gegenseite mit einem passenden Dorn gleichmässig am Aussenring heraus. Nicht am Lagersitz hebeln.");
  }
  renderMeasurements();
  const service = list.findIndex(optionalService);
  const wiringStep = p === 54 && j > 0;
  const offset = wiringStep ? 1 : 0;
  const required = p === 54 ? (wiringStep ? list.slice(1) : list.slice(0,1))
    : service < 0 ? list : list.slice(0, service);
  const preview = p === 14 ? list.find(step => driverSource(step) === j)
    : list[service];
  const gear = el("gearLink");
  gear.hidden = p !== 48 || optionalService(row);
  if (!gear.hidden) {
    const index = list.findIndex(step => step[4] === "mainGear");
    if (!gear.querySelector("svg")) gear.append($("#serviceLink svg").cloneNode(true));
    gear.querySelector(".subject").textContent = tr(list[index][1]);
    gear.querySelector("strong").textContent = tr("Aufbau im Detail");
    gear.querySelector(".note").textContent = tr("Kein Zerlegen nötig");
    gear.onclick = () => {
      driveReturn = j;
      serviceRequested = true;
      go(48, index);
      revealAssembly();
    };
  }
  const link = el("serviceLink");
  link.hidden = !preview || optionalService(row) || (p === 20 && j !== 1) || row[4] === "beltPusher";
  if (!link.hidden) {
    const image = {
      idler: "tensionerPreview",
      slider: "sliderPreview",
      tailIdler: "rollerPreview",
      swash: "swashPreview",
      freewheel: "freewheelPreview",
    }[preview[4]] || "driverPreview";
    for (const img of link.querySelectorAll("img"))
      img.hidden = !img.classList.contains(image);
    link.querySelector(".subject").textContent = tr(preview[1]);
    link.querySelector("strong").textContent = tr(preview[4] === "slider" ? "Animation ansehen" : "Aufbau im Detail");
    link.querySelector(".note").textContent = tr("Kein Zerlegen nötig");
    link.onclick = () => {
      if (p === 48) driveReturn = j;
      serviceRequested = true;
      go(+preview[0], rows.filter(r=>r[0]===preview[0]).indexOf(preview));
      revealAssembly();
    };
  }
  el("count").textContent =
    p < 9
      ? tr("Vorbereitung · {0} von {1}", pages.indexOf(p) + 1, pages.indexOf(9))
      : optionalService(row)
        ? tr("Optional · Kein Zerlegen nötig")
        : tr("Teil {0} von {1}", j + 1 - offset, required.length);
  el("progress").textContent = tr("{0} / {1} Seiten", done.size, pages.length);
  $("progress").value = done.size / pages.length;
  el("ticks").innerHTML = required
    .map(
      (s, i) =>
        '<a aria-label="' +
        tr(s[1]) +
        '" class="' +
        (i + offset <= (driverSource(row) >= 0 ? driverSource(row) : row[4] === "tailIdler" ? 0 : j) ? "lit" : "") +
        '" href="' +
        address(p, i + offset) +
        '"></a>',
    )
    .join("");
  el("flow").classList.toggle("stepList", p >= 9 && p !== 60 && !wiringStep && required.length > 1);
  el("flow").innerHTML =
    p === 1
      ? '<div><a href="#9">01　' +
        tr("Rotorkopf") +
        ' →</a><a href="#18">02　' +
        tr("Heckrotor") +
        ' →</a><a href="#32">03　' +
        tr("Chassis") +
        ' →</a><a href="#48">04　' +
        tr("Antrieb") +
        " →</a></div>"
      : required.length > 1
        ? required.map((s, i) =>
            `<a href="${address(p, i)}"${i === j ? ' class="current" aria-current="step"' : ""}>${stepContent(i, s[1], stepMeasure(s))}</a>`
          ).join("")
        : "";
  if (wiringStep) {
    el("flow").innerHTML =
      '<div class="wireLinks">' +
      list
        .map((r, i) => {
          if (!i) return "";
          const lead = Wiring.leads[i - 3];
          const color = lead
            ? "#" + lead[1].toString(16).padStart(6, "0")
            : "#526074";
          return (
            '<a href="' +
            address(p, i) +
            '" class="' +
            (i === j ? "current" : "") +
            '" ' +
            (i === j ? 'aria-current="step"' : "") +
            '><b style="background:' +
            color + (lead ? ';color:'+Wiring.ink(i-3) : "") +
            '">' +
            (lead ? Wiring.port(i - 3) : ["✂", "3D", "FBL"][i]) +
            "</b>" +
            tr(r[1]) +
            "</a>"
          );
        })
        .join("") +
      "</div>";
  }
  el("pinionRPM").hidden = row[4] !== "pinion";
  el("pinionRPM").textContent = tr("RPM-Rechner") + " →";
  el("next").textContent = normalNext();
  $(".skip").textContent =
    p === 1
      ? tr("Zur Montage · Seite 9 →")
      : done.has(p)
        ? tr("✓ Erledigt · rückgängig")
        : p < 60
          ? tr("Seite abschliessen & weiter")
          : tr("Seite abschliessen");
  $(".actions button").disabled = p === 1 && !j;
  const activeMenu = menuSteps.findLast(item => item.page === p && item.step <= j);
  const html = chapters.map(([,title], i) => {
    const number = String(i + 1).padStart(2, "0");
    const open = group(p, j) === title;
    if (open) el("chapter").textContent = number + "   /   " + tr(title);
    const links = menuSteps.filter(m => group(m.page,m.step) === title).map(m => {
      const attrs = !preflight && !tourPage && m === activeMenu ? 'class="sub current" aria-current="step"' : 'class="sub"';
      const mark = done.has(m.page) ? "<i>✓</i>" : "";
      return `<a ${attrs} href="${address(m.page,m.step)}"><b>${m.page}</b><span>${tr(m.page === 60 ? "RPM-Rechner" : m.label)}</span>${mark}</a>`;
    });
    if (title === group(60)) links.push(
      `<a ${preflight ? 'class="sub current" aria-current="step"' : 'class="sub"'} href="#60-preflight"><b>60</b><span>${tr("Vorflugcheck")}</span></a>`,
      `<a ${tourPage ? 'class="sub current" aria-current="step"' : 'class="sub"'} href="#60-maintenance"><b>60</b><span>${Maintenance.title()}</span></a>`);
    return `<details ${open ? "open" : ""}><summary><b>${number}</b><span>${tr(title)}</span></summary>${links.join("")}</details>`;
  }).join("");
  $("nav").innerHTML = '<div class="eyebrow">' + tr("Bauanleitung") + '</div>' + html;
  el("workNav").innerHTML = html;
  const at = $("nav .current"), aside = $("aside");
  if (at && aside.clientHeight && (at.getBoundingClientRect().bottom > innerHeight - 24 ||
      at.getBoundingClientRect().top < 65)) aside.scrollTop = at.offsetTop - innerHeight * .46;
  el("selection").textContent = "";

  el("intro").innerHTML = introContent(p);
  renderGuide();
  if (el("photos").hidden) switchView(!!ids);
  else showPhotos();
  $(".task").scrollTop = 0;
  el("taskBody").scrollTop = 0;
  window.scrollTo(0, 0);
  RadioImages.update(p, openRadio);
  if (tourPage) Maintenance.start(openLever, openResonance);
}
let inkMode = false;
try {
  inkMode = localStorage.eliteView === "classic";
} catch {}
const requestedView = new URLSearchParams(location.search).get("view");
if (requestedView === "classic" || requestedView === "3d")
  inkMode = requestedView === "classic";
function syncStyle() {
  el("classic").hidden = !row[2];
  for (const id of ["model", "classic"]) {
    const active = wantsModel && (id === "classic") === inkMode;
    el(id).classList.toggle("chosen", active);
    el(id).setAttribute("aria-pressed", String(active));
  }
  el("viewport").classList.toggle("ink", inkMode && wantsModel);
  Viewer.classic(inkMode);
  el("figureBar").hidden = !(cad && inkMode);
  el("figureId").textContent = tr("Abb.") + " " + p + "." + (j + 1);
  el("figureName").textContent = el("title").textContent;
}
function chooseStyle(value) {
  inkMode = value;
  try {
    localStorage.eliteView = value ? "classic" : "3d";
  } catch {}
  const url = new URL(location.href);
  if (url.searchParams.has("view")) {
    url.searchParams.set("view", value ? "classic" : "3d");
    history.replaceState(null, "", url);
  }
  if (!wantsModel) switchView(true);
  else syncStyle();
}
function showPhotos() {
  switchView(false);
  el("intro").hidden = false;
  el("photos").classList.add("chosen");
  el("title").textContent =
    p === 1 ? tr("Vor dem Aufbau") : tr("Elektronik im Überblick");
  guideControls();
}
el("bladeRoot").onchange = () => {
  pause();
  n = Viewer.open(row);
  lastCue = null;
  stopAt = 1;
  seek(0);
  if (el("autoplay").checked) play();
};
// Group boundaries follow the work on the bench. Keep absolute indices so
// playback, search results and the printed phase links use the same addresses.
const phaseBreaks = {
  escFrame: [2,4], joinLeft: [3,5,7], driveFrame: [3,5,8], closeFrame: [3,7,9,11],
  capOut: [2,5], capFit: [3], driverOne: [4], driverTwo: [4], swash: [2],
  tail: [2], slider: [3,5], beltPusher: [3], tailIdler: [3], boomGuide: [2,6],
  tailRod: [3], elevator: [4], tailBracket: [2,6],
  rollOne: [3], rollTwo: [3], freewheel: [4], mainGear: [4],
  gearMesh: [3], capNut: [2],
};
const pageBreaks = {14: [4], 52: [3], 54: [2,5]};

function groupSteps(container, cuts, current) {
  const bar = el("stepGroups");
  bar.replaceChildren();
  bar.hidden = true;
  const steps = Array.from(container.children);
  if (steps.length <= 4 || p < 9 || p === 60) return;
  const names = container.id === "flow" && ({
    14: ["Mitnehmer", "Hauptwelle"],
    52: ["Hauptantrieb", "Riemenspannung"],
  })[p];
  const starts = [0, ...(cuts || [])].filter(i => i < steps.length);
  while (steps.length - starts.at(-1) > 4) starts.push(starts.at(-1) + 3);
  for (const [group, start] of starts.entries()) {
    const end = starts[group+1] ?? steps.length;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = names?.[group] ? tr(names[group]) : (start+1) + "–" + end;
    button.title = steps.slice(start,end).map(s =>
      s.getAttribute("aria-label") || Array.from(s.childNodes, n => n.textContent).join(" ")
    ).join(" · ");
    button.setAttribute("aria-label", button.textContent + " · " + button.title);
    button.onclick = () => steps[start].click();
    bar.append(button);
    for (const step of steps.slice(start,end)) step.dataset.group = group;
  }
  bar.hidden = false;
  showStepGroup(container,current);
}

function showStepGroup(container, current) {
  const bar = el("stepGroups");
  if (bar.hidden) return;
  const active = container.children[current]?.dataset.group ?? "0";
  Array.from(bar.children).forEach((button,i) =>
    button.setAttribute("aria-pressed",String(i === Number(active))));
  for (const step of container.children) step.hidden = step.dataset.group !== active;
}

function switchView(show) {
  if (p === 60) el("flow").innerHTML = "";
  lastCue = null;
  clearArticle();
  el("intro").hidden = true;
  el("photos").classList.remove("chosen");
  pause();
  wantsModel = !!(show && row[2]);
  if (wantsModel) requestModel();
  cad = wantsModel && ready;
  window.innovationStep?.();
  el("bladeChoice").hidden = !cad || row[4] !== "mainBlades";
  el("bladeChoice").firstElementChild.textContent = tr("Blattwurzel");
  renderArticles();
  const waiting = wantsModel && !ready;
  el("modelStatus").hidden = !waiting;
  el("stage").setAttribute("aria-busy", String(waiting && !err));
  el("spinner").hidden = err;
  el("retry").hidden = !err;
  el("printView").disabled = waiting;
  el("loadMessage").textContent = !waiting
    ? ""
    : err
      ? tr("Das 3D-Modell konnte nicht geladen werden.")
      : preparing
        ? tr("3D-Modell wird vorbereitet …")
        : tr("3D-Modell wird geladen …");
  el("model").hidden = !row[2];
  el("space").hidden =
    el("time").hidden =
    el("camera").hidden =
    el("selection").hidden =
      !cad;
  if (row[1] === "Pitchschieber") el("time").hidden = true;
  const wiring = cad && p === 54 && j > 0;
  el("wirePorts").hidden = !wiring;
  el("fblBar").hidden = !wiring;
  if (wiring) {
    el("time").hidden = true;
    const ports = el("wirePorts");
    ports.replaceChildren();
    for (const link of el("flow").querySelectorAll(".wireLinks a")) {
      if (link.hash === "#54") continue;
      const port = link.cloneNode(true);
      port.hidden = false;
      port.title = port.lastChild.textContent;
      port.setAttribute("aria-label", port.textContent);
      port.lastChild.remove();
      ports.append(port);
    }
  }
  syncStyle();
  el("individual").innerHTML = "";
  el("space").querySelector(".manualInset")?.remove();
  if (cad && row[4] === "freewheel") {
    const ref = document.createElement("button");
    ref.className = "manualInset hubTool";
    ref.setAttribute("aria-haspopup", "dialog");
    ref.innerHTML = '<span><img alt=""></span>TR731-518 ↗';
    const source = typeof offlineImages === "undefined" ? "pages/49.webp" : offlineImages["49.webp"];
    ref.querySelector("img").src = source;
    ref.title = tr("Spezialwerkzeug") + " TR731-518";
    ref.onclick = () => {
      pause();
      el("hubToolTitle").textContent = ref.title;
      $("#hubTool img").src = source;
      $("#hubTool button").setAttribute("aria-label", tr("Schliessen"));
      el("hubTool").showModal();
    };
    el("space").append(ref);
  }
  if (cad && ["swash", "capNut", "boomGuide"].includes(row[4])) {
    const tool = p === 15;
    const ref = document.createElement("button");
    ref.className =
      "manualInset " +
      (p === 24 ? "boomTool" : tool ? "swashTool" : "canopyRef");
    ref.innerHTML =
      '<span><img alt=""></span>' +
      (p === 24
        ? "TR704-501"
        : tool
          ? "TR731-518"
          : "TR701-180") +
      " ↗";
    // The four-screw illustration is cropped from the original sheet 27.
    const sheet = row[4] === "capNut" ? 27 : p;
    ref.querySelector("img").src = typeof offlineImages === "undefined" ? `pages/${sheet}.webp` : offlineImages[sheet + ".webp"];
    ref.setAttribute("aria-pressed", "false");
    ref.onclick = () => ref.setAttribute("aria-pressed", String(ref.getAttribute("aria-pressed") !== "true"));
    el("space").append(ref);
  }
  hardwareText(Wiring.spec(row));
  const seq = sequence(row);
  const warning = assemblyWarning(row) || (["capNut", "snapLocks"].includes(row[4])
    ? "Wichtig! Alle vier Endkappenschrauben M2,5 × 6 mit Loctite 243 sichern. Sonst können die Endkappen verloren gehen."
    : "");
  const capMode = el("capMode");
  capMode.hidden = !seq?.gripTool || p === 9;
  capMode.href = seq?.remove ? "#12" : "#12-1-out";
  capMode.textContent = tr(seq?.remove ? "Zur Montage" : "Ausbau zeigen") + " →";
  el("capWarning").hidden = !warning;
  el("capWarning").textContent = warning ? tr(warning) : "";
  el("labels").hidden = true;
  el("phases").hidden = !(cad && seq) || row[4] === "idlerCheck";
  el("sequenceBar").hidden = el("phases").hidden;
  const rotation = isDirectionCheck(row);
  $("#sequenceBar button:first-child").textContent = tr(seq?.gripTool || ["greaseGrip","springPreload","boomFeed", "rodCheck", "armLock"].includes(row[4]) ? "Start" : rotation ? "Zur Übersicht" : "Explodiert");
  $("#sequenceBar button:last-child").textContent = tr(["greaseGrip","armLock","rodCheck"].includes(row[4]) ? "Zur Übersicht" : row[4] === "springPreload" ? "Vorgespannt" : seq?.remove ? "Ausgebaut" : rotation ? "Nabenseite" : "Montiert");
  el("sequenceBar").classList.toggle("rotationCheck", rotation);
  if (rotation) el("run").textContent = tr("Prüfung starten ▶");
  $("#sequenceBar button:first-child").onclick = () => locate(row[4] === "freewheel" ? 6 / 7 : 0);
  el("flow").hidden = !!(cad && seq);
  el("next").textContent = normalNext();
  el("socketOpen").hidden = !((p===16 && ["y-158","pitchRods","servoRods"].includes(row[4])) ||
    row[4]==="tailRod" || (p===57 && row[3]==="472-486"));
  el("socketOpen").disabled = !ready;
  el("cageOpen").hidden = !thrustRaces[row[4]];
  el("washerCompare").hidden = !["elevator", "rollOne", "rollTwo"].includes(row[4]);
  el("text").textContent = tr(row[5]);
  if (wiring && Wiring.note())
    el("text").textContent += " " + tr(Wiring.note());
  const wireList = el("flow").querySelector(".wireLinks");
  groupSteps(wireList || el("flow"), pageBreaks[p], wireList ? j-1 : j);
  if (waiting) {
    el("title").textContent = tr("Montageschritt");
    return;
  }
  if (seq) {
    el("phases").innerHTML = seq.stages
      .map(
        ([label], i) =>
          '<button aria-label="' +
          tr(label) +
          " " +
          phaseMeasure(row, i) +
          '" onclick="phasePlay(' +
          i +
          ')">' +
          stepContent(i, label, phaseMeasure(row, i)) +
          "</button>",
      )
      .join("");
  }
  if (!el("phases").hidden && seq.stages.length > 4)
    groupSteps(el("phases"), phaseBreaks[row[4]], 0);
  if (cad) {
    el("title").textContent =
      wiring
        ? tr("Verkabelung im Beispiel")
        : row[4] === "r"
          ? tr("Lösen und sichern")
          : ["inspect", "gearCheck"].includes(row[4]) ? tr("Sichtprüfung")
          : row[3] === "470" ? tr("Querbolzen montieren")
          : row[4] === "s"
            ? tr("Schraube einsetzen")
            : row[4]
              ? tr("Teile einsetzen")
              : tr(row[1] === "Pitchschieber" ? "Ab Werk montiert" : row[1] === "Riemenspanner vorspannen" ? "Vier volle Umdrehungen" : "Sichtprüfung");
    el("selection").textContent = "";
    n = Viewer.open(row);
    if (n > 4 && !seq) {
      const choice = document.createElement("select");
      choice.setAttribute("aria-label",tr("Schraube"));
      for (let k=0; k<n; k++)
        choice.add(new Option(tr(fastenerInfo(row,k)[0]) + " " + (k+1) + " / " + n));
      choice.onchange = () => single(choice.selectedIndex);
      el("individual").append(choice);
    } else if (n > 1 && !seq)
      el("individual").innerHTML = Array.from(
        { length: n },
        (_, k) =>
          '<button aria-label="' +
          (row[3] === "28 11" ? tr(fastenerInfo(row, k)[0]) : tr("Schraube") + " " + (k + 1)) +
          '" onclick="single(' +
          k +
          ')">' +
          (row[3] === "28 11" ? ["G", "I"][k] : k + 1) +
          "</button>",
      ).join("");
    // Shared assembly sheets can deep-link to a specific illustrated phase.
    const part = Number(location.hash.split("-")[2]);
    const count = seq?.stages.length || n;
    const start =
      Number.isInteger(part) && part >= 1 && part <= count
        ? (part - 1) / count
        : 0;
    // A paused inspection should show the subject, not the preceding camera stop.
    if (row[4] === "rodCheck" && !el("autoplay").checked)
      seek(start + (start ? .5 : .8) / count);
    else seek(row[4] ? start : 0.5);
    // An explicit preview request also starts playback with global autoplay off.
    if (optionalService(row) && serviceRequested) {
      serviceRequested = false;
      play();
    } else if (optionalService(row)) {
      if (!part) seek(1);
      pause();
    } else if (row[4] && el("autoplay").checked) play();
  }
}
let requested = false,
  preparing = false;
function requestModel() {
  if (requested) return;
  requested = true;
  const script = document.createElement("script");
  if (location.protocol === "https:") script.integrity = edition.integrity;
  script.src = "elite.tron3d.js?v=" + edition.revision;
  script.onload = () => {
    const payload = script.tron3d;
    delete script.tron3d;
    script.remove();
    loadModel(payload);
  };
  script.onerror = unavailable;
  document.body.append(script);
}
function unavailable() {
  err = true;
  ready = false;
  if (Repair.active) return Repair.failed();
  if (wantsModel) switchView(true);
}
async function loadModel(payload) {
  try {
    preparing = true;
    if (wantsModel)
      el("loadMessage").textContent = tr("3D-Modell wird vorbereitet …");
    await Viewer.init(el("space"), payload);
    ready = true;
    if (Repair.active) Repair.render();
    else if (wantsModel) switchView(true);
    if (el("finder").open) results();
  } catch (e) {
    console.warn(e);
    unavailable();
  }
}
function full() {
  document.body.classList.toggle("full");
  if (cad) Viewer.resize();
}
let stopAt = 1;
function single(k) {
  revealAssembly();
  locate(k / n);
  if (el("detail").getAttribute("aria-pressed") !== "true") Viewer.detail();
  play();
  stopAt = (k + 1) / n - 0.000001;
}
let lastCue = null;
function seek(x, navigate = false) {
  t = Math.min(1, Math.max(0, x));
  el("seek").value = Math.round(t * 1000);
  Viewer.seek(t, navigate);
  const seq = sequence(row);
  // Keep the button and text stable between phase changes, including
  // while a finger is down on the mobile control.
  const cue =
    row[4] === "boomGuide" && t >= seq.review
      ? seq.stages.length
      : Math.floor(t * (seq?.stages.length || n));
  const diagonal = row[4] === "gearMesh" && cue >= 1 && cue <= 4;
  const fastener = diagonal ? gearFasteners[+(t * seq.stages.length - cue >= 0.6)] : null;
  const cross = row[3] === "364 489 490" && cue === 0;
  const crossTitle = cross ? (t * n < 0.37 ? "M4-Sicherungsmutter einsetzen"
    : t * n < 0.64 ? "Bohrungen zur Deckung bringen" : "M4-Querbolzen einsetzen") : null;
  const key = crossTitle || (diagonal ? cue + fastener : cue);
  if ((seq || n > 1) && key === lastCue) return;
  lastCue = key;
  if (n > 1 && !seq) {
    const current = Math.min(n, 1 + Math.floor(t * n));
    el("next").textContent =
      current < n
        ? tr("Weiter") +
          " · " +
          tr(fastenerInfo(row, current)[0]) +
          (row[3] === "28 11" ? "" : row[3] === "364 489 490" ? " " + current + "/2" : " " + (current + 1)) +
          " →"
        : normalNext();
    el("title").textContent = tr(
      "{0} {1} von {2}",
      tr(fastenerInfo(row, current - 1)[0]),
      current,
      n,
    );
  }
  if (n > 1 && !seq) {
    const [, spec, text] = fastenerInfo(row, Math.min(n - 1, cue));
    hardwareText(spec);
    el("text").textContent = tr(text || row[5]);
  }
  if (row[3] === "364 489 490") {
    const slot = Math.min(n - 1, cue);
    el("title").textContent =
      slot === 0
        ? tr(crossTitle)
        : tr("Klemmring") + " · " + tr("Schraube") + " " + slot + "/2";
  }
  if (p === 30 && row[3] === "28 11") {
    el("title").textContent =
      tr(fastenerInfo(row, Math.min(n - 1, cue))[0]);
  }
  if (seq) {
    const index = Math.min(
      seq.stages.length - 1,
      Math.floor(t * seq.stages.length),
    );
    if (!el("phases").hidden) {
      if (seq.stages.length > 4) showStepGroup(el("phases"),index);
      el("taskBody").scrollTop = 0;
    }
    if (row[4] === "tailBracket") el("washerCompare").hidden = index < 2 || index >= 6;
    const [label, txt] = seq.stages[index];
    const ref = el("space").querySelector(".manualInset");
    if (ref && row[4] !== "freewheel")
      ref.hidden =
        row[4] === "boomGuide"
          ? index === 0 || index === 3 || t >= seq.review
          : row[4] === "swash"
            ? index < 3
            : index !== 1;
    const data = phaseData[row[4]]?.[index];
    if (row[4] === "mainBlades") {
      const shims = el("bladeRoot").value === "14" ? "TR733-262 · 2 × 2 mm" : "TR733-263 · 2 × 3 mm";
      hardwareText(row[6] + " · " + shims);
    }
    else if (row[4] === "mainshaft" && index !== 2)
      hardwareText(tr(["Hauptzahnrad und Nabe", "Vorderes Riemenrad", "", "Hauptwelle"][index]));
    else if (row[4] === "springPreload" && index < 2) hardwareText("I · M4 × 12 mm · "+tr("Inbus 2,5 mm"));
    else if (seq.remove && seq.gripTool && index < 2) hardwareText("TR732-103 · Ø 2,5 mm");
    else if ((seq.guidedFrame || row[4] === "lower44") && data?.[1] === label) hardwareText("");
    else hardwareText(fastener || data?.[1] || row[6], data?.[2], fastener || data?.[3]);
    el("next").textContent =
      optionalService(row) || index + 1 === seq.stages.length
        ? normalNext()
        : tr("Weiter") + " · " + tr(seq.stages[index + 1][0]) + " →";
    const review = row[4] === "boomGuide" && t >= seq.review;
    if (review) hardwareText("TR733-216");
    el("title").textContent = tr(review ? "Ausrichtung prüfen" : label);
    el("text").textContent = tr(review || t === 1 ? row[5] : txt);
    const serviceOverview = optionalService(row) && t === 1;
    if (serviceOverview) {
      el("title").textContent = tr("Ab Werk montiert");
      if (driverSource(row) >= 0 || p === 48 || row[4] === "slider") hardwareText(row[6]);
    }
    Array.from(el("phases").children).forEach((b, i) => {
      const active = !serviceOverview && i === index;
      b.classList.toggle("current", active);
      if (active) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
    el("tip").textContent =
      ["boomFeed", "rodCheck", "armLock"].includes(row[4]) || (row[4] === "mainshaft" && index < 2) ? tr(seq.stages[index][0]) :
      row[4] === "beltCheck51" ? tr(["Riemenverlauf ansehen", "Von oben", "Nabenseite"][index]) :
      row[4] === "rotationCheck" ? tr(["Gesamtansicht der Rotoren", "Von oben", "Nabenseite"][index]) :
      t === 1 || review
        ? tr(seq.remove ? "Ausgebaut" : "Montiert")
        : row[4] === "boomGuide" && index === 0
          ? tr("Ziehen zum Drehen")
          : tr("Teil ziehen · Hintergrund drehen");
    return;
  }
  if (n > 4) {
    const choice = el("individual").querySelector("select");
    if (choice) choice.selectedIndex = Math.min(n-1,Math.floor(t*n));
  } else if (n > 1)
    Array.from(el("individual").children).forEach((b, k) =>
      b.classList.toggle("current", k === Math.min(n - 1, Math.floor(t * n))),
    );
  el("tip").textContent =
    row[3] === "364 489 490" && cue > 0
      ? tr("Klemmring") + " " + Math.min(2, cue) + " / 2"
      : n > 1
      ? tr(fastenerInfo(row, Math.min(n - 1, cue))[0]) +
        " " +
        Math.min(n, 1 + Math.floor(n * t)) +
        " / " +
        n
      : row[4] === "r"
        ? t < 0.26
          ? tr("Lösen")
          : t < 0.68
            ? tr("Gewinde sichern")
            : tr("Wieder einsetzen")
        : row[4]
          ? tr("Einsetzbewegung")
          : tr("Ziehen zum Drehen");
}
function locate(x) {
  pause();
  clearArticle();
  seek(x, true);
}
function runAssembly() {
  if (raf) return pause();
  stopAt = 1;
  play();
}
function phasePlay(i) {
  revealAssembly();
  const count = sequence(row).stages.length;
  locate(i / count);
  play();
  stopAt = i + 1 === count ? 1 : (i + 1) / count - 0.000001;
}
function pause() {
  resumeRotation = null;
  el("run").textContent =
    t > 0 && t < 1 ? tr("Fortsetzen ▶") : tr(["armLock","rodCheck"].includes(row?.[4]) ? "Prüfung starten ▶" : row?.[4] === "greaseGrip" ? "Nachfetten ▶" : row?.[4] === "boomFeed" ? "Einfädeln ▶" : row?.[4] === "springPreload" ? "Vorspannen ▶" : row?.[4] === "capOut" ? "Ausbauen ▶" : isDirectionCheck(row) ? "Prüfung starten ▶" : optionalService(row) ? "Aufbau ansehen ▶" : "Zusammenbauen ▶");
  stopAt = 1;
  cancelAnimationFrame(raf);
  raf = 0;
  el("play").textContent = "▶";
  el("play").setAttribute("aria-label", tr("Abspielen"));
}
function play() {
  if (!cad) return;
  if (raf) return pause();
  if (t >= 1 || (!row[4] && t === 0.5)) locate(0);
  el("play").textContent = "Ⅱ";
  el("play").setAttribute("aria-label", tr("Pause"));
  el("run").textContent = tr("Pause") + " Ⅱ";
  let last = performance.now();
  function loop(now) {
    if (document.hidden && isDirectionCheck(row)) {
      last = now;
      raf = requestAnimationFrame(loop);
      return;
    }
    seek(
      Math.min(
        stopAt,
        t +
          (Math.max(0, Math.min(100, now - last)) * rate) /
            (sequence(row)
              ? sequence(row).stages.length * Viewer.stageDuration()
              : row[3] === "119-122" && t >= .5 && t < .75 ? 6200 * n
              : row[3] === "99 100" ? 4500
              : row[4] === "r"
                ? (["430", "447"].includes(row[3]) ? 10500 : 6000) * n
                : row[3] === "364 489 490" && t * n < 1
                  ? 9400 * n
                : row[3] === "470" ? 14500
                : row[3] === "450-469" ? 9200
                : n > 1
                  ? (row[6].includes("Loctite 243") ? 4550 : 3150) * n
                  : row[3] === "524-545" || row[3] === "562" || row[3] === "563"
                    ? 6800
                    : 4600),
      ),
    );
    last = now;
    if (t < stopAt) raf = requestAnimationFrame(loop);
    else pause();
  }
  raf = requestAnimationFrame(loop);
}
function speed() {
  rate = rate === 1 ? 0.5 : rate === 0.5 ? 0.25 : 1;
  el("speed").textContent = rate + "×";
}
el("seek").oninput = (e) => {
  pause();
  seek(+e.target.value / 1000);
};
function norm(s) {
  return s
    .toLowerCase()
    .replace("hekrotor", "heckrotor")
    .replace(/×/g, "x")
    .replace(/[ .,-]/g, "");
}
// Build the multilingual index on first use. Reuse it across language changes.
let searchIndex;
function indexStep(r) {
  const a = +r[0],
    j = rows.filter((other) => other[0] === r[0]).indexOf(r);
  const groupNames = ManualLanguages.terms(group(a, j)).map(norm);
  const titles = ManualLanguages.terms(a === 60 ? "RPM-Rechner" : r[1]).map(norm);
  if (a === 18) titles.push(...ManualLanguages.terms("Heckrotor prüfen").map(norm));
  if (r[4] === "mainBlades") titles.push(...ManualLanguages.terms(bladeTitle).map(norm));
  if (a === 54 && j > 0) {
    titles.push(...["Verdrahtung", "Elektronikverkabelung", "Kabelverlegung", "Elektronik verkabeln"].map(norm));
    const item = menuSteps.find(item => item.page === a && item.step === j);
    titles.push(...ManualLanguages.terms(item.label).map(norm));
  }
  const parts =
    a === 59
      ? []
      : [...new Set(expand(r[2]).map((id) => partName(id)))];
  const fields = a === 60 ? [
          "RPM-Rechner",
          "headspeed",
          "Drehzahl",
          "Motorritzel",
          "Heckritzel",
          "KV",
          "Flying style",
          "Flugstil",
        ] : [
    r[5], r[6], ...parts,
    ...(a === 7 ? ["Akkufach", "Flugakku", "60 mm", "67 mm"] : a === 8 ? ["Blattlänge", ...bladeChoices.map(b => b[6])] : []),
    ...(a === 5 ? kitItems.flatMap(([,name,desc,code]) => [name,desc,code || ""]) : []),
    ...(a === 2 ? safetyNotes.flat() : a === 4 ? team.flat() : []),
    ...(phaseData[r[4]]?.flat() || []),
    ...(extraHardware[a] || []),
    ...(sequence(r)?.stages.map((s) => s[0]) || []),
  ];
  const codes = refs[a - 1].filter(code=>code!=="TR731-518" || ![15,48].includes(a) || optionalService(r)).map(norm);
  const text = [
    ...(a === 60 ? [] : groupNames),
    ...titles,
    ...codes,
    ...fields.flatMap(ManualLanguages.terms).map(norm),
  ].join(" ");
  return { a, j, r, groupNames, titles, codes, text };
}
function results() {
  const q = norm(el("query").value);
  searchIndex ||= rows.map(indexStep);
  const score = ({ groupNames, titles, codes }) =>
    !q
      ? 0
      : groupNames.includes(q)
        ? 4
        : titles.some((x) => x.startsWith(q))
          ? 3
          : titles.some((x) => x.includes(q))
            ? 2
            : codes.includes(q)
              ? 1
              : 0;
  const preflightHit = q === "60" || [...ManualLanguages.terms("Vorflugcheck"), "Vorflugkontrolle", "preflight"].some(s => norm(s).includes(q));
  const radioHit = q && [RadioImages.title(), "Senderbilder", "Modellbild", "Fernsteuerung", "VBar Control", "VStabi", "RadioMaster", "EdgeTX", "JETI", "FrSky", "ETHOS", "X18", "X20", "Spirit Wave", "Spektrum", "iX12", "iX20", "PowerBox", "CORE", "ATOM", "Futaba", "T18MZ", "T32MZ", "Graupner", "mz-16", "mz-32", "Jumper", "Flysky", "TX16S", "TX15"].some(s => norm(s).includes(q));
  const resonanceHit = q && [Maintenance.resonanceTitle(), "Resonanz", "Wobbeln", "Spurlauf", "Tracking", "Oszillation", "Kopfdrehzahl", "resonance", "wobble", "résonance", "risonanza", "共振"].some(s => norm(s).includes(q));
  const maintenanceHit = q === "60" || [Maintenance.title(), "Nachflugkontrolle", "Wartungsplan", "Post-flight checks", "飞行后检查"].some(s => norm(s).includes(q));
  const hit = (href, page, step, title) =>
    `<a href="${href}" onclick="finder.close()"><b>${page}</b> <span>${title}</span> <span class="hitChapter">${tr(group(page,step))}</span></a>`;
  el("hits").innerHTML =
    (preflightHit ? hit("#60-preflight",60,0,tr("Vorflugcheck")) : "") +
    (q && [RadioImages.bootTitle(), "Startbilder", "Splash Screen", "EdgeTX", "TX16S", "TX15", "RadioMaster"].some(s => norm(s).includes(q)) ? hit("#1-splash",1,0,RadioImages.bootTitle() + " & Logos") : "") +
    (radioHit ? hit("#1-radio",1,0,RadioImages.title()) : "") +
    (resonanceHit ? hit("#60-maintenance-resonance",60,0,Maintenance.resonanceTitle()) : "") +
    (maintenanceHit ? hit("#60-maintenance",60,0,Maintenance.title()) : "") + searchIndex
      .filter(({ a, text }) => (/^\d+$/.test(q) ? a === +q : text.includes(q)))
      .sort((left, right) => score(right) - score(left))
      .map(({ a, j, r }) => hit(address(a,j),a,j,tr(a === 60 ? "RPM-Rechner" : r[1])))
      .join("") || tr("Kein Treffer");
}
function findStep(browse = false) {
  pause();
  el("query").value = "";
  results();
  el("finder").showModal();
  el("chapterList").hidden = !browse;
  el("chapterList").innerHTML = chapters
    .map(
      ([a, title, first]) =>
        '<a onclick="finder.close()" href="' + address(a, first) + '">' + tr(title) + "</a>",
    )
    .join("");
  if (!browse) el("query").focus();
  else el("finder").querySelector("button").focus();
}
el("query").oninput = () => {
  el("chapterList").hidden = true;
  results();
};
document.onkeydown = (e) => {

  if (el("socketDialog").open || el("controlCheck").open || el("radioImages").open || el("cageDialog").open || el("designs").open || el("plates").open || el("gestures").open || el("washerDialog").open) return;
  if (e.key === "Escape" && shown) return clearArticle();
  if (el("finder").open) {
    if (e.key === "Enter") {
      e.preventDefault();
      $("#hits a")?.click();
    }
    return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    return findStep();
  }
  if (!el("tour").hidden) {
    if (e.defaultPrevented || e.target.isContentEditable || e.target.matches("textarea,select,input") ||
        e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || document.querySelector("dialog[open]")) return;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      el(e.key === "ArrowLeft" || e.key === "ArrowUp" ? "prevCheck" : "nextCheck").click();
      return;
    }
    if (e.key === "Escape") jump(-1);
    return;
  }
  if (Repair.active) return;
  if (e.key === "Escape" && document.body.classList.contains("full"))
    return full();
  if (e.defaultPrevented || e.target.isContentEditable || e.target.matches("textarea,select,input:not(#seek)")) return;
  if (e.code === "Space" && cad && !el("time").hidden && !document.querySelector("dialog[open]")) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    // A previous click can leave focus on Next or a phase button.
    e.preventDefault();
    if (e.repeat) return;
    if (raf) {
      const end = stopAt;
      pause();
      stopAt = end;
    } else play();
    return;
  }
  if (e.target === el("seek")) return;
  if (e.key === "ArrowRight") move(1);
  if (e.key === "ArrowLeft") move(-1);
};
document.onvisibilitychange = () => {
  if (document.hidden) {
    const end = raf && isDirectionCheck(row) ? stopAt : null;
    pause();
    resumeRotation = end;
  } else if (resumeRotation !== null && cad && isDirectionCheck(row)) {
    stopAt = resumeRotation;
    resumeRotation = null;
    if (!raf) play();
  }
};
// Autoplay is a manual-specific preference. Pause only affects this step.
try {
  el("autoplay").checked = localStorage.eliteAutoplay !== "off";
} catch {}
el("autoplay").onchange = ({ target }) => {
  try {
    localStorage.eliteAutoplay = target.checked ? "on" : "off";
  } catch {}
  if (!target.checked) pause();
  else if (cad && row[4] && !raf) play();
};
window.addEventListener("manual-language", () => {
  const position = t,
    running = !!raf,
    end = stopAt;
  route();
  if (Repair.active) return;
  const canvas = el("space").querySelector("canvas");
  if (canvas)
    canvas.setAttribute(
      "aria-label",
      tr("3D-Modell drehen oder Bauteil auswählen"),
    );
  if (cad) {
    pause();
    seek(position);
    if (running) {
      play();
      stopAt = end;
    } else pause();
  }
});
new MutationObserver(() => {
  if (!el("figureBar").hidden)
    el("figureName").textContent = el("title").textContent;
}).observe(el("title"), { childList: true });
function openWorkshop(){
 pause();el('workMenu').showModal();
 el('workNav').querySelector('.current')?.scrollIntoView({block:'nearest'});
}
el("workNav").addEventListener("click", e => {
  if (e.target.closest("a")) el("workMenu").close();
});
// On phones the classic illustration caption belongs with the instructions.
const phoneLayout = matchMedia("(max-width:760px), (orientation:landscape) and (max-height:540px)");
function placeFigureBar() {
  if (phoneLayout.matches) el("taskBody").prepend(el("figureBar"));
  else el("fblBar").before(el("figureBar"));
}
phoneLayout.addEventListener("change", placeFigureBar);
placeFigureBar();
window.onhashchange = route;
route();
function fitMobile() {
  const desk = $(".desk");
  el("viewport").style.setProperty(
    "--free",
    innerHeight -
      desk.getBoundingClientRect().top -
      scrollY -
      $(".task").offsetHeight -
      22 +
      "px",
  );
}
const layoutObserver = new ResizeObserver(fitMobile);
layoutObserver.observe($(".task"));
layoutObserver.observe($(".heading"));
window.addEventListener("resize", fitMobile);
window.addEventListener("beforeprint", () => {
  pause();
  const sheet = el("printSheet");
  if (el("plates").open) {
    sheet.replaceChildren(
      ...Array.from(el("platePages").children, (node) => node.cloneNode(true)),
    );
    return;
  }
  if (!el("intro").hidden && p !== 1) {
    sheet.innerHTML = "<h1>" + $("h1").textContent + "</h1>";
    const content = el("intro").cloneNode(true);
    content.removeAttribute("id");
    if ([2, 3, 4, 7, 8, 60].includes(p)) {
      sheet.append(content);
      sheet
        .querySelectorAll("input[type=number],select")
        .forEach((node) =>
          node.replaceWith(
            node.tagName === "SELECT" ? " " + node.value + "S" : node.value,
          ),
        );
    } else
      sheet.append(
        content,
        el("text").cloneNode(true),
        el("flow").cloneNode(true),
      );
    sheet
      .querySelectorAll("[id]")
      .forEach((node) => node.removeAttribute("id"));
    return;
  }
  if (wantsModel && !cad) {
    sheet.textContent = el("loadMessage").textContent;
    return;
  }
  const seq = sequence(row);
  const phase =
    cad && (isDirectionCheck(row) || row[4] === "boomFeed") ? el("title").textContent :
    cad && seq
      ? t === 0
        ? tr(row[4] === "freewheel" ? "Montiert" : "Explosionsansicht")
        : t === 1
          ? tr("Montiert")
          : el("title").textContent
      : cad ? tr(inkMode ? "Klassisch" : "3D-Ansicht") : tr("Modell");
  sheet.innerHTML =
    "<small>TRON 7.0 ELITE　 /　 v1.0.1　 /　 " +
    tr("S. {0}", p) +
    "　 /　 " +
    tr("Teil {0}", p === 54 && j > 0 ? j : j + 1) +
    "</small><h1>" +
    tr(row[1]) +
    "</h1><h2>" +
    phase +
    "</h2><img><p>" +
    el("text").textContent +
    (assemblyWarning(row) ? "</p><p><b>" + tr(assemblyWarning(row)) + "</b>" : "") +
    "</p><strong>" +
    el("supply").textContent +
    "</strong><p>" +
    (cad && seq
      ? seq.stages
          .map(
            ([name], i) =>
              i + 1 + " · " + tr(name) + " " + phaseMeasure(row, i),
          )
          .join("　")
      : "") +
    "</p><footer>" +
    refs[p - 1].join("　") +
    "<br>" +
    tr("Sicherheitshinweise · Seite 2") +
    "</footer>";
  sheet.querySelector("img").src = cad
    ? Viewer.snapshot()
    : $("#intro .hero").src;
  if (p === 1) {
    sheet
      .querySelector("h1")
      .replaceChildren($("#intro .wordmark").cloneNode(true));
    sheet.querySelector("h2").textContent = tr("Montagehandbuch");
  }
});

function introContent(p) {
  return p === 1
      ? '<img class="hero" src="intro/elite.jpg" alt="' +
        tr("TRON 7.0 Elite mit blau-oranger Haube und Heckrohr") +
        '">'
      : p === 6
        ? [
            [
              "swash",
              tr("3 × Taumelscheibenservo"),
              tr("Standard oder Low Profile"),
            ],
            ["tail", tr("1 × Heckservo"), tr("Standard oder Low Profile")],
            ["esc", tr("Regler (ESC)"), "6–12S · 180–300 A"],
            ["motor", tr("Motor"), tr("Baugrösse 4520–5050") + "<br>" + tr("Welle Ø 6 mm, mindestens 15 mm lang")],
            ["fbl", tr("Flybarless-System"), tr("FBL-Einheit")],
          ]
            .map(
              ([img, name, spec]) =>
                '<div><img alt="" src="intro/' +
                img +
                '.jpg"><div><strong>' +
                name +
                "</strong><span>" +
                spec +
                "</span>" +
                (img === "motor"
                  ? '<a class="motorCalc" href="#60">' +
                    tr("RPM-Rechner") +
                    " →</a>"
                  : img === "fbl"
                    ? '<a class="motorCalc" href="#54-2">' +
                      tr("Kabelwege ansehen") +
                      " →</a>"
                    : "") +
                "</div></div>",
            )
            .join("")
        : "";
}
