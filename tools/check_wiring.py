"""Exercise the wiring shortcut, route isolation and return to the assembly."""

import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = os.getenv("WIRING_URL", Path("elite/index.html").resolve().as_uri())
with sync_playwright() as runtime:
    browser = runtime.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chromium"))
    page = browser.new_page(viewport={"width": 390, "height": 750})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.add_init_script("""document.addEventListener('DOMContentLoaded',()=>{
      const draw=THREE.Scene.prototype.onBeforeRender;
      THREE.Scene.prototype.onBeforeRender=function(...args){
        if(this.keyLight) window.modelScene=this;
        return draw?.apply(this,args)
      }
    })""")
    page.goto(url + "#6")
    page.locator('#intro a[href="#54-2"]').click()
    page.wait_for_function("window.modelScene?.getObjectByName('Flybarless')?.visible")
    assert page.locator("nav details[open] .sub").count() == 7
    assert page.locator("nav .current").get_attribute("href") == "#54-2"
    assert page.evaluate('group(54,0)==="Hauptantrieb und Endmontage" && group(54,1)==="Verkabelung"')
    page.set_viewport_size({"width": 1440, "height": 900})
    page.evaluate("go(54)")
    page.locator('nav .current[href="#54"]').wait_for()
    page.locator('nav summary').filter(has_text='Verkabelung').click()
    page.locator('nav .sub[href="#54-2"]').click()
    page.wait_for_function("j===1 && cad")
    page.locator('nav .sub[href="#54-8"]').click()
    page.wait_for_function("j===7 && cad")
    assert page.locator("nav .current").get_attribute("href") == "#54-8"
    page.set_viewport_size({"width": 390, "height": 750})
    page.locator("#menuOpen").click()
    page.locator('#workNav a[href="#54-2"]').click()
    page.wait_for_function("j===1 && cad")
    page.evaluate("findStep()")
    page.fill("#query","Verdrahtung")
    assert page.locator("#hits a").first.get_attribute("href") == "#54-2"
    page.locator("#hits a").first.click()
    page.wait_for_function("!el('finder').open")
    assert page.locator("#ticks a").first.get_attribute("href") == "#54-2"
    assert page.locator("#flow .wireLinks a").count() == 7
    ports = ["S1", "S2", "S3", "TAIL", "ESC"]
    # Verify the actual 3D paths, including the bend below the FBL tray.
    assert page.evaluate("""() => {
        const harness = modelScene.getObjectByName('Flybarless')
        const fc=harness.children[0]
        if (fc.localToWorld(new THREE.Vector3(0,0,22)).z>=fc.position.z) return false
        const leads = harness.children.filter(g=>g.name)
        return leads.length===5 && leads.every((lead,i)=>{
            const cores=lead.children.filter(m=>m.geometry?.type==='TubeGeometry')
            return cores.length===3 && cores.every((m,k)=>{
                const pts=m.geometry.parameters.path.points
                const end=pts.at(-1)
                const underTray=pts.filter(v=>v.z>123 && v.z<126 && v.y>-54 && v.y<-49)
                const bundle=pts.filter(v=>v.z>60 && v.z<64)
                if(i!==3 && (!bundle.length || bundle.some(v=>v.x<28 || v.x>38 || v.y>-40 || v.y< -51)))return false
                return underTray.length>0 && underTray.every(v=>
                    v.x>20 && v.x<40 && v.y < -43 && v.y > -55
                ) && Math.abs(end.x-(20-(i-4)*2.54))<.01
                  && Math.abs(end.y-(-27.45+(k-1)*2.54))<.01
                  && Math.abs(end.z-89)<.01
                  && pts.at(-6).z<end.z-2
            })
        })
    }""")
    for profile, expected in [
        ("1", ["CH2", "CH1", "CH3", "CH4", "THR"]),
        ("2", ["CH1", "CH2", "CH3", "TAIL", "ESC"]),
        ("3", ["SRV2", "SRV3", "SRV1", "SRV4", "CH1"]),
        ("4", ["SRV2", "SRV3", "SRV1", "SRV4", "CH1"]),
        ("5", ["CH1", "CH2", "CH3", "CH4", "CH5"]),
        ("6", ["ELE", "PIT", "AIL", "RUD", "THR"]),
        ("0", ports),
    ]:
        page.select_option("#fbl", profile)
        assert page.locator("#wirePorts a").all_text_contents()[2:] == expected
        assert expected[0] in page.locator(".rodSize").get_attribute("aria-label")
        page.locator("#wirePorts a").nth(2).click()
        page.wait_for_function("j===3")
        assert expected[0] in page.inner_text("#supply")
        page.locator("#wirePorts a").first.click()
        page.wait_for_function("j===1")
    for i, name in enumerate(["3D", "FBL"] + ports):
        button = page.locator("#wirePorts a").nth(i)
        assert button.inner_text() == name
        button.click()
        page.wait_for_function("i=>p===54 && j===i+1 && cad", arg=i)
        visible = page.evaluate("""modelScene.getObjectByName('Flybarless').children
            .filter(g=>g.name && g.visible).map(g=>g.name)""")
        assert visible == (ports if i < 2 else [name]), visible
        assert page.evaluate("document.body.scrollWidth <= innerWidth")
    page.evaluate("go(53,0)")
    page.wait_for_function("p===53 && cad")
    assert page.locator("#wirePorts").is_hidden()
    assert page.evaluate("!modelScene.getObjectByName('Flybarless').visible")
    assert not errors, errors
    print("Wiring views passed", url)
