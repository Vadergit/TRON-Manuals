"""Use the live page data and the Tron380_images.py renders to print A4 books."""

import os, json
from pathlib import Path
from playwright.sync_api import sync_playwright
import pymupdf

work = Path("tmp/pdfs")
out = Path("output/pdf")
out.mkdir(parents=True, exist_ok=True)


def labels(i):
    if i in (13,14,16,22,24,25,26,30,31,36,38,41,47,52,53,54):return ""
    marks = json.loads((work / f"{i}.json").read_text())
    assert all(0 < m["x"] < 1 and 0 < m["y"] < 1 for m in marks), i
    drawing = '<svg viewBox="0 0 1680 980">'
    for top in (True, False):
        row = sorted(
            [m for m in marks if (m["y"] < (0.67 if i == 52 else 0.5)) == top],
            key=lambda m: m["x"],
        )
        for j, m in enumerate(row):
            x, y = 1680 * m["x"], 980 * m["y"]
            u = 0.38 * x + 0.62 * 1680 * (j + 0.5) / len(row)
            v = 53 if top else 927
            drawing += f'<path d="M{u} {v} L{x} {y}" stroke="white" stroke-width="7"/><path d="M{u} {v} L{x} {y}" stroke="#cf4a14" stroke-width="3"/><circle cx="{x}" cy="{y}" r="7" fill="#d84d17" stroke="white" stroke-width="2"/><circle cx="{u}" cy="{v}" r="29" stroke="white" stroke-width="4" fill="#df4e17"/><text x="{u}" y="{v + 11}">{m["index"]}</text>'
    return drawing + "</svg>"


def book(b, lang):
    page = b.new_page(reduced_motion="reduce")
    page.add_init_script("localStorage.setItem('Tron380Manual',JSON.stringify({auto:false,autoChosen:true}))")
    page.goto(Path("Tron380/index.html").resolve().as_uri() + f"?lang={lang}#2")

    cover_logo = page.evaluate('coverWordmark("../../elite/intro/wordmark.png")')

    def l(s):
        return page.evaluate("s => L(s)", s)

    content = page.evaluate("""()=>{
    const all=pages.slice(1).map(k=>{
        p=k.number;row=[,,,,,L(k.copy),L("Ab 14 Jahren|Ages 14+|14岁以上")];
        let reading="";
        if([2,3,4,6,7,8].includes(p))reading=guidePage();
        if(p===5)reading=toolsGuide();
        if(p===6){
            const box=document.createElement("section");box.className="electronics";box.innerHTML=reading;
            for(const card of Array.from(box.children)){
                const item=document.createElement("article");item.innerHTML=card.innerHTML;card.replaceWith(item);
            }
            reading=box.outerHTML;
        }
        if(p===60)reading=calculator();
        const groups=k.phases.map(g=>workshopRow(p,phaseIds(g)));
        const notes=byType(k.number===1?[]:indexIds(k)).filter(t=>conflicts[t]).map(t=>part(t)+' · '+decimal(conflicts[t]));
        const belt=[51,52].includes(p)?beltDiagram(p,p===52?7:2):"";
        return {belt,title:L(k.title),copy:L(k.copy),chapter:L(chapter(p)[2]),reading,groups,notes};
    });
    el('intro').innerHTML=calculator();updateRPM(true);all[59].reading=el('intro').innerHTML;
    return {all,chapters:chapters.map(([a,b,n])=>[a,b,L(n)]),warning:L(draft),
      checks:Maintenance.data.map((r,i)=>[Maintenance.timing(i),r[2],...Maintenance.fields(i)]),
      pre:flightChecks.map(a=>a.map(x=>tr(x))),rows:[...Object.keys(rings).map(Number),50,109,110].map(t=>[part(t),measure(t),partTypes.filter(x=>x===t).length,[...new Set(instances.filter(i=>partTypes[i]===t).flatMap(references))].sort((a,b)=>a-b).join(', '),decimal(conflicts[t]||'')])}
    }""")
    seq = []
    toc = []

    def add(ch, title, body, style=""):
        n = len(seq) + 1
        if not toc or toc[-2][1] != ch:
            toc.append([1, ch, n])
        toc.append([2, f"{n:02d}  {title}", n])
        seq.append(
            f"""<article class="page {style}"><header><img src="../../logo.png"><b>TRON 3.8</b><span>{ch}</span></header><h1>{cover_logo if style == 'cover' else title}</h1>{body}<footer><div>{content["warning"]}</div><b>TRON 3.8 &nbsp; · &nbsp; {lang.upper()} &nbsp; / &nbsp; {n:02d}</b></footer></article>"""
        )

    for i, k in enumerate(content["all"], 1):
        title = k["title"]
        ch = k["chapter"]
        lead = f'<p class="lead">{k["copy"]}</p>'
        if i == 1:
            idx = "".join(
                f"<p><b>{str(a) + '–' + str(z) if a != z else a}</b>{name}</p>"
                for a, z, name in content["chapters"]
            )
            add(
                ch,
                title,
                "<small>"
                + l("Montage und Wartung|Assembly and maintenance|组装与维护")
                + '</small><img src="../../Tron380/preview.png">'
                + lead
                + '<div class="index">'
                + idx
                + '</div><p class="note">'
                + l(
                    "61–72 · Vorflugcheck und Wartung &nbsp; / &nbsp; 73–74 · CAD-Massliste|61–72 · Preflight and service &nbsp; / &nbsp; 73–74 · CAD dimensions|61–72 · 飞行前检查和维护 &nbsp; / &nbsp; 73–74 · CAD尺寸表"
                )
                + "</p>",
                "cover",
            )
        elif i == 40:
            note = l(
                "Die folgenden Abbildungen zeigen Mini. Bei Micro den X15-Hebel und dessen Anschluss auslassen. Die Micro-Anlenkung am Kit bestätigen. Nur den gewählten Servo am FBL anschliessen.|The following figures show Mini. For Micro omit the X15 horn and connection. Confirm Micro linkage on the kit. Connect only the selected servo to the FBL unit.|后续示意为 Mini。使用 Micro 时跳过 X15 舵臂和连接。核实 Micro 连杆。仅将所选尾舵机接入飞控。"
            )
            inside = l(
                "Innen · 2 Klemmplatten|Inside · 2 backing plates|内侧 · 2 块夹板"
            )
            outside = l(
                "Aussen · 4 Scheiben und Schrauben|Outside · 4 washers and screws|外侧 · 4 套垫圈和螺钉"
            )
            note = (
                l(
                    "Klemmung und Schrauben schematisch. Lochversatz bei Micro im CAD ca. 0,4 mm. Schraubenlänge und Sicherung prüfen. |Illustrative fastening. Micro hole offset in CAD approx. 0.4 mm. Check screw length and locking. |夹紧件为示意。Micro 模型孔位偏差约 0.4 mm。核实螺钉长度和防松方式。"
                )
                + note
            )
            either = l("oder|or|或")
            add(
                ch,
                title,
                lead
                + f'<div class="alternatives"><h3>A · Mini &nbsp; / &nbsp; KST X15 · 15 mm &nbsp; / &nbsp; #84 + #85</h3><div class="servoPair"><img src="40-0.png"><img src="40-out-0.png"></div><div class="servoPair"><span>{inside}</span><span>{outside}</span></div><b>{either}</b><h3>B · Micro &nbsp; / &nbsp; SV12-12 · 12 mm &nbsp; / &nbsp; #173 + #174</h3><div class="servoPair"><img src="40-1.png"><img src="40-out-1.png"></div><div class="servoPair"><span>{inside}</span><span>{outside}</span></div></div><p class="note">{note}</p>',
            )
        elif k["reading"]:
            text = (
                k["reading"]
                .replace('src="../elite/', 'src="../../elite/')
                .replace('src="motor3220.png"', 'src="../../Tron380/motor3220.png"')
                .replace('src="bay.png"', 'src="../../Tron380/bay.png"')
                .replace('src="preview.png"', 'src="../../Tron380/preview.png"')
            )
            add(
                ch,
                title,
                ("" if i in (2, 4) else lead)
                + '<div class="reading">'
                + text
                + "</div>",
            )
        else:
            image = f'<div class="figure"><img src="{i}-0.png">{labels(i)}</div>'
            rows = "".join(
                f'<div class="row"><b>{n}</b><span>{s}</span></div>'
                for n, s in enumerate(k["groups"], 1)
            )
            notice = l("CAD-Name prüfen|Verify CAD label|请核对模型名称")
            note = (
                f'<p class="problem">{notice} · ' + ", ".join(k["notes"]) + "</p>"
                if k["notes"]
                else ""
            )
            text = l(
                "Bewegungen schematisch. Mengen nur für diese Ansicht.|Illustrative motion. Counts for this view only.|动作示意，数量仅限本视图。"
            )
            if any('class="lock"' in a or " *" in a for a in k["groups"]):
                text = l(
                    "* Gespiegelt oder ergänzt. Masse am Kit prüfen. Loctite 243 nur an Metallgewinden.|* Mirrored or added. Check sizes on kit. Loctite 243 on metal threads only.|* 镜像或补绘。核对尺寸。Loctite 243 仅用于金属螺纹。"
                )
            detail = {
                25: "2K-Epoxidharz · Schnitt|Two-part epoxy · section|双组分环氧胶 · 剖面",
                26: "Seitlicher Clip|Side clip|侧向卡扣",
                53: "Regler befestigen|Secure the ESC|固定电调|Fissare il regolatore|Fixer le contrôleur",
                54: "Schlaufe und Kabelbinder|Loop and cable tie|线环与扎带",
                55: "Führungsöse|Guide eye|导向孔",
            }.get(i, "Einbaulage|Installed view|安装位置")
            if i in (10, 19, 32):
                detail = "Schnittansicht|Section view|剖视图"
            if i==24:
                detail="Blick von hinten|Rear view|后视图"
            body = f'''{lead}{image}<div class="lower"><div><h3>{l("Montagephasen|Assembly stages|装配步骤")}</h3>{rows}{note}</div><div class="fitted"><h3>{l(detail)}</h3><img src="{i}-1.png">{k["belt"]}<p>{text}</p></div></div>'''
            if len(k["groups"]) >= 8:
                cut = (len(k["groups"]) + 1) // 2
                col = rows.split('<div class="row">')[1:]

                def column(a):
                    return (
                        "<div>" + "".join('<div class="row">' + v for v in a) + "</div>"
                    )

                body = f'''{lead}<section class="spread">{image}<div class="fitted"><h3>{l(detail)}</h3><img src="{i}-1.png">{k["belt"]}<p>{text}</p></div></section><h3>{l("Montagephasen|Assembly stages|装配步骤")}</h3><section class="paired">{column(col[:cut])}{column(col[cut:])}</section>{note}'''
            def panels(steps,cols,height):
                pictures="".join(f'<div style="position:relative;overflow:hidden;border-radius:2mm;background:#f6f8fa"><img style="display:block;object-fit:contain;width:100%;height:{height}mm" src="{lang}-{i}-{j}.png"><b style="position:absolute;left:1mm;top:1mm;color:#dc4d12">{k}</b></div>' for j,k in enumerate(steps))
                return f'<div style="display:grid;grid-template-columns:repeat({cols},1fr);gap:3mm;margin-bottom:2mm">{pictures}</div>'
            if i==12:
                body=body.replace('<img src="12-1.png">',f'<img src="{lang}-12-0.png"><img src="{lang}-12-1.png">')
            if i in (14,16):
                body=body.replace(image,panels([1,2,3,4,5,6],3,36))
            if i==21:
                body=body.replace(image,f'<div class="figure"><img src="{lang}-21-detail-0.png"><b>'+l("Optional · Explosionsansicht|Optional · Exploded view|选看 · 爆炸图")+'</b></div>')
            if i==15:
                warning=l("Achtung! Nur mit zwei Fingern leicht anziehen!|Caution! Tighten lightly with two fingers only!|注意！仅用两指轻轻拧紧！|Attenzione! Serrare leggermente con due dita!|Attention ! Serrer légèrement avec deux doigts seulement !")
                body=body.replace(lead,lead+f'<div style="background:#ad2115;color:white;padding:2mm;text-align:center;font-weight:bold">{warning}</div>').replace('<img src="15-1.png">',panels([8,9],2,28))
            if i==22:
                body=body.replace(image,panels([1,"2a","2b",3,4,5,6,7,8,9],3,19))
            if i==25:
                body=body.replace(image,panels([2,3,4,5],2,39)).replace('<img src="25-1.png">',f'<img src="{lang}-25-2.png">')
            if i==33:
                body=body.replace('<img src="33-1.png">',panels([5,7],2,29))
            if i==24:
                body=body.replace(image,panels(["1a","1b",2,3,4,5,6,7,"8a","8b",9,10],3,18)).replace('src="24-1.png"',f'src="{lang}-24-rear.png"')
            if i==26:
                body=body.replace(image,panels([4,5,9,10],2,34)).replace('<img src="26-1.png">','<img src="de-26-4.png"><img src="26-1.png">')
            if i==31:
                body=body.replace(image,panels([1,2,3,4],2,48))
            if i==37:
                body=body.replace(image,panels([2,4],2,56)).replace('<img src="37-1.png">',f'<img src="{lang}-37-2.png">')
            if i==38:
                body=body.replace(image,panels([4,7],2,52)).replace('<img src="38-1.png">','<img src="de-38-2.png"><img src="38-1.png">')
            if i==41:
                body=body.replace(image,panels([1,2,3,5],2,47)).replace('<img src="41-1.png">',f'<b>Micro *</b><img src="{lang}-41-micro.png">')
            if i in (42,45):
                body=body.replace(image,panels([2,5,6,"7a","7b",8] if i==42 else [2,3,10,11,"12a","12b"],3,32))
            if i==47:
                body=body.replace(image,panels([1,3,4,5,6,7],2,32)).replace('<img src="47-1.png">',f'<img src="{lang}-47-6.png"><img src="{lang}-47-7.png">')
            if i==51:
                body=body.replace(image,panels([1,2,3,4],2,50))
            if i==52:
                body=body.replace(image,panels([1,2,3,4,5,6],3,31))
            if i==30:
                body=body.replace(image,panels([1,2],2,62))
            if i==13:
                body=body.replace(image,panels(["2×"],1,87))
            if i==54:
                body=body.replace(image,f'<div class="figure"><img src="{lang}-54-0.png"></div>')
                body=body.replace('<img src="54-1.png">','<img src="54-1.png"><p>Rotorflight · S1 / S2 / S3 / TAIL / ESC</p><p>'+l('Zuordnung im FBL prüfen. Sieben Profile im interaktiven Manual.|Verify channels in your FBL. Seven profiles in the interactive manual.|请在飞控中核实通道。交互手册含七种配置。')+'</p>')
            if i==36:
                body=body.replace(image,panels([1,2,3,4,5,6],3,37))
            if i==56:
                body=body.replace(image,panels([1,2,3],3,39)).replace('<img src="56-1.png">',f'<img src="{lang}-56-2.png">')
            if i==55:
                body=body.replace(image,panels([1,2,3,4],2,46)).replace(l("Montagephasen|Assembly stages|装配步骤"),l("Prüfpunkte|Checks|检查项目"))
                body=body.replace('<img src="55-1.png"><p>'+text+'</p>', '<img src="55-1.png"><p>'+l("Die Stange muss in der Öse frei gleiten. Der seitliche Schlitz muss frei bleiben.|The rod must slide freely inside the eye, clear of the side slot.|推杆应在导向孔内自由滑动，不能卡在侧开口。")+'</p>')
            if i in (6, 54, 55):
                body += (
                    '<p class="note">'
                    + l(
                        "Beispiel Mini · Bei Micro die Alternative auf Seite 40 beachten.|Mini example · See page 40 for the Micro alternative.|Mini 示例 · Micro 方案见第40页。"
                    )
                    + "</p>"
                )
            add(ch, title, body, "compact" if len(k["groups"]) >= 6 else "")
    service = l("Wartung|Maintenance|维护")
    checks = "".join(
        f'<div class="check"><h2>{a}</h2><p>{d}</p></div>' for a, d in content["pre"]
    )
    add(
        service,
        l("Vorflugcheck|Preflight|飞行前检查"),
        '<p class="lead">'
        + l(
            "Alle offenen Punkte vor dem Flug klären. Bei Schäden oder unklarer Funktion nicht fliegen.|Resolve open issues before flight. Do not fly if damaged or unsure.|起飞前确认全部疑点。损坏或功能不明时不得飞行。"
        )
        + "</p>"
        + checks
        + '<img style="width:105mm;align-self:center" src="../../Tron380/preview.png">',
    )
    for i in range(0, len(content["checks"]), 4):
        lead = l(
            "Antrieb stromlos machen. Intervalle vom Elite als Entwurf. Bei Auffälligkeiten früher prüfen.|Disconnect drive power. Provisional Elite intervals. Check sooner if abnormal.|断开动力。暂用Elite周期。有异常应提前检查。"
        )
        body = "".join(
            f'<div class="check"><div class="line"><h2>{name}</h2><small>{period} · {ref:02d}</small></div><p>{how}</p><p>{what}</p></div>'
            for period, ref, name, how, what in content["checks"][i : i + 4]
        )
        add(
            service,
            l("Nachflugkontrolle|Post-flight checks|飞行后检查") + f"  /  {i // 4 + 1}",
            f'<p class="lead">{lead}</p>' + body,
        )
    for j in range(2):
        title = l(
            "Lager, Scheiben und Hülsen|Bearings, shims and sleeves|轴承、垫片与隔套"
        )
        lead = l(
            "Innen-Ø × Aussen-Ø × Breite in mm. Anzahl im STEP, kein Einkaufszettel. HF1216 mit Ø 12 mm Laufhülse. Bei Profilen gilt die maximale Höhe. Abweichende Namen vor Montage klären.|Bore × OD × width in mm. Counts in STEP, not order quantities. HF1216 uses a 12 mm sleeve. Profile heights are maxima. Verify discrepancies before assembly.|内径 × 外径 × 宽度（毫米）。数量仅为模型统计。HF1216配12毫米套筒。异形件按最大高度。确认标注差异。"
        )
        heads = l(
            "Bauteil,CAD · mm,×,Seiten,CAD-Name|Part,CAD · mm,×,Pages,CAD label|零件,CAD · mm,×,页,模型名称"
        )
        table = (
            "<table><tr>"
            + "".join("<th>" + h + "</th>" for h in heads.split(","))
            + "</tr>"
        )
        for r in content["rows"][j * 18 : (j + 1) * 18]:
            table += "<tr>" + "".join("<td>" + str(a) + "</td>" for a in r) + "</tr>"
        add(
            "CAD",
            title + f"  /  {j + 1}",
            f'<p class="lead">{lead}</p>' + table + "</table>",
        )
    src = work / "book.html"
    src.write_text(
        f'<html lang="{lang}"><meta charset="utf-8"><link rel="stylesheet" href="../../tools/Tron380_print.css"><body>'
        + "".join(seq)
        + "</body></html>"
    )
    page.goto(src.resolve().as_uri())
    page.evaluate("document.fonts.ready")
    assert page.evaluate("Array.from(document.images).every(im=>im.naturalWidth>0)")
    problems = page.evaluate(
        """()=>Array.from(document.querySelectorAll('article.page')).flatMap((a,i)=>{let bottom=a.querySelector('footer').getBoundingClientRect().top,max=a.querySelector('footer').previousElementSibling.getBoundingClientRect().bottom;return max>bottom-4?[[i+1,Math.round(max-bottom)]]:[]})"""
    )
    print(lang, problems, flush=True)
    assert not problems, problems
    data = page.pdf(prefer_css_page_size=True, print_background=True)
    book = pymupdf.open(stream=data, filetype="pdf")
    print(len(book), flush=True)
    assert len(book) == len(seq) == 63 + (len(content["checks"])+3)//4
    book.set_toc(toc)
    book.set_metadata({"title": f"TRON 3.8 · {lang.upper()} · CAD 0.1"})
    book.save(out / f"TRON-3.8-Classic-{lang}.pdf", garbage=3, deflate=True)
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chrome"))
    for lang in ["de", "en", "zh", "fr", "it"]:
        book(browser, lang)
    browser.close()
