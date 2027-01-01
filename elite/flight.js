// Elite manual v1.0.1, pp. 36, 55 and 60. Use tooth counts, not rounded ratios.
const Flight = (() => {
  const styles = [
    ["Ruhiger Rundflug", 1400, 1900],
    ["Sport und 3D", 1900, 2200],
    ["Fortgeschrittenes 3D", 2200, 2400],
  ];
  const state = {
    target: 2300,
    kv: 530,
    cells: 12,
    volts: 3.8,
    output: 80,
    tail: 22,
    all: false,
  };
  const checked = new Set();
  const msg = (s, ...args) => tr(s, ...args);
  const decimal = (n) => ManualLanguages.spec(n.toFixed(2).replace(".", ","));
  const num = (n) => Math.round(n).toString();
  function calculate({ target, kv, cells, volts, output }) {
    if (
      ![target, kv, cells, volts, output].every(Number.isFinite) ||
      !Number.isInteger(target) ||
      target < 1 ||
      kv < 1 ||
      kv > 10000 ||
      !Number.isInteger(cells) ||
      cells < 6 ||
      cells > 12 ||
      volts < 3 ||
      volts > 4.35 ||
      output < 60 ||
      output > 85
    )
      return null;
    const motor = kv * volts * cells;
    const options = [12, 13, 14, 15, 16].map((teeth) => ({
      teeth,
      ratio: 125 / teeth,
      rpm: (((motor * teeth) / 125) * output) / 100,
      required: (target * 12500) / (motor * teeth),
    }));
    // Compare the ESC output required at the target, not the rounded RPM display.
    let index = -1;
    if (target <= 2600)
      options.forEach(({ required, rpm }, i) => {
        if (required < 60 || required > 85 || rpm > 2600) return;
        if (
          index < 0 ||
          Math.abs(required - output) <
            Math.abs(options[index].required - output)
        )
          index = i;
      });
    return {
      options,
      index,
      tail: [22, 23].map((teeth) => ({
        teeth,
        ratio: 112 / teeth,
        rpm: (target * 112) / teeth,
      })),
    };
  }
  // Standard equipment per Elite manual v1.0.1, page 55.
  const kit = { pinion: 13, pulley: 22 };
  function kitBadge(teeth) {
    return `<em class="kitBadge">${msg("{0}T im Kit", teeth)}</em>`;
  }
  function panel() {
    function field(key, title, unit, min, max, step = 1) {
      return `<label>${msg(title)}<div><input id="rpm-${key}" type="number" inputmode="${step === 1 ? "numeric" : "decimal"}" min="${min}" max="${max}" step="${step}" value="${Number.isFinite(state[key]) ? state[key] : ""}" data-key="${key}"><b>${unit}</b></div></label>`;
    }
    return `<div class="flight" oninput="Flight.update(event)">
<div class="settings rpmGroup" role="group" aria-label="${msg("Flugstil")}">
        <h3>${msg("Flugstil")}</h3>
        <div class="styles">${styles.map(([label, a, b], i) => `<button onclick="Flight.style(${i})"><i></i><b>${msg(label)}</b><small>${a}–${b} rpm</small></button>`).join("")}</div>
      <div class="inputs">

      ${field("kv", "Motor", "KV", 1, 10000)}
      <label>${msg("Akku")}<select aria-label="${msg("Akku")}" data-key="cells" id="rpm-cells">${[6, 7, 8, 9, 10, 11, 12].map((s) => `<option value="${s}" ${state.cells === s ? "selected" : ""}>${s}S</option>`).join("")}</select></label>
      ${field("target", "Zieldrehzahl", "rpm", 1, 2600)}
      </div>
      <details><summary></summary>
       <div class="inputs">${field("volts", "Spannung pro Zelle", "V", 3, 4.35, 0.01)}${field("output", "Reglerausgang", "%", 60, 85)}</div>
       <p>${msg("Wie bei EGODRIFT sind 3,8 V pro Zelle und 80 % ESC voreingestellt. Kopf = KV × Spannung × S × Ritzel / 125 × ESC-Anteil. Heck = Ziel × 112 / Heckritzel. Die Werte sind Schätzungen und keine Sender-Gaswerte.")}</p>
       <p>${msg("Hauptzahnrad 125T, Heckantrieb 112T. 13T und 22T sind serienmässig. 16T ist auf Seite 36 aufgeführt. Übersetzungen siehe Seite 55.")}</p>
      </details>

      </div>
      <div class="results">
        <div class="rpmGroup" role="group" aria-label="${msg("Motorritzel")}">
        <div class="calcLine"><div class="kitTitle"><h3>${msg("Motorritzel")}</h3>${kitBadge(kit.pinion)}</div>
        <div class="choices"><button onclick="Flight.more(false)">${msg("Nachbarn")}</button><button class="more" onclick="Flight.more(true)">${msg("Alle Ritzel")}</button></div></div>
        <div class="gearHead"><small>${msg("Ritzel")}</small><small>${msg("Verhältnis")}</small><small class="basis"></small><small>${msg("ESC am Ziel")}</small></div>
        <div class="pinions" aria-live="polite"></div>
        <div class="rpmStatus" role="status"></div>
        </div>
        <div class="rpmGroup" role="group" aria-label="${msg("Heckriemenrad")}">
        <div class="calcLine tailTitle"><div class="kitTitle"><h3>${msg("Heckriemenrad")}</h3>${kitBadge(kit.pulley)}</div><small class="atTarget"></small></div>
        <div class="tails">${[22, 23].map((t) => `<button onclick="Flight.tail(${t})" data-teeth="${t}"></button>`).join("")}</div>
        <div class="selectedTail" aria-live="polite"></div>
        </div>
      </div>
      <p class="limit">${msg("Maximal 2600 rpm am Kopf. Drehzahl am Modell messen und begrenzen.")}</p>
    </div>`;
  }
  function renderParts(data, tail) {
    const box = el("rpmParts");
    box.hidden = !data;
    if (!data) {
      box.replaceChildren();
      return;
    }
    const shop = "https://tronhelicopters.com/";
    const cards = [];
    function card(label, description, path, included, action = msg("Shop")) {
      cards.push(`<div><div><b>${label}</b>${included ? kitBadge(included) : ""}<span>${description.replace(/TR[0-9]+-[0-9]+/g, code => code + skuButton(code))}</span></div>
        <a href="${shop}${path}" target="_blank" rel="noopener" aria-label="${action} · ${label}">${action} ↗</a></div>`);
    }
    // The Elite shop lists 6 mm pinions under different SKUs from page 36.
    const skus = {12: "TR731-112", 13: "TR731-113", 14: "TR731-114", 15: "TR731-115"};
    data.options.forEach(({ teeth }, i) => {
      if (!state.all && i !== data.index) return;
      const sku = skus[teeth];
      const manual = msg("Anleitung · {0}", refs[35][i]);
      const label = msg("Motorritzel") + " · " + teeth + "T";
      if (sku) {
        card(label + " · Ø 6 mm", "SKU " + sku,
          `produkt/motor-pinion-${teeth}t_6mm-${sku.toLowerCase()}/`, teeth === kit.pinion && teeth);
      } else {
        card(label, manual,
          "produkt-kategorie/tron-7-0-elite-drivetrain-parts-2/", false, msg("Antrieb im Shop"));
      }
    });
    const pulley = tail === 22 ? "TR730-322" : "TR730-323";
    card(msg("Heckriemenrad") + " · " + tail + "T", "SKU " + pulley,
      `produkt/tail-pulley-${tail}t-${pulley.toLowerCase()}/`, tail === kit.pulley && tail);
    box.innerHTML = `<h2>${msg("Teile zum RPM-Rechner")}</h2><div class="catalog">${cards.join("")}</div>`;
  }
  function paint(root = $("#intro .flight"), printing = false) {
    if (!root) return;
    const find = (q) => root.querySelector(q);
    const { target, volts, output, tail } = state;
    const data = calculate(state);
    const index = data?.index ?? -1;
    if (!(volts >= 3 && volts <= 4.35 && output >= 60 && output <= 85))
      find("details").open = true;
    const valid = data && target <= 2600;
    if (!printing) renderParts(valid ? data : null, tail);
    const status = find(".rpmStatus");
    status.classList.toggle(
      "warn",
      index < 0 || target > 2400 || target < 1400,
    );
    status.textContent = !data
      ? msg("Eingaben prüfen. Zellspannung 3–4,35 V und Reglerausgang 60–85 %.")
      : target > 2600
        ? msg("Ziel über 2600 rpm. Keine Empfehlung.")
        : index < 0
          ? msg(
              "Kein passendes Ritzel im Bereich 60–85 % ESC und bis 2600 rpm.",
            )
          : target < 1400 || target > 2400
            ? msg("Ausserhalb der empfohlenen Flugstile.")
            : "";
    find(".basis").textContent = Number.isFinite(output)
      ? msg("rpm bei {0} %", output)
      : "";
    find("summary").textContent =
      msg("Annahmen") +
      " · " +
      (Number.isFinite(volts) ? decimal(volts) : "–") +
      " V × " +
      state.cells +
      "S · " +
      (Number.isFinite(output) ? output : "–") +
      " % " +
      msg("ESC");
    find(".choices").hidden = find(".gearHead").hidden = !valid;
    root
      .querySelectorAll(".choices button")
      .forEach((button, i) =>
        button.setAttribute("aria-pressed", Boolean(i) === state.all),
      );
    find(".atTarget").textContent = valid
      ? msg("Bei {0} rpm am Kopf", target)
      : "";
    const start = Math.max(
      0,
      Math.min(
        2,
        index < 0 ? (data?.options[0].required < 60 ? 0 : 2) : index - 1,
      ),
    );
    find(".pinions").innerHTML = !valid
      ? ""
      : data.options
          .map(({ teeth, ratio, rpm, required }, i) => {
            if (!state.all && (i < start || i >= start + 3)) return "";
            const best = i === index;
            return `<div class="gear${best ? " best" : ""}"><strong>${teeth}T ${best ? "✓" : ""}</strong><small>${decimal(ratio)} : 1</small><b>${num(rpm)}</b><small>${rpm > 2600 ? msg("Über Limit") : required > 100 ? "&gt;100 %" : ManualLanguages.spec(required.toFixed(1).replace(".", ",")) + " %"}</small></div>`;
          })
          .join("");

    root.querySelectorAll(".tails button").forEach((b, i) => {
      const teeth = +b.dataset.teeth;
      b.setAttribute("aria-pressed", teeth === tail);
      b.innerHTML = `<small>${teeth}T</small><strong>1 : ${decimal(112 / teeth)}</strong><small>${valid ? num(data.tail[i].rpm) : "–"} rpm</small>`;
    });
    find(".selectedTail").textContent = valid
      ? msg(
          "Bei {0} rpm · {1}T → {2} rpm",
          target,
          tail,
          num((target * 112) / tail),
        )
      : "";
    root.querySelectorAll(".styles button").forEach((b, i) => {
      const [, a, z] = styles[i];
      b.setAttribute(
        "aria-pressed",
        target >= a && (target < z || (i === 2 && target === z)),
      );
    });
  }
  function checklist() {
    return `<section class="preflight"><div class="counter"><strong></strong><button onclick="Flight.reset()">↺ ${msg("Neue Prüfung")}</button></div>
      <progress max="6" value="0"></progress>
      <div class="tests">${flightChecks.map(([name, text], i) => `<label><input type="checkbox" data-test="${i}" onchange="Flight.check(this)" ${checked.has(i) ? "checked" : ""}><div><b>${msg(name)}</b><small>${msg(text)}</small></div></label>`).join("")}
      </div>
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
    panel,
    checklist,
    printed() {
      const root = document.createElement("div");
      root.innerHTML = panel();
      paint(root, true);
      root.querySelectorAll("input,select").forEach(n => n.replaceWith(n.value + (n.tagName === "SELECT" ? "S" : " ")));
      root.querySelector(".choices").remove();
      root.querySelectorAll("button").forEach(n => {
        const item = document.createElement("div");
        item.append(...n.childNodes);
        n.replaceWith(item);
      });
      const details = root.querySelector("details");
      details.replaceWith(...details.childNodes);
      return root.firstElementChild;
    },
    calculate,
    show() {
      if (location.hash === "#60-preflight") {
        el("intro").innerHTML = checklist();
        ControlCheck.attach($("#intro .preflight"));
        RadioImages.addPreflightCard($("#intro .preflight"));
        count();
      } else if (el("rpm-target")) paint();
    },
    update({ target }) {
      if (target.dataset.key) {
        state[target.dataset.key] =
          target.tagName === "SELECT" ? +target.value : target.valueAsNumber;
        paint();
      }
    },
    more(all) {
      state.all = all;
      paint();
    },
    tail(t) {
      state.tail = t;
      paint();
    },
    style(i) {
      const [, a, b] = styles[i];
      el("rpm-target").value = state.target = (a + b) / 2;
      paint();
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
