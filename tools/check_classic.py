"""Regression checks for the live, offline and printed Elite illustrations."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

url = os.getenv("CLASSIC_URL", Path("TRON-7-Elite-Offline.html").resolve().as_uri())
with sync_playwright() as w:
    browser = w.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chromium"))
    page = browser.new_page(viewport={"width": 1280,"height": 800})
    page.context.set_offline(url.startswith("file:"))
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if "Shader Error" in m.text else None)
    page.goto(url+"?view=classic#13-1-3")
    page.wait_for_function("cad && t>=.5", timeout=45000)
    page.evaluate("pause();el('autoplay').checked=false;seek(.54)")
    assert page.evaluate("inkMode && !el('figureBar').hidden && Viewer.snapshot().length>20000")
    page.click("#model")
    assert page.evaluate("!inkMode && cad && t===.54")
    page.click("#classic")
    assert page.evaluate("inkMode && cad && t===.54")
    page.click("#figureBar button")
    assert page.locator("#platePages .plateCard").count()==10
    assert page.locator("#platePages .plateCard").nth(2).get_attribute("href").endswith("#13-1-3")
    page.keyboard.press("Escape")
    assert page.evaluate("t===.54 && !raf")
    page.evaluate("go(49)")
    page.click("#figureBar button")
    page.locator("#platePages .plateCard").last.click()
    assert page.evaluate("p===49 && t===2/3 && inkMode")
    page.click("#model")
    page.click("#classic")
    page.select_option("#language","en")
    assert page.inner_text("#classic")=="Classic"
    page.evaluate("go(11,2);seek(.3)")
    page.click("#cut")
    page.click("#figureBar button")
    page.keyboard.press("Escape")
    assert page.evaluate("t===.3 && el('cut').getAttribute('aria-pressed')==='false'")
    page.evaluate("go(28,1)")
    page.click("#figureBar button")
    page.wait_for_function("document.querySelector('#platePages img').naturalWidth>0")
    page.locator("#platePages .plateCard").first.click()
    assert page.evaluate("p===28 && !j && cad && row[4]==='batteryTray'")
    for width in [320,375,768,1366]:
        page.set_viewport_size({"width": width,"height": 815})
        for a in [9,13,16,43,49,52,60]:
            page.evaluate("a=>go(a)",a)
            if a==60:
                assert not page.is_visible("#classic") and page.is_visible("#intro")
                continue
            assert page.evaluate("document.body.scrollWidth<=innerWidth && cad && inkMode && !el('drawing')"),(width,a)
    page.evaluate("go(13)")
    page.click("#printView")
    page.select_option("#printScope","page")
    page.wait_for_function("!el('printNow').disabled")
    assert page.locator(".tile img").count()==10
    assert page.evaluate("Array.from(document.querySelectorAll('.tileLine')).every(l=>l.children.length<=3)")
    page.check("#printText")
    assert page.locator(".tileText").count()==10
    page.keyboard.press("Escape")
    assert page.evaluate("p===13 && inkMode && cad")
    assert not errors,errors
    browser.close()
    print("Classic illustrations, phase links, printed sheet navigation, camera state, responsive layout and language passed")
