// Reading views use the manual's original photographs.
const kitItems = [
  [4, "Innensechskant", "1.5 / 2 / 2.5 / 3 / 4 / 5 mm"],
  [3, "Steckschlüssel", "2 × 5,5 mm · Heckwelle"],
  [7, "Rollgabelschlüssel", "Verstellbare Maulweite"],
  [1, "Loctite 243", "Blau · mittelfest"],
  [0, "2K-Epoxidharz", "Für Klebeverbindungen"],
  [2, "Lagerfett", "Drucklager"],
  [6, "Freilauffett", "Isoflex LDS 18 Special A"],
  ["spanner", "Spezialschlüssel", "Freilauf und Taumelscheibe", "TR731-518", "swash-oneway-tool-tr731-518"],
  ["syringe", "Fettspritze", "Drucklager", "TR731-520", "syringe-tr731-520"],
  ["endcap", "Endkappenwerkzeug", "Blatthalter", "TR731-521", "encap-remove-tool-tr731-521"],
  [5, "Steckschlüsselpaar", "Heckwelle · 5,5 mm", "TR501-518", "nut-wrench-for-tail"],
];
const safetyNotes = [
  [
    "Vor der Montage",
    "Lies die ganze Anleitung. Prüfe den Bausatz auf Vollständigkeit und sichtbare Schäden. Lass vormontierte Baugruppen zusammen, soweit der Montageschritt es erlaubt. Fehlt ein Teil oder ist es beschädigt, kontaktiere deinen Händler."
  ],
  [
    "Flugplatz und Wetter",
    "Fliege nur draussen auf freiem Gelände ohne Personen in der Nähe. Meide Innenräume, enge Plätze, Wohngebiete, Parks, Wege und Spielplätze. Bei Wind, Nebel, Regen, Schnee oder anderem Niederschlag bleibt der Heli am Boden."
  ],
  [
    "Vor dem Start",
    "Teste die Fernsteuerung vor jedem Flug. Prüfe alle Schrauben und Bolzen auf festen Sitz. Schon eine lose Schraube kann einen Unfall verursachen. Lass dir als Einsteiger bei den ersten Flügen von einem erfahrenen Piloten helfen."
  ],
  [
    "Mindestens 5 m Abstand",
    "Nähere dich nie drehenden Rotorblättern. Halte mindestens 5 m Abstand und achte darauf, dass niemand in den Rotorbereich gelangt. Lass den Motor nach dem Flug abkühlen, bevor du ihn berührst. Es besteht Verbrennungsgefahr."
  ],
  [
    "Bei einer Störung",
    "Beende den Flug sofort sicher. Warte, bis beide Rotoren stillstehen, und trenne die Akkus. Ermittle und behebe die Ursache. Ersetze defekte Teile durch neue und führe alle nötigen Wartungsarbeiten durch. Fliege erst wieder, wenn der Fehler behoben ist."
  ],
  [
    "Verantwortung und Flugregeln",
    "Du bist für Aufbau, Einstellung, Kontrolle, Wartung und Betrieb verantwortlich. Beachte die örtlichen Flugregeln und prüfe, ob eine Vereinsmitgliedschaft nötig ist. Beachte in den USA auch den AMA National Model Aircraft Safety Code. Bei Verstössen kannst du für Schäden haften."
  ]
];
const safetyIcons = [
  "M14 6a5 5 0 0 0-6 6l-5 5a2.8 2.8 0 0 0 4 4l5-5a5 5 0 0 0 6-6l-3 3-4-4 3-3Z",
  "M3 9h13a3 3 0 1 0-3-3M2 13h17a2 2 0 1 1-2 2M4 17h6a2 2 0 1 1-2 2",
  "M7 4h10v4H7zM6 6H4v15h16V6h-2M8 14l3 3 5-6",
  "M3 5v14M21 5v14M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4",
  "M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 8v5m0 3v.2",
  "M12 3l9 3v6q-1 6-9 10-8-4-9-10V6zM8 12l3 3 5-6"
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
  const file = typeof id === "number" ? "kit" + id + ".jpg" : "kit-" + id + ".png";
  return typeof offlineImages === "undefined"
    ? "intro/" + file
    : offlineImages[file];
}
function guidePage(p, row) {
  const heading = (t) => "<h3>" + tr(t) + "</h3>";
  const body = (name, desc) =>
    "<b>" + tr(name) + "</b><span>" + tr(desc) + "</span>";
  if (p === 2) {
    const links = { 2: ["#60-preflight", "Vorflugcheck"], 4: ["#60-maintenance", Maintenance.title()] };
    return `<div role="note" class="risk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 3 1 21h22ZM12 10v4m0 3v.2"/></svg><div>${body(row[6], row[5])}</div></div>
      <div class="safetyGrid">${safetyNotes.map(([title, copy], i) => {
        const link = links[i];
        return `<article>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${safetyIcons[i]}"/></svg>
          <div>${body(title, copy)}${link ? `<a href="${link[0]}">${tr(link[1])} →</a>` : ""}</div>
        </article>`;
      }).join("")}</div>`;
  }
  if (p === 3) return technicalData();
  if (p === 4) {
    const image = typeof offlineImages === "undefined" ? "intro/elite.jpg" : offlineImages["elite.jpg"];
    return `<figure class="teamHero"><figcaption><small>TRON 7.0 ELITE</small>
      <h2>${tr("Vom Entwurf zum Erstflug")}</h2><p>${tr(row[5])}</p></figcaption>
      <img src="${image}" alt="${tr("TRON 7.0 Elite mit blau-oranger Haube und Heckrohr")}"></figure>
      <div class="teamGrid">${team.map(([name, role, txt]) =>
        `<article><small>${tr(role)}</small>${body(name, txt)}</article>`
      ).join("")}</div>`;
  }
  if (p === 7 || p === 8) return equipmentGuide(p, row);
  if (p === 5)
    return [
      [0, 3, "Werkzeug"],
      [3, 7, "Kleben und Schmieren"],
      [7, kitItems.length, "Optionales Zubehör"],
    ]
      .map(
        ([start, end, title]) =>
          "<section>" +
          heading(title) +
          kitItems
            .slice(start, end)
            .map(([id, name, desc, code, product]) => {
              const img = `<img src="${kitImage(id)}" alt="">`;
              if (!product) return `<article>${img}<div>${body(name, desc)}</div></article>`;
              const url = "https://tronhelicopters.com/produkt/" + product + "/";
              const shop = tr("Shop ↗");
              return `<article class="kitProduct">${img}<div>${body(name, desc)}
                <div class="kitLink"><span>${code}</span>${skuButton(code)}<a href="${url}" target="_blank" rel="noopener noreferrer"
                  aria-label="${tr(name)} · ${code} · ${shop}">${shop}</a></div>
              </div></article>`;
            })
            .join("") +
          "</section>",
      )
      .join("");
  if (p === 60) return location.hash === "#60" ? Flight.panel() : "";
  return "";
}
function renderGuide() {
  const reading = [2, 3, 4, 5, 7, 8, 60].includes(p);
  el("intro").className = reading ? "reading page" + p + ([2, 3, 4, 7, 8, 60].includes(p) ? " wideGuide" : "") : "";
  el("photos").hidden = !reading && p !== 1 && p !== 6;
  el("photos").textContent = tr(
    reading ? (p === 60 ? "RPM-Rechner" : "Übersicht") : "Bilder",
  );
  if (reading) el("intro").innerHTML = guidePage(p, row);
  if (p === 1)
    el("intro").insertAdjacentHTML(
      "afterbegin",
      '<img class="wordmark" alt="TRON Performance Helicopter 7.0 Elite" src="' +
        (typeof offlineImages === "undefined"
          ? "intro/wordmark.png"
          : offlineImages["wordmark.png"]) +
        '">',
    );
}
function guideControls() {
  const intro = el("intro");
  if (!intro.classList.contains("reading")) return;
  el("title").textContent = tr(
    {
      2: "Sicher arbeiten",
      3: "Technische Daten",
      4: "Das Team hinter TRON",
      5: "Werkzeug bereitlegen",
      7: "Akku und Einbauraum",
      8: "Rotorblätter auswählen",
      60: "Regelmässige Wartung",
    }[p] || "Einbaulage",
  );
  if (p === 60) Flight.show();
}

// Use the same blade specifications as the assembly steps on page 59.
const bladeChoices = ["mainBlades", "tailBlades"].map(key => rows.find(r => r[4] === key));
function equipmentGuide(page, row) {
  const src = typeof offlineImages === "undefined" ? `pages/${page}.webp` : offlineImages[page + ".webp"];
  // Frame the original manual illustrations in page coordinates.
  const illustration = (box, overlay = "") => `<svg aria-hidden="true" viewBox="${box}" overflow="hidden">
    <image href="${src}" width="481" height="680"/>${overlay}</svg>`;
  if (page === 7) {
    const dimensions = `<path fill="white" d="M205 392h70v42h-70zM125 467h72v36h-72z"/>
      <rect x="136" y="391" width="51" height="49" rx="2" fill="#f75b121f" stroke="#df4900" stroke-dasharray="3 2"/>
      <path stroke="#164e70" d="M129 468v25m64-25v25m-64-7h64"/>
      <path fill="#164e70" d="M129 486l5-2v4zM193 486l-5-2v4z"/>
      <g fill="#104f75" text-anchor="middle" font-size="10" font-weight="700"><text x="161" y="481">60 mm</text><text x="228" y="420">67 mm</text></g>`;
    return `<figure class="fitGuide batteryFit">
      ${illustration("46 265 230 252", dimensions)}
      <figcaption><small>${tr("Empfohlener Flugakku")}</small>
      <h2>12S LiPo · 5000–6500 mAh</h2>
      <h3>${tr("Akkufach ohne Haltegurte")}</h3>
      <strong>${tr("60 mm breit · 67 mm hoch")}</strong>
      <p>${tr(row[5])}</p>
      <p>${tr("Prüfe mit befestigtem Akku, ob sich der Träger vollständig einschieben und verriegeln lässt, ohne Kabel einzuklemmen.")}</p>
      </figcaption></figure>`;
  }
  const notes = [
    "Wähle die Distanzscheiben passend zur Blattwurzel. Bei 14 mm brauchst du oben und unten je 2 mm, bei 12 mm je 3 mm.",
    "Prüfe die Dicke der Blattwurzel am Heckblatthalter. Beachte bei abweichender Dicke die Angaben des Blattherstellers.",
  ];
  const prep = [
    ["Warum wir vormontieren", "Wir montieren die Baugruppen vor, um jedes Gewinde und jede Passung zu prüfen. So sehen wir auch, ob alle Teile an ihrem Platz sind."],
    ["Weniger Verpackung", "Die Baugruppen bleiben für den Versand zusammen. Wir verschweissen sie in Folie und verzichten auf Schaumstoff. So fällt beim Auspacken weniger Abfall an."],
    ["Was du lösen musst", "Lass Rotorkopf und Heckrotor so weit wie möglich zusammen. Eine komplette Demontage zur Kontrolle ist unnötig. Nimm nur die Teile ab, die der jeweilige Schritt nennt."],
    ["Schrauben sichern", "Löse die angegebenen Schrauben einzeln und setze sie wieder ein. Sichere Metallgewinde in Metall mit Loctite 243, sofern der Montageschritt nichts anderes vorgibt. Beachte besonders «Kein Loctite»."],
  ];
  return `<section class="kitPrep"><h2>${tr("Vormontierte Baugruppen")}</h2>
    <div>${prep.map(([heading,body]) => `<article><h3>${tr(heading)}</h3><p>${tr(body)}</p></article>`).join("")}</div>
  </section><div class="fitGuide bladeFit">${bladeChoices.map((blade, i) =>
    `<figure>${illustration(i ? "75 509 340 113" : "37 294 407 135")}
      <h2>${tr(i ? "Heckrotorblätter" : "Hauptrotorblätter")}</h2>
      <small>${tr("Empfohlene Blattlänge")}</small>
      <strong>${blade[6]}</strong><p>${tr(notes[i])}</p>
      </figure>`
  ).join("")}</div>`;
}

function technicalData() {
  const groups = [
    ["Abmessungen und Gewicht", "#59-model", [
      ["Länge × Breite × Höhe", "1405 × 215 × 370 mm"],
      ["Trockengewicht mit Akkuträger und Haube", "2290 g"],
    ]],
    ["Motor und Regler", "#6", [
      ["Motor", "4520–5050"],
      ["Motorwelle", "Ø 6 mm · mindestens 15 mm lang"],
      ["Regler (ESC)", "6–12S · 180–300 A"],
    ]],
    ["Rotorblätter", "#8", [
      ["Hauptrotorblätter", "685–730 mm"],
      ["Heckrotorblätter", "105–115 mm"],
      ["Kopfdrehzahl", "1100–2600 rpm"],
    ]],
    ["Akku und Einbauraum", "#7", [
      ["Empfohlener Flugakku", "12S LiPo · 5000–6500 mAh"],
      ["Akkufach ohne Haltegurte", "60 mm breit · 67 mm hoch"],
    ]],
    ["Hauptantrieb", "#60", [
      ["Hauptzahnrad", "125T"],
      ["Motorritzel", "12–16T · 13T im Kit"],
    ]],
    ["Heckantrieb", "#60", [
      ["Vorderes Riemenrad", "112T"],
      ["Heckriemenrad", "22T im Kit · 23T optional"],
    ]],
  ];
  return '<section class="techGrid">' + groups.map(([name, href, values]) =>
    `<section><h3><a href="${href}">${tr(name)} →</a></h3><dl>${values.map(([key, value]) =>
      `<dt>${tr(key)}</dt><dd>${tr(value)}</dd>`).join("")}</dl></section>`
  ).join("") + "</section>";
}
