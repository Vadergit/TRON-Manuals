"""Check interval combinations, shared findings and the CAD view in chapter 10."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

url = os.getenv("MAINTENANCE_URL", Path("elite/index.html").resolve().as_uri())
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chromium"))
    page = browser.new_page(reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(12000)
    page.add_init_script("""document.addEventListener('DOMContentLoaded', () => {
      const render = THREE.Scene.prototype.onBeforeRender;
      THREE.Scene.prototype.onBeforeRender = function(...args) {
        if (this.keyLight) window.testScene = this;
        return render?.apply(this, args);
      };
    })""")
    page.goto(url + "?lang=de#60-preflight")
    page.click(".preflight label")
    assert "3D" not in page.inner_text("#next")
    assert "3D" not in page.inner_text('nav a[href="#60-maintenance"]')
    assert page.locator(".preflight .service").count() == 0
    assert page.is_visible(".preflight .caution")
    assert "Nachflugkontrolle" in page.inner_text("#next")
    page.click("#next")
    page.wait_for_selector("#cadSpot canvas")
    checks = page.locator("#picker option")
    assert checks.count() == 37
    for i in range(37):
        page.select_option("#picker", str(i))
        assert page.inner_text("#how") and page.inner_text("#warn")
        # The controller must also survive switching from an isolated cable to a ghosted view.
        assert page.evaluate("""() => {
            const esc = testScene.getObjectByName('ESC controller');
            return esc?.parent.visible && esc.visible &&
                esc.children.every(mesh => mesh.visible && mesh.material.opacity > 0);
        }"""), i
        if i in (7, 25):
            assert page.evaluate("""() => {
                const esc = testScene.getObjectByName('ESC controller');
                const power = testScene.getObjectByName('Power leads');
                const fog = esc.children[0].material;
                const leads = [];
                power.traverseVisible(o => { if (o.isMesh) leads.push(o); });
                return fog.transparent && fog.opacity < 1 && power.visible &&
                    power.children.every(group => group.visible) &&
                    leads.length > 0 && leads.every(mesh => mesh.material === fog);
            }""")
        if i == 9:
            for zone in range(4):
                page.click(f'[data-zone="{zone}"]')
                assert page.locator(f'[data-zone="{zone}"][aria-pressed="true"]').count()
            page.click("#guideDetail")
            assert "24" in page.inner_text("#zone")
        if i == 5:
            for route in range(10):
                page.select_option("#tourCable", str(route))
    daily = {2, 3, 6}
    initial = set(range(37)) - set(range(27, 33))
    every50 = {0, 1, 4, 5, *range(9, 17), *range(33, 37)}
    every100 = {*range(17, 24), 26}
    for number in [1, 20, 40, 50, 60, 70, 100, 120, 150, 200, 201, 250, 300, 400]:
        page.fill("#flights", str(number))
        page.click("#due")
        expected = initial.copy() if number == 20 else daily.copy()
        if number % 50 == 0:
            expected.update(every50)
        if number % 100 == 0:
            expected.update(every100)
        if number % 200 == 0:
            expected.add(24)
        assert {int(v) for v in checks.evaluate_all("opts => opts.map(o => o.value)")} == expected, number
        assert page.locator("#checklist [data-point]").count() == len(expected)
    page.click("#byTime")
    for event, expected in [(-1, {4,6,7,8,25}), (-2, {8}), (1, {2,3,6})]:
        page.click(f'[data-filter="{event}"]')
        assert {int(x.get_attribute("value")) for x in checks.all()} == expected
    page.click('[data-filter="20"]')
    assert initial == {int(x.get_attribute("value")) for x in checks.all()}
    assert "Erstkontrolle" in page.text_content("#counter")
    page.click('[data-point="26"]')
    assert "Querstift" in page.inner_text("#how")
    page.click('[data-filter="50"]')
    assert every50 == {int(x.get_attribute("value")) for x in checks.all()}
    page.select_option("#picker","5")
    assert "Antennen" in page.inner_text("#how")
    page.click('[data-filter="0"]')
    assert "Akkuführungen" in " ".join(checks.all_inner_texts())
    assert "alle Kugelpfannen" in page.inner_text("#explain")
    assert checks.count() == 37
    assert "Neuaufbau" in page.inner_text("#explain")
    page.select_option("#picker","14")
    assert "Nach Crash" in page.text_content("#counter")
    page.click("#fail")
    page.click("#byArea")
    page.click('[data-filter="1"]')
    assert page.locator("#outcome.danger").is_visible()
    page.click("#outcome button")
    assert page.input_value("#picker") == "14"
    page.click("#pass")
    page.select_option("#picker", "14")
    assert not page.locator("#outcome.danger").count()
    page.keyboard.press("Escape")
    assert page.locator(".preflight input").first.is_checked()
    page.click('nav a[href="#60-maintenance"]')
    page.wait_for_selector("#cadSpot canvas")
    assert page.locator("main #tour").is_visible()
    assert page.locator('nav .current[href="#60-maintenance"]').is_visible()
    assert not page.locator("#evidence a").count()
    assert "TRON nennt" not in page.text_content("#evidence")
    assert page.input_value("#picker") == "14"
    assert page.locator('#pass[aria-pressed="true"]').count()
    page.click("#byArea")
    page.click('[data-filter="3"]')
    page.select_option("#tourCable", "4")
    page.evaluate("window.checkCanvas = document.querySelector('#cadSpot canvas')")
    page.click('nav a[href="#60-preflight"]')
    page.wait_for_selector(".preflight")
    page.go_back()
    page.wait_for_selector("#cadSpot canvas")
    assert page.input_value("#tourCable") == "4"
    assert page.evaluate("window.checkCanvas === document.querySelector('#cadSpot canvas')")
    page.set_viewport_size({"width": 390, "height": 844})
    page.click("#byTime")
    page.select_option("#compactRange", "20")
    assert page.locator('[data-point="26"]').is_visible()
    assert page.evaluate("document.body.scrollWidth <= innerWidth")
    page.click(".paging button:first-child")
    page.wait_for_selector(".preflight")
    page.set_viewport_size({"width": 1280, "height": 800})
    page.evaluate("go(54,1)")
    page.wait_for_selector("#wirePorts")
    page.evaluate("go(15,0);pause();seek(.16)")
    page.wait_for_selector(".doseBadge")
    assert not errors, errors
    print("Maintenance checks passed")
