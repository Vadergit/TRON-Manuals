import pymupdf as f,re
for n,pages in [('Heritage',[10,11,12,23,38])]:
 d=f.open(n+'.pdf')
 for i in pages:
  p=d[i-1];p.clean_contents();b=p.read_contents()
  d.update_stream(p.get_contents()[0],b'\n'.join(b'q '+x+b' Q' for x in re.findall(rb'([0-9. -]+ cm\s*/Im\d+ Do)',b)))
  p.get_pixmap(matrix=f.Matrix(3,3),clip=f.Rect(36,97,559,806)).save('assets/diagram'+n[0]+str(i)+'.png')
  p.get_pixmap(clip=f.Rect(36,97,559,806)).save('/tmp/clean'+n[0]+str(i)+'.png')
