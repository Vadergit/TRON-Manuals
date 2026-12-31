"""Check Elite customer-facing labels and copy across languages and PDF editions."""
import os
import re
from pathlib import Path

import pymupdf
from playwright.sync_api import sync_playwright

internal = re.compile(
    r"\b(?:CAD|CAO|Testfassung|Testversion|Testdruck)\b|3D in Teil|Kein 3D-Modell"
    r"|Keine bestätigte Shop-SKU|nach Klärung|Menge prüfen|Abweichung vor Ersatz",
    re.I,
)
for file in ("Elite-Zentralstueck.pdf", "elite/TRON-Werkstatt.pdf"):
    with pymupdf.open(file) as pdf:
        for sheet in pdf:
            assert not internal.search(sheet.get_text()), (file, sheet.number + 1)

with sync_playwright() as browser_api:
    browser = browser_api.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chrome"))
    page = browser.new_page(reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    url = os.getenv("ELITE_URL", Path("elite/index.html").resolve().as_uri())
    page.goto(url + "?lang=de#9-3")
    page.wait_for_function("cad && p===9 && j===2", timeout=60000)
    page.evaluate('pause(); el("autoplay").checked=false')
    for lang in ("de", "en", "fr", "it", "zh"):
        page.select_option("#language", lang)
        page.evaluate("go(9,2); pause()")
        if lang == "de":
            assert page.inner_text('[data-code="TR731-521"] span') == "Endkappenwerkzeug"
            assert page.inner_text('[data-code="TR733-801"] span') == "Endkappe"
        texts = page.evaluate("""() => {
          const texts = [document.querySelector('main footer').innerText];
          for (const n of pages) {
            go(n);
            pause();
            const parts = el('parts');
            if (parts.querySelectorAll('.skuCopy').length !== refs[n-1].length)
              throw Error('Missing copy button on page ' + n);
            for (const label of parts.querySelectorAll('[data-code] span'))
              if (!label.textContent.trim()) throw Error(label.parentNode.textContent);
            for (const card of parts.querySelectorAll('[data-code^="TR731-01"]'))
              if (!card.querySelector("a").href.includes("elite-drivetrain-parts"))
                throw Error(card.dataset.code);
            texts.push(parts.innerText, el('measurements').innerText);
          }
          return texts.concat(rows.map(r => tr(r[5])),
            Object.values(assemblies).flatMap(a => a.stages.map(s => tr(s[1]))));
        }""")
        for text in texts:
            assert not internal.search(text), (lang, text)
        print(lang, "passed", flush=True)
    assert not errors, errors
    browser.close()
