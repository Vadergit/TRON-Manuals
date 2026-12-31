"""Check TRON 3.8 step navigation, then measure the HTML layout without re-drawing WebGL."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = os.getenv("TRON380_URL", Path("Tron380/index.html").resolve().as_uri())
sizes = [(320,640), (360,740), (375,667), (390,844), (430,932),
         (667,375), (844,390), (768,1024), (1366,768)]

with sync_playwright() as runtime:
    browser = runtime.chromium.launch(
        channel=os.getenv("BROWSER_CHANNEL", "chrome"),
        args=["--enable-unsafe-swiftshader"],
    )
    tab = browser.new_page(has_touch=True, is_mobile=True, viewport={"width":390, "height":844})
    errors = []
    tab.on("pageerror", lambda error: errors.append(str(error)))
    tab.goto(url + "#52", timeout=120000)
    tab.wait_for_function("ready && frame", timeout=90000)
    tab.evaluate("rate=80")
    tab.wait_for_function("!frame && step===3 && t<4/13")
    tab.tap("#next")
    tab.wait_for_function("!frame && step===7")
    tab.tap("#stepGroups button:nth-child(3)")
    tab.wait_for_function("!frame && step===8")
    tab.tap("#stepGroups button:nth-child(4)")
    tab.wait_for_function("!frame && step===12")
    tab.tap("#gestureHelp")
    assert tab.locator("#gestures dt").count() == 5
    tab.keyboard.press("Escape")
    tab.evaluate("rate=1; state.auto=false")
    tab.tap("#stepGroups button:first-child")
    tab.keyboard.press("Space")
    assert tab.evaluate("!frame && step===0")
    tab.evaluate("rate=80")
    tab.keyboard.press("Space")
    tab.wait_for_function("!frame && step===0")
    tab.keyboard.press("ArrowRight")
    tab.wait_for_function("!frame && step===1")
    tab.keyboard.press("ArrowLeft")
    tab.wait_for_function("!frame && step===0")
    tab.evaluate("go(54)")
    tab.wait_for_function("page.wiring")
    for j, i in enumerate([0, 2, 5], 1):
        tab.tap(f"#stepGroups button:nth-child({j})")
        tab.wait_for_function("i=>step===i", arg=i)
        assert tab.locator(".wireLinks a:visible").count() <= 4
        assert tab.locator("#wirePorts a:visible").count() == 7
    print("Playback, keys, help and wiring OK", flush=True)

    # Layout does not depend on the CAD meshes. Keep the real page renderer,
    # controller and CSS, but avoid uploading meshes again for every size.
    tab.evaluate("""() => {
        pause();
        for (const method of ["open", "seek", "resize", "reset"]) Viewer[method] = () => {};
    }""")
    for language in ["zh", "de", "en", "fr", "it"]:
        tab.select_option("#language", language)
        for width, height in sizes:
            tab.set_viewport_size({"width":width, "height":height})
            failures = tab.evaluate("""()=>{
              const issues = new Set();
              const box = id => el(id).getBoundingClientRect();
              let reference;
              for (let n=1; n<=60; ++n) {
                history.replaceState(null,"","#"+n);
                render();
                pause();
                const fail = s => issues.add(n+" "+s);
                if (document.documentElement.scrollWidth>innerWidth+1) fail("width");
                if (!el("space").offsetWidth) continue;
                const next = box("next");
                const model = box("space");
                const bounds = phoneLayout.matches ? [next.top,model.top,model.height] : [next.top];
                reference ??= bounds;
                if (bounds.some((v,i)=>Math.abs(v-reference[i])>1)) fail("unstable");
                if (next.bottom>innerHeight+1) fail("Next off screen");
                for (const id of ["camera","time","wirePorts","fblBar","sequenceBar","stage"])
                  if (box(id).bottom>box("viewport").bottom+1) fail("clipped "+id);
                for (const node of document.querySelectorAll("#camera,#camera button,.switch button,#stepGroups,#time,#viewport,#next"))
                  if (node.offsetWidth && node.scrollWidth>node.clientWidth+2) fail("overflow "+node.id);
                for (let i=0; i<page.phases.length; i++) {
                  if (batch(i).stop-batch(i).start>4) fail("long group");
                  cue(i);
                  if (document.querySelectorAll("#flow .wireLinks a:not([hidden]),#phases:not([hidden]) button").length>4)
                    fail("long list");
                }
              }
              return [...issues];
            }""")
            if failures:
                errors.append((language, width, failures[:8]))
        print(language, errors[:3], flush=True)
    browser.close()
    assert not errors, errors
