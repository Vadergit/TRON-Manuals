// Instance IDs use the same coordinate system and source as the assembly player.
// Offsets separate subassemblies for identification, not a disassembly sequence.
const Repair = (() => {
  const groups = {
    head: {
      label: "Rotorkopf",
      ids: "366-491",
      view: [1.22, 0.32],
      travel: 22,
      featured:
        "366 368 369 379 399 449 450 487 407 411 419 474 484 401 382 386",
      moves: [
        ["367", -45],
        ["370-372", 0, 37],
        ["374-376", 0, 37],
        ["411-414", 47, 0, -65],
        ["415-418", -47, 0, 65],
        ["419-433", 55],
        ["434-448", -55],
        ["450-469", 0, -38],
        ["451 452", 0, -15],
        ["460-462", 0, 24],
        ["470", 32],
        ["471", -32],
        ["472-474", 55],
        ["475-477", -55],
        ["478 482 486", 48, -38],
        ["480 481 484", -48, -38],
        ["479 483 485", 0, -38],
        ["487 489", -36, -75],
        ["488 490", 36, -75],
        ["491", 0, -98],
        ...[1, -1].flatMap((s) => [
          [s > 0 ? "369-372" : "373-376", 0, 0, s * 22],
          [s > 0 ? "377" : "378", 0, 0, s * 32],
          [
            s > 0 ? "389-394 406 407 409" : "379-384 405 408 410",
            0,
            0,
            s * 110,
          ],
          [s > 0 ? "392-394" : "382-384", s * 26],
          [s > 0 ? "390" : "380", 0, 22],
          [s > 0 ? "391" : "381", 0, -22],
          ...[44, 42, 56, 71].map((d, i) => [
            String((s > 0 ? 395 : 385) + i),
            0,
            0,
            s * d,
          ]),
          [s > 0 ? "399" : "400", 0, 0, s * 174],
          [s > 0 ? "401" : "403", 0, 0, s * 218],
          [s > 0 ? "402" : "404", 0, 0, s * 202],
        ]),
      ],
    },
    tail: {
      label: "Heckrotor",
      ids: "508-587",
      view: [0.67, 0.38],
      travel: 13,
      featured: "508 524 530 558 582 514 529 546 568 533 565 564",
      moves: [
        ["509", -17],
        ["510", 17],
        ["511-523", 0, 39],
        ["514-523", 24],
        ["524-545", 74],
        ["525 527", 0, 0, -10],
        ["526 528", 0, 0, 10],
        ["546-557", 34],
        ["558-563", -57],
        ["559 560", -12],
        ["561", 12],
        ["562", 0, 0, -20],
        ["564", -57, 0, -40],
        ["565-567", -99],
        ["568-580", 0, 51, -42],
        ["581 582 586 587", -48, 0, -45],
        ["583-585", 46, 0, -45],
        ["582", -33],
        ...[1, -1].flatMap((s) =>
          [52, 13, 52, 19, 25, 30].map((d, i) => [
            String((s > 0 ? 530 : 536) + i),
            0,
            0,
            s * d,
          ]),
        ),
        ["542 544", 0, 0, -82],
        ["543 545", 0, 0, 82],
        ["544", 0, 0, -12],
        ["545", 0, 0, 12],
      ],
    },
    gear: {
      label: "Hauptantrieb",
      ids: "318-365",
      view: [0.52, 0.38],
      travel: 19,
      featured: "325 318 327 347 348 350 358 363 364 344 320 336",
      moves: [
        ["318-324", 0, 60],
        ["320", 0, 35],
        ["326-334", 0, 27],
        ["344", 0, -18],
        ["345", 0, -28],
        ["346", 0, -37],
        ["347", 0, -81],
        ["348", 0, -59],
        ["349", 0, -104],
        ["350-353", 0, -54],
        ["354-357", 0, -109],
        ["358-362", 0, -146],
        ["363", 0, 140],
        ["364 365", 0, -146],
        ["365", -30],
      ],
    },
    frame: {
      label: "Chassis",
      ids: "0-317 492-499 596-603",
      view: [0.86, 0.36],
      travel: 55,
      featured: "0 159 1 114 94 232 274 62 8 47 131 177 123 492 233 115",
      moves: [
        ["0-7 29-46 600", -137],
        ["1-7", -44],
        ["8-28", 0, 64, 70],
        ["47-61", 0, 50, -60],
        ["62-93", 0, 84, 44],
        ["94-113", 0, 58],
        ["114-130", 0, 128, -28],
        ["123-129", 0, 68],
        ["131-153", 0, -50],
        ["159-188 601", 137],
        ["182-188", 44],
        ["189-231", 170],
        ["232 235-253", 123, -122],
        ["233 234", 0, -136],
        ["254-273", -123, -122],
        ["274-289", 0, -208],
        ["290-317 602 603", 0, 105],
        ["596-599", 0, -72, -210],
        ["492-497", 0, 98],
        ["498 499", -68],
      ],
    },
    boom: {
      label: "Heckrohr",
      ids: "500-507 588-595",
      view: [1.29, 0.41],
      travel: 46,
      featured: "500 501 588 589 592 502 505",
      moves: [
        ["501-507", 0, -77],
        ["503 504", 0, 26],
        ["505 506", 0, 55],
        ["588", 0, 110],
        ["589-595", 0, -184],
        ["589", 0, 0, -46],
        ["590", 0, 0, 46],
      ],
    },
  };
  const groupFor = (n) =>
    n < 17
      ? "head"
      : n < 24
        ? "tail"
        : n < 27
          ? "boom"
          : n < 48
            ? "frame"
            : n <= 52
              ? "gear"
              : n === 56
                ? "boom"
                : "head";
  const normalize = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/×/g, "x")
      .replace(/[^\p{L}\p{N}]/gu, "");
  let instance,
    current,
    chosen,
    hovered,
    solo = false,
    all,
    byId,
    markers,
    showPins = true;
  function stageFor(step, id) {
    return (
      sequence(step)?.stages.findIndex(([, , moves]) =>
        Object.keys(moves || {}).some((range) => expand(range).includes(id)),
      ) ?? -1
    );
  }
  const shopping=shoppingList(id=>byId.get(id),key=>tr(groups[key].label));
  function catalog() {
    if (all && catalog.language === el("language").value) return;
    catalog.language = el("language").value;
    const codes = Object.entries({
      ...articles,
      "TR507-601": "432 435 559",
      "TR730-402": "574 19 20",
    })
      .map(([key, s]) => [key, expand(s)])
      .sort((a, b) => a[1].length - b[1].length);
    const steps = rows
      .filter((r) => r[2] && +r[0] < 59)
      .map((r) => ({ r, visible: expand(r[2]), active: expand(r[3]) }));
    all = [];
    byId = new Map();
    for (const [key, g] of Object.entries(groups)) {
      const parts = new Map();
      for (const id of expand(g.ids)) {
        const type = kitType(id),
          refs = codes
            .filter(([, ids]) => ids.includes(id))
            .map(([code, ids]) => ({
              code,
              set: ids.some((i) => kitType(i) !== type),
            }));
        const articleDimension = (code) =>
          articleSpecs[code].split(" · ").at(-1);
        const spec = {
          14: "3 × 8 × 3 mm",
          42: phaseData.tube[0][0],
          89: "15 × 21 × 4 mm",
          95: "15 × 18,5 × 0,875 mm",
          96: "15 × 22 × 3,6 mm",
          59: articleDimension("TR706-127"),
          112: phaseData.grip[3][0],
          113: phaseData.grip[0][0],
          114: phaseData.grip[2][0],
          116: articleDimension("TR702-715"),
          119: articleDimension("TR732-103"),
          120: articleDimension("TR732-102"),
          134: phaseData.swash[0][0],
          143: "Ø 2,5 × 45 mm",
          144: "Ø 2,5 × 60 mm",
          156: articleDimension("TR736-615"),
          167: "4 × 10 × 3 mm",
          169: phaseData.tailGrip[0][0],
          48: phaseData.motor[0][0],
          115: phaseData.grip[1][0],
          170: phaseData.tailGrip[1][0],
          171: phaseData.tail[1][0],
          174: phaseData.slider[0][0],
          175: phaseData.slider[1][0],
          153: "3 × 6 × 2,5 mm",
        }[type];
        const name = type === 132 ? "Hauptrotorwelle" : partName(id);
        const label =
          (tr(name) === name ? ManualLanguages.spec(name) : tr(name)) +
          (spec ? " · " + ManualLanguages.spec(spec) : "");
        // Prefer the smallest operation involving this part. A later move of
        // the complete rotor head must not outrank the hub detail on page 9.
        const step = steps
          .filter((s) => s.visible.includes(id))
          .map((s) => {
            const stage = stageFor(s.r, id);
            const moving =
              stage >= 0
                ? Object.keys(sequence(s.r).stages[stage][2]).flatMap(expand)
                : s.active;
            const rank = moving.includes(id)
              ? moving.length
              : s.visible.length + 0.5;
            return { r: s.r, rank, size: s.visible.length };
          })
          .sort((a, b) => a.rank - b.rank || a.size - b.size)[0]?.r;
        const warning = id >= 336 && id <= 343 ? "Nicht lösen" : "";
        const k = [
          type,
          ...refs.map((x) => x.code),
          warning,
          step?.[0],
          step?.[1],
        ].join("/");
        if (!parts.has(k)) {
          const item = {
            key,
            label,
            refs,
            ids: [],
            index: parts.size + 1,
            warning,
            step,
            terms: normalize(
              [
                label,
                warning,
                ...ManualLanguages.terms(groups[key].label),
                ...ManualLanguages.terms(name),
                ...refs.map((x) => x.code),
                type === 132 ? "main shaft" : "",
                type === 162 ? "Heckrotorwelle" : "",
                key === "gear" ? "main gear" : "",
                key === "frame" ? "Rahmen frame" : "",
              ].join(" "),
            ),
          };
          parts.set(k, item);
          all.push(item);
        }
        const item = parts.get(k);
        item.ids.push(id);
        byId.set(id, item);
      }
      g.parts = [...parts.values()];
    }
  }

  function open() {
    const [, slug, raw] = location.hash.split("/");
    current = Object.hasOwn(groups, slug) ? slug : "head";
    const group = groups[current],
      root = el("repair"),
      space = el("space");
    solo = false;
    hovered = null;
    Viewer.inspect(null);
    catalog();
    instance = Number(raw);
    chosen = byId.get(instance);
    if (chosen?.key !== current) chosen = null;
    document.body.classList.add("repairMode");
    document.title =
      tr("Explosionsübersicht") + " · " + tr(group.label) + " · TRON 7.0 Elite";
    root.hidden = false;
    root.innerHTML = `<div class="rxHeading"><div class="rxTitle"><small>TRON 7.0 ELITE</small><h2>${tr("Explosionsübersicht")}</h2>${Dealers.control()}${shopping.control()}</div>
 <div class="rxGroups">${Object.entries(groups)
   .map(
     ([key, g]) =>
       `<a href="#explosion/${key}" aria-current="${key === current}">${tr(g.label)}</a>`,
   )
   .join("")}</div>
 </div>
 <div class="rxLayout"><div class="rxSheet">
 <div id="rxStage"><div id="rxLoad">${tr("3D-Modell wird vorbereitet …")}</div><div id="rxPins"></div><div id="rxTip" hidden></div></div>
 <div class="rxBar"><button id="rxNumbers" aria-pressed="${showPins}">№</button>
 <span>${tr("Montiert")}</span><input id="rxRange" type="range" aria-label="${tr("Explosion")}" value="100"><span>${tr("Explodiert")}</span>
 <button id="rxMinus">−</button><button id="rxPlus">+</button><button id="rxReset" aria-label="${tr("Zurücksetzen")}">↺</button></div>
 <div id="rxDetail"></div></div>
 <div class="rxCatalog"><div class="rxFind"><input type="search" id="rxQuery" placeholder="${tr("Alle Baugruppen durchsuchen …")}"><div id="rxCount"></div></div>
 <div id="rxList"></div></div></div>`;
    el("rxStage").prepend(space);
    space.hidden = false;
    el("rxRange").oninput = (e) => {
      if (solo) reset();
      Viewer.spread(e.target.value / 100);
    };
    el("rxNumbers").onclick = (e) => {
      showPins = !showPins;
      e.currentTarget.setAttribute("aria-pressed", showPins);
      el("rxPins").hidden = !showPins;
    };
    el("rxNumbers").title = tr("Positionsnummern");
    el("rxReset").onclick = reset;
    el("rxMinus").onclick = () => ready && Viewer.adjust(0.8);
    el("rxPlus").onclick = () => ready && Viewer.adjust(1.25);
    el("rxQuery").oninput = listing;
    listing();
    detail();
    if (ready) render();
    else if (err) failed();
    const tab = $(".rxGroups [aria-current=true]");
    tab.parentNode.scrollLeft =
      tab.offsetLeft -
      tab.parentNode.offsetLeft -
      tab.parentNode.clientWidth / 2 +
      tab.offsetWidth / 2;
    scrollTo(0, 0);
  }
  function reset() {
    solo = false;
    if (ready) Viewer.reset();
    paint();
    detail();
  }
  function close() {
    if (!current) return;
    current = null;
    Viewer.inspect(null);
    el("stage").prepend(el("space"));
    el("repair").hidden = true;
    el("repair").replaceChildren();
    document.body.classList.remove("repairMode");
  }
  function failed() {
    el("rxLoad").textContent = tr("3D-Modell nicht verfügbar");
    el("rxLoad").className = "error";
  }
  function render() {
    el("rxLoad").hidden = true;
    Viewer.classic(false);
    const g = groups[current];
    markers = new Map();
    el("rxPins").hidden = !showPins;
    for (const item of new Set([
      ...expand(g.featured).map((id) => byId.get(id)),
      ...g.parts,
    ])) {
      const node = document.createElement("button");
      node.innerHTML = `<i></i>${item.index}`;
      node.setAttribute("aria-label", item.label);
      node.onclick = () => select(item.ids[0]);
      node.onpointerenter = (e) =>
        e.pointerType === "mouse" && hover(item.ids[0], e);
      node.onpointerleave = () => hover();
      el("rxPins").append(node);
      markers.set(item, node);
    }
    Viewer.inspect(g, { hover, select, project });
    if (el("rxRange").value !== "100") Viewer.spread(el("rxRange").value / 100);
    paint();
    detail();
    reveal();
  }
  // Place leaders in two sorted margins so numbers never hide small parts.
  function project(point) {
    const host = el("rxStage"),
      w = host.clientWidth,
      h = host.clientHeight;
    const horizontal = current === "head" || current === "boom",
      length = horizontal ? w : h;
    const limit = Math.min(13, Math.floor((length - 6) / (w < 530 ? 42 : 50)));
    const sides = [[], []],
      active = hovered || chosen;
    const shown = new Set();
    if (!solo) {
      const candidates = [];
      for (const item of markers.keys()) {
        const pos = item.ids
          .map(point)
          .find((p) => p && p[0] > 0 && p[0] < w && p[1] > 0 && p[1] < h);
        if (pos) candidates.push({ item, x: pos[0], y: pos[1] });
        if (
          candidates.length >= limit * 2 &&
          (!active || candidates.some((c) => c.item === active))
        )
          break;
      }
      if (candidates.length > limit * 2)
        candidates.splice(limit * 2 - 1, candidates.length - limit * 2);
      candidates.sort((a, b) => (horizontal ? a.y - b.y : a.x - b.x));
      candidates.forEach((c, i) =>
        sides[Number(i >= Math.ceil(candidates.length / 2))].push(c),
      );
      sides.forEach((side, n) => {
        const axis = (c) => (horizontal ? c.x : c.y);
        side.sort((a, b) => axis(a) - axis(b));
        const margin = Math.min(
          length / 2 - 17,
          Math.max(17, (length - side.length * 65) / 2),
        );
        const width = length - 2 * margin;
        side.forEach((c, i) => {
          const { x, y, item } = c,
            node = markers.get(item);
          const pos = margin + (width * (i + 0.5)) / side.length;
          const u = horizontal
            ? pos
            : (n ? w - 1 : 1) +
              (n ? -1 : 1) *
                Math.min(w * 0.32, Math.max(20, (n ? w - x : x) - 95));
          const v = horizontal ? (n ? h - 22 : 22) : pos;
          const angle = Math.atan2(y - v, x - u),
            radius = Math.hypot(y - v, x - u);
          shown.add(node);
          node.hidden = false;
          node.style.left = u + "px";
          node.style.top = v + "px";
          node.classList.toggle("on", item === active);
          node.firstChild.style.cssText = `width:${Math.max(0, radius - 12)}px;transform:rotate(${angle}rad) translateX(12px)`;
        });
      });
    }
    for (const node of markers.values())
      if (!shown.has(node)) node.hidden = true;
  }
  function listing() {
    const q = normalize(el("rxQuery").value);
    hovered = null;
    const items = q
      ? all.filter((item) => item.terms.includes(q))
      : groups[current].parts;
    el("rxCount").textContent =
      tr("{0} Positionen", items.length) +
      " · " +
      (q ? tr("Alle Baugruppen") : tr(groups[current].label));
    const list = el("rxList");
    list.replaceChildren();
    for (const item of items) {
      const id = item.ids[0],
        btn = document.createElement("button");
      btn.dataset.id = id;
      btn.innerHTML = `<b>${item.index}</b><span>${item.label}${item.warning ? " ⚠" : ""}<small>${[q ? tr(groups[item.key].label) : "", item.step ? tr("S. {0}", item.step[0]) : "", ...item.refs.map((r) => (r.set ? tr("Gruppe") + " " : "") + r.code)].filter(Boolean).join(" · ")}</small></span><em>${item.ids.length}×</em>`;
      btn.onclick = () => {
        if (item.key !== current) {
          location.hash = "explosion/" + item.key + "/" + id;
          return;
        }
        select(id, false);
      };
      if (item.key === current) {
        btn.onpointerenter = (e) => e.pointerType === "mouse" && hover(id);
        btn.onpointerleave = () => hover();
      }
      list.append(btn);
    }
    list.scrollTop = 0;
    paint();
  }
  function reveal() {
    const node = $("#rxList .on"),
      list = el("rxList");
    if (node)
      list.scrollTop =
        node.offsetTop - (list.clientHeight - node.offsetHeight) / 2;
  }
  function paint() {
    const item = solo ? chosen : hovered || chosen;
    el("rxList").querySelector(".on")?.classList.remove("on");
    if (item) $(`#rxList [data-id="${item.ids[0]}"]`)?.classList.add("on");
    if (ready) Viewer.mark(solo ? [instance] : item?.ids || [], solo, false);
  }
  function hover(id, e) {
    const item = byId.get(id),
      tip = el("rxTip");
    if (solo && item !== chosen) {
      tip.hidden = true;
      return;
    }
    tip.hidden = !item || !e;
    if (item && e) {
      tip.textContent =
        summary(item) + (item.warning ? " ⚠ " + tr(item.warning) : "");
      const rect = el("rxStage").getBoundingClientRect();
      tip.style.left =
        Math.max(
          6,
          Math.min(
            e.clientX - rect.left + 13,
            rect.width - tip.offsetWidth - 6,
          ),
        ) + "px";
      tip.style.top =
        Math.max(5, e.clientY - rect.top - tip.offsetHeight - 18) + "px";
    }
    if (hovered !== item) {
      hovered = item;
      paint();
    }
  }
  function summary(item) {
    return (
      item.index +
      " · " +
      item.label +
      (item.refs.length
        ? " · " +
          (item.refs[0].set ? tr("Gruppe") + " " : "") +
          item.refs[0].code
        : "")
    );
  }
  function select(id, scrollList = true) {
    const item = byId.get(id);
    if (solo && item !== chosen) reset();
    instance = id;
    chosen = item;
    hovered = null;
    el("rxTip").hidden = true;
    history.replaceState(
      null,
      "",
      "#explosion/" + current + (item ? "/" + id : ""),
    );
    if (
      item &&
      el("rxQuery").value &&
      !$(`#rxList [data-id="${item.ids[0]}"]`)
    ) {
      el("rxQuery").value = "";
      listing();
    }
    paint();
    detail();
    if (scrollList) reveal();
    if (innerWidth <= 790) scrollTo(0, 0);
  }
  function detail() {
    const box = el("rxDetail");
    if (!chosen) {
      box.innerHTML = `<strong>${tr(groups[current].label)} · ${tr("{0} Teile", expand(groups[current].ids).length)}</strong><p>${tr("Teil im Modell oder in der Liste wählen. Ziehen zum Drehen.")}</p><small>${tr("Die Explosion zeigt die Einbaulage, keine Demontagefolge.")}</small>`;
      return;
    }
    const { index, label, ids, refs, step, warning } = chosen;
    const page = step && +step[0],
      pos = rows.filter((r) => +r[0] === page).indexOf(step);
    const stage = step ? stageFor(step, instance) : -1;
    const href =
      stage >= 0
        ? "#" + page + "-" + (pos + 1) + "-" + (stage + 1)
        : address(page, pos);
    box.innerHTML = `<strong>${index} · ${label} <span>× ${ids.length}</span></strong>
 ${warning ? `<p class="rxWarn">⚠ ${tr(warning)}</p>` : ""}
 <div class="rxActions"><button id="rxSolo" aria-pressed="${solo}" ${ready ? "" : "disabled"}>${tr(solo ? "Baugruppe zeigen" : "Einzeln ansehen")}</button>
 ${step ? `<a href="${href}">${tr("S. {0}", page)} · ${tr(step[1])} →</a>` : ""}
 ${refs.map((r) => `<span class="skuGroup">${Dealers.link(r.code, (r.set ? tr("Gruppe") : tr("Shop")) + " · " + r.code + " ↗", "rxShop")}${skuButton(r.code)}${shopping.button(instance,r.code)}</span>`).join("")}
 ${refs.length ? "" : `<small>${tr("Keine Artikelnummer hinterlegt")}</small>${shopping.button(instance)}`}</div>`;
    shopping.update();
    el("rxSolo").onclick = () => {
      if (solo) return reset();
      solo = true;
      hovered = null;
      Viewer.mark([instance], true, true);
      detail();
    };
  }
  return {
    open,
    close,
    get active() {
      return !!current;
    },
    groupFor,
    render,
    failed,
  };
})();
