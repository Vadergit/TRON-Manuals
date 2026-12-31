function skuButton(code) {
  const label = tr("Artikelnummer kopieren") + " · " + code;
  return `<button type="button" class="skuCopy" data-sku="${code}" title="${label}" aria-label="${label}">
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>
    </svg></button>`;
}

document.addEventListener("click", async (event) => {
  const button = event.target.closest(".skuCopy");
  if (!button) return;
  const code = button.dataset.sku;
  try {
    await navigator.clipboard.writeText(code);
  } catch {
    window.prompt(tr("Artikelnummer zum Kopieren"), code);
    return;
  }
  let status = document.getElementById("skuStatus");
  if (!status) {
    status = document.createElement("div");
    status.id = "skuStatus";
    status.setAttribute("role", "status");
    document.body.append(status);
  }
  status.textContent = "✓ " + tr("Kopiert") + " · " + code;
  clearTimeout(status.hideTimer);
  status.hideTimer = setTimeout(() => { status.textContent = ""; }, 1800);
});

// Article references point to instance IDs, not mesh types. Only identify parts
// visible in this instruction.
const articles = {
  "TR694-601": "657 658",
  "TR732-151": "648",
  "TR700-711": "596",
  "TR732-105": "30-33 291-294 305-308",
  "TR702-103": "368",
  "TR730-800": "369-376",
  "TR730-001": "366",
  "TR703-204": "367",
  "TR730-002": "379 389",
  "TR732-101": "382 392",
  "TR730-107": "385-388 395-398",
  "TR506-105": "385 395",
  "TR736-102": "387 397",
  "TR733-801": "401-404",
  "TR702-715": "399 400",
  "TR732-103": "405 406",
  "TR732-102": "407-410",
  "TR730-003": "411 415",
  "TR730-105": "419-430 436-447",
  "TR730-110": "463 464 466-469",
  "TR506-808": "451 452",
  "TR730-008": "450-469",
  "TR701-008": "462",
  "TR730-009": "460",
  "TR732-104": "449",
  "TR702-245": "474 477",
  "TR732-260": "484-486",
  "TR731-550": "487-490",
  "TR730-403": "508",
  "TR731-408": "511",
  "TR736-615": "509 510",
  "TR732-324": "529",
  "TR704-404": "525-528",
  "TR736-409": "533 539",
  "TR736-494": "531 533-535 537 539-541",
  "TR702-308": "518 519",
  "TR732-407": "524",
  "TR730-316": "514-523",
  "TR730-525": "530-541",
  "TR730-428": "546-557",
  "TR550-322": "552 554",
  "TR730-322": "558 560 561",
  "TR734-700": "564",
  "TR730-406": "568-573",
  "TR733-216": "501",
  "TR704-100": "589 590",
  "TR730-513": "589-595",
  "TR735-408": "582",
  "TR731-839": "500",
  "TR734-245": "56-58 82-85 225-231 604-647 649-656",
  "TR701-180": "607 618 629 640",

  "TR505-106": "58 84 226 230",
  "TR701-200": "47 48 63 64",
  "TR735-214": "53",
  "TR735-212": "62",
  "TR735-311": "69",
  "TR701-512": "73 74",
  "TR730-408": "8-28",
  "TR700-230": "8",
  "TR730-240": "9",
  "TR702-810": "10",
  "TR700-112": "296",
  "TR701-228": "295",
  "TR703-215": "1",
  "TR701-219": "54 55 81 154-158",
  "TR730-209": "115",
  "TR730-208": "114",
  "TR730-210": "117 118",
  "TR731-013": "123-125",
  "TR731-204": "94",
  "TR731-203": "99 100",
  "TR736-155": "95-98",
  "TR705-215": "109",
  "TR731-205": "131",
  "TR706-127": "132",
  "TR731-378": "133",
  "TR730-420": "177",
  "TR501-128": "160",
  "TR731-208": "233 234",
  "TR705-103": "232 255",
  "TR733-968": "235-244 254 256-264",
  "TR700-123": "274 277 280 281 286-289",
  "TR733-125": "325 335",
  "TR731-207": "321 323",
  "TR731-206": "326",
  "TR730-514": "318 319 321-324",
  "TR706-154": "320",
  "TR732-301": "363",
  "TR731-102": "348 349",
  "TR733-112": "347",
  "TR700-480": "358",
  "TR700-201": "492 493",
};
let pinned = "",
  shown = "";
function articleInstances(code) {
  return expand(
    code === "TR507-601"
      ? p === 14
        ? "432 435"
        : "559"
      : code === "TR730-402"
        ? p === 23
          ? "574"
          : "19 20"
        : articles[code],
  );
}
function articleIds(code, step = row) {
  const present = expand(step[2]);
  return articleInstances(code).filter((id) => present.includes(id));
}
function washerLabel(code) {
  if (code === "TR732-105") return tr("Geführt");
  if (code === "TR501-102") return tr("Ungeführt");
}
const accessoryNames = {
  "TR731-521": "Endkappenwerkzeug",
  "TR731-520": "Fettspritze",
  "TR731-518": "Spezialschlüssel",
  "TR501-518": "Steckschlüsselpaar · 5,5 mm",
  "TR733-801": "Endkappe",
  "TR732-408": "Scheibe der Heckblattlagerwelle",
  "TR561-124": "Servohalterplatten",
  "TR704-123": "Landegestell",
  "TR730-322": "Heckriemenrad · 22T",
  "TR730-323": "Heckriemenrad · 23T",
};
const manualPinion = /^TR731-01[2-6]$/;
function articleLabel(code) {
  if (washerLabel(code)) return washerLabel(code);
  if (articleSpecs[code]) return ManualLanguages.spec(articleSpecs[code]);
  if (accessoryNames[code]) return ManualLanguages.spec(accessoryNames[code]);
  if (manualPinion.test(code))
    return tr("Motorritzel") + " · " + code.slice(-2) + "T";
  // Keep the name available across all steps, even when the part is hidden.
  const id = articleInstances(code)[0];
  return id === undefined ? "" : tr(partName(id));
}
function previewArticle(code = "") {
  if (code === shown || (code && wantsModel && !cad)) return;
  shown = code;
  const ids = articleIds(code),
    inModel = cad && ids.length > 0;
  const focus = el("articleFocus");
  focus.hidden = !code;
  if (cad) Viewer.highlight(inModel ? ids : []);
  if (code) {
    focus.textContent = [code, articleLabel(code)].filter(Boolean).join(" · ") + "  ×";
  }
  for (const item of el("parts").querySelectorAll("[data-code]")) {
    item.classList.toggle("preview", item.dataset.code === code);
    item
      .querySelector("button")
      .setAttribute("aria-pressed", String(item.dataset.code === pinned));
  }
}
function clearArticle() {
  pinned = "";
  previewArticle();
}
function renderArticles() {
  const container = el("parts");
  container.hidden = !refs[p - 1].length;
  container.innerHTML =
    (p === 9 && row[4] !== "capOut"
      ? '<a href="../Elite-Zentralstueck.pdf" target="_blank" rel="noopener">' +
        tr("Aufbau in 5 Bildern · PDF ↗") +
        "</a>"
      : "") +
    "<h2>" +
    tr("Artikel auf Seite {0}", p) +
    '</h2><div class="catalog"></div>';
  for (const code of refs[p - 1]) {
    const card = document.createElement("div");
    card.dataset.code = code;
    const label = articleLabel(code);
    const pinion = manualPinion.test(code);
    const shopPath = pinion
      ? "produkt-kategorie/tron-7-0-elite-drivetrain-parts-2/"
      : "?s=" + code + "&post_type=product";
    card.innerHTML =
      '<button aria-pressed="false">' +
      code +
      "<span>" +
      label +
      '</span></button>' + skuButton(code) + '<a aria-label="' +
      (pinion ? tr("Antrieb im Shop") : tr("{0} im Shop suchen", code)) +
      '" target="_blank" rel="noopener" href="https://tronhelicopters.com/' +
      shopPath +
      '">' +
      tr("Shop ↗") +
      "</a>";
    card.querySelector("button").disabled = wantsModel && !ready;
    card.onpointerenter = (e) => {
      if (e.pointerType === "mouse") previewArticle(code);
    };
    card.onpointerleave = (e) => {
      if (e.pointerType === "mouse") previewArticle(pinned);
    };
    card.onfocusin = () => previewArticle(code);
    card.onfocusout = (e) => {
      if (!card.contains(e.relatedTarget)) previewArticle(pinned);
    };
    card.querySelector("button").onclick = () => {
      if (washerLabel(code)) return compareWashers();
      if (code === "TR501-518" && cad) {
        clearArticle();
        if (row[4] === "tail") phasePlay(4);
        else location.hash = "20-1-5";
        el("viewport").scrollIntoView({ block: "nearest" });
        return;
      }
      if (pinned === code) return clearArticle();
      pinned = code;
      shown = "";
      previewArticle(code);
      el("viewport").scrollIntoView({ block: "nearest" });
    };
    container.querySelector(".catalog").append(card);
  }
}
