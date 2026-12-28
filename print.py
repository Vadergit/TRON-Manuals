from PIL import Image
import io
import pymupdf as f,re
for n,start in [('Heritage',9),('NiTron',12)]:
 s=open('steps.js').read().split('steps'+n[0])[1].split(chr(96))[1]
 src=f.open(n+'.pdf');out=f.open();rows={};toc=[];j=0
 for line in s.strip().splitlines():
  if line.startswith('#'): chapter=line[1:];continue
  j+=1;ref,title,tool,lock,*a=line.split('|');num=int(ref.split(':')[0]);rows.setdefault(num,[]).append((j,chapter,title,tool,lock,a))
 brand='NiTron 50'+(' Heritage    /    v1.0.1' if start==9 else '    /    v1.0.6')
 def label(x,y,t,size=10,b=False,color=(.09,.11,.14)):
  font='hebo' if b else 'helv'
  p.insert_text((x,y),t,fontsize=min(size,(554-x)/max(f.get_text_length(t,fontname=font,fontsize=1),.1)),fontname=font,color=color)
 orange=(.88,.27,.02)
 for i in range(1,len(src)+1):
  p=out.new_page(width=595,height=842)
  label(28,29,'TRON    /    '+brand,11,True);label(453,29,'MONTAGE     /     %02d'%i,10,True)
  p.draw_line((28,39),(565,39),color=orange,width=1.7)
  if i==1:
   label(28,116,'Montagehandbuch',34,True);label(29,151,brand,18)
   buf=io.BytesIO();Image.open("assets/"+n[0]+".webp").save(buf,"PNG");p.insert_image(f.Rect(28,181,565,414),stream=buf.getvalue())
   label(28,465,'Vor dem ersten Schritt',17,True)
   for k,t in enumerate(['Sicherheit auf Seite 3 und die Hinweise zur Ausrüstung vollständig lesen.','Prüfe Modell und Version. Die Seitenzahlen entsprechen dem englischen Original.','Hake erledigte Schritte oben auf der jeweiligen Seite ab. Wähle bei Varianten nur die passende.','Die deutschen Kurztexte ergänzen die englischen Originalzeichnungen.','* Schlüsselweiten sind Schätzwerte. Vor Gebrauch am Schraubenkopf prüfen.','Bei widersprüchlichen Angaben vor der Montage TRON kontaktieren.','Testfassung für die Konzeptprüfung. Keine technische Freigabe.']):
    label(28,504+k*28,t,11)
   label(28,768,'tronhelicopters.com/downloads/     ·     support@tronhelicopters.com',11,True)
   toc.append([1,'Montagehandbuch',1])
  elif i==2:
   label(28,76,'Inhalt',23,True);label(303,76,'Wartung und Prüfprotokoll   /   S. '+str(len(src)+1),11,True,orange);toc.append([1,'Inhalt',2])
   a=[(3,'Sicherheit und Vorbereitung')]+[(k,' / '.join(r[2] for r in v)) for k,v in rows.items()]
   for k,(number,title) in enumerate(a):
    x=28+273*(k//30);y=114+22*(k%30);label(x,y,str(number),10,True,orange)
    label(x+24,y,title,min(10,233/f.get_text_length(title,fontsize=1)))
  elif i<start:
   p.show_pdf_page(f.Rect(19,48,576,809),src,i-1,clip=f.Rect(32,90,564,810))
   if i==3:toc.append([1,'Vorbereitung',3])
  else:
   r=rows[i];chapter=r[0][1]
   if i==start or chapter!=rows[i-1][0][1]:toc.append([1,chapter,i])
   label(28,56,chapter.upper(),9,True,orange)
   for l,(j,c,title,tool,lock,actions) in enumerate(r):
    y=77+17*l;p.draw_rect(f.Rect(29,y-10,39,y),width=.7);label(47,y,'%02d   %s'%(j,title),13,True)
    toc.append([2,title,i])
   y=89+17*(len(r)-1)
   p.show_pdf_page(f.Rect(25,y,570,751),src,i-1,clip=f.Rect(35,101,561,807))
   p.draw_line((28,761),(565,761),color=(.75,)*3)
   ts=list(dict.fromkeys(('Innensechskant '+t.replace(',',' / ').replace('.',',')+' mm *' if re.fullmatch('[0-9.,]+',t) else t) for _,_,_,t,_,_ in r))
   label(28,778,'Werkzeug   /   '+'  ·  '.join(ts),10,True)
   locks=list(dict.fromkeys(u for _,_,_,_,u,_ in r if u!='-'))
   warning=next((u[1:] for u in locks if u.startswith('!')),None)
   label(28,796,('STOPP    '+warning if warning else ((('Sicherung   /   ' if i==64 else 'Loctite 243   /   '))+'  ·  '.join(locks) if locks else r[0][5][0])),10,False,orange if warning else (.09,.11,.14))
  label(28,823,'TESTFASSUNG     /     Originalangaben prüfen     ·     * Schlüsselweite am Schraubenkopf bestätigen',8)
 p=out.new_page(width=595,height=842)
 toc.append([1,'Wartungsplan und Prüfprotokoll',len(out)])
 label(28,29,'TRON    /    '+brand,11,True);label(453,29,'WARTUNG     /     %02d'%len(out),10,True)
 p.draw_line((28,39),(565,39),color=orange,width=1.7)
 label(28,83,'Wartung und Prüfprotokoll',24,True)
 label(28,111,'Die Intervalle sind Beispiele für den Test. TRON gibt dafür keine festen Flugzahlen vor.',11,True,orange)
 label(28,131,'Bei einem Absturz oder Auffälligkeiten sofort prüfen. Bei unklarem Befund nicht weiterfliegen.',10)
 label(28,149,'Motor abstellen, abkühlen lassen, Stromversorgung trennen und Modell gegen Anlaufen sichern.',10)
 for k,(title,num,txt,txt2) in enumerate([
 ('Blatthalterlager   /   Beispiel alle 100 Flüge',10 if start==9 else 12,'Beide Blatthalter vorsichtig bewegen. Auf Rasten, Rauheit, Spiel und Beschädigungen achten.','Bei fachgerechter Demontage Käfig, Laufbahnen, Schmierstellen und Scheibenfolge prüfen.'),
 ('Hauptwellenlager   /   Beispiel alle 300 Flüge',38 if start==9 else 30,'Lagerrohr und Welle auf Schäden und lose Befestigungen prüfen. Welle von Hand bewegen.','Ungewöhnliche Geräusche, Widerstand oder Spiel vor dem nächsten Flug fachgerecht klären.'),
 ('Vor jedem Flug',len(src),'Blätter, Kugelpfannen, Gestänge, Stromversorgung, FBL und Haube nach Original prüfen.','Regelmässig Schrauben, Schalldämpfer, Filter und Dämpfer kontrollieren. Verschleissteile prüfen.')]):
  y=192+k*91
  label(28,y,title,13,True); label(497,y,'S. '+str(num),11,True,orange)
  label(28,y+23,txt,10); label(28,y+40,txt2,10)
 label(28,476,'Prüfprotokoll',17,True)
 for x,txt in zip([30,112,174,442],['Datum','Flüge','Bauteil und Befund','Nächste Prüfung']):
  label(x,505,txt,10,True)
 for k in range(8):
  y=516+k*37;p.draw_line((28,y),(565,y),color=(.76,)*3)
 label(28,817,'TESTFASSUNG     /     Keine technische Freigabe',8)
 out.set_toc(toc);out.save(n+'-Print.pdf',garbage=3,deflate=True)
 for i in [1,2,start,start+1,len(out)]:
  out[i-1].get_pixmap(matrix=f.Matrix(.75,.75)).save('/tmp/'+n+'print'+str(i)+'.png')
