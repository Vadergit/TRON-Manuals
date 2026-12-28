"""Run with Playwright, Chromium and PyMuPDF. No production data or external writes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import pymupdf
import os
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.environ.get('BROWSER_CHANNEL', 'chromium'))
    page = browser.new_page(reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(8000)
    page.goto(Path('index.html').resolve().as_uri()+'#H-5')
    page.click('.task:nth-of-type(2)')
    canvas = page.locator('.space canvas')
    assert canvas.is_visible()
    start = canvas.screenshot()
    page.evaluate('seekMovie(1)')
    assert start != canvas.screenshot()
    page.click('.move .primary')
    assert page.url.endswith('#H-5-3')
    page.click('.move .direct')
    page.wait_for_function('idx===5')
    page.reload()
    page.wait_for_function('done.includes(4) && idx===5')
    for term, title in [('Hekrotor','Heckgehäuse sichern'),('Mitnehmer','Mitnehmer prüfen')]:
        page.click('.search')
        page.fill('dialog input',term)
        page.press('dialog input','Enter')
        page.wait_for_function('title=>s.title===title',arg=title)
    page.click('.maint')
    page.click('.counter div button')
    page.fill('dialog input','300')
    page.click('form button')
    assert page.locator('.due').count()==2
    page.click('.record')
    page.fill('dialog input','Testeintrag')
    page.click('form button')
    page.reload()
    page.wait_for_selector('.history b')
    assert page.locator('.due').count()==1
    for width in [1440,390,320,1024]:
        page.set_viewport_size({'width':width,'height':820})
        for code in ['H','N']:
            page.evaluate("code=>go(0,code)",code)
            page.wait_for_function("code=>m===code && idx===0 && !inService",arg=code)
            result=page.evaluate("""async()=>{
              let issues=[], guides=0, scenes=0;
              for(let i=0;i<steps.length;i++){
                idx=i;s=steps[i];focusPanel=0;openC=s.c;render()
                await document.querySelector('main .stage img').decode()
                if(cues.length)guides++
                scenes+=cues.length
                for(let k=0;k<cues.length;k++){
                    selectCue(k,false)
                    if(!guided||!document.querySelector('.space canvas'))issues.push('3D '+i)
                    Mechanics.seek(.6)
                }
                if(document.documentElement.scrollWidth>innerWidth+1)issues.push('width '+i)
                if(document.querySelectorAll('.partrow .store').length!==ids().length)issues.push('links '+i)
                if(cues.length)setGuide(false)
                if(cuts().length)panel(1)
                if(!document.querySelector('.stage').offsetHeight)issues.push('stage '+i)
              }
              return {issues,guides,scenes}
            }""")
            print(width,code,result,flush=True)
            assert not result['issues']
    assert not errors, errors
for name in ['NiTron','Heritage']:
    paper=pymupdf.open(name+'-Print.pdf')
    source=pymupdf.open(name+'.pdf')
    assert len(paper)==len(source)+1
    assert 'Prüfprotokoll' in paper[-1].get_text()
    assert all(paper[i].get_images() for i in range(8,len(source)) if source[i].get_images())
