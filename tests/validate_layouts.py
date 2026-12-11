import json, pathlib
ls=json.loads((pathlib.Path(__file__).parents[1]/'layouts/master-layouts.json').read_text()); assert len(ls)==84
assert {(l['aspectRatio'],l['boxCount']) for l in ls}=={(r,n) for r in ['1:1','4:3','3:4','16:9'] for n in range(5,26)}
for l in ls:
 c=l['cells']; assert len(c)==l['boxCount']; assert [v['id'] for v in c]==list(range(1,len(c)+1)); assert abs(sum(v['w']*v['h'] for v in c)-1)<1e-8
 for i,v in enumerate(c):
  x,y,w,h=[v[k] for k in ['x','y','w','h']]; assert min(x,y)>=0 and min(w,h)>0 and max(x+w,y+h)<=1+1e-8
  for u in c[:i]: assert min(x+w,u['x']+u['w'])-max(x,u['x'])<1e-8 or min(y+h,u['y']+u['h'])-max(y,u['y'])<1e-8
print('PASS: 84 layouts, counts, bounds, area, IDs, no overlap')
