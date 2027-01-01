"""Create print renders from the same anonymous geometry and phase groups as the viewer."""

import os, base64, json
from pathlib import Path
from playwright.sync_api import sync_playwright

work = Path("tmp/pdfs")
work.mkdir(parents=True, exist_ok=True)
errors = []
with sync_playwright() as pw:
    b = pw.chromium.launch(
        channel=os.getenv("BROWSER_CHANNEL", "chrome"),
        args=["--enable-unsafe-swiftshader"],
    )
    p = b.new_page(viewport={"width": 1200, "height": 810}, reduced_motion="reduce")
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("console", lambda e: errors.append(e.text) if e.type == "error" else None)
    p.add_init_script("localStorage.setItem('Tron380Manual',JSON.stringify({auto:false,autoChosen:true}))")
    p.goto(Path("Tron380/index.html").resolve().as_uri() + "#9")
    p.evaluate("requestModel()")
    p.wait_for_function("ready||err", timeout=60000)
    assert p.evaluate("ready")
    Path("Tron380/bay.png").write_bytes(
        base64.b64decode(p.evaluate("Viewer.bay()").split(",")[1])
    )
    for i in [1, *range(9, 60)]:
        p.evaluate("i=>Viewer.open(configured(pages[i],85))", i)
        for mounted in [True] if i == 1 else [False, True]:
            if i == 40:
                p.evaluate(
                    "id=>Viewer.open(configured(pages[40],id))", 174 if mounted else 85
                )
            if i == 40:
                outer = p.evaluate("Viewer.proof(true,true).image")
                (work / f"40-out-{int(mounted)}.png").write_bytes(
                    base64.b64decode(outer.split(",")[1])
                )
            result = p.evaluate("m=>Viewer.proof(m)", mounted or i == 40)
            image = base64.b64decode(result["image"].split(",")[1])
            if i == 1:
                Path("Tron380/preview.png").write_bytes(image)
            else:
                (work / f"{i}-{int(mounted)}.png").write_bytes(image)
                if not mounted:
                    (work / f"{i}.json").write_text(json.dumps(result["marks"]))
        print(i, len(image), flush=True)
        assert not errors, errors
    # Use the same camera poses, dimensions and logical channel overlay as
    # the interactive steps. Each illustration is rendered in the book language.
    for lang in ("de", "en", "zh", "fr", "it"):
        p.select_option("#language",lang)
        p.evaluate("Viewer.open(configured(pages[24],85))")
        raw=p.evaluate("Viewer.proof(true).image")
        (work/f"{lang}-24-rear.png").write_bytes(base64.b64decode(raw.split(",")[1]))
        for n, times, w, h in [
            (12, [.20/6, .92/6], 960, 610),
            ("21-detail",[0],1020,630),
            (15, [7.94/10,8.93/10], 880, 570),
            (22, [.32/9,1.42/9,1.88/9,2.16/9,3.7/9,4.74/9,5.91/9,6.95/9,7.55/9,8.79/9], 920, 640),
            (24, [.05/11,.88/11,1.76/11,2.79/11,3.85/11,4.68/11,5.54/11,6.54/11,7.41/11,7.97/11,8.68/11,9.79/11], 1050, 710),
            (25, [1.58/7,2.91/7,3.74/7,4.91/7], 880, 520),
            (33, [4.52/8,6.52/8], 880, 610),
            (36, [.8/6,1.96/6,2.71/6,3.8/6,4.6/6,5.46/6], 840, 565),
            (56, [.311,.49,.997], 840, 565),
            (37, [1.93/9,3.93/9,1.], 720, 655),
            (14, [.12,.255,.398,.59,.78,.93], 880, 570),
            (16, [.72/6,1.74/6,2.96/6,3.96/6,4.96/6,5.88/6], 880, 570),
            (26, [3.55/13,4.4/13,8.8/13,9.6/13,10.75/13,11.65/13], 700, 500),
            (31, [.24,.49,.74,.99], 880, 475),
            (38, [.489,.807,.979], 820, 550),
            (41, [.19,.275,.59,1.], 850, 565),
            (42, [1.75/9,4.9/9,5.42/9,6.49/9,6.96/9,7.8/9], 820, 540),
            (45, [1.75/13,2.72/13,9.72/13,10.42/13,11.49/13,11.96/13], 820, 540),
            (47, [.95/9,2.6/9,3.6/9,4.55/9,5.64/9,6.41/9,7.71/9,8.62/9], 820, 540),
            (51, [.16,.39,.638,.956], 1024, 744),
            (52, [.83/13,1.68/13,2.48/13,3.49/13,4.62/13,5.85/13], 1100, 720),
            (30, [.14,.64], 850, 565),
            (13, [.31], 850, 565),
            (55, [.15,.42,.67,.85], 820, 550),
            (54, [None], 1400, 800),
        ]:
            p.evaluate('n=>{state.tail=85;history.replaceState(null,"","#"+n);render()}',n)
            for j,t in enumerate(times):
                raw=p.evaluate("([t,w,h])=>{if(t!=null)locate(t);return Viewer.capture(w,h)}",[t,w,h])
                (work/f"{lang}-{n}-{j}.png").write_bytes(base64.b64decode(raw.split(",")[1]))
            if n in (14,16) and lang == "de":
                raw=p.evaluate("()=>{locate(1);return Viewer.capture(860,740)}")
                (work/f"{n}-1.png").write_bytes(base64.b64decode(raw.split(",")[1]))
        p.evaluate('()=>{state.tail=174;history.replaceState(null,"","#41");render();locate(1)}')
        raw=p.evaluate("Viewer.capture(850,565)")
        (work/f"{lang}-41-micro.png").write_bytes(base64.b64decode(raw.split(",")[1]))
        print(lang,errors,flush=True)
    assert not errors, errors
    b.close()
