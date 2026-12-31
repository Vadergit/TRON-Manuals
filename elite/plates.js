// Nothing is stored separately: labels, dimensions and images are read on demand.
const Plates = (() => {
  const dialog = document.getElementById("plates");
  let resume = false,
    end = 1,
    jobs = [];
  function jobsForPage(source = list) {
    return source.flatMap((r, index) => {
      const stages = sequence(r)?.stages;
      const screw = ["s", "r", "inspect"].includes(r[4]);
      const count = stages?.length || (screw ? expand(r[3]).length : 1);
      const out = [];
      for (let k = 0; k < count; k++) {
        const data = phaseData[r[4]]?.[k];
        const label = stages
          ? tr(stages[k][0])
          : screw && count > 1
            ? tr("{0} {1} von {2}", tr(fastenerInfo(r, k)[0]), k + 1, count)
            : "";
        out.push({
          row: r,
          index,
          label:
            r[3] === "28 11" && k === 1 ? tr("Feder bündig einstellen") : label,
          step: k + 1,
          title: tr(r[1]),
          text: tr(stages?.[k][1] || (screw && fastenerInfo(r, k)[2]) || r[5]) +
            (assemblyWarning(r) ? " " + tr(assemblyWarning(r)) : ""),
          supply: ManualLanguages.spec(
            r[4] === "mainBlades" && k === 0
              ? "14 mm → 2 × 2 mm (TR733-262) · 12 mm → 2 × 3 mm (TR733-263)"
              : data
              ? [data[1], data[2]].filter(Boolean).join(" · ")
              : screw
                ? fastenerInfo(r, k)[1]
                : Wiring.spec(r),
          ),
          position:
            r[4] === "boomFeed" ? [.24,.55,1][k] :
            ["rotationCheck", "beltCheck51"].includes(r[4]) ? (k + .65) / count :
            ["mainBlades", "tailBlades"].includes(r[4])
              ? (k + (k === 0 ? 0.70 : k === count - 1 ? 0.44 : 0.45)) / count
              : r[4] === "freewheel"
              ? (k + (k === 6 ? 0.07 : 0.93)) / count
              : r[4] === "capNut"
              ? (k + [0.3, 0.3, 0.306, 0.46, 0.18, 0.6][k]) / count
              : (r[3] === "28 11" || r[4] === "tailRod" || thrustRaces[r[4]]) &&
                  k === count - 1
                ? 1
                : r[4]
                  ? (k +
                      (sequence(r)?.hornBolt &&
                      k >= count - (r[4] === "tailBracket" ? 2 : 4)
                        ? 0.65
                        : thrustRaces[r[4]] && k === 0
                          ? 0.5
                          : r[4] === "boomGuide"
                            ? [
                                0.5, 0.63, 0.16, 0.68, 0.22, 0.86, 0.39, 0.22,
                                0.99,
                              ][k]
                            : r[4] === "tailFit"
                              ? [0.2, 0.54, 0.5, 1][k]
                              : r[4] === "tailRod"
                                ? [0.88, 0.59, 0.72, 0.5][k]
                                : r[4] === "idler" && k === 3
                                  ? 0.71
                                  : r[3] === "524-545"
                                    ? 0.67
                                    : r[3] === "562"
                                      ? 0.54
                                      : r[3] === "563"
                                        ? 0.84
                                        : r[4] === "r"
                                          ? 0.5
                                          : 0.34)) /
                    count
                  : 0.5,
          start: k / count,
        });
      }
      return out;
    });
  }
  function add(parent, tag, text, cls) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    parent.append(node);
    return node;
  }
  function build() {
    jobs = jobsForPage();
    Viewer.drawings(row, jobs);
    const pages = el("platePages");
    pages.replaceChildren();
    const total = Math.ceil(jobs.length / 4);
    let offset = 0;
    for (let sheet = 0; sheet < total; sheet++) {
      const amount = Math.ceil((jobs.length - offset) / (total - sheet));
      const page = add(pages, "div", "", "plate");
      const head = add(page, "div", "", "plateHead");
      add(head, "strong", "TRON 7.0 ELITE");
      add(head, "b", tr(group(p)));
      add(
        head,
        "small",
        tr("S. {0}", p) +
          (total > 1 ? "   /   " + (sheet + 1) + " · " + total : ""),
      );
      const grid = add(page, "div", "", "plateGrid size" + amount);
      for (let i = 0; i < amount; i++) {
        const id = offset++,
          job = jobs[id];
        const card = add(grid, "a", "", "plateCard");
        card.href =
          "https://vadergit.github.io/TRON-Manuals/elite/index.html?view=classic&lang=" +
          el("language").value +
          "#" +
          p +
          "-" +
          (job.index + 1) +
          "-" +
          job.step;
        card.onclick = (e) => {
          e.preventDefault();
          jumpTo(id);
        };
        card.title = tr("Zur Animation");
        const caption = add(card, "div", "", "plateCaption");
        add(caption, "b", String(id + 1).padStart(2, "0"));
        add(caption, "strong", job.title);
        const img = add(card, "img");
        img.alt = job.label || job.title;
        img.src = job.src || kitImage(9);
        if (job.label) add(card, "strong", job.label);
        add(card, "p", job.text);
        if (job.supply) add(card, "div", job.supply, "plateSpec");
      }
      const foot = add(page, "div", "", "plateFoot");
      add(foot, "div", refs[p - 1].join("  ·  "));
      add(
        foot,
        "b",
        tr("Sicherheitshinweise · Seite 2"),
      );
    }
  }
  function jumpTo(id) {
    const job = jobs[id];
    resume = false;
    dialog.close();
    go(+job.row[0], job.index);
    if (!job.row[2]) return;
    pause();
    seek(job.row[4] ? job.start : job.position);
    if (job.row[4] && el("autoplay").checked) play();
  }
  dialog.addEventListener("close", () => {
    generation++;
    scope.hidden = el("printOptions").hidden = true;
    el("printStatus").textContent = "";
    el("printNow").disabled = false;
    el("sheetTitle").textContent = tr("Montageblatt");
    el("platePages").replaceChildren();
    jobs = [];
    if (resume && cad && !raf) {
      play();
      stopAt = end;
    }
    resume = false;
  });
  function show() {
    if (!cad || !inkMode) return;
    resume = !!raf;
    end = stopAt;
    pause();
    build();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  const scope = document.getElementById("printScope");
  let generation = 0;
  new ResizeObserver(() => {
    if (dialog.open && !scope.hidden)
      dialog.style.setProperty("--previewScale", Math.min(1, (dialog.clientWidth - 20) / 670));
  }).observe(dialog);
  function sheet(number, title) {
    const page = add(el("platePages"), "section", "", "plate tileSheet");
    if (+number === 60) page.classList.add("tileEnd");
    const head = add(page, "div", "", "plateHead");
    add(head, "strong", "TRON 7.0 ELITE");
    add(head, "b", title);
    add(head, "small", tr("S. {0}", number));
    return page;
  }
  function reading(number, entry) {
    const page = sheet(number, tr(entry[1]));
    const content = add(page, "div", "", "tileNotes notes" + number);
    content.innerHTML = introContent(number) || guidePage(number, entry);
    if ([1, 6].includes(number)) add(content, "p", tr(entry[5]));
    content.querySelectorAll("h3 a").forEach(a => a.replaceWith(a.textContent.replace(" →", "")));
    content.querySelectorAll("a,button").forEach(a => a.remove());
    return page;
  }
  function checks() {
    const rpm = sheet(60, tr("RPM-Rechner"));
    rpm.append(Flight.printed());
    const page = sheet(60, tr("Vorflugcheck"));
    const tests = add(page, "div", "", "tileChecks");
    tests.innerHTML = Flight.checklist();
    tests.querySelectorAll(".counter,progress,input").forEach(n => n.remove());
    const entries = Maintenance.checks();
    while (entries.length) {
      const list = add(sheet(60, Maintenance.title()), "div", "", "tileChecks");
      for (const [when, title, task, hint] of entries.splice(0, 6)) {
        const item = add(list, "article");
        add(item, "b", title + " · " + when);
        add(item, "p", [task, hint].filter(Boolean).join(" "));
      }
    }
  }
  function tile(job, id) {
    const card = document.createElement("a");
    card.className = "tile";
    const number = +job.row[0];
    card.href = address(number, job.index);
    card.onclick = e => { e.preventDefault(); jumpTo(id); };
    const label = add(card, "div", "", "tileLabel");
    add(label, "b", number + "." + (job.index + 1) + "." + job.step);
    add(label, "strong", job.label || job.title);
    const img = add(card, "img");
    img.alt = job.title;
    img.src = job.src;
    if (job.label && job.label !== job.title) add(card, "strong", job.title);
    if (job.supply) add(card, "small", job.supply);
    if (el("printText").checked) add(card, "div", job.text, "tileText");
    return card;
  }
  // Keep the order of the manual, including when a detailed row crosses a sheet.
  function layout() {
    const full = el("printText").checked;
    let page, used = 0;
    for (let i = 0; i < jobs.length;) {
      const first = jobs[i];
      const chapter = group(+first.row[0], first.index);
      const batch = [];
      let large = full;
      while (i < jobs.length && batch.length < 3) {
        const job = jobs[i];
        if (group(+job.row[0], job.index) !== chapter) break;
        const detailed = (!["s", "r", "inspect"].includes(job.row[4]) && expand(job.row[3]).length >= 10) ||
          (sequence(job.row)?.stages?.length || 0) >= 11 ||
          (job.supply + job.title + job.label).length > 100;
        if (detailed && batch.length === 2) break;
        large ||= detailed;
        batch.push(tile(job, i++));
        if (large && batch.length === 2) break;
      }
      const height = full ? 466 : large ? 311 : 232;
      if (!page || used + height > 946) {
        page = sheet(first.row[0], tr(chapter));
        page.classList.add("tileAssembly");
        page.dataset.start = first.row[0];
        used = 0;
      }
      const line = add(page, "div", "", "tileLine");
      line.style.height = height + "px";
      line.append(...batch);
      used += height;
      const last = jobs[i - 1].row[0];
      const head = page.firstChild;
      head.lastChild.textContent = tr("S. {0}", page.dataset.start) +
        (last === page.dataset.start ? "" : "–" + last);
      if (i < jobs.length && group(+jobs[i].row[0], jobs[i].index) !== chapter) page = null;
    }
    for (const page of el("platePages").querySelectorAll(".tileAssembly")) {
      const lines = Array.from(page.querySelectorAll(".tileLine"));
      const extra = 933 - lines.reduce((sum, line) => sum + parseInt(line.style.height), 0);
      for (const line of lines)
        line.style.height = Math.min(470, parseInt(line.style.height) + Math.max(0, extra / lines.length)) + "px";
    }
  }
  function statusCount() {
    el("printStatus").textContent = el("platePages").children.length + " × A4";
  }
  async function generate() {
    const token = ++generation;
    const current = () => dialog.open && token === generation;
    const status = el("printStatus");
    const container = el("platePages");
    el("printNow").disabled = true;
    status.textContent = "…";
    container.replaceChildren();
    dialog.scrollTop = 0;
    jobs = [];
    try {
      const selected = scope.value === "all" ? pages : [p];
      const models = selected.filter(n => n >= 9 && n < 60);
      for (const n of selected.filter(n => n < 9))
        reading(n, rows.find(r => +r[0] === n));
      if (models.length) {
        requestModel();
        while (!ready && !err && current()) await new Promise(r => setTimeout(r, 60));
        if (!current()) return;
        if (!ready) throw Error("CAD");
        const space = el("space");
        const seed = cad ? row : rows.find(r => +r[0] === 9);
        for (const n of models) {
          status.textContent = tr("S. {0}", n) + " / " + models.at(-1);
          await new Promise(r => setTimeout(r, 10));
          if (!current()) return;
          const batch = jobsForPage(rows.filter(r => +r[0] === n));
          const hidden = space.hidden;
          try {
            space.hidden = false;
            if (!cad) Viewer.open(seed);
            Viewer.drawings(seed, batch, true);
          } finally {
            space.hidden = hidden;
          }
          jobs.push(...batch);
        }
        layout();
      }
      if (selected.includes(60)) checks();
      const images = Array.from(container.querySelectorAll("img"));
      await Promise.all(images.map(img => img.decode()));
      if (!current()) return;
      statusCount();
      el("printNow").disabled = false;
    } catch (error) {
      if (current()) {
        console.error(error);
        status.textContent = tr("Druckvorschau konnte nicht erstellt werden.");
      }
    }
  }
  function preview() {
    resume = !!raf;
    end = stopAt;
    pause();
    scope.hidden = el("printOptions").hidden = false;
    el("printOptions").querySelector("span").textContent = tr("Mit Montagetexten");
    el("printText").onchange = () => {
      if (!jobs.length || el("printNow").disabled) return;
      const container = el("platePages");
      container.querySelectorAll(".tileAssembly").forEach(n => n.remove());
      const end = container.querySelectorAll(".tileEnd");
      layout();
      container.append(...end);
      statusCount();
      dialog.scrollTop = 0;
    };
    scope.value = "all";
    el("printText").checked = false;
    scope.options[0].textContent = tr("Ganze Anleitung");
    scope.options[1].textContent = tr("Aktuelle Seite");
    scope.onchange = generate;
    el("sheetTitle").textContent = tr("Druckvorschau");
    dialog.showModal();
    generate();
  }
  window.addEventListener("afterprint", () => el("printSheet").replaceChildren());
  return { show, preview };
})();
