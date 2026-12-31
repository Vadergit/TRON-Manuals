const previews = [
  ["NiTron 50 Heritage", "assets/H.webp", "soon"],
  ["TRON 7.0 DNAMIC PRO", "previews/pro.jpg", "soon"],
  ["TRON 5.8", "previews/tron58.png", "soon"],
  ["NiTron 50", "assets/N.webp", "legacy"],
  ["TRON 5.5 Orion", "previews/orion.jpg", "possible"],
  ["TRON 5.5 Gemini", "previews/gemini.jpg", "possible"],
  ["TRON 5.5", "previews/tron55.jpg", "legacy"],
  ["TRON 7.0", "previews/classic.png", "unknown"],
  ["TRON 7.0 Advance", "previews/advance.jpg", "unknown"],
  ["TRON 7.0 DNAMIC", "previews/dnamic.png", "unknown"],
  ["NiTron 90", "previews/nitron90.png", "unknown"],
  ["NiTron 90 BKE", "previews/bke.jpg", "unknown"],
];

function manualCard(folder, name, version, image) {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(folder + "Manual"));
  } catch {}
  const page = folder === "elite" && [3, 7, 8].includes(saved?.page)
    ? 1 : saved?.page;
  const step = page && saved?.step ? "-" + (saved.step + 1) : "";
  const url = ManualLanguages.link(folder + "/index.html#" + (page || 1) + step);
  const action = page ? tr("Weiter bei Seite {0}", page) : tr("Handbuch öffnen");
  return `<a href="${url}">
    <img src="${folder}/${image}" alt="">
    <small>${tr("3D-Modell")} · v${version}</small>
    <h2>${name}</h2>
    <span>${action}<svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></span>
  </a>`;
}

function library() {
  document.title = "TRON Manuals · " + tr("Modell wählen");
  const status = {
    soon: tr("Coming soon · Update bestätigt"),
    possible: tr("Update möglich · Entscheidung offen"),
    legacy: tr("Kein Update geplant"),
    unknown: tr("Kein Update angekündigt"),
  };
  document.querySelector("main").innerHTML = `
    <div class="eyebrow">TRON Helicopters</div>
    <h1>${tr("Montagehandbücher")}</h1>
    <div class="shelf">
      ${manualCard("elite", "TRON 7.0 Elite", "1.0.1", "intro/elite.jpg")}
      <article>
        <img src="Tron380/preview.png" alt="">
        <small>TRON Helicopters</small>
        <h2>TRON 3.8</h2>
        <span>${tr("Testversion")}</span>
      </article>
      ${previews.map(([name, image, state]) => `
        <article class="${state}">
          <img loading="lazy" src="${image}" alt="">
          <small>${tr("Nur Vorschau · Kein Handbuch verfügbar")}</small>
          <h2>${name}</h2>
          <span>${status[state]}</span>
        </article>`).join("")}
    </div>`;
}

ManualLanguages.init(false);
window.addEventListener("manual-language", library);
library();
