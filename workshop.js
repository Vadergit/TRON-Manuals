let inService = false,
  logbook;
const htmlText = (t) =>
  String(t)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function shopLink(p, id, long = false) {
  const conflict =
    (m == "N" &&
      (["TR565-214", "TR565-211", "TR562-025"].includes(id) ||
        (id == "TR560-405" && p != 33))) ||
    (m == "H" &&
      ["TR561-310", "TR502-302", "TR565-213", "TR562-237"].includes(id));
  const item = shop[id],
    direct = item && !conflict;
  const url = direct
    ? item[0]
    : "https://tronhelicopters.com/?s=" +
      encodeURIComponent(id) +
      "&post_type=product";
  const label = direct ? "Shop" : conflict ? "Zuordnung prüfen" : "Shop-Suche";
  return `<a class="store ${direct ? "" : "ambiguous"}" target="_blank" rel="noopener" href="${url}" title="${htmlText(direct ? item[1] : "Kein eindeutiger Treffer für " + id)}">${long && direct ? "Lieferumfang im Shop prüfen" : label} ↗</a>${long ? '<small class="shopnote">' + (conflict ? "Abweichende Bezeichnung im Shop. Vor einer Bestellung bei TRON nachfragen. " : !item ? "Keine eindeutige Artikelnummer im Katalog. " : "") + htmlText(item?.[1] || id) + "</small>" : ""}`;
}
function addStores() {
  document.querySelectorAll(".part").forEach((b, i) => {
    let row = document.createElement("div");
    row.className = "partrow";
    b.replaceWith(row);
    row.append(b);
    row.insertAdjacentHTML("beforeend", shopLink(s.p, ids()[i]));
  });
}
function service() {
  if (location.hash == "#" + m + "-wartung") route();
  else location.hash = m + "-wartung";
}
function inspections() {
  const h = m == "H";
  return [
    [
      "Blatthalterlager",
      100,
      h ? 10 : 12,
      h ? "TR580-816" : "TR550-804",
      [
        "Beide Blatthalter und die Blattlagerwelle auf Beschädigung prüfen. Auf ungewöhnliches Spiel achten.",
        "Beide Seiten vorsichtig von Hand bewegen und den Lauf vergleichen. Rauheit, Rasten oder Schwergängigkeit abklären.",
        "Bei einer fachgerechten Demontage Drucklager, Käfig, Laufbahnen und Scheiben mit der verlinkten Zeichnung vergleichen. Den Schmierhinweis und die Einbaurichtung beachten.",
      ],
    ],
    [
      "Hauptwellenlager",
      300,
      h ? 38 : 30,
      "TR506-105",
      [
        "Lagerrohr, Befestigung und Hauptwelle auf sichtbare Schäden und Verschiebungen prüfen.",
        "Am gesicherten Modell die Welle vorsichtig von Hand auf ungewöhnlichen Widerstand, Geräusche oder Spiel prüfen. Bei Auffälligkeiten die Ursache vor dem nächsten Flug fachgerecht feststellen lassen.",
        h
          ? "Das Heritage-Lagerrohr enthält vier Lager. Für die Sichtkontrolle zusammengebaut lassen. Keine Schraubensicherung an die Lager geben."
          : "Bei der Beurteilung auch den Sitz des Stellrings nach Seite 38 prüfen.",
      ],
    ],
    [
      "Kugelpfannen und Gestänge",
      null,
      h ? 13 : 15,
      "TR504-100",
      [
        "Vor jedem Flug alle Anlenkungen auf festen Sitz, Schaden und auffälliges Spiel kontrollieren, besonders nach dem Transport.",
        "Die beiden Gestänge zwischen Taumelscheibe und Blatthaltern einzeln kontrollieren. Ausgeschlagene Kugelpfannen ersetzen.",
      ],
    ],
    [
      "Befestigungen und Dämpfer",
      null,
      h ? 9 : 12,
      h ? "TR584-870" : "TR504-870",
      [
        "Schrauben und Muttern auf Lockerung kontrollieren. Nach den ersten Flügen die Befestigung des abgekühlten Schalldämpfers gemäss dessen Anleitung prüfen.",
        "Kopf- und Heckdämpfer regelmässig auf Verschleiss und beschädigten Gummi prüfen. Betroffene Teile vor dem Weiterbetrieb ersetzen.",
      ],
    ],
    [
      "Vorflugkontrolle",
      null,
      h ? 67 : 45,
      null,
      [
        "Stromversorgung, Rotorblätter, Anlenkungen, Haube und FBL-System nach dem Originalmanual prüfen.",
        "Nach Arbeiten am Modell vor jedem Flug die vollständige Herstellercheckliste durchgehen.",
      ],
    ],
  ];
}
function logKey() {
  return "tron-maint-v1-" + m;
}
function showService() {
  document.querySelector("main .view")?.cleanup();
  openC = "";
  nav();
  side.querySelector(".service-link").classList.add("active");
  $("#print").href = file + "-Print.pdf";
  document.title = model + " · Wartung · TRON Manuals";
  try {
    logbook = JSON.parse(localStorage.getItem(logKey()));
  } catch {
    logbook = null;
  }
  logbook ||= { flights: 0, records: [], periods: [100, 300] };
  drawService();
}
function drawService() {
  const { flights, records, periods } = logbook,
    items = inspections();
  $("main").innerHTML =
    `<div class="heading between"><div><div class="eyebrow">${model}</div><h1>Wartung & Flugzähler</h1></div><button class="light" onclick="go(idx)">${icon("left", 14)} Montage</button></div>
 <div class="loggrid"><div class="card counter"><div><small>Flüge insgesamt</small><button onclick="editCount()" title="Zählerstand ändern">${flights} <small>Ändern</small></button></div><button class="primary" onclick="addFlight()">+ 1 Flug</button></div>
 <div class="card intervals"><b>Eigene Prüfintervalle</b><p>100 und 300 Flüge sind Beispielwerte für den Test. TRON nennt dafür keine festen Fristen. Bei Auffälligkeiten oder nach einem Absturz sofort prüfen.</p><button onclick="editCount(true)">Intervalle anpassen ${icon("right", 14)}</button></div></div>
 <div class="notice safety"><strong>Vor jeder mechanischen Prüfung</strong>Motor abstellen und abkühlen lassen. Modell sichern, Stromversorgung trennen und unbeabsichtigtes Starten verhindern. Bei Schäden oder unklarem Befund bis zur fachgerechten Klärung nicht fliegen.</div>
 <div class="checks">${items
   .map(([title, interval, p, id, tasks], k) => {
     let last = records.find((r) => r.k === k),
       due = (last?.n || 0) + periods[k],
       left = due - flights;
     return `<details class="card" ${k === 0 || left <= 0 ? "open" : ""}><summary><div><h2>${title}</h2><small>${interval ? "Alle " + periods[k] + " Flüge · Ziel " + due : k === 3 ? "Regelmässig" : "Vor jedem Flug"}${last ? " · Zuletzt bei " + last.n : " · Noch kein Eintrag"}</small></div>${interval ? '<span class="status ' + (left <= 0 ? "due" : "") + '">' + (left > 0 ? "In " + left + " Flügen" : left == 0 ? "Jetzt fällig" : -left + " Flüge überfällig") + "</span>" : ""}${icon("down", 16)}</summary>
 <div class="inspection"><ol>${tasks.map((t) => "<li>" + t + "</li>").join("")}</ol><div class="pair row"><button class="light" onclick="go(${steps.findIndex((x) => x.p === p)})">${icon("cube", 16)} Zur Baugruppe</button><a target="_blank" href="${orig(p)}">Original S. ${p} ↗</a>${id ? shopLink(p, id) : ""}<button class="light record" onclick="recordCheck(${k})">Prüfung eintragen</button></div></div></details>`;
   })
   .join("")}</div>
 <div class="card history"><h2>Prüfprotokoll</h2><small>Lokal gespeichert · ${model} · Ein Eintrag bestätigt keine Flugfreigabe.</small>${records.map((r, i) => `<div class="between"><div><b>${items[r.k][0]}</b> · Flug ${r.n} · ${htmlText(r.date)}<p>${htmlText(r.note)}</p></div><button onclick="removeCheck(${i})" aria-label="Eintrag löschen">${icon("close", 15)}</button></div>`).join("")}</div>
 <div class="foot"><button onclick="overview()">Offene Montageschritte</button> · <a target="_blank" href="${orig(m == "H" ? 67 : 45)}">Original-Checkliste</a> · <button onclick="window.print()">Wartungsplan drucken</button></div>`;
}
function saveLog() {
  try {
    localStorage.setItem(logKey(), JSON.stringify(logbook));
  } catch {
    modal("Speichern nicht möglich", "Lokalen Speicher im Browser zulassen.");
    return;
  }
  dialog.close();
  drawService();
}
function addFlight() {
  logbook.flights++;
  saveLog();
}
function editCount(period = false) {
  let labels = period
    ? inspections()
        .slice(0, 2)
        .map((x) => x[0])
    : ["Flüge insgesamt"];
  modal(
    period ? "Intervalle in Flügen" : "Flugzähler",
    `<form>${labels.map((t, i) => `<label>${t}<input type="number" inputmode="numeric" min="${period ? 1 : Math.max(0, ...logbook.records.map((r) => r.n))}" max="9999999" value="${period ? logbook.periods[i] : logbook.flights}" required></label>`).join("")}<p>${period ? "Ab dem letzten protokollierten Check, sonst ab Flug 0." : "Der Zähler muss mindestens dem höchsten protokollierten Flug entsprechen."}</p><button class="primary">Speichern</button></form>`,
  );
  dialog.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    let a = [...dialog.querySelectorAll("input")].map((x) => x.valueAsNumber);
    if (period) logbook.periods = a;
    else logbook.flights = a[0];
    saveLog();
  };
}
function recordCheck(k) {
  modal(
    inspections()[k][0],
    `<form><p>Abgeschlossene Prüfung bei Flug ${logbook.flights} dokumentieren. Damit beginnt für diese Position ein neues Intervall.</p><label>Befund / durchgeführte Arbeiten<input maxlength="300" required pattern=".*\\S.*" placeholder="Prüfergebnis eintragen"></label><button class="primary">Prüfung speichern</button></form>`,
  );
  dialog.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    logbook.records.unshift({
      k,
      n: logbook.flights,
      date: new Date().toLocaleDateString("de-CH"),
      note: dialog.querySelector("input").value,
    });
    saveLog();
  };
}
function removeCheck(i) {
  modal(
    "Prüfeintrag löschen?",
    `<p>Die nächste Fälligkeit wird neu berechnet.</p><button class="primary" onclick="logbook.records.splice(${i},1);saveLog()">Eintrag löschen</button>`,
  );
}
