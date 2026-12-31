"""Exercise Elite RPM estimates, limits, language, print and checklist navigation."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = os.getenv("FLIGHT_URL", Path("TRON-7-Elite-Offline.html").resolve().as_uri())
with sync_playwright() as w:
    browser = w.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chromium"))
    page = browser.new_page(viewport={"width": 375, "height": 812})
    page.context.set_offline(url.startswith("file:"))
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url + "#60")
    page.wait_for_selector("#rpm-target")
    assert page.locator(".flight .rpmGroup").count() == 3
    assert page.evaluate("!requested && !cad")
    assert page.input_value("#rpm-cells") == "12"
    assert [s.strip() for s in page.locator(".gear strong").all_text_contents()] == ["14T", "15T ✓", "16T"]
    assert [s.split()[0] for s in page.locator(".gear b").all_text_contents()] == ["2165","2320","2475"]
    assert "79,3" in page.inner_text(".best")
    assert "11709" in page.inner_text(".selectedTail")
    assert page.locator(".tails strong").all_text_contents() == ["1 : 5,09", "1 : 4,87"]
    assert page.evaluate("""()=>{
      const size = sel=>parseFloat(getComputedStyle(document.querySelector(sel)).fontSize)
      const controls = [...document.querySelectorAll('.settings input,.settings select')].map(el=>el.id)
      return size('.tails strong')>size('.tails small:last-child') &&
        controls.slice(0,3).join() === 'rpm-kv,rpm-cells,rpm-target'
    }""")
    parts = page.locator("#rpmParts")
    badges = page.locator(".flight .kitBadge")
    assert badges.all_text_contents() == ["13T im Kit", "22T im Kit"]
    assert parts.locator(".kitBadge").all_text_contents() == ["22T im Kit"]
    links = parts.locator("a")
    assert links.count() == 2 and "TR731-115" in parts.inner_text()
    assert links.last.get_attribute("href").endswith("tail-pulley-22t-tr730-322/")
    page.click('[data-teeth="23"]')
    assert links.last.get_attribute("href").endswith("tail-pulley-23t-tr730-323/")
    assert badges.all_text_contents() == ["13T im Kit", "22T im Kit"]
    assert not parts.locator(".kitBadge").count()
    assert "11200" in page.inner_text(".selectedTail")
    assert not page.locator(".preflight").count()
    assert not page.locator("#viewport .switch").is_visible()
    page.click("#next")
    page.wait_for_selector(".preflight")
    assert parts.is_hidden()
    assert not page.locator("#rpm-target").count()
    page.click(".preflight label")
    page.select_option("#language", "en")
    assert "Preflight" in page.inner_text("h1")
    assert "1 of 6" in page.inner_text(".counter")
    page.evaluate("window.dispatchEvent(new Event('beforeprint'))")
    assert page.locator("#printSheet .preflight").count()
    assert not page.locator("#printSheet .flight").count()
    page.evaluate("el('printSheet').replaceChildren()")
    page.click(".paging button:first-child")
    page.wait_for_selector("#rpm-target")
    assert "RPM calculator" in page.inner_text("h1")
    assert "11200" in page.inner_text(".selectedTail")
    assert "79.3" in page.inner_text(".best")
    page.click(".paging button:last-child")
    page.wait_for_selector(".counter button")
    assert page.locator(".preflight input").first.is_checked()
    page.click(".counter button")
    assert "0 of 6" in page.inner_text(".counter")
    page.click(".actions button:first-child")
    page.click(".styles button:first-child")
    assert page.input_value("#rpm-target") == "1650"
    page.fill("#rpm-target", "2601")
    assert parts.is_hidden()
    assert not page.locator(".gear").count() and "2600" in page.inner_text(".rpmStatus")
    page.fill("#rpm-target", "2300")
    page.select_option("#rpm-cells", "6")
    assert not page.locator(".best").count()
    page.select_option("#rpm-cells", "12")
    page.fill("#rpm-kv", "")
    assert not page.locator(".gear").count()
    page.fill("#rpm-kv", "560")
    assert "14T" in page.inner_text(".best")
    assert "TR731-114" in parts.inner_text() and links.count() == 2
    page.click(".more")
    assert parts.locator(".kitBadge").inner_text() == "13T included"
    assert links.count() == 6 and "TR731-016" in parts.inner_text()
    assert "produkt-kategorie" in links.nth(4).get_attribute("href")
    assert page.locator(".gear").count() == 5
    page.click(".choices button:first-child")
    assert page.locator(".gear").count()==3
    page.click(".flight summary")
    page.fill("#rpm-volts", "3.7")
    page.fill("#rpm-output", "75")
    assert "15T" in page.inner_text(".best")
    for width in (320, 390, 768, 1024, 1366):
        page.set_viewport_size({"width": width, "height": 810})
        assert page.evaluate("""document.body.scrollWidth <= innerWidth &&
          document.querySelectorAll('.flight input')[0].clientWidth >= 40"""),width
    assert page.evaluate("""document.querySelector('.settings').getBoundingClientRect().right <= document.querySelector('.results').getBoundingClientRect().left""")
    assert not page.locator("#paper").is_visible()
    assert "15T" in page.inner_text(".best")
    page.evaluate("window.dispatchEvent(new Event('beforeprint'))")
    assert "15T" in page.text_content("#printSheet")
    assert not page.locator("#printSheet .preflight").count()
    assert page.evaluate("!requested && !cad")
    assert not errors,errors
    browser.close()
    print("RPM, adjacent pinions, tail, limits, inputs, checklists, responsive layout and tabs passed")
