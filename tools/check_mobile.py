"""Check the Elite assembly layout in each language, including short phone screens."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = os.getenv("MOBILE_URL", Path("elite/index.html").resolve().as_uri())
sizes = [(320, 640), (390, 750), (390, 844), (667, 375), (844, 390), (768, 1024)]
with sync_playwright() as runtime:
    browser = runtime.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chromium"))
    page = browser.new_page(has_touch=True, is_mobile=True)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    for language in ["de", "en", "zh"]:
        page.goto(f"{url}?lang={language}#10-2")
        page.wait_for_function("cad", timeout=45000)
        page.evaluate('el("autoplay").checked=false;pause()')
        for width, height in sizes:
            page.set_viewport_size({"width": width, "height": height})
            failures = page.evaluate("""() => {
              const issues = new Set();
              let nextTop, modelBounds;
              for (const r of rows) {
                go(+r[0], rows.filter(s=>s[0]===r[0]).indexOf(r));
                pause();
                const count = sequence(r)?.stages.length || 1;
                for (let i=0; i<count; i++) {
                  if (r[4]) seek((i+.3)/count);
                  const fail = key=>issues.add(address(p,j)+' '+key);
                  if (document.documentElement.scrollWidth>innerWidth+1) fail('page width');
                  if (!el('space').hidden) {
                    const top = el('next').getBoundingClientRect().top;
                    nextTop ??= top;
                    if (Math.abs(nextTop-top)>1) fail('next moved');
                    const visible = [...document.querySelectorAll('.task .stepList > *, .task .wireLinks a')].filter(b=>b.offsetWidth);
                    if (visible.length > 4) fail('too many steps');
                    if (innerWidth <= 760 || innerHeight <= 540) {
                      const box = el('space').getBoundingClientRect();
                      const bounds = [box.top, box.width, box.height];
                      modelBounds ??= bounds;
                      if (bounds.some((v,k)=>Math.abs(v-modelBounds[k])>1)) fail('model moved');
                      const bottom = el('viewport').getBoundingClientRect().bottom;
                      for (const id of ['camera','sequenceBar','time','wirePorts','fblBar'])
                        if (el(id).getBoundingClientRect().bottom>bottom+1) fail(id+' clipped');
                    }
                    if ($('.actions').getBoundingClientRect().bottom>innerHeight+1) fail('next');
                    if (innerWidth<=760 && innerWidth<innerHeight && el('space').clientHeight<185)
                      fail('stage height');
                  }
                  if(!el("camera").hidden){
                    const help=el("gestureHelp"),bar=el("camera");
                    if(!help.offsetWidth || bar.scrollWidth>bar.clientWidth+1)fail("3D help");
                  }
                  for(const x of document.querySelectorAll('.task button,.task .stepList a,.switch button,#title,#supply,.heading h1,#text'))
                    if (x.offsetWidth && (x.scrollWidth>x.clientWidth+2 || x.scrollHeight>x.clientHeight+2))
                      fail(x.id || x.className || 'control');
                }
              }
              return [...issues];
            }""")
            print(language, width, height, failures[:6], flush=True)
            if failures:
                errors.append((language, width, failures[:6]))
        page.set_viewport_size({"width": 390, "height": 750})
        page.evaluate("go(16,2);pause()")
        for group, step in [(1,3), (2,5), (0,0)]:
            page.locator("#stepGroups button").nth(group).tap()
            page.wait_for_function("i=>p===16 && j===i",arg=step)
            assert page.locator('#stepGroups button[aria-pressed="true"]').count()==1
        page.evaluate("go(11);pause()")
        assert page.locator("#flow.stepList a b").all_text_contents() == ["1", "2", "3", "4"]
        assert "10 × 14 × 1 mm" in page.inner_text("#flow .current em")
        page.tap("#flow a:nth-child(2)")
        page.wait_for_selector('#flow a:nth-child(2)[aria-current="step"]')
        page.evaluate("go(13,1);pause()")
        page.tap("#phases.stepList button:nth-child(4)")
        page.wait_for_selector('#phases button:nth-child(4)[aria-current="step"]')
        assert page.evaluate("p===13 && j===1 && t>=.75")
        page.evaluate("go(1)")
        page.tap("#introHelp")
        assert page.locator("#gestures dt").count() == 5
        page.tap("#gestures button")
        page.evaluate("location.hash='59-model'")
        page.wait_for_function("p===59 && row===completeModel")
        page.tap("#gestureHelp")
        assert page.locator("#gestures dt").count() == 4
        page.keyboard.press("Escape")
        page.evaluate("go(19,2);pause();seek(.3)")
        page.tap("#gestureHelp")
        assert page.evaluate("el('gestures').open && !raf && t===.3")
        page.tap("#gestures button")
        assert page.evaluate("!raf && t===.3")
        page.evaluate("play();el('gestureHelp').click()")
        assert page.evaluate("!raf && el('gestures').open")
        page.tap("#gestures button")
        page.wait_for_function("!!raf")
        page.evaluate("pause();seek(0)")
        page.tap("#next")
        page.tap("#next")
        assert page.evaluate("t >= 2/3 && !el('space').hidden")
        page.tap("#classic")
        page.wait_for_selector("#viewport.ink .rodSize")
        assert page.locator("#paper,#drawing").count()==0
        page.tap("#model")
        page.wait_for_selector("#space .rodSize")
    assert not errors, errors
