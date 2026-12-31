"""Check English and Chinese coverage and switching on the Elite without a second CAD load."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    browser = w.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chromium"))
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    errors, models = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda r: models.append(r.url) if "/elite.tron3d.js" in r.url else None)
    page.goto(os.getenv("MANUAL_URL", Path("index.html").resolve().as_uri()))
    page.select_option("#language", "en")
    assert page.inner_text("h1") == "Assembly manuals"
    assert "Open manual" in page.locator(".shelf a").first.inner_text()
    page.locator(".shelf a").first.click()
    page.wait_for_url("**/elite/index.html?lang=en#1")
    assert page.inner_text("#title") == "Before assembly"
    assert not models
    page.click("#next")
    assert page.inner_text("h1") == "Safety"
    page.evaluate("go(10,1)")
    page.wait_for_function("cad")
    page.evaluate("pause();seek(.55)")
    assert page.inner_text("#title") == "Radial bearing A"
    assert "6.45 mm" in page.inner_text("#phases")
    state = page.evaluate("localStorage.eliteManual")
    for lang, label in [("de", "Radiallager A"), ("zh", "径向轴承 A"), ("en", "Radial bearing A")]:
        page.select_option("#language", lang)
        assert page.evaluate("p===10 && j===1 && t===.55 && !raf && cad")
        assert page.inner_text("#title") == label
        assert page.evaluate("localStorage.eliteManual") == state
        page.click("#search")
        for query in ("swashplate", "Taumelscheibe"):
            page.fill("#query", query)
            assert page.locator('#hits a[href="#15"]').count() == 1
        page.click("#finder button")
    assert len(models) == 1
    page.click("#model")
    page.select_option("#language", "de")
    assert not page.locator("#drawing").count() and page.is_visible("#space")
    page.select_option("#language", "en")
    assert not page.locator("#drawing").count() and page.is_visible("#space")
    page.click("#model")
    page.evaluate("go(13)")
    assert "No Loctite" in page.inner_text("#supply")
    page.evaluate("go(13,1)")
    assert "Loctite 243 · blue · medium strength" in page.inner_text("#supply")
    page.evaluate("window.dispatchEvent(new Event('beforeprint'))")
    assert "Blade grip arms" in page.text_content("#printSheet")
    missing = page.evaluate("""() => {
      const texts = [...rows.flatMap(r=>r.slice(5,6).concat(r[1])),
        ...Object.values(assemblies).flatMap(a=>a.stages.flatMap(s=>s.slice(0,2)))];
      return texts.filter(x=>tr(x)===x && x!=='TRON 7.0 Elite');
    }""")
    assert not missing, missing
    for width in [320, 375, 390, 768, 1366]:
        page.set_viewport_size({"width": width, "height": 800})
        assert page.evaluate("document.querySelector('#language').getBoundingClientRect().right<=innerWidth"), width
    page.reload()
    page.wait_for_function("p===13 && j===1 && cad")
    assert page.input_value("#language") == "en"
    assert not errors, errors
    print("English steps, animation phases, search, language switch, hardware and print passed")
    page.select_option("#language", "zh")
    page.evaluate("go(13,0)")
    missing = page.evaluate("""() => {
      const texts = [...rows.flatMap(r=>[r[1],r[5]]),
        ...Object.values(assemblies).flatMap(a=>a.stages.flatMap(s=>s.slice(0,2))),
        ...names.filter(name=>!/^M[0-9]/.test(name))];
      return texts.filter(x=>tr(x)===x && x!=='TRON 7.0 Elite');
    }""")
    assert not missing, missing
    assert "不涂 Loctite" in page.inner_text("#supply")
    page.evaluate("go(13,1)")
    assert "Loctite 243 · 蓝色 · 中等强度" in page.inner_text("#supply")
    page.evaluate("window.dispatchEvent(new Event('beforeprint'))")
    assert "桨夹臂" in page.text_content("#printSheet")
    for width in [320,375,768,1366]:
        page.set_viewport_size({"width": width, "height": 800})
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), width
    page.click("#search")
    for term, number in [("十字盘",15),("尾推杆导向座",24),("转速计算器",60)]:
        page.fill("#query", term)
        assert page.locator(f'#hits a[href="#{number}"]').count(), term
    page.click("#finder button")
    page.evaluate("go(60)")
    assert "转速计算器" in page.inner_text("body")
    page.evaluate("location.hash='explosion/head'")
    page.wait_for_selector("#rxPins button:visible", timeout=45000)
    page.fill("#rxQuery", "主轴")
    assert "主轴" in page.inner_text("#rxList")
    page.fill("#rxQuery", "不存在的零件")
    assert page.locator("#rxList button").count()==0
    assert not errors, errors
    print("Simplified Chinese navigation, search, parts, hardware and print passed")
    browser.close()
