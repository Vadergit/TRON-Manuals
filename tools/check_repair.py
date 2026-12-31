"""Check links, original transforms and interaction in both Elite distributions."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

url = os.getenv("REPAIR_URL", Path("TRON-7-Elite-Offline.html").resolve().as_uri())
with sync_playwright() as w:
    browser = w.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chromium"))
    page = browser.new_page(viewport={"width": 1280, "height": 800}, has_touch=True)
    page.context.set_offline(url.startswith("file:"))
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(12000)
    page.goto(url + "#explosion/head")
    page.wait_for_selector("#rxPins button:visible", timeout=45000)
    for key, count in [("head",126),("tail",80),("gear",48),("frame",334),("boom",16)]:
        page.click(f'.rxGroups a[href="#explosion/{key}"]')
        page.wait_for_selector(f'.rxGroups a[href="#explosion/{key}"][aria-current=true]')
        assert page.evaluate("""[...document.querySelectorAll('#rxList em')]
          .reduce((total,node)=>total+parseInt(node.innerText),0)""") == count
        page.fill("#rxRange", "0")
        error = page.evaluate("Viewer.poseError()")
        print(key, count, error)
        assert error < 1e-6
        page.fill("#rxRange", "100")
        assert page.evaluate("Viewer.poseError()") > 1
    page.fill("#rxQuery", "TR732-102")
    page.click("#rxList button")
    page.wait_for_selector("#rxSolo")
    assert "M2 × 3" in page.inner_text("#rxDetail")
    assert "TR732-102" in page.get_attribute(".rxShop","href")
    page.hover('#rxPins button[aria-label="Zentralstück"]')
    assert "TR730-001" in page.inner_text("#rxTip")
    page.click('#rxPins button[aria-label="Zentralstück"]')
    assert page.get_attribute(".rxActions a", "href") == "#9-2"
    page.click('#rxList [data-id="407"]')
    page.click("#rxSolo")
    assert page.get_attribute("#rxSolo","aria-pressed")=="true"
    assert not page.is_visible("#rxPins button:visible")
    page.click("#rxSolo")
    page.click(".rxActions a")
    page.wait_for_function("cad && p===13")
    page.click("#classic")
    page.click("#spares")
    page.click('header a[href="#60-preflight"]')
    page.wait_for_function("p===60 && !Repair.active")
    page.click("#spares")
    page.click("header #manualReturn")
    page.wait_for_function("inkMode && cad && !Repair.active")
    page.set_viewport_size({"width":375,"height":812})
    page.tap("#spares")
    page.fill("#rxQuery", "Hauptrotorwelle")
    page.tap("#rxList button")
    assert "TR732-104" in page.inner_text("#rxDetail")
    page.select_option("#language","en")
    assert "Main rotor shaft" in page.inner_text("#rxDetail")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.fill("#rxQuery","M2x3")
    page.tap('#rxList [data-id="407"]')
    page.tap("#rxSolo")
    page.tap("#rxReset")
    page.tap("#rxPins button:visible")
    assert page.is_visible("#rxSolo")
    assert not errors, errors
    print("Repair overview passed",url)
