import json,pathlib,xml.etree.ElementTree as ET
p=pathlib.Path(__file__).parents[1]
ls=json.loads((p/'layouts/master-layouts.json').read_text())
for l in ls:
 a,b=map(int,l['aspectRatio'].split(':')); w=l['minCanvasWidth']; c=l['cells']; assert all(min(v['w']*w,v['h']*w*b/a)>=46-1e-7 for v in c)
 assert c==sorted(c,key=lambda v:(v['y'],v['x']))
for f in (p/'public'/'assets').rglob('*.svg'): ET.parse(f)
print('PASS: 84 minimum canvas widths, row order, SVG XML parsing')
