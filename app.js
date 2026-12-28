const $ = (s) => document.querySelector(s),
  dialog = $("dialog"),
  side = $("aside");
const icons = {
  search: "M17 10a7 7 0 1 0 -14 0a7 7 0 1 0 14 0M15 15l6 6",
  menu: "M3 5h18M3 12h18M3 19h18",
  print: "M6 9V3h12v6M6 18H3V9h18v9h-3M6 14h12v7H6zM17 11.5h1",
  help: "M22 12a10 10 0 1 1 -20 0a10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3M12 17h.1",
  right: "m9 5 7 7-7 7",
  left: "m15 5-7 7 7 7",
  down: "m5 9 7 7 7-7",
  close: "M5 5l14 14M5 19 19 5",
  check: "m4 12 5 5 11-11",
  expand: "M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  reset: "M4 10a8 8 0 1 1 1 7M4 4v6h6",
  cube: "m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5",
  list: "M10 5h11M10 12h11M10 19h11M3 5h1M3 12h1M3 19h1",
  tool: "M21 5a6 6 0 0 1-7.4 7.5l-8 8a2 2 0 0 1-3-3l8-8A6 6 0 0 1 18 2l-4 4 3 3z",
  eye: "M2 12q10-16 20 0-10 16-20 0M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0",
  drop: "M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13zM9 15q0 3 3 3",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  shield: "M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  link: "M8 16 16 8M10 6l2-2a5.7 5.7 0 0 1 8 8l-2 2M6 10l-2 2a5.7 5.7 0 0 0 8 8l2-2",
};
const icon = (n, w = 18) =>
  `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[n]}"/></svg>`;
document
  .querySelectorAll("[data-i]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.i, 19)));
const pad = (n) => String(n).padStart(2, "0"),
  btn = (n, fn, title, disabled = false) =>
    `<button class="square" onclick="${fn}" title="${title}" aria-label="${title}" ${disabled ? "disabled" : ""}>${icon(n)}</button>`;
function parse(s) {
  let c;
  return s
    .trim()
    .split("\n")
    .flatMap((l) => {
      if (l[0] == "#") {
        c = l.slice(1);
        return [];
      }
      let [ref, title, t, lock, ...a] = l.split("|"),
        [p, y, z] = ref.split(":").map(Number);
      if (/^[\d.,]+$/.test(t))
        t =
          "Innensechskant " +
          t.replaceAll(",", " / ").replaceAll(".", ",") +
          " mm *";
      return [{ p, y, z, c, title, t, lock, a }];
    });
}
let cache = {};
try {
  cache = JSON.parse(localStorage.tronBuild2 || "{}");
} catch {}
let m,
  db,
  steps,
  idx,
  s,
  chapters,
  openC,
  model,
  file,
  done,
  hard,
  selected = -1;
function save() {
  cache[m] = { idx, done, hard };
  cache.m = m;
  try {
    localStorage.tronBuild2 = JSON.stringify(cache);
  } catch {}
}
function route() {
  stopTour();
  releaseView();
  let maint = location.hash.match(/^#([HN])-wartung$/);
  inService = !!maint;
  let [, code, no] = location.hash.match(/^#([HN])-(\d+)(?:-\d+)?$/) || [];
  m = maint?.[1] || code || cache.m || "H";
  let h = m == "H";
  db = h ? H : N;
  model = "NiTron 50" + (h ? " Heritage" : "");
  file = h ? "Heritage" : "NiTron";
  steps = parse(h ? stepsH : stepsN);
  chapters = [...new Set(steps.map((x) => x.c))];
  done = cache[m]?.done || [];
  hard = cache[m]?.hard || false;
  idx = code ? Number(no) - 1 : cache[m]?.idx || 0;
  if (!steps[idx]) idx = 0;
  s = steps[idx];
  focusPanel = 0;
  openC = s.c;
  selected = -1;
  save();
  dialog.close();
  document.body.classList.remove("show");
  inService ? showService() : render();
  window.scrollTo(0, 0);
}
function go(i, code = m) {
  if (location.hash == "#" + code + "-" + (i + 1)) route();
  else location.hash = code + "-" + (i + 1);
}
window.onhashchange = route;
function menu() {
  document.body.classList.toggle("show");
  if (document.body.classList.contains("show")) {
    let el = $(".current");
    if (el && el.getBoundingClientRect().bottom > innerHeight)
      el.scrollIntoView({ block: "center" });
  }
}
function nav() {
  side.innerHTML = `<div class="model"><button onclick="choose()">${model}${icon("down", 16)}</button><img src="assets/${m}.webp" alt="${model}"><div class="between tiny"><b>Fortschritt</b><span>${done.length} / ${steps.length} Schritte</span></div><div class="track"><div style="width:${(done.length * 100) / steps.length}%"></div></div></div>
<nav><button class="navSearch" onclick="search()">${icon("search", 16)} Suchen im Handbuch</button><button class="prep" onclick="prep()">${icon("shield")}Vorbereitung & Sicherheit${icon("right", 14)}</button>${chapters.map((c, k) => `<button class="chapter ${c == s.c ? "active" : ""}" aria-expanded="${openC == c}" onclick="fold(${k})"><span>${pad(k + 1)}</span>${c}${icon(openC == c ? "down" : "right", 15)}</button>` + (c == openC ? steps.map((x, i) => (x.c == c ? `<button onclick="go(${i})" class="sub ${idx == i ? "current" : ""}"><i class="${done.includes(i) ? "checked" : ""}">${done.includes(i) ? icon("check", 10) : ""}</i>${x.title}</button>` : "")).join("") : "")).join("")}<button class="chapter service-link" onclick="service()">${icon("tool", 16)} Wartung & Flugzähler</button></nav>`;
}
function fold(k) {
  openC = openC == chapters[k] ? "" : chapters[k];
  nav();
  let b = document.querySelectorAll(".chapter")[k];
  if (b.getBoundingClientRect().bottom > innerHeight - 80)
    b.scrollIntoView({ block: "center" });
}
function mark() {
  if (done.includes(idx)) {
    done = done.filter((i) => i != idx);
    save();
    render();
    return;
  }
  done.push(idx);
  save();
  if (idx + 1 < steps.length) go(idx + 1);
  else service();
}
function choose() {
  modal(
    "Modell wählen",
    ["H", "N"]
      .map(
        (v, i) =>
          `<button class="hit" onclick="go(cache['${v}']?.idx||0,'${v}')"><img src="assets/${v}.webp"><span>NiTron 50${i ? "" : " Heritage"}<small>v${i ? "1.0.6" : "1.0.1"} · ${cache[v]?.done?.length || 0} erledigt</small></span>${icon(v == m ? "check" : "right")}</button>`,
      )
      .join(""),
  );
}
function modal(title, html, wide = false) {
  stopTour();
  dialog.className = wide ? "wide" : "";
  $("#popup").innerHTML =
    `<div class="between"><h2>${title}</h2>${btn("close", "dialog.close()", "Schliessen")}</div>` +
    html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.onclick = (e) => {
  if (e.target == dialog) dialog.close();
};
function orig(p) {
  return file + ".pdf#page=" + p;
}
function prep() {
  modal(
    "Vorbereitung und Sicherheit",
    (m == "H"
      ? [
          "Sicherheit",
          "Modellübersicht",
          "Hinweise zum Bausatz",
          "Werkzeug und Hilfsmittel",
          "Elektronik",
          "Rotorblätter",
        ]
      : [
          "Sicherheit",
          "Modellübersicht",
          "Hinweise zum Bausatz",
          "Werkzeug und Hilfsmittel",
          "Elektronik",
          "Motor und Schalldämpfer",
          "Rotorblätter",
          "Schrauben und Muttern",
          "Distanzscheiben",
        ]
    )
      .map(
        (v, i) =>
          `<button class="hit" onclick="page(${i + 3})"><small>S. ${i + 3}</small><span>${v}</span>${icon("right")}</button>`,
      )
      .join(""),
  );
}
function page(p) {
  modal(
    model + " · Seite " + p,
    `<div class="between"><button onclick="prep()">${icon("left")} Übersicht</button><a target="_blank" href="${orig(p)}">Original-PDF ${icon("book")}</a></div><img style="width:100%" src="assets/${m + p}.webp">`,
  );
}
function help() {
  modal(
    "Über dieses Handbuch",
    `<p>Konzeptversion für den ${model}. Lies vor der Montage die Sicherheitshinweise und die vollständige Originalseite. Bei Widersprüchen zuerst TRON kontaktieren. Diese Fassung ist technisch noch nicht freigegeben.</p><p>Die blauen Hinweise beziehen sich auf die markierten Verbindungen im Original. Ein fehlender Hinweis bedeutet keine Freigabe zur Montage ohne Sicherung.</p><p>* Geschätzte Schlüsselweiten für übliche Schraubenköpfe. Prüfe den Sitz direkt an der Schraube.</p><p>Die 3D-Modelle sind vereinfachte Schemata. Für Masse und Einbaulage gilt die Originalzeichnung. Ziehen dreht die Ansicht, mit zwei Fingern oder dem Mausrad zoomst du. Der Zeitregler zeigt jede Zwischenposition.</p><p>Mit ← und → blättern, mit ⌘ K oder Strg K suchen. Der Fortschritt bleibt lokal in diesem Browser. Varianten kannst du überspringen.</p><div class="pair row"><button class="light" onclick="prep()">Sicherheit</button><a class="light" target="_blank" href="${orig(s.p)}">Original-PDF</a><button class="light" onclick="resetProgress()">Fortschritt zurücksetzen</button></div>`,
  );
}
function resetProgress() {
  modal(
    "Fortschritt löschen?",
    `<p>Alle Markierungen für ${model} werden entfernt.</p><button class="primary" onclick="done=[];hard=false;save();go(0)">Zurücksetzen</button>`,
  );
}
const names = {
  "TR560-001": "Zentralstück",
  "TR502-103": "Blattlagerwelle",
  "TR503-204": "Wellenstütze",
  "TR584-870": "Dämpfersatz · 70 Shore",
  "TR584-890": "Dämpfersatz · 90 Shore",
  "TR580-816": "Lagersatz Blatthalter",
  "TR580-003": "Blatthalterarme",
  "TR560-002": "Blatthalter-Set",
  "TR582-408": "Kugelbolzen",
  "TR560-003": "Mitnehmer-Set",
  "TR550-103": "Lager und Distanzscheiben",
  "TR504-100": "Kugelpfannen 2,5 mm",
  "TR502-426": "Blattbolzen",
  "TR560-009": "Taumelscheibe",
  "TR562-107": "Hauptwelle",
  "TR562-236": "Gestängesatz",
  "TR550-403": "Heckgehäuse",
  "TR550-428": "Pitchschieber",
  "TR564-207": "Tank",
  "TR560-516": "Gas- und Heckgestänge",
  "TR561-304": "Lüfternabe",
  "TR560-124": "Landegestell",
  "TR550-001": "Zentralstück",
  "TR504-870": "Dämpfer 70 Shore",
  "TR504-890": "Dämpfer 90 Shore",
  "TR560-008": "Taumelscheibe",
  "TR501-518": "Steckschlüssel 5,5 mm",
};
function ids() {
  return hero()
    ? ["TR560-001", hard ? "TR584-890" : "TR584-870", "TR503-204", "TR502-103"]
    : db[s.p][0];
}
function hero() {
  return m == "H" && idx == 0;
}
function partName(x) {
  return localized(m, s.p, x);
}
function selectPart(k) {
  selected = k == selected ? -1 : k;
  document
    .querySelectorAll("[data-key]")
    .forEach((x) => x.classList.toggle("sel", +x.dataset.key == selected));
  let box = $("#detail");
  if (box)
    box.innerHTML =
      selected < 0
        ? ""
        : `<button class="light" onclick="search(ids()[selected])">${icon("search", 16)} ${ids()[selected]} im Handbuch finden</button>`;
  document
    .querySelectorAll(".pinlabel")
    .forEach(
      (el) => (el.textContent = selected < 0 ? "" : names[ids()[selected]]),
    );
}
function drawing(full = false) {
  let pts = hard
    ? [
        [36, 65, 37, 18],
        [49, 52, 53, 12],
        [47, 76, 58, 92],
        [80, 23, 82, 52],
      ]
    : [
        [35, 61, 35, 16],
        [51, 44, 53, 7],
        [48, 71, 60, 90],
        [81, 21, 83, 51],
      ];
  return `<div class="view ${hero() ? "hero" : ""}"><div class="toolbar between"><span class="badge">${icon("cube", 16)} ${hero() ? "Explosionsansicht" : "Montagezeichnung"}</span>${btn("expand", "expandView()", "Vollbild")}</div>
<div class="stage">${hero() ? `<div class="drawing"><img src="assets/${hard ? 1 : 0}.webp" alt="Zentralstück mit Dämpfern und Blattlagerwelle"><svg class="leaders" viewBox="0 0 100 100" preserveAspectRatio="none">${pts.map(([x, y, a, b]) => `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="#505863" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>`).join("")}</svg>${pts.map(([x, y, a, b], k) => `<button data-key="${k}" class="pin ${selected == k ? "sel" : ""}" title="${names[ids()[k]]}" onclick="selectPart(${k})" style="left:${a}%;top:${b}%">${k + 1}</button>`).join("")}</div>` : `<div class="sheet"><img alt="Originalzeichnung Seite ${s.p}" src="assets/${m + s.p}.webp"></div>`}</div>
<div class="bottom between"><div class="controls"><button aria-label="Verkleinern" onclick="zoom(this,-1)">${icon("minus", 16)}</button><span>100%</span><button aria-label="Vergrössern" onclick="zoom(this,1)">${icon("plus", 16)}</button><button aria-label="Ansicht zurücksetzen" onclick="zoom(this,0)">${icon("reset", 16)}</button></div><small class="pinlabel">${selected < 0 ? "" : names[ids()[selected]]}</small></div></div>`;
}
function setup(view) {
  let stage = view.querySelector(".stage"),
    obj = stage.firstChild,
    z = 1,
    x = 0,
    y = 0,
    start;
  function update() {
    let w = Math.max(0, (obj.offsetWidth * z - stage.clientWidth) / 2 + 40),
      h = Math.max(0, (obj.offsetHeight * z - stage.clientHeight) / 2 + 50);
    x = Math.max(-w, Math.min(w, x));
    y = Math.max(-h, Math.min(h, y));
    obj.style.transform = "translate(" + x + "px," + y + "px) scale(" + z + ")";
    stage.style.cursor = z > 1 ? "grab" : "";
    stage.style.touchAction = z > 1 ? "none" : "pan-y";
    view.querySelector(".controls span").textContent =
      Math.round(z * 100) + "%";
  }
  function fit() {
    if (!hero()) {
      let a = focusPanel
          ? cuts()[focusPanel - 1] - (focusPanel == 1 ? 0 : 5)
          : s.y || 97,
        b = focusPanel ? Math.min(806, cuts()[focusPanel] + 5) : s.z || 806;
      view.classList.toggle("short", b - a < 350);
      let W = Math.min(
        stage.clientWidth - 16,
        ((stage.clientHeight - 54) * 523) / (b - a),
      );
      obj.style.width = W + "px";
      obj.style.height = ((b - a) * W) / 523 + "px";
      obj.firstChild.style.marginTop = (-(a - 97) * W) / 523 + "px";
    }
    update();
  }
  let ro = new ResizeObserver(fit);
  ro.observe(stage);
  view.cleanup = () => ro.disconnect();
  fit();
  view.change = (d) => {
    z = d ? Math.min(5, Math.max(1, z + d * 0.5)) : 1;
    if (z == 1) x = y = 0;
    update();
  };
  stage.onpointerdown = (e) => {
    if (z <= 1 || e.target.closest("button")) return;
    stage.setPointerCapture(e.pointerId);
    start = [e.clientX - x, e.clientY - y];
  };
  stage.onpointermove = (e) => {
    if (start) {
      x = e.clientX - start[0];
      y = e.clientY - start[1];
      update();
    }
  };
  stage.onlostpointercapture = () => (start = null);
}
function zoom(el, d) {
  el.closest(".view").change(d);
}
function expandView() {
  modal(s.title, drawing(true), true);
  setup(dialog.querySelector(".view"));
}
dialog.onclose = () => dialog.querySelector(".view")?.cleanup();
function variant(v) {
  hard = v;
  selected = -1;
  save();
  render();
}
function render() {
  nav();
  let current = $(".current");
  if (
    current &&
    (current.getBoundingClientRect().bottom > innerHeight - 35 ||
      current.getBoundingClientRect().top < 80)
  )
    side.scrollTop = current.offsetTop - side.clientHeight / 2;
  $("#print").href = file + "-Print.pdf";
  document.title = s.title + " · " + model + " · TRON Manuals";
  const a =
    hero() && hard
      ? [
          "Die schwarze 90-Shore-Variante ist für hartes 3D-Fliegen vorgesehen. Sie ist separat erhältlich.",
          "Tausche die grünen O-Ringe gegen die schwarzen O-Ringe aus.",
          "Prüfe die Reihenfolge beidseitig anhand von Abbildung 2.",
        ]
      : s.a;
  releaseView();
  $("main").innerHTML = `
    <div class="heading between"><div><div class="eyebrow">${s.c}</div><h1>${s.title}</h1></div><div class="bar">${btn("left", "go(idx-1)", "Vorheriger Schritt", idx === 0)}<button class="jump" onclick="stepPicker()">Schritt <strong>${pad(idx + 1)}</strong> / ${steps.length} ${icon("down", 14)}</button>${btn("right", "go(idx+1)", "Nächster Schritt", idx === steps.length - 1)}</div></div>
    <div class="desk">
      <div class="card stagecard">
       <div class="sceneHead between"></div>
       <div class="space"></div>
       ${drawing()}
       <div class="player"></div>
       ${panels()}
       ${hero() ? `<div class="variants pair"><button class="${hard ? "" : "chosen"}" onclick="variant(false)"><span class="dot"></span>Medium · 70 Shore</button><button class="${hard ? "chosen" : ""}" onclick="variant(true)"><span class="dot" style="background:#242932"></span>Hard · 90 Shore</button></div>` : ""}
      </div>
      <div class="card instructions">
       <div class="flowHead"></div>
       <div class="focusStep" aria-live="polite"></div>
       ${s.lock.startsWith("!") ? `<div class="stopnote"><b>Vor Montage klären</b> · ${s.lock.slice(1)}</div>` : ""}
       <div class="miniFlow"></div><div class="supplies">
        <div>${icon(s.t === "Sichtprüfung" ? "eye" : "tool", 18)}<div>${hero() && hard ? "Werkzeug nach Schraubenkopf" : s.t}${s.t.includes("*") ? "<small>* Geschätzt, am Kopf prüfen</small>" : ""}</div></div>
        ${s.lock === "-" || s.lock.startsWith("!") ? "" : `<div class="lock">${icon("drop", 18)}<div>${s.p === 64 ? "Schraubensicherung" : "Loctite 243"}<small>${s.lock}</small></div></div>`}
       </div>
       <div class="move"></div>
      </div>
    </div>
    <div class="under">
      <div class="foot">
       <a target="_blank" href="${orig(s.p)}">${icon("book", 16)} Original · S. ${s.p}</a>
       ${ids().length ? `<button onclick="document.querySelector('.parts').scrollIntoView({behavior:'smooth',block:'start'})">${icon("cube", 16)} ${ids().length} Bauteile</button>` : ""}
       <button onclick="service()">${icon("tool", 15)} Wartung</button>
       <a target="_blank" rel="noopener" href="https://github.com/Vadergit/TRON-Manuals/issues/new?title=${encodeURIComponent(model + " · Schritt " + (idx + 1) + " · " + s.title)}&body=${encodeURIComponent("https://vadergit.github.io/TRON-Manuals/#" + m + "-" + (idx + 1) + " · Original S. " + s.p)}">Feedback ↗</a>
      </div>
      ${
        ids().length
          ? `<div class="card parts"><div class="between"><h2>Bauteile auf Seite ${s.p}</h2><button onclick="window.scrollTo({top:0,behavior:'smooth'})">Zur Montage ↑</button></div>${ids()
              .map(
                (x, k) =>
                  `<button class="part" data-key="${k}" onclick="locate(${s.p},'${x}')">${hero() ? "<b>" + (k + 1) + "</b>" : ""}${partName(x)}<code>${x}</code>${icon("right", 14)}</button>`,
              )
              .join("")}<div id="detail"></div></div>`
          : ""
      }
    </div>`;
  setup($("main .view"));
  enhance(a);
}
function overview() {
  modal(
    "Offene Schritte",
    `<p>${done.length} von ${steps.length} abgehakt. Prüfe, ob die übrigen Varianten auf dein Modell zutreffen.</p>` +
      steps
        .map((x, i) =>
          done.includes(i)
            ? ""
            : `<button class="hit" onclick="go(${i})">${pad(i + 1)} · ${x.title}</button>`,
        )
        .join(""),
  );
}
function search(q = "") {
  modal(
    "Handbuch durchsuchen",
    '<input type="search" aria-label="Suchbegriff" placeholder="z. B. Heckriemen, TR502-103, Loctite …"><div id="results"></div>',
  );
  let field = dialog.querySelector("input");
  field.value = q;
  field.oninput = () => results(field.value);
  field.onkeydown = (e) => {
    if (e.key == "Enter") $("#results button")?.click();
  };
  field.focus();
  field.select();
  results(q);
}
function norm(t) {
  return t
    .toLowerCase()
    .replaceAll("ä", "ae")
    .replaceAll("ö", "oe")
    .replaceAll("ü", "ue")
    .replaceAll("ß", "ss")
    .replace(/[^a-z0-9]/g, "");
}
function results(q) {
  q = q
    .replace(/hek+rotor|heckroter|heck rotor|tail rotor/gi, "Heckrotor")
    .replace(/mitnemer|mitnehemer|mit nehmer/gi, "Mitnehmer")
    .replace(/blattlager(?!welle)/gi, "Blatthalter")
    .replace(/hauptrotorlager|hauptwellenlager/gi, "TR506-105");
  let terms = q.trim().split(/\s+/).map(norm),
    hits = [],
    seen = new Set();
  function test(t) {
    return terms.every((x) => norm(t).includes(x));
  }
  if (
    !q.trim() ||
    test("Wartung Service Inspektion Flugzähler Kontrolle Intervalle")
  )
    hits.push([
      0,
      '<button class="hit" onclick="service()">' +
        icon("tool") +
        " Wartung & Flugzähler</button>",
    ]);
  if (!q.trim())
    chapters.forEach((c) =>
      hits.push([
        0,
        '<button class="hit" onclick="go(' +
          steps.findIndex((x) => x.c == c) +
          ')">' +
          icon("book") +
          " " +
          c +
          "</button>",
      ]),
    );
  steps.forEach((x, i) => {
    let [parts, txt] = db[x.p],
      title = x.title + " " + x.c,
      local = [
        title,
        x.t,
        x.t.includes("Innensechskant") ? "Inbus Imbus Schlüssel Hex" : "",
        ...x.a,
        x.lock,
        x.lock != "-" ? "Loctite Schraubensicherung 243" : "",
        i == 0 ? "Dämpfer O-Ring 90 Shore Hard 3D Flugstil" : "",
      ].join(" "),
      ref = q.trim().length > 2 && parts.find(test);
    let all =
      local +
      " " +
      txt +
      " " +
      parts.map((p) => localized(m, x.p, p)).join(" ") +
      " Seite " +
      x.p;
    if (q.trim() && test(all)) {
      if (q && ref) {
        if (!seen.has(x.p))
          parts
            .filter(test)
            .forEach((id) =>
              hits.push([
                0,
                `<button class="hit" onclick="locate(${x.p},'${id}')"><span>${id} · ${localized(m, x.p, id)}<small>${x.title} · S. ${x.p} · In Zeichnung anzeigen</small></span>${icon("search")}</button>`,
              ]),
            );
        seen.add(x.p);
        return;
      }
      if (!test(local) && seen.has(x.p)) return;
      seen.add(x.p);
      hits.push([
        test(x.title) ? 0 : test(title) ? 1 : test(local) ? 2 : 3,
        `<button class="hit" onclick="go(${i})"><b>${pad(i + 1)}</b><span>${x.title}<small>${x.c} · S. ${x.p}${ref && q ? " · " + ref : ""}</small></span>${icon("right", 15)}</button>`,
      ]);
    }
  });
  for (let p = 3; p < steps[0].p; p++)
    if (
      q.trim() &&
      test(
        db[p][1] +
          " Vorbereitung Seite " +
          p +
          (p === 3 ? " Sicherheit" : "") +
          (p === 6 ? " Werkzeug" : ""),
      )
    )
      hits.push([
        3,
        `<button class="hit" onclick="page(${p})">Vorbereitung · Seite ${p}</button>`,
      ]);
  $("#results").innerHTML = hits.length
    ? '<p class="tiny">' +
      (q.trim() ? hits.length + " Treffer" : "Direkt zu") +
      " · " +
      model +
      "</p>" +
      hits
        .sort((a, b) => a[0] - b[0])
        .map((x) => x[1])
        .join("")
    : "<p>Kein Treffer in diesem Modell. Versuche eine kürzere Teilenummer.</p>";
  $("#results").scrollTop = 0;
}
window.onkeydown = (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() == "k") {
    e.preventDefault();
    search();
    return;
  }
  if (dialog.open || inService) return;
  if (e.key === "Escape" && document.body.classList.contains("bigScene")) {
    expandScene();
    return;
  }
  if (e.target.tagName === "INPUT") return;
  if (e.code === "Space" && e.target.tagName !== "BUTTON" && guided) {
    e.preventDefault();
    togglePlayback();
    return;
  }
  if (e.key == "ArrowRight") {
    if (cue + 1 < actionsNow.length) selectCue(cue + 1);
    else if (idx + 1 < steps.length) go(idx + 1);
  }
  if (e.key == "ArrowLeft") {
    if (cue > 0) selectCue(cue - 1);
    else if (idx) go(idx - 1);
  }
  if (e.key == "Escape") document.body.classList.remove("show");
};
window.addEventListener("DOMContentLoaded", route);
function cuts() {
  if (s.y || hero()) return [];
  let arr =
    m == "H"
      ? {
          12: [478],
          16: [382, 546],
          20: [485],
          21: [260, 556],
          22: [447, 668],
          24: [362, 569],
          25: [475],
          26: [323, 566],
          27: [437],
          29: [443],
          35: [481],
          36: [504],
          38: [461],
          43: [437],
          47: [447],
          49: [431],
          57: [462],
          58: [433],
          59: [375],
          63: [403],
          64: [472],
        }
      : {
          13: [480],
          14: [500],
          16: [581],
          17: [400, 600],
          18: [374, 601],
          19: [407, 567],
          20: [297, 578],
          21: [386],
          22: [410],
          23: [411, 601],
          24: [411],
          25: [357, 574],
          26: [612],
          27: [469],
          28: [458],
          29: [455],
          30: [437],
          31: [512],
          33: [520],
          37: [392],
          39: [351],
          40: [349],
          41: [452],
          42: [462],
          43: [480],
          45: [466],
        };
  return arr[s.p] ? [m == "H" ? 139 : 146, ...arr[s.p], 806] : [];
}
function panels() {
  let a = cuts();
  if (!a.length) return "";
  return (
    '<div class="variants sectionpick pair">' +
    a
      .map(
        (y, k) =>
          `<button onclick="panel(${k})" class="${k == focusPanel ? "chosen" : ""}">${k ? "Detail " + k : "Gesamt"}</button>`,
      )
      .join("") +
    "</div>"
  );
}
let focusPanel = 0;
function panel(k) {
  focusPanel = k;
  const v = $("main .view");
  v.cleanup();
  setup(v);
  document
    .querySelectorAll(".sectionpick button")
    .forEach((el, i) => el.classList.toggle("chosen", i === k));
}
