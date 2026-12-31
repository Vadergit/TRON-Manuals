"""Export the current Elite web manual as a printable, bookmarked snapshot.
Requires Playwright Chromium and PyMuPDF. No second set of manual data.
"""
import argparse
import os
from pathlib import Path
import pymupdf
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--lang", choices=["de", "en", "zh"], default="de")
parser.add_argument("--output", type=Path)
args = parser.parse_args()
output = args.output or Path(f"TRON-7-Elite-Classic-{args.lang}.pdf")
manual = Path("elite/index.html").resolve().as_uri()
book = pymupdf.open()
toc = []
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chromium"))
    page = browser.new_page(viewport={"width": 1400, "height": 900})
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if "Shader Error" in m.text else None)
    page.goto(f"{manual}?lang={args.lang}&view=classic#1")
    page.evaluate('el("autoplay").checked=false')
    page.add_style_tag(content="@media print{html,body{background:white!important}}")
    previous = None
    for number in page.evaluate("pages"):
        # Some pages combine a paper-only step and animated substeps.
        info = page.evaluate("""no=>{
          const steps=rows.filter(r=>+r[0]===no);
          const sub=no===60?-1:steps.findIndex(r=>r[2]);
          go(no,Math.max(0,sub));
          return [sub,tr(steps[0][1]),tr(group(no))];
        }""",number)
        sub, title, chapter = info
        if sub >= 0:
            page.wait_for_function("cad || err",timeout=30000)
            assert page.evaluate("cad"), number
            page.evaluate("Plates.show()")
        page.evaluate("""async()=>{
          const scope=el("plates").open?el("platePages"):el("intro");
          await Promise.all([...scope.querySelectorAll('img')].map(img=>img.decode()));
          await document.fonts.ready;
        }""")
        expected=max(1,page.locator("#platePages .plate").count())
        data = page.pdf(prefer_css_page_size=True,print_background=True)
        with pymupdf.open(stream=data,filetype="pdf") as section:
            if len(section)!=expected: errors.append(f"Page {number}: expected {expected}, got {len(section)}")
            if previous != chapter:
                previous = chapter
                toc.append([1,chapter,len(book)+1])
            toc.append([2,f"{number}   {title}",len(book)+1])
            book.insert_pdf(section)
        print(number,len(book),errors[-1:] if errors else "",flush=True)
        if sub>=0:
            page.evaluate("el('plates').close()")
            page.wait_for_function("!el('platePages').childElementCount")
    browser.close()
if errors:
    raise RuntimeError(errors)
book.set_toc(toc)
book.set_metadata({"title": "TRON 7.0 Elite · 经典版装配手册" if args.lang == "zh" else "TRON 7.0 Elite · Classic · "+args.lang.upper()})
book.save(output,garbage=4,deflate=True)
print(output, len(book))
