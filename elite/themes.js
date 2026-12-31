// Set the frame before first paint, including in the single-file manual.
(() => {
  // A manual choice lasts only for this open document.
  const initial = "paper";
  const root = document.documentElement;
  root.dataset.design = initial;
  document.addEventListener("DOMContentLoaded", () => {
    const dialog = document.getElementById("designs");
    const choices = [...dialog.querySelectorAll("[data-design]")];
    function apply(value) {
      const current = choices.some(b => b.dataset.design === value) ? value : initial;
      root.dataset.design = current;
      for (const button of choices)
        button.setAttribute("aria-pressed", String(button.dataset.design === current));
    }
    apply(initial);
    window.addEventListener("pageshow", e => { if (e.persisted) apply(initial); });
    document.getElementById("design").onclick = () => {
      dialog.showModal();
      dialog.querySelector('[aria-pressed="true"]').focus();
    };
    dialog.addEventListener("click", e => {
      const button = e.target.closest("button");
      if (!button && e.target !== dialog) return;
      if (button?.dataset.design) apply(button.dataset.design);
      dialog.close();
    });
  });
})();
