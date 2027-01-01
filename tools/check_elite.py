"""Browser and CAD pose regression checks. Run from the repository root."""

import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    browser = w.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chromium"))
    page = browser.new_page(
        viewport={"width": 1366, "height": 768}, reduced_motion="reduce"
    )
    errors = []
    page.on("console", lambda m: errors.append(m.text) if "Shader Error" in m.text else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    # Inspect the meshes actually submitted to WebGL, including section faces.
    page.add_init_script("""document.addEventListener('DOMContentLoaded',()=>{

      if (!window.THREE) return; // The manual library has no 3D scene.
      const draw=THREE.Scene.prototype.onBeforeRender;
      THREE.Scene.prototype.onBeforeRender=function(...args){
        if(this.keyLight){window.testScene=this;window.testCamera=args[2]}
        return draw?.apply(this,args)
      }
    })""")
    held = []
    page.route("**/elite.tron3d.js*", lambda r: held.append(r))
    page.goto(os.getenv("MANUAL_URL", Path("index.html").resolve().as_uri()))
    assert page.locator('.shelf a[href^="elite/"]').count() == 1
    page.locator('.shelf a[href^="elite/"]').click()
    page.wait_for_url("**/elite/index.html#1", timeout=90000)
    page.wait_for_selector("#intro .hero")
    page.wait_for_function("document.querySelector('#intro .wordmark').naturalWidth>1000")
    assert page.locator(".keyTips").is_visible()
    assert page.locator(".keyTips kbd").all_text_contents()==["Leertaste","→","←"]
    assert page.evaluate("!requested && !cad && el('space').hidden")
    for dest in (2,3,4,5,6):
        page.click("#next")
        page.wait_for_function("a=>p===a",arg=dest)
        if dest == 3:
            assert "1405 × 215 × 370 mm" in page.inner_text("#intro")
            assert "15 mm" in page.inner_text("#intro")
        if dest in (2, 4):
            assert page.locator("#paper").is_hidden()
            assert page.locator("#intro.wideGuide").is_visible()
            assert page.locator("#original").count() == 0
            assert "Originalzeichnung" not in page.inner_text("footer")
            assert page.locator("#intro article").count() == (6 if dest == 2 else 3)
            assert page.locator("#intro a").count() == (2 if dest == 2 else 0)
        if dest == 5:
            assert page.locator("#intro input").count() == 0
            assert page.locator("#intro article").count() == 12
            links = page.locator("#intro .kitProduct a")
            assert links.count() == 5
            assert links.evaluate_all("items=>items.every(a=>a.protocol==='https:' && a.target==='_blank')")
            for code in ["TR731-518", "TR731-520", "TR731-521", "TR501-518"]:
                assert page.locator("#intro .kitProduct").filter(has_text=code).locator('a[href^="https://tronhelicopters.com/produkt/"]').count()==1
    assert page.locator("#intro img").count()==5
    for dest in (7, 8):
        page.click("#next")
        page.wait_for_selector(f"#intro.page{dest}")
        assert page.locator("#intro a").count() == 0
        assert page.locator(f'nav a.current[href="#{dest}"]').is_visible()
        for value in (["60 mm", "67 mm", "5000–6500 mAh"] if dest == 7 else ["685–730 mm", "105–115 mm"]):
            assert value in page.text_content("#intro")
    assert page.evaluate("!requested && !cad")
    # Keep the model selected through loading and page changes.
    page.click("#next")
    page.wait_for_selector("#spinner")
    assert page.evaluate("wantsModel && !cad && !el('paper') && !el('drawing')")
    page.click("#classic")
    page.click("#model")
    page.wait_for_selector("#spinner")
    page.evaluate("go(10)")
    assert page.evaluate("p===10 && !el('drawing') && !el('modelStatus').hidden")
    assert len(held)==1, len(held)
    held.pop().continue_()
    page.unroute("**/elite.tron3d.js*")
    page.wait_for_function("ready || err", timeout=90000)
    assert page.evaluate("ready && cad && wantsModel")
    page.click("#model")
    page.wait_for_selector("#space canvas")
    page.evaluate("go(9)")
    assert page.evaluate("ready && p===9")
    page.wait_for_function("raf && t>.01")
    assert page.locator("#cadInfo, #info").count() == 0
    # Step buttons can retain focus during playback. Holding Space must pause once.
    page.focus("#next")
    page.keyboard.down("Space")
    frozen = page.evaluate("[p,j,t,stopAt]")
    page.keyboard.down("Space")
    page.keyboard.up("Space")
    page.wait_for_timeout(150)
    assert page.evaluate("!raf && [p,j,t,stopAt]") == frozen
    page.keyboard.press("Space")
    page.wait_for_function("x=>raf && t>x", arg=frozen[2], timeout=3000)
    page.uncheck("#autoplay")
    assert page.evaluate("!raf")

    for addr in [(32,2),(40,2),(46,0),(47,0)]:
        page.evaluate("a=>go(...a)",addr)
        page.click("#washerCompare")
        page.wait_for_function('Array.from(document.querySelectorAll("#washerDialog img")).every(i=>i.naturalWidth)')
        assert page.locator("#washerDialog article").count() == 2
        assert page.locator("#washerDialog li img").count() == 3
        assert page.locator("#tailWasherNote").is_visible() == (addr[0] == 40)
        page.keyboard.press("Escape")
        page.wait_for_selector("#washerDialog",state="hidden")
    page.evaluate("go(48)")
    assert page.locator("#washerCompare").is_hidden()
    assert page.locator("#paper,#drawing,#reference").count()==0
    assert page.evaluate("""rows.every(r=>![r[5],r[6],...(sequence(r)?.stages||[]).map(s=>s[1])]
        .some(t=>/Zeichnung|Abbildung|Originalhandbuch/i.test(t)))""")

    # Compare the actual render camera with a fresh entry at the same position.
    page.evaluate("""()=>{window.cameraState=()=>[
      ...testCamera.position.toArray(),...testCamera.quaternion.toArray(),
      testCamera.right,testCamera.top,el('detail').ariaPressed,el('cut').ariaPressed
    ].map(x=>typeof x==='number'?+x.toFixed(6):x)}""")
    for addr in [(27,0),(58,0),(16,2),(52,4),(57,1)]:
        page.evaluate("a=>go(...a)",addr)
        initial=page.evaluate("()=>{seek(0);return cameraState()}")
        expected=page.evaluate("()=>{seek(1/(sequence(row)?.stages.length||n));return cameraState()}")
        page.evaluate("route()")
        box=page.locator("#space").bounding_box()
        x,y=box["x"]+32,box["y"]+box["height"]*.5
        for button in ("left","right"):
            page.mouse.move(x,y)
            page.mouse.down(button=button)
            page.mouse.move(x+38,y+20,steps=3)
            page.mouse.up(button=button)
        page.evaluate("Viewer.adjust(1.7);if(!el('cut').hidden)Viewer.cut()")
        assert page.evaluate("cameraState()")!=initial
        page.click("#next")
        assert page.evaluate("cameraState()")==expected,addr
        page.evaluate("Viewer.adjust(1.7);locate(0)")
        assert page.evaluate("cameraState()")==initial,addr
    page.evaluate("go(58);Viewer.adjust(2);move(1);Viewer.adjust(2);move(-1)")
    back=page.evaluate("cameraState()")
    page.evaluate("route()")
    assert page.evaluate("cameraState()")==back
    page.evaluate("go(9)")
    page.evaluate("jump(-1)")
    page.wait_for_function("p===8 && !cad")
    page.evaluate("go(9,1)")
    page.wait_for_function("p===9&&cad&&t===0")
    assert page.locator("#labels button").count() == 4
    assert page.evaluate("Viewer.stats()[0]===11")
    item=page.locator('[data-code="TR730-800"]')
    item.hover()
    assert page.evaluate("shown==='TR730-800' && articleIds(shown).length===8")
    page.mouse.move(3,3)
    assert page.evaluate("!shown && t===0")
    item.locator("button").click()
    assert page.evaluate("pinned==='TR730-800' && !el('articleFocus').hidden")
    page.click("#articleFocus")
    assert page.evaluate("!shown && !pinned")
    for k in range(1, 4):
        page.click("#next")
        assert page.evaluate("t") == k / 4
    page.click("#next")
    assert page.evaluate("p===9 && j===2")
    page.evaluate("go(9,1);seek(1)")
    assert page.evaluate("Viewer.poseError()") < 1e-7
    page.click("#sequenceBar button:first-child")
    assert page.evaluate("t===0 && Viewer.poseError()>100")
    page.click("#run")
    page.wait_for_function("t>0.01")
    page.click("#run")
    assert page.evaluate("!raf && t>0")
    page.click("#sequenceBar button:last-child")
    assert page.evaluate("t===1")
    page.check("#autoplay")
    page.evaluate("pause()")
    page.emulate_media(reduced_motion="no-preference")
    assert page.evaluate("""()=>{
      seek(.35);play()
      el('next').click()
      if(t!==.5||el('title').textContent!=='Dämpfer')return false
      el('next').click()
      if(t!==.75||el('title').textContent!=='Blattlagerwelle')return false
      pause();seek(.32);el('next').click()
      return t===.5
    }""")
    # Real clicks with an active requestAnimationFrame loop, including
    # the last phase, a single insertion and two consecutive fasteners.
    page.wait_for_function("raf && t>.51")
    page.click("#next")
    assert page.evaluate("raf && t>=.75 && t<1")
    page.click("#next")
    assert page.evaluate("p===9 && j===2 && !raf")
    page.evaluate("go(11)")
    page.wait_for_function("raf && t>0")
    page.click("#next")
    assert page.evaluate("p===11 && j===1 && raf")
    assert page.evaluate("""()=>{
      const next=el('next')
      next.click()
      if(j!==2 || !raf)return false
      next.click()
      if(t!==.5 || !raf)return false
      next.click()
      return j===3 && !raf
    }""")
    page.emulate_media(reduced_motion="reduce")
    page.evaluate("go(10)")
    page.wait_for_function("p===10 && raf && t>.01")
    page.evaluate("go(11)")
    page.wait_for_function("p===11 && raf && t>.01")
    page.evaluate("pause();go(9,2)")
    page.wait_for_function("p===9&&j===2&&cad")
    assert page.evaluate("""()=>{
      const hub=testScene.children.find(o=>o.userData.id===366)
      const cap=hub.userData.cap
      if(!cap?.visible)return false
      cap.updateMatrixWorld()
      const pos=cap.geometry.attributes.position
      for(let i=0;i<pos.count;i++){
        const pt=new THREE.Vector3().fromBufferAttribute(pos,i).applyMatrix4(cap.matrixWorld)
        if(Math.abs(pt.x-20.001)>1e-4)return false
      }
      // The through bore at y=99 must remain clear, the upper wall must be filled.
      const filled=y=>new THREE.Raycaster(new THREE.Vector3(60,y,19),new THREE.Vector3(-1,0,0)).intersectObject(cap).length>0
      return !filled(99)&&filled(110)
    }""")
    page.click("#search")
    page.fill("#query", "Hekrotor")
    page.keyboard.press("Enter")
    page.wait_for_function("p===18 && row[4]==='inspect'")
    assert page.locator('nav a[href="#17"]').count() == 0
    page.evaluate("jump(-1)")
    page.wait_for_function("p===16")
    page.evaluate("jump(1)")
    page.wait_for_function("p===18")
    page.evaluate("location.hash='17'")
    page.wait_for_function("location.hash==='#18' && p===18")
    page.click("#search")
    page.fill("#query", "Mitnehmer")
    page.keyboard.press("Enter")
    page.wait_for_function("p===14 && j===0")
    page.click("#next")
    page.wait_for_function("p===14 && j===1")
    for side in [0, 1]:
        page.evaluate("side=>{go(14,side);pause();seek(1)}",side)
        page.wait_for_function("document.querySelector('.driverPreview').naturalWidth>0")
        page.click("#serviceLink")
        page.wait_for_function("side=>driverSource(row)===side && raf && t>0",arg=side)
        assert page.evaluate("Viewer.stats()[0]===12 && el('phases').children.length===8")
        page.evaluate("pause();seek(1)")
        page.click("#next")
        assert page.evaluate("side=>p===14 && j===side+1",side)
    page.evaluate("go(14,1)")
    page.click("#classic")
    page.click("#model")
    page.click(".skip")
    page.wait_for_function("done.has(14) && p===15")
    # A page can list parts from later stages and drawing-only tools.
    # Hover and click must leave the selected 3D view intact.
    page.evaluate("go(10)")
    page.wait_for_function("p===10 && j===0 && cad")
    bearing = page.locator('[data-code="TR730-107"] button:first-child')
    bearing.hover()
    assert "Lagersatz" in page.inner_text("#articleFocus")
    assert page.evaluate("!el('reference') && !el('drawing') && cad && j===0")
    bearing.click()
    page.mouse.move(3,3)
    assert page.evaluate("pinned==='TR730-107' && !el('reference')")
    page.click("#classic")
    bearing.hover()
    assert page.evaluate("inkMode && cad")
    page.mouse.move(3,3)
    page.click("#model")
    page.evaluate("go(10,1)")
    page.wait_for_function("p===10 && j===1 && cad")
    bearing.hover()
    assert page.evaluate("articleIds(shown).length===4 && !el('reference')")
    page.mouse.move(3,3)
    page.evaluate("go(11)")
    page.wait_for_function("p===11 && cad")
    page.locator('[data-code="TR731-521"] button:first-child').hover()
    assert page.evaluate("shown==='TR731-521' && !el('reference') && cad")
    page.mouse.move(3,3)
    page.evaluate("go(37,2)")
    page.wait_for_function("p===37 && j===2")
    page.locator("#individual button").nth(2).click()
    page.wait_for_function("t>.51")
    page.evaluate("pause();seek(.56)")
    assert page.locator("#detail").get_attribute("aria-pressed") == "true"
    page.click("#detail")
    page.reload()
    page.wait_for_function("ready&&p===37&&j===2&&done.has(14)")
    page.evaluate("go(10)")
    page.wait_for_function("p===10 && cad")
    page.evaluate("seek(.75)")
    assert "M2,5 × 6 mm" in page.inner_text("#supply")
    assert page.locator("#supply").bounding_box()["y"] < page.locator("#text").bounding_box()["y"]
    phase_end = page.evaluate("go(10,1);pause();phasePlay(0);stopAt")
    page.click("#cageOpen")
    page.wait_for_selector("#cageView canvas")
    assert page.evaluate("!raf && cageDialog.open")
    frozen = page.evaluate("[t,stopAt]")
    page.locator("#raceGap").press("Home")
    assert page.input_value("#raceGap") == "0"
    assert page.evaluate("[t,stopAt]") == frozen
    page.keyboard.press("Escape")
    page.wait_for_function("x=>raf && t>x[0] && stopAt===x[1]", arg=[frozen[0], phase_end], timeout=3000)
    page.evaluate("pause()")
    assert page.locator("#phases button em").all_text_contents()==[
        "10 × 21 × 7 mm","10 × 18 × 6,45 mm","12 × 21 × 5 mm","10 × 19 × 5 mm"]
    page.evaluate("seek(.6)")
    assert "TR736-102" in page.inner_text("#supply")
    page.click("#search")
    page.fill("#query","umle")
    assert page.inner_text('#hits a[href="#23"] .hitChapter') == "Heckrotor und Heckrohr"
    assert page.inner_text('#hits a[href="#30"] .hitChapter') == "Rahmen, Motor und Lager"
    page.fill("#query","54")
    assert page.inner_text('#hits a[href="#54"] .hitChapter') == "Hauptantrieb und Endmontage"
    assert page.inner_text('#hits a[href="#54-2"] .hitChapter') == "Verkabelung"
    page.fill("#query","10x21x7")
    assert page.locator('#hits a[href="#10-2"]').count()==1
    page.keyboard.press("Escape")
    for addr,expected in [("13","Kein Loctite"),("13-2","Loctite 243"),("14-3","Noch nicht anziehen"),("19-3","4 × 7 × 0,15 mm"),("37","Kein Loctite"),("48","niemals lösen"),("50-2","15 × 22 × 3,6 mm")]:
        page.evaluate("a=>location.hash=a",addr)
        page.wait_for_function("a=>address(p,j)==='#'+a",arg=addr)
        page.evaluate("pause();if(sequence(row))seek(.4)")
        assert expected in page.inner_text("#supply"), addr
    page.evaluate("go(15)")
    assert page.locator("#ticks a").count() == 3
    assert "ab Werk" in page.inner_text("#text")
    page.wait_for_function("document.querySelector('#serviceLink .swashPreview').naturalWidth > 0")
    page.uncheck("#autoplay")
    page.click("#serviceLink")
    page.wait_for_function("p===15 && j===3 && raf && t>0 && t<1")
    page.evaluate("pause();seek(1)")
    assert "TR731-518" in page.inner_text("#text")
    assert not page.is_checked("#autoplay")
    for origin in (0, 1):
        page.evaluate("k=>go(48,k)", origin)
        assert page.locator("#ticks a").count()==2
        page.wait_for_function("document.querySelector('.freewheelPreview').naturalWidth>0")
        page.click("#serviceLink")
        page.wait_for_function("p===48 && j===2 && raf && t>0")
        page.click(".hubTool")
        assert page.locator("#hubTool").is_visible()
        page.wait_for_function("document.querySelector('#hubTool img').naturalWidth>0")
        page.click("#hubTool button")
        page.evaluate("pause();seek(.04)")
        assert "TR731-518" in page.inner_text("#text")
        assert page.locator("#phases button").count()==7
        page.click("#sequenceBar button:first-child")
        assert page.evaluate("""()=>{
          const gap=id=>{const o=testScene.children.find(o=>o.userData.id===id);
            return o.position.y-o.userData.home.y}
          return Math.abs(t-6/7)<1e-6 && gap(322)>gap(321) && gap(321)>gap(320)
            && gap(320)>gap(319) && gap(319)>0 && gap(324)<gap(323) && gap(323)<0
            && expand("325-343").every(id=>gap(id)===0)
        }""")
        page.click("#cut")
        assert page.get_attribute("#cut","aria-pressed")=="true"
        page.evaluate("seek(1)")
        assert page.evaluate("Viewer.poseError()<1e-6")
        page.click("#next")
        assert page.evaluate("[p,j]")==[48,origin]
        page.click("#gearLink")
        page.wait_for_function("j===3 && raf && t>0")
        page.evaluate("pause()")
        assert page.evaluate("""()=>{
          for (const t of [0,.2,.4,.6,.8,1]) {
            seek(t)
            if(el("capWarning").hidden || !el("capWarning").innerText.includes("Niemals"))return false
            for(const id of expand('325 335-343')){
              const o=testScene.children.find(o=>o.userData.id===id)
              if(!o.visible || !o.position.equals(o.userData.home) || !o.quaternion.equals(o.userData.q))return false
            }
          }
          return Viewer.poseError()<1e-6
        }""")
        page.click("#next")
        assert page.evaluate("[p,j]")==[48,origin]
    page.evaluate("go(29);seek(0)")
    assert page.locator("#serviceLink").is_hidden()
    assert page.inner_text("#supply") == "TR735-311"
    assert page.locator("#phases em").all_text_contents() == ["2 × M2,5 × 8 mm", "4 × M3 × 6 mm"]
    for moment, letter, size, other in [(.38,"B","M2,5 × 8 mm","M3 × 6 mm"),(.70,"A","M3 × 6 mm","M2,5 × 8 mm")]:
        page.evaluate("t=>seek(t)",moment)
        supply = page.inner_text("#supply")
        assert supply.startswith(letter+" · ") and size in supply and other not in supply
        assert page.inner_text(".doseBadge strong") == letter+" · "+size
        assert size in page.inner_text("#phases .current")
    page.evaluate("seek(1);complete()")
    assert page.evaluate('p===30 && j===0 && row[4]==="armLock" && list.length===3')
    assert page.evaluate("""()=>{
      const part=id=>testScene.children.find(o=>o.userData.id===id)
      const socket=testScene.getObjectByName('TR501-518')
      seek(.3)
      const before=part(17).quaternion.clone()
      if(socket.visible || el('space').querySelector('.rodSize').ariaLabel!=='Nur leicht anziehen!')return false
      seek(.73)
      const held=part(17).quaternion.clone(), nut=part(18).quaternion.clone()
      if(held.angleTo(before)<.1 || !socket.visible)return false
      seek(.82)
      if(held.angleTo(part(17).quaternion)>1e-6 || nut.angleTo(part(18).quaternion)<.5 ||
         el('space').querySelector('.rodSize').ariaLabel!=='Hier festhalten · Hier kontern')return false
      seek(1)
      return !socket.visible && Viewer.poseError()<1e-6
    }""")
    page.click("#next")
    assert page.evaluate('p===30 && j===1 && row[3]==="28 11"')
    page.evaluate("move(-1)")
    page.click("#serviceLink")
    page.wait_for_function("p===30 && j===2 && raf && t>0 && t<1")
    assert "optional" in page.inner_text("h1")
    page.evaluate("pause();complete()")
    assert page.evaluate("p===30 && j===0")
    page.evaluate("go(15,2);pause();seek(1);complete()")
    assert page.evaluate("p===16 && j===0 && done.has(15)")
    page.check("#autoplay")
    page.evaluate("go(11,2)")
    page.wait_for_function("p===11 && j===2")
    assert page.locator("#cut").get_attribute("aria-pressed") == "true"
    assert page.evaluate("""()=>{
      const visible=()=>testScene.children.filter(o=>o.userData.cap?.visible).length
      if(visible()<10)return false
      seek(.15);el('next').click()
      return t===.5 && visible()>=10
    }""")
    page.click("#cut")
    assert page.evaluate("!testScene.children.some(o=>o.userData.cap?.visible)")
    assert page.locator("#cut").get_attribute("aria-pressed") == "false"
    page.evaluate("pause()")
    page.evaluate("""()=>{
      const at=(page,index=0)=>rows.filter(r=>+r[0]===page)[index]
      for(const [prev,next] of [[at(11,2),at(11,3)],[at(14,2),at(16)],[at(16),at(16,1)],[at(21,1),at(22)],[at(22),at(22,1)],[at(22,1),at(22,2)],[at(26,1),at(51)],[at(42),at(43)],[at(43,2),at(44)],[at(44,2),at(45)],[at(45,1),at(51)],[at(51),at(52)],[at(52),at(52,1)]]){
        if(expand(prev[2]).some(id=>!expand(next[2]).includes(id)))throw Error(next[1])
      }
      if(sequence(at(15,3)).stages.map(s=>Object.keys(s[2])[0]).join()!=="452,451,462,460 461,460 461")throw Error("swash order")
      Viewer.open(at(13))
      const pitch=()=>testCamera.getWorldDirection(new THREE.Vector3()).y
      const lower=testScene.children.find(o=>o.userData.id===409)
      Viewer.seek(.5)
      const before=lower.position.clone()
      if(pitch()>=0)throw Error('Upper grease ports')
      Viewer.seek(.575)
      if(pitch()<.6 || before.distanceTo(lower.position)>1e-6)throw Error('Turn before lower screw')
      Viewer.seek(1)
      if(pitch()<.6 || lower.position.distanceTo(lower.userData.home)>1e-6)throw Error('Lower grease ports')
      Viewer.open(at(51))
      const feed=testScene.getObjectByName("boomFeed")
      const tube=testScene.children.find(o=>o.userData.id===500)
      for(const t of [0,.5,.55,1,.5]){
        Viewer.seek(t)
        if(!feed.visible || feed.children.length!==2)throw Error("Missing belt loop")
        for(const id of [24,25,26,27]){
          const bearing=testScene.children.find(o=>o.userData.id===id)
          if(!bearing.visible || bearing.material.opacity<1)throw Error("Hidden roller bearing "+id)
        }
        const mouth=new THREE.Box3().setFromObject(tube).min.z
        for(const run of feed.children){
          const pos=run.geometry.attributes.position
          const front=pos.getZ(0)
          if(mouth-front<130)throw Error("Belt inside boom")
          if((t===0 && front<190) || (t===.5 && front<76.5) ||
             (t===.55 && front>=76.5) || (t===1 && front>=0))throw Error("Loop travel")
          for(let j=0;j<pos.count;j++){
            if(Math.abs(pos.getZ(j)-76.5)<5 &&
               (pos.getX(j)<15.41 || pos.getX(j)>24.51 || pos.getY(j)<-90.4 || pos.getY(j)>-80.4))
              throw Error("Belt outside roller gap")
          }
        }
      }
      Viewer.open(at(51,1))
      if(feed.visible)throw Error("Feed loop left in direction check")
      const pulley=sequence(at(49)).stages.slice(1).flatMap(s=>Object.keys(s[2]).flatMap(expand))
      if(pulley.join()!=="350,351,352,353,354,355,356,357")throw Error("pulley screws")
      Viewer.open(at(15,3))
      if(el("cut").hidden||el("cut").getAttribute("aria-pressed")!=="false")throw Error("swash section")
      Viewer.cut()
      if(el("cut").getAttribute("aria-pressed")!=="true")throw Error("swash cut toggle")
      const mesh=id=>testScene.children.find(o=>o.userData.id===id)
      const gap=id=>mesh(id).position.distanceTo(mesh(id).userData.home)
      for (const [index,c,b,screw] of [[2,432,431,433],[3,435,434,448]]) {
        Viewer.open(at(14,index))
        Viewer.seek(.36)
        if(!mesh(c).visible || mesh(b).visible || Math.abs(gap(c)-gap(screw))>.001)
          throw Error("Expected only C on driver screw "+screw)
        Viewer.seek(.44)
        if(!mesh(b).visible || gap(b)<=0 || gap(b)>=gap(c))
          throw Error("B must slide on after C "+screw)
        for(const moment of [.5,.67,.85,.96,1]){
          Viewer.seek(moment)
          for(const id of [b,c]) if(!mesh(id).visible || Math.abs(gap(id)-gap(screw))>.001)
            throw Error("Washer "+id+" detached from screw "+screw)
        }
      }
      Viewer.open(at(16,2))
      for (const moment of [.5,.575,.65]){
        Viewer.seek(moment)
        if(gap(433)>.001 || gap(448)>.001)throw Error("Driver moved during orbit")
      }
      for (const [moment,id] of [[.15,433],[.30,433],[.49,433],[.65,448],[.8,448],[1,448]]){
        Viewer.seek(moment)
        if ((moment===.30 || moment===.8) && !mesh(id===433?432:435).userData.reveal?.visible)
          throw Error("Missing shim highlight for "+id)
        const head=mesh(id).position.clone().project(testCamera)
        const ray=new THREE.Raycaster()
        ray.setFromCamera(head,testCamera)
        const hit=ray.intersectObjects(testScene.children.filter(o=>o.visible && o.userData.id!=null),false)[0]
        if(Math.abs(head.x)>.9 || Math.abs(head.y)>.9 || hit?.object !== mesh(id))
          throw Error("Obstructed driver screw "+id+" at "+moment)
      }
      Viewer.open(at(52,3))
      for(const moment of [.2,.25,.51,.62,.74,.79,.95,1,.1]){
        Viewer.seek(moment)
        const pull = el("space").querySelector(".rodSize")
        if (!pull || pull.hidden !== (moment < .25))
          throw Error("Heckrohr pull arrow at "+moment)
      }
      Viewer.open(at(52))
      Viewer.seek(0)
      const overview=testCamera.right-testCamera.left
      Viewer.seek(.14)
      if(testCamera.right-testCamera.left>overview*.45 || gap(347)<161)
        throw Error("Drive must wait for the close-up")
      const beltPoint=(run,j)=>{
        const a=feed.children[run].geometry.attributes.position
        const point=new THREE.Vector3()
        for(let i=0;i<4;i++)point.add(new THREE.Vector3().fromBufferAttribute(a,4*j+i))
        return point.multiplyScalar(.25)
      }
      for(const time of [.25,.36,.5,.25,.5]){
        Viewer.seek(time)
        if(!feed.visible || mesh(564).visible || gap(131)>.001)throw Error("Drive belt or block")
        const blue=beltPoint(0,30), orange=beltPoint(1,30)
        if(time<.5 && (orange.y>-95 || blue.y<-86))throw Error("Lower insertion side only")
        if(time<.5){
          const pos=feed.children[1].geometry.attributes.position
          // Compare the tooth face and backing at the centre of the rolled strand.
          if(pos.getY(122)<=pos.getY(121))throw Error("Belt teeth must face up")
        }
        if([123,124,125,126].some(id=>mesh(id).visible) || [325,335].some(id=>!mesh(id).visible))
          throw Error("Hide pinion and nut together in the belt close-up")
        if([318,325,335].some(id=>(mesh(id).material.opacity<1)!==(time===.5)) ||
           mesh(347).material.opacity!==1)throw Error("Drive faded before upward swing")
        if(beltPoint(0,0).distanceTo(beltPoint(1,0))>.001)throw Error("Split belt at nose")
        for(const run of [0,1])for(let j=1;j<=20;j++){
          const d=beltPoint(run,j).sub(beltPoint(run,j-1))
          if(Math.abs(d.y)>.25*Math.hypot(d.x,d.z))throw Error("Abrupt bend at nose")
        }
        if(time===.5 && (gap(347)>.001 || Math.abs(orange.y+85.4)>.01 ||
          Math.abs(Math.hypot(orange.x-20,orange.z)-53.65)>.01))throw Error("Pulley seating")
      }
      Viewer.seek(.65)
      if([123,124,125,126,325,335].some(id=>!mesh(id).visible || mesh(id).material.opacity!==1))throw Error("Drive not restored")
      Viewer.open(at(52,1))
      if(!feed.visible || mesh(564).visible)throw Error("Missing seated loop")
      Viewer.seek(.12)
      if(gap(365)>.001 || testCamera.position.x<0 || gap(364)<40)
        throw Error("Locknut side")
      Viewer.seek(.21)
      if(gap(365)>.001 || testCamera.position.x>0 || gap(364)<40)
        throw Error("Bolt moved before camera swing")
      Viewer.seek(1/3)
      if(!mesh(0).visible || gap(364)>.001)throw Error("Drive overview")
      const hub=at(48,1), order=expand(hub[3])
      Viewer.open(hub)
      for(let i=0;i<8;i++){
        Viewer.seek((i+.42)/8)
        if(gap(order[i])<5 || expand("327-334 336-343").some(id=>id!==order[i] && gap(id)>.001))
          throw Error("Hub screw isolation")
        if(i%2){
          const midpoint=mesh(order[i]).userData.home.clone().lerp(mesh(order[i-1]).userData.home,.5)
          if(Math.hypot(midpoint.x-20,midpoint.z)>.05)throw Error("Hub opposite pair")
        }
      }
      Viewer.open(at(50,1))
      let previous=Infinity
      for(const t of [2/3,.8,.9,1]){
        Viewer.seek(t)
        const delta=mesh(363).position.clone().sub(mesh(363).userData.home)
        if(delta.y<0 || delta.y>=previous || Math.hypot(delta.x,delta.z)>.001)
          throw Error("Sleeve must enter from above")
        previous=delta.y
      }
      Viewer.open(at(49))
      Viewer.seek(0)
      const start=pulley.map(id=>mesh(id).position.clone())
      for(const t of [0,.18,1/3]){
        Viewer.seek(t)
        if(pulley.some((id,i)=>mesh(id).position.distanceTo(start[i])>1e-7))throw Error("flange carries screw")
      }
      if(gap(348)+gap(349)>1e-7)throw Error("flanges not seated")
      Viewer.seek(2/3)
      if(pulley.some((id,i)=>i<4?gap(id)>1e-7:gap(id)<30))throw Error("pulley order")
      Viewer.open(at(16,4))
      Viewer.seek(1/3)
      if(gap(487)+gap(488)>1e-7||gap(489)<30||gap(490)<30)throw Error("collar halves")
      Viewer.seek(2/3)
      if(gap(489)>1e-7||gap(490)<30)throw Error("collar screws")
      for(const [index,left,right] of [[5,[472,475],[473,476]],[6,[481,479,478],[480,483,482]]]){
        Viewer.open(at(16,index))
        for(const [slot,ids] of [left,right].entries()){
          Viewer.seek((slot+.61)/3)
          const previous=ids.map(id=>mesh(id).quaternion.clone())
          Viewer.seek((slot+.615)/3)
          ids.forEach((id,k)=>{
            const obj=mesh(id)
            const delta=obj.quaternion.clone().multiply(previous[k].invert())
            const axis=new THREE.Vector3(0,0,1).applyQuaternion(obj.userData.q)
            if(new THREE.Vector3(delta.x,delta.y,delta.z).dot(axis)*(slot?-1:1)<=0)throw Error("thread rotation "+id)
          })
        }
      }
      Viewer.open(at(12))
      Viewer.seek(0)
      if(Math.abs(Viewer.poseError()-42)>1e-7)throw Error("cap start")
      const handle = testScene.getObjectByName("TR731-521")
      for (const remove of [false,true]) {
        Viewer.open(remove ? at(9) : at(12))
        if (remove) {
          const part = id => testScene.children.find(o=>o.userData.id===id)
          for (const step of [0,1,2,1,0]) {
            Viewer.seek(step/8)
            if (part(405).visible !== (step<1) || part(406).visible !== (step<2) ||
                handle.visible || [401,403].some(id=>part(id).position.distanceTo(part(id).userData.home)>1e-6))
              throw Error("Pin order "+step)
          }
        }
        for (const side of [-1,1]) {
          const cap = testScene.children.find(o=>o.userData.id===(side<0?403:401))
          const ring = testScene.children.find(o=>o.userData.id===(side<0?404:402))
          const sample = u=>Viewer.seek(((remove?2:0)+(side>0?0:3)+u)/(remove?8:6))
          for (const u of [1,1.5,2,1.5,1]) {
            sample(u)
            const delta=cap.position.z-cap.userData.home.z
            const stroke=42*(remove?u-1:2-u)
            if(!handle.visible || Math.abs(side*delta-stroke)>1e-6 ||
               Math.abs(ring.position.z-ring.userData.home.z-delta)>1e-6 ||
               Math.abs(handle.position.z-side*68.1-delta)>1e-6)
              throw Error("Tool detached from cap "+u)
          }
          sample(.73)
          if(Math.abs(Math.abs(handle.position.z)-(remove?69.1:111.1))>1e-6)
            throw Error("M3 engagement")
          sample(2.99)
          if(handle.visible)throw Error("Tool not removed")
        }
      }
      Viewer.open(at(12,1))
      if(handle.visible)throw Error("Tool still present during pin assembly")
    }""")
    result = page.evaluate("""()=>{
      let maxError=0,count=0,animated=0,points=0;
      if(typeof placements!=="undefined"||names.length!==214||partTypes.length!==659||new Set(rows.map(r=>r[0])).size!==58)throw Error('inventory')
      for(const r of rows){
        if(r.length!==7)throw Error(r[1])
        if(phaseData[r[4]] && sequence(r)?.stages.length!==phaseData[r[4]].length)throw Error('phase sizes '+r[1])
        if(["s","r"].includes(r[4]) && !/Loctite|Sicherungsmutter/.test(r[6]))throw Error('locking '+r[1])
        if(!r[2])continue
        if(expand(r[3]).some(id=>!expand(r[2]).includes(id)))throw Error(r[1])
        const num=Viewer.open(r),n=sequence(r)?.stages.length||num; count++
        function checkElectronics(final) {
          const controller = testScene.getObjectByName('ESC controller')
          const plate = testScene.children.find(o=>o.userData.id===53)
          // Gear-only cutaways remove the frame and its mounting plate together.
          const installed = !!plate?.visible && (r[4] === 'escMount' || +r[0] >= 54)
          if (!!(controller?.parent.visible && controller.visible) !== installed)
            throw Error('ESC visibility: '+r[1])
          const power = testScene.getObjectByName('Power leads')
          if (installed) {
            if (!power.visible || !power.children.every(g => g.visible)) throw Error('Missing leads: '+r[1])
            const [phases, supply] = power.children
            const lift = controller.position.y + 66.7
            if ([supply, phases.children[0]].some(g => Math.abs(g.position.y - lift) > 1e-6))
              throw Error('Detached leads: '+r[1])
          }
          if (final && installed && Math.abs(controller.position.y + 66.7) > 1e-6)
            throw Error('ESC not seated: '+r[1])
        }
        if(r[4]){
          animated++
          for(let k=0;k<n;k++){
            Viewer.seek((k+(r[3]==="433 448" || (r[3]==="144 145 219 220" && k===0) ? .53 : .31))/n)
            checkElectronics(false)
            if(r[4]==='rodCheck'){
              const part=id=>testScene.children.find(o=>o.userData.id===id)
              const rod=part(592), path=rod.geometry.parameters.path
              const guide=path.getPoint((922.442-588.5)/764).applyMatrix4(rod.matrixWorld)
              if(guide.distanceTo(new THREE.Vector3(14,-103.35,588.5))>.12 ||
                 part(590).position.distanceTo(part(590).userData.home)>1e-6)
                throw Error('Tail linkage guide or rear moved '+k)
              if(k===0 && Viewer.poseError()>1e-6)throw Error('Initial rod position')
              if(k===2 && part(171).position.y<-100)throw Error('Stud failed to clear arm')
            }else if(r[4]==='greaseGrip'){
              const demo=testScene.getObjectByName('TR731-520')
              const syringe=demo.getObjectByName('Grease syringe')
              const piston=demo.getObjectByName('Syringe piston')
              const bead=demo.getObjectByName('Grease outlet')
              if(!demo.visible || Viewer.poseError()>1e-6)throw Error('Grip or cap moved')
              if(k===0 && (bead.visible || syringe.position.y<=13.5))throw Error('Syringe approach')
              if(k===1 && (syringe.position.y!==13.5 || piston.position.y>=0 ||
                 bead.visible || el('cut').ariaPressed!=='true'))throw Error('Grease injection')
              if(k===2 && (!bead.visible || bead.position.y>=-13.5))throw Error('Missing overflow')
              if(k===2){
                const chamber=demo.getObjectByName('Grease chamber')
                for(const [name,start,end] of [['Stepped spacer cavity',3.5,5],['Outer radial bearing',5,10]]){
                  const part=chamber.getObjectByName(name)
                  part.geometry.computeBoundingBox()
                  const box=part.geometry.boundingBox
                  if(part.material!==chamber.material || box.max.x>.001 ||
                     box.min.z!==-end || box.max.z!==-start)throw Error('Grease outside '+name)
                }
                const level=()=>chamber.material.uniforms.level.value
                if(level()<1)throw Error('Overflow before bearing filled')
                Viewer.seek(.5)
                const cutPart=id=>testScene.children.find(o=>o.userData.id===id).userData.cap?.visible
                if(!cutPart(379)||cutPart(386))throw Error('Only cut the grip around the intact thrust bearing')
                if(!chamber.visible || level()<=0 || level()>=1 || bead.visible ||
                   testCamera.getWorldDirection(new THREE.Vector3()).x>-.999)
                  throw Error('Bearing section or partial fill')
                Viewer.seek(0)
                if(chamber.visible || bead.visible)throw Error('Grease on replay')
              }
            }else if(r[4]==='gearCheck'){
              Viewer.seek(0)
              const front=testCamera.getWorldDirection(new THREE.Vector3())
              for(const u of [0,.45,1]){
                Viewer.seek(u)
                const dot=front.dot(testCamera.getWorldDirection(new THREE.Vector3()))
                if(Math.abs(dot-(u===0?1:u===1?-1:0))>.001 || Viewer.poseError()>1e-6 ||
                   !document.querySelector('#space .gearWarning'))
                  throw Error('Main gear inspection '+u)
              }
            }else if(r[4]==='inspect'){
              if(Viewer.poseError()>1e-6)throw Error('Factory screws moved')
            }else if(r[4]==="springPreload" || (r[4]==="capOut" && k===0)){
              if(Viewer.poseError()>1e-6 && k<2)throw Error("Premature movement "+r[1])
            }else if(r[4]==="capFit" && k===5){
              if(!testScene.getObjectByName("TR731-521").visible || Viewer.poseError()>1e-6)
                throw Error("Cap moved during release")
            }else if(!(Viewer.poseError()>0.01))throw Error('No motion '+r[1])
            points++
          }
        }
        Viewer.seek(1)
        checkElectronics(true)
        if(r[4]==='rodCheck'){
          const part=id=>testScene.children.find(o=>o.userData.id===id)
          if(Math.abs(part(171).position.x-26.8)>.01 || Math.abs(part(172).position.x-18.5)>.01 ||
             Math.abs(part(589).position.x-part(171).position.x)>1 ||
             testCamera.getWorldDirection(new THREE.Vector3()).y<.98)
            throw Error("Inner tail linkage position")
          Viewer.seek(0)
          maxError=Math.max(maxError,Viewer.poseError())
        }else if(r[4]==='rotationCheck'){
          // The check ends with four tail turns and a partially turned head.
          const part=id=>testScene.children.find(o=>o.userData.id===id);
          const main=part(672), tail=part(662);
          const start=main.userData.home.clone().sub(new THREE.Vector3(20,99,0));
          const expected=start.applyAxisAngle(new THREE.Vector3(0,1,0),-8*Math.PI*22/112);
          if(main.position.distanceTo(expected.add(new THREE.Vector3(20,99,0)))>1e-6 ||
             tail.position.distanceTo(tail.userData.home)>1e-6)throw Error('rotor ratio')
          Viewer.seek(.1)
          if(main.position.x>=20 || tail.position.y>=-73.75)throw Error('rotor direction')
          Viewer.seek(0)
          maxError=Math.max(maxError,Viewer.poseError())
        }else if(r[4]==="springPreload"){
          const part = id=>testScene.children.find(o=>o.userData.id===id)
          const key = testScene.getObjectByName("Hex 2.5")
          // The plate opening and the socket must stay on the same side of
          // the model. The projected key tip must visibly approach the socket.
          for (const u of [0,.95,1.42,1.63,2.4]){
            Viewer.seek(u/3)
            const toward = testCamera.getWorldDirection(new THREE.Vector3())
            if(toward.x>-.65 || toward.z>-.35)throw Error("Preload camera "+u)
            if(u===1.42 || u===1.63){
              const socket=part(11).position.clone().project(testCamera)
              const tip=key.position.clone().project(testCamera)
              if(Math.abs(socket.x)>.2 || Math.abs(socket.y)>.2 ||
                 tip.x-socket.x<.12 || tip.x>1)throw Error("Hidden socket "+u)
            }
          }
          for (const n of [4,3,2,1,0]){
            Viewer.seek((2.03+.94*n/4)/3)
            if(part(159).visible || !part(9).userData.cap.visible ||
               Math.abs(key.rotation.x+2*Math.PI*n)>1e-6 ||
               Math.abs(part(11).position.x-23.5+.7*n)>1e-6 ||
               Math.abs(part(10).scale.y*11-11+.7*n)>1e-6)throw Error("Preload "+n)
          }
          Viewer.seek(0)
          if(!part(159).visible || key.visible)throw Error("Frame overview")
        }else if(r[1]==='Endkappe vorbereiten' || r[4]==='capOut'){
          // Staged outside the forks, inserted in the very next view.
          if(Math.abs(Viewer.poseError()-42)>1e-7)throw Error('cap staging')
        }else maxError=Math.max(maxError,Viewer.poseError())
      }
      return {count,animated,points,maxError}
    }""")
    print(result, flush=True)
    assert result["maxError"] < 1e-7
    for width, height in [(1440, 900), (1280, 720), (390, 844), (375, 667), (320, 640)]:
        page.set_viewport_size({"width": width, "height": height})
        for addr in [
            "1", "6", "9",
            "9-2",
            "10-2",
            "20-2",
            "10", "11-3", "11-4", "12-2", "15", "16", "16-3", "16-5", "16-6", "16-7", "49", "21-2", "22",
            "11-2",
            "14",
            "37-3",
            "52", "53-3",
            "26-2",
            "54",
        ]:
            page.evaluate("a=>location.hash=a", addr)
            page.wait_for_function("a=>address(p,j)==='#'+a", arg=addr)
            page.evaluate(
                "()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))"
            )
            assert page.evaluate(
                "document.documentElement.scrollWidth<=innerWidth+1"
            ), (width, addr)
            if height >= 720:
                assert page.evaluate(
                    "$('.actions').getBoundingClientRect().bottom<=innerHeight+1"
                ), (width, addr)
    page.evaluate("location.hash='59-model'")
    page.wait_for_function("cad&&p===59")
    assert page.evaluate("Viewer.stats()[0]===659")
    page.set_viewport_size({"width":390,"height":844})
    page.route("**/elite.tron3d.js*",lambda r:r.abort())
    page.reload(wait_until="domcontentloaded")
    page.wait_for_selector("#retry")
    assert page.evaluate("err && !el('drawing') && el('spinner').hidden")
    page.click("#classic")
    page.click("#model")
    page.wait_for_selector("#retry")
    # Check that a corrupted container cannot initialise a fresh viewer.
    if page.url.startswith("file:"):
        page.unroute("**/elite.tron3d.js*")
        data = bytearray(Path("elite/elite.tron3d.js").read_bytes())
        data[128] = ord("A") if data[128] != ord("A") else ord("B")
        page.route("**/elite.tron3d.js*", lambda r: r.fulfill(
            body=bytes(data), content_type="application/javascript"))
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector("#retry")
        assert page.evaluate("err && preparing && !ready && !cad && !el('drawing')")
        assert page.locator("#space canvas").count() == 0
    assert not errors, errors
