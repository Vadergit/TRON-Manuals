import pymupdf as f,re,json
loc={}
for n,k in [('Heritage',9),('NiTron',12)]:
 d=f.open(n+'.pdf')
 for p in list(d)[k-1:]:
  loc[n[0]+str(p.number+1)]={a:[[round(b.x0-36),round(b.y0-97),round(b.width),round(b.height)] for b in p.search_for(a)] for a in set(re.findall(r'TR\d{3}-\d{3}',p.get_text()))}
open('assets/locations.js','w').write('const locations='+json.dumps(loc))
