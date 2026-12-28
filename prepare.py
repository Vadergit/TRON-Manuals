import pymupdf as f,re,json,os
from PIL import Image
os.makedirs('assets',exist_ok=True)
def render(p,name,box,s):
 pix=p.get_pixmap(matrix=f.Matrix(s,s),clip=f.Rect(box))
 Image.frombytes("RGB",(pix.width,pix.height),pix.samples).save("assets/"+name+".webp",quality=91)
for n,k in [('Heritage',9),('NiTron',12)]:
 d=f.open(n+'.pdf');m=n[0]
 render(d[3],m,(42,245,558,407) if m=='H' else (52,176,549,377),1.6)
 if m=='H':
  p=d[8];p.clean_contents();b=p.read_contents()
  d.update_stream(p.get_contents()[0],b'\n'.join(b'q '+x+b' Q' for x in re.findall(rb'([^\n]+ cm\s*/Im\d+ Do)',b)))
  for i,y in enumerate([288,521]):render(p,str(i),(90,y,524,y+209),5)
  d=f.open(n+'.pdf')
 data={}
 for p in d:
  i=p.number+1;t=p.get_text().replace('ﬁ','fi').replace('ﬂ','fl')
  data[i]=[list(dict.fromkeys(re.findall(r'TR\d{3}-\d{3}',t))),' '.join(t.split())]
  if i>=k or 3<=i<k:render(p,m+str(i),(36,97 if i>=k else 90,559,806),3)
 open('assets/'+m+'.js','w').write('const '+m+'='+json.dumps(data)+';')
