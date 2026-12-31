// German source text doubles as a fallback key. Keep IDs, animation data,
// hardware parsing and search terms independent of the display language.
const ManualLanguages = (() => {
  const packs = new Map();
  let language = "de",
    decimal = ",";
  const key = "tron.manual.language";
  function register(code, label, messages) {
    packs.set(code, { label, messages });
  }
  register("de", "Deutsch", {});
  function translate(source, ...args) {
    const dict = packs.get(language).messages;
    const value = Object.hasOwn(dict, source) ? dict[source] : source;
    return value.replace(/\{(\d+)\}/g, (_, i) => args[i]);
  }
  function spec(source) {
    return source
      .split(" · ")
      .map((field) => translate(field))
      .join(" · ")
      .replace(/(\d),(?=\d)/g, "$1" + decimal);
  }
  function terms(source) {
    const results = new Set([source]);
    for (const { messages } of packs.values()) {
      if (Object.hasOwn(messages, source)) results.add(messages[source]);
      for (const field of source.split(" · "))
        if (Object.hasOwn(messages, field)) results.add(messages[field]);
    }
    return [...results];
  }
  function link(url) {
    if (language === "de") return url;
    return url.replace("#", "?lang=" + language + "#");
  }
  function init(elite) {
    const url = new URL(location.href);
    let preferred = url.searchParams.get("lang");
    try {
      preferred ||= localStorage.getItem(key);
    } catch {}
    const select = document.querySelector("#language");
    for (const [code, { label }] of packs) {
      const option = new Option(label, code);
      option.lang = code;

      select.add(option);
    }
    // Capture only static labels before the first render. Dynamic strings are
    // translated at render time, without observing animation frames.
    const labels = [];
    if (elite) {
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
      );
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.parentElement.closest("script,select")) continue;
        const text = node.data.trim().replace(/\s+/g, " ");
        if (!text) continue;
        const raw = node.data;
        labels.push(
          () => (node.data = raw.replace(raw.trim(), () => translate(text))),
        );
      }
      for (const attr of ["aria-label", "title", "alt", "placeholder"]) {
        for (const node of document.querySelectorAll("[" + attr + "]")) {
          const text = node.getAttribute(attr);
          labels.push(() => node.setAttribute(attr, translate(text)));
        }
      }
    }
    function apply(code) {
      if (/^zh-(?:CN|Hans|SG)$/i.test(code)) code = "zh";
      language = packs.has(code) ? code : "de";
      const locale = language === "de" ? "de-CH" : language;
      decimal =
        language === "de"
          ? ","
          : new Intl.NumberFormat(locale)
              .formatToParts(1.5)
              .find((x) => x.type === "decimal").value;
      select.value = language;
      select.parentElement.dataset.language =
        language === "zh" ? "中文" : language.toUpperCase();
      document.documentElement.lang = locale;
      for (const update of labels) update();
      select.setAttribute("aria-label", translate("Sprache"));
      if (elite) {
        for (const a of document.querySelectorAll(
          "aside > a, header > a:first-child",
        ))
          a.href = link("../index.html#manuals");
      }
      try {
        localStorage.setItem(key, language);
      } catch {}
    }
    apply(preferred);
    select.onchange = () => {
      apply(select.value);
      const current = new URL(location.href);
      current.searchParams.set("lang", language);
      try {
        history.replaceState(history.state, "", current);
      } catch {}
      window.dispatchEvent(new Event("manual-language"));
      select.blur();
    };
  }
  return {
    register,
    extend(code, messages) {
      Object.assign(packs.get(code).messages, messages);
    },
    init,
    link,
    spec,
    terms,
    translate,
    get code() {
      return language;
    },
  };
})();
const tr = ManualLanguages.translate;
