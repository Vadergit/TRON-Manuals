// These are instance IDs. #24 is another SV12-12 used for cyclic control.
const tailId = () => (state.tail === 174 ? 174 : 85);
const tailChosen = () => [85, 174].includes(state.tail);
const variants = [
  [85, "Mini · X15 · 15 mm"],
  [174, "Micro · SV12-12 · 12 mm"],
];
const tailPages = [6, 40, 41, 54, 55];
const miniHardware = [86, 172];
const microNote =
  "Micro-Hebel und vordere Anlenkung sind schematisch. Passende Teile, Hebellänge und Freigang am Bausatz prüfen.|Micro horn and front connection are illustrative. Check the matching hardware, horn length and clearance on the kit.|微型舵臂为示意，STEP缺少前端连接。请核实配件、臂长和间隙。";
function configured(k, id = tailId()) {
  const micro = id === 174;

  if (k.number === 40) {
    const plate = micro ? 173 : 84;
    return {
      ...k,
      ids: [plate, id],
      fixed: [plate],
      view: micro ? "front" : "back",
      phases: [
        k.phases[micro ? 1 : 0],
        ...k.phases.slice(2).map(([g]) => [{ ...g, ids: [id] }]),
      ],
    };
  }
  if (!micro) return k;
  if (k.number === 41)
    return {
      ...k,
      ids: [173, 174],
      fixed: [173, 174],
      phases: ["K", "W", "P", "H", "C"].map((axis) => [
        { axis, distance: 0, ids: [174] },
      ]),
    };
  const remap = (ids) =>
    ids
      .filter((i) => !miniHardware.includes(i))
      .map((i) => (i === 85 ? 174 : i));
  const phases = k.phases
    .map((g) =>
      g
        .map((a) => ({
          ...a,
          axis: a.axis,
          ids: remap(a.ids),
        }))
        .filter((a) => a.ids.length),
    )
    .filter((g) => g.length);
  // Micro rides on the first panel, Mini rides on the opposite one.
  const stationary = [42, 44, 45].includes(k.number);
  if (k.number === 43) phases[0][0].ids.push(174);
  if (k.number === 45) {
    const closing = phases
      .flat()
      .find((a) => a.axis === "z" && a.ids.includes(84));
    closing.ids = closing.ids.filter((i) => i !== 174);
  }
  return {
    ...k,
    micro: true,
    ids: [
      ...new Set([
        ...remap(k.ids),
        ...(stationary || k.number === 43 ? [174] : []),
      ]),
    ],
    fixed: [...remap(k.fixed), ...(stationary ? [174] : [])],
    phases,
  };
}
function requireTail() {
  if (p !== 40 || tailChosen()) return false;
  el("tailChoice").classList.add("required");
  el("tailChoice").querySelector("button").focus();
  return true;
}
function tailMenu(show) {
  const box = el("tailChoice");
  box.hidden = !show;
  box.classList.remove("required");
  if (!show) return;
  box.innerHTML =
    "<strong>" +
    L(
      tailChosen()
        ? "Heckservo|Tail servo|尾舵机"
        : "Ein Heckservo wählen · Vorschau Mini|Choose one tail servo · Mini preview|请选择一个尾舵机 · 预览 Mini",
    ) +
    "</strong>" +
    variants
      .map(
        ([i, n]) =>
          `<button data-variant="${i}" aria-pressed="${state.tail === i}">${n}</button>`,
      )
      .join("");
  box.onclick = (e) => {
    const id = Number(e.target.dataset.variant);
    if (![85, 174].includes(id) || id === state.tail) return;
    if (id !== tailId()) {
      state.done = state.done.filter(
        (i) => ![...tailPages, 42, 43, 44, 45, 51, 52].includes(i),
      );
      Maintenance.changeServo();
      Flight.leave();
    }
    state.tail = id;
    save();
    render();
  };
}
let shellVisible = true,
  bladesVisible = true;
function modelOptions(show, full) {
  const area = el("modelOptions");
  area.hidden = !show;
  if (!show) return;
  area.innerHTML =
    (full
      ? `<button id="shellSwitch" aria-pressed="${shellVisible}">${L(shellVisible ? "Haube ausblenden|Hide canopy|隐藏头罩" : "Haube einblenden|Show canopy|显示头罩")}</button> <button id="bladeSwitch" aria-pressed="${bladesVisible}">${L(bladesVisible ? "Blätter ausblenden|Hide blades|隐藏桨叶" : "Blätter einblenden|Show blades|显示桨叶")}</button>`
      : "") +
    "<small>" +
    L(
      "Dekor und Blätter sind schematisch dargestellt.|Graphics and blades are illustrative.|涂装和桨叶仅作示意。",
    ) +
    "</small>";
  area.onclick = (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    if (button.id === "bladeSwitch") {
      bladesVisible = !bladesVisible;
      render();
      return;
    }
    if (button.id === "shellSwitch") {
      shellVisible = !shellVisible;
      render();
      return;
    }
  };
}
