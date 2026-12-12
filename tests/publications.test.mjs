import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtemp, readdir, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {databaseStore,localStore,publications} from '../server/publications.mjs';

const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aChkAAAAASUVORK5CYII=';
function fixture() {
  const cells = Array.from({length:5},(_,i) => ({id:i+1,x:i/5,y:0,w:.2,h:1}));
  return {version:1,name:'Keepsake',to:'Friend',from:'Sender',lang:'th',ratio:'1:1',
    layout:{minCanvasWidth:300,cells},
    design:{type:'picture',offset:0,overrides:{},
      style:{colors:['#FFFFFF'],patterns:['ribbon'],background:'#FFFFFF',border:'#987654',gap:3,weight:1},
      doors:Object.fromEntries(cells.map(c => [c.id,{p:'ribbon',color:'#FFFFFF',pattern:'#987654',number:'#987654',border:'#987654'}])),
      picture:{url:png,w:1,h:1,x:50,y:50,zoom:1}},
    boxes:{1:{paper:{ratio:'3:4'},items:[{id:'photo',kind:'photo',value:png},
      {id:'lettering',kind:'lettering',lettering:{text:'น้ำใจ Hi',font:'Elegant Script',material:'Pearl',diameter:10,gap:1}},
      {id:'motif',kind:'motif',motif:{name:'Bow 1',material:'acrylic',diameter:.045,gap:.004}}]}}};
}

test('private publication persists across restarts, checks role, prevents stale writes and expires in 30 days',async t => {
  const directory = await mkdtemp(join(tmpdir(),'mittenbox-test-'));
  t.after(() => rm(directory,{recursive:true,force:true}));
  let now = Date.parse('2026-12-12T12:00:00Z');
  let handler = publications(localStore(directory),() => now);
  const server = createServer((req,res) => handler(req,res));
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  t.after(() => server.close());
  const base = 'http://127.0.0.1:'+server.address().port+'/api/publications';
  const request = (path,method,token,body) => fetch(base+path,{method,
    headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},
    body:body?JSON.stringify(body):undefined});

  const initial = fixture();
  const created = await request('','POST',null,initial);
  assert.equal(created.status,201);
  const {view,edit,expiresAt} = await created.json();
  assert.notEqual(view,edit);
  assert.equal(Date.parse(expiresAt)-now,30*864e5);
  const persisted = await readFile(join(directory,(await readdir(directory))[0]),'utf8');
  assert.ok(!persisted.includes(view) && !persisted.includes(edit));
  handler = publications(localStore(directory),() => now);
  const result = await request('/view','GET',view);
  assert.equal(result.headers.get('cache-control'),'private, no-store');
  assert.equal(result.headers.get('x-robots-tag'),'noindex, nofollow');
  assert.deepEqual((await result.json()).calendar,initial);
  assert.equal((await request('/edit','GET',view)).status,404);
  assert.equal((await request('/view','GET',edit)).status,404);
  assert.equal((await request('/view','PUT',view,{calendar:initial,revision:1})).status,405);
  assert.equal((await request('/edit','PUT',view,{calendar:initial,revision:1})).status,404);
  const changes = await Promise.all(['Updated','Concurrent'].map(name =>
    request('/edit','PUT',edit,{calendar:{...initial,name},revision:1})));
  assert.deepEqual(changes.map(response => response.status).sort(),[200,409]);
  const edited = await (await request('/view','GET',view)).json();
  assert.equal(edited.revision,2);
  assert.ok(['Updated','Concurrent'].includes(edited.calendar.name));
  assert.equal(edited.expiresAt,expiresAt);
  assert.equal((await request('','POST',null,{...initial,design:{...initial.design,picture:{...initial.design.picture,url:'https://external.invalid/photo.png'}}})).status,400);
  const broken = {...initial,boxes:{1:{items:[{id:'bad',kind:'lettering',lettering:{text:'้'}}]}}};
  assert.equal((await request('','POST',null,broken)).status,400);
  now = Date.parse(expiresAt);
  assert.equal((await request('/view','GET',view)).status,404);
  assert.equal((await request('/edit','PUT',edit,{calendar:initial,revision:2})).status,404);
});

test('database adapter includes role, expiration and revision in the same conditional write',async () => {
  const received = [];
  const store = databaseStore('https://test.invalid','server-key',async (url,options) => {
    received.push({url,options});
    return new Response('[{"id":"updated"}]');
  });
  const access = {column:'edit_hash',digest:'hash',now:'2026-12-12T00:00:00Z',revision:2};
  assert.equal(await store.update(access,{revision:3,document:fixture()}),true);
  const {url,options} = received[0];
  assert.equal(url.pathname,'/rest/v1/mittenbox_publications');
  assert.equal(url.searchParams.get('edit_hash'),'eq.hash');
  assert.equal(url.searchParams.get('expires_at'),'gt.'+access.now);
  assert.equal(url.searchParams.get('revision'),'eq.2');
  assert.equal(options.headers.Authorization,'Bearer server-key');
});
