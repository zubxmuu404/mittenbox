import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
test('84 unique layout combinations',()=>{const l=read('layouts/master-layouts.json');assert.equal(l.length,84);assert.equal(new Set(l.map(x=>x.boxCount+'-'+x.aspectRatio)).size,84)});
test('locale key parity',()=>assert.deepEqual(Object.keys(read('locales/en.json')).sort(),Object.keys(read('locales/th.json')).sort()));

test('all builder layouts have correct cell counts and bounded coordinates',()=>{for(const l of read('layouts/master-layouts.json')){assert.equal(l.cells.length,l.boxCount);assert.ok(l.minCanvasWidth>0);assert.equal(new Set(l.cells.map(c=>c.id)).size,l.boxCount);for(const c of l.cells){assert.ok(c.x>=0&&c.y>=0&&c.w>0&&c.h>0);assert.ok(c.x+c.w<=1.00001&&c.y+c.h<=1.00001)}}});

import {pictureCells,contrastInk} from '../src/window-layout.mjs';
test('all 84 picture layouts preserve numbering, margins and separated doors',()=>{for(const l of read('layouts/master-layouts.json')){const cells=pictureCells(l.cells);assert.deepEqual(cells.map(c=>c.id),l.cells.map(c=>c.id));for(const [i,c] of cells.entries()){assert.ok(c.x>=.045&&c.y>=.045&&c.x+c.w<=.95501&&c.y+c.h<=.95501);assert.ok(c.w>0&&c.h>0);for(const d of cells.slice(i+1)){assert.ok(c.x+c.w<d.x||d.x+d.w<c.x||c.y+c.h<d.y||d.y+d.h<c.y)}}}});
test('default ink adapts to light and dark gift colors',()=>{assert.equal(contrastInk('#54372A'),'#FAF7EF');assert.equal(contrastInk('#E0C8AF'),'#54372A')});

import {record,travel} from '../src/editor-history.mjs';
const fresh=()=>({present:{},past:{},future:{}});
test('editor undo and redo restore content and positions',()=>{let j=record(fresh(),()=>({1:[{id:'a',position:{x:8}}]}));j=record(j,p=>({...p,1:[{id:'a',position:{x:30}}]}));j=travel(j,1);assert.equal(j.present[1][0].position.x,8);j=travel(j,1,true);assert.equal(j.present[1][0].position.x,30)});
test('history is isolated between boxes',()=>{let j=record(fresh(),()=>({1:[{id:'a'}],2:[{id:'b'}]}));j=travel(j,1);assert.deepEqual(j.present[1],[]);assert.equal(j.present[2][0].id,'b')});
test('new edits clear redo and history is bounded',()=>{let j=fresh();for(let i=0;i<70;i++)j=record(j,p=>({...p,1:[i]}));assert.equal(j.past[1].length,60);j=travel(j,1);j=record(j,p=>({...p,1:[99]}));assert.equal(j.future[1].length,0)});
test('lock, grouping and layer order snapshots survive undo',()=>{let j=record(fresh(),()=>({1:[{id:'a'},{id:'b'}]}));j=record(j,p=>({...p,1:[{id:'b',group:'g'},{id:'a',group:'g',locked:true}]}));j=travel(j,1);assert.deepEqual(j.present[1],[{id:'a'},{id:'b'}]);j=travel(j,1,true);assert.equal(j.present[1][1].locked,true)});

import {motifPoints,normalizeFrame} from '../src/frame-pattern.mjs';
test('frame motifs stay outside rectangular photo opening',()=>{for(const padding of [2,6,18])for(const bottom of [padding,20])for(const density of [3,5,12])for(const arrangement of ['aligned','staggered'])for(const {x,y,r} of motifPoints({padding,bottom,density,arrangement,size:5})){assert.ok(x-r>=0&&x+r<=100&&y-r>=0&&y+r<=100);assert.ok(x+r<=padding||x-r>=100-padding||y+r<=padding||y-r>=100-bottom)}});
test('frame shape and pattern are independent and legacy patterns migrate',()=>{assert.equal(normalizeFrame({type:'stars'}).type,'polaroid');assert.equal(normalizeFrame({type:'stars'}).pattern,'stars');assert.equal(normalizeFrame({type:'rectangle',pattern:'hearts'}).pattern,'hearts')});

import {slots,multiShapes,shapeMotifs,insideHeart,slotImage,setSlotImage} from '../src/frame-shapes.mjs';
test('frame openings are bounded and multi-photo counts are correct',()=>{for(const type of ['heart','circle','oval','keychain','rectangle',...Object.keys(multiShapes)])for(const p of [2,6,18]){const a=slots(type,p);assert.equal(a.length,multiShapes[type]??1);for(const [i,s] of a.entries()){assert.ok(s.x>=0&&s.y>=0&&s.w>0&&s.h>0&&s.x+s.w<=100.00001&&s.y+s.h<=100.00001);for(const t of a.slice(i+1))assert.ok(s.x+s.w<=t.x+.00001||t.x+t.w<=s.x+.00001||s.y+s.h<=t.y+.00001||t.y+t.h<=s.y+.00001)}}});
test('slot images are independent and first slot preserves legacy image',()=>{const a={value:'original',photos:{1:'second'}};const b=setSlotImage(a.photos,2,'third');assert.equal(slotImage(a,0),'original');assert.equal(slotImage({...a,photos:b},1),'second');assert.equal(b[2],'third');assert.equal(a.photos[2],undefined)});
test('shape motifs avoid photo opening centers and sampled edges',()=>{for(const type of ['heart','heartfour','circle','oval','photobooth','strip','cherry','keychain']){const a=slots(type,10);for(const arrangement of ['aligned','staggered'])for(const {x,y,r} of shapeMotifs(type,a,{density:12,size:1,arrangement})){for(const [u,v] of [[x,y],...Array.from({length:16},(_,i)=>[x+Math.cos(i*Math.PI/8)*r,y+Math.sin(i*Math.PI/8)*r])])for(const s of a){const X=(u-s.x)/s.w*100,Y=(v-s.y)/s.h*100;assert.ok(!(s.shape==='heart'?insideHeart(X,Y):s.shape==='circle'?((X-50)/50)**2+((Y-50)/50)**2<=1:X>=0&&X<=100&&Y>=0&&Y<=100))}}}});

import {presets,fonts} from '../src/decorative-library.mjs';
test('approved music frame presets remain available',()=>{assert.deepEqual(presets.music,['none','retro','record','ticket','cassette','album'])});
test('approved font choices retain Thai fallbacks and default',()=>{assert.equal(fonts.length,6);assert.equal(fonts[0],'inherit');assert.ok(fonts.some(f=>f.includes('IBM Plex Sans Thai')));assert.ok(fonts.some(f=>f.includes('Mali')));assert.equal(new Set(fonts).size,fonts.length)});
test('decorative edits preserve music link and can be undone',()=>{const item={id:'song',kind:'music',value:'https://open.spotify.com/track/example'};let j=record(fresh(),()=>({1:[item]}));j=record(j,p=>({...p,1:[{...item,font:fonts[1],frame:{type:'cassette',base:'#E0C8AF'}}]}));assert.equal(j.present[1][0].value,item.value);assert.deepEqual(travel(j,1).present[1],[item]);assert.equal(travel(travel(j,1),1,true).present[1][0].frame.type,'cassette')});

import {materials,shapes,normalizeGem} from '../src/gem-engine.mjs';
test('all 48 gem material and shape combinations retain independent settings',()=>{assert.equal(materials.length,4);assert.equal(Object.keys(shapes).length,12);for(const material of materials)for(const shape of Object.keys(shapes)){assert.ok(shapes[shape].startsWith('M'));assert.deepEqual(normalizeGem({material,shape,color:'#123ABC',opacity:.5}),{material,shape,color:'#123ABC',opacity:.5})}});
test('gem normalization rejects unknown shapes, materials and invalid colors',()=>{assert.deepEqual(normalizeGem({shape:'constructor',material:'unknown',color:'url(test)',opacity:NaN}),{shape:'heart',material:'acrylic',color:'#F28BB9',opacity:1});assert.equal(normalizeGem({opacity:-2}).opacity,0);assert.equal(normalizeGem({opacity:2}).opacity,1)});

import {existsSync as stickerExists} from 'node:fs';
import {assetRegistry,getAsset,canPublish,availableAssets,assetCategories} from '../src/sticker-registry.mjs';
test('sticker inventory preserves all 117 IDs and seven category counts',()=>{assert.equal(assetRegistry.length,117);assert.equal(new Set(assetRegistry.map(a=>a.id)).size,117);assert.deepEqual(assetCategories.map(c=>assetRegistry.filter(a=>a.category===c).length),[15,12,4,26,9,15,36]);assert.equal(getAsset('mixed-04'),null);assert.equal(getAsset('christmas_illustrated-36'),null)});
test('sticker inventory gates preview and verifies every published image pair',()=>{const published=availableAssets();assert.ok([0,116].includes(published.length));const preview=getAsset('acrylic-15');assert.equal(preview.licenseStatus,'preview-only');assert.equal(preview.designStatus,'reference-only');assert.equal(canPublish(preview),false);for(const a of assetRegistry){if(canPublish(a)){assert.equal(a.assetPath,'/assets/stickers/'+a.id+'.png');assert.equal(a.thumbnailPath,'/assets/stickers/thumbs/'+a.id+'.webp');assert.ok(stickerExists(new URL('../public'+a.assetPath,import.meta.url)));assert.ok(stickerExists(new URL('../public'+a.thumbnailPath,import.meta.url)))}else{assert.equal(a.assetPath,null);assert.equal(a.thumbnailPath,null)}}});
test('license gate requires approval and safe local asset and thumbnail paths',()=>{const a={...getAsset('acrylic-07'),licenseStatus:'verified',assetPath:'/assets/stickers/acrylic-07.png',thumbnailPath:'/assets/stickers/thumbs/acrylic-07.webp'};assert.equal(canPublish(a),true);for(const b of [{licenseStatus:'unverified'},{designStatus:'reference-only'},{assetPath:'https://example.com/a.png'},{assetPath:'/assets/stickers/../a.png'},{thumbnailPath:null}])assert.equal(canPublish({...a,...b}),false);assert.equal(canPublish(null),false)});
test('material-specific routing does not recolor multicolor or unknown materials',()=>{assert.equal(assetRegistry.filter(a=>a.material==='metal').length,12);assert.equal(getAsset('mixed-11').colorEngine,'metal-v1');assert.equal(getAsset('mixed-22').colorEngine,null);assert.equal(getAsset('christmas_real-01').colorEngine,null);assert.equal(getAsset('frames-05').colorEngine,'pearl-v1');assert.equal(getAsset('acrylic-15').colorEngine,null)});
test('registry records are immutable and unknown IDs resolve safely',()=>{assert.ok(Object.isFrozen(assetRegistry));assert.ok(assetRegistry.every(Object.isFrozen));assert.equal(getAsset('constructor'),null);assert.equal(getAsset('missing'),null)});

import {recolorPixels} from '../src/browser-color-engine.mjs';
test('browser recoloring preserves alpha, source pixels and zero strength',()=>{const a=new Uint8ClampedArray([120,80,200,17,255,255,255,255,0,0,0,0,70,80,90,128]);const original=a.slice();for(const material of ['acrylic','puffy','pearls','metal'])for(const mode of ['Natural Tint','Vivid Color','Iridescent']){const options={color:'#E85A9B',material,mode};const b=recolorPixels(a,2,2,options);assert.deepEqual([...b].filter((_,i)=>i%4===3),[17,255,0,128]);assert.deepEqual(recolorPixels(a,2,2,{...options,strength:0}),a);assert.deepEqual(a,original)}});
test('browser color engine rejects invalid inputs',()=>{const a=new Uint8ClampedArray(4);for(const options of [{color:'red'},{color:'#FFFFFF',material:'unknown'},{color:'#FFFFFF',mode:'constructor'},{color:'#FFFFFF',strength:2}])assert.throws(()=>recolorPixels(a,1,1,options));assert.throws(()=>recolorPixels(a,2,1,{color:'#FFFFFF'}))});

import {normalizeSticker,categoryAssets,previewSource,colorOptions} from '../src/sticker-inspector.mjs';
test('inspector clamps transforms and rejects malformed settings',()=>{assert.deepEqual(normalizeSticker({assetId:'missing',color:'red',strength:2,size:100,angle:-999,opacity:-1,mode:'bad'}),{assetId:null,color:'#E6B2B6',strength:1,size:60,angle:-180,opacity:0,mode:'Natural Tint'})});
test('inspector excludes reference-only assets and never resolves unlicensed image paths',()=>{assert.equal(categoryAssets('rhinestones').length,14);assert.equal(categoryAssets('pearl-frames').length,9);for(const a of assetRegistry)assert.equal(previewSource(a.id),canPublish(a)?a.assetPath:null)});
test('inspector routes supported materials to browser color engine only',()=>{for(const id of ['acrylic-07','puffy-01','pearls-04','mixed-11']){const o=colorOptions({assetId:id,color:'#123ABC',strength:.5});assert.equal(o.color,'#123ABC');assert.equal(o.strength,.5);assert.doesNotThrow(()=>recolorPixels(new Uint8ClampedArray([100,120,130,255]),1,1,o))}assert.equal(colorOptions({assetId:'christmas_real-01'}),null);assert.equal(colorOptions({assetId:'acrylic-15'}),null)});

import {createSticker,editSticker} from '../src/sticker-canvas.mjs';
test('stickers use normalized positions and exclude reference-only assets',()=>{const a=createSticker('s',{assetId:'acrylic-07',size:30,angle:45},'3:4');assert.equal(a.kind,'sticker');assert.deepEqual(a.position,{x:8,y:8,w:30,h:22.5,angle:45});assert.equal(createSticker('s',{assetId:'acrylic-15'}),null);assert.equal(createSticker('s',{assetId:'missing'}),null)});
test('sticker opacity edits respect locks and preserve asset identity',()=>{const a=createSticker('s',{assetId:'pearls-04'});assert.equal(editSticker([a],'s',{opacity:.3,assetId:'acrylic-15'})[0].sticker.assetId,'pearls-04');assert.equal(editSticker([a],'s',{opacity:.3})[0].sticker.opacity,.3);const b={...a,locked:true};assert.equal(editSticker([b],'s',{opacity:0})[0],b)});
test('sticker add, duplicate, layer and delete snapshots support undo redo',()=>{const a=createSticker('s',{assetId:'acrylic-07'});let j=record(fresh(),()=>({1:[a]}));j=record(j,p=>({...p,1:[{...a,id:'copy'}, {...a,group:'g',position:{...a.position,x:20}}]}));j=record(j,p=>({...p,1:p[1].slice(0,1)}));j=travel(j,1);assert.equal(j.present[1].length,2);assert.equal(j.present[1][1].position.x,20);assert.equal(travel(j,1,true).present[1].length,1)});

import {motifNames,motifMaterials,positions} from '../src/motif-engine.mjs';
test('all 21 approved motifs stay bounded and collision free across 252 cases',()=>{assert.equal(motifNames.length,21);for(const name of motifNames)for(const d of [.015,.045,.09,.15])for(const g of [0,.004,.08]){const p=positions(name,d,g);assert.ok(p.length>0);for(const [i,a] of p.entries()){assert.ok(a.every(x=>x>=d/2&&x<=1-d/2));for(const b of p.slice(i+1))assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])>=d+g+.002-1e-9)}}});
test('motif materials preserve 9 existing pearl frames without generating duplicates',()=>{assert.equal(motifNames.filter(n=>motifMaterials(n).includes('pearls')).length,12);assert.equal(categoryAssets('pearl-frames').length,9);assert.deepEqual(motifMaterials('Heart'),['acrylic']);assert.deepEqual(motifMaterials('unknown'),[])});
test('motif geometry rejects invalid names and spacing',()=>{for(const args of [['unknown'],['Bow 1',NaN],['Bow 1',.01],['Bow 1',.045,-1]])assert.throws(()=>positions(...args))});

import {presets as letteringPresets,fonts as letteringFonts,validText,sampleMask} from '../src/lettering-engine.mjs';
test('approved English preset library and four font styles',()=>{assert.deepEqual(Object.values(letteringPresets).map(a=>a.length),[15,10,5,18,14]);assert.equal(Object.keys(letteringFonts).length,4);assert.ok(Object.values(letteringPresets).flat().every(validText));for(const t of ['','!!!','a'.repeat(101)])assert.equal(validText(t),false)});
test('lettering skeleton beads stay collision free on synthetic masks',()=>{const w=100,h=60,mask=new Uint8Array(w*h);for(let y=10;y<50;y++)for(let x=10;x<90;x++)if(x<25||y<20||y>40)mask[y*w+x]=1;for(const d of [4,10,20])for(const g of [0,1,8]){const p=sampleMask(mask,w,h,d,g);assert.ok(p.length);for(const [i,a] of p.entries()){assert.ok(a[0]>=d/2&&a[1]>=d/2&&a[0]<=w-d/2&&a[1]<=h-d/2);for(const b of p.slice(i+1))assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])>=d+g)}}});
test('motif default coordinates match Python V2 weighted checksums',()=>{const expected=[2252.319023,2875.647938,3313.608134,3373.241095,2580.525797,1917.528346,2960.480199,2810.161016,3559.961593,2708.453416,2679.032347,2714.567026,1631.00301,1155.284075,2209.22963,1413.356564,919.354922,1182.236751,1701.369268,1703.04,1292.239241];motifNames.forEach((n,i)=>{const p=positions(n,.045,.004);assert.ok(Math.abs(p.reduce((s,[x,y],j)=>s+(j+1)*(x+2*y),0)-expected[i])<.00001,n)})});

import {createCache} from '../src/editor-cache.mjs';
test('LRU cache reuses values and evicts least recently used',()=>{const c=createCache(2);let calls=0;const f=()=>++calls;assert.equal(c.get('a',f),1);assert.equal(c.get('b',f),2);assert.equal(c.get('a',f),1);assert.equal(c.get('c',f),3);assert.equal(c.size,2);assert.equal(c.get('b',f),4);c.clear();assert.equal(c.size,0);assert.throws(()=>createCache(0))});
test('cached motif benchmark preserves coordinates',()=>{const c=createCache(64),n=100;let start=performance.now();for(let i=0;i<n;i++)positions('Heart',.045,.004);const cold=performance.now()-start;start=performance.now();let calls=0;for(let i=0;i<n;i++)c.get('heart',()=>{calls++;return positions('Heart',.045,.004)});const warm=performance.now()-start;assert.equal(calls,1);assert.deepEqual(c.get('heart',()=>null),positions('Heart',.045,.004));console.log(JSON.stringify({benchmark:'motif cache',iterations:n,uncachedMs:cold,cachedMs:warm}));});

import {createHash as coordinateHash} from 'node:crypto';
// Reference: original Python motif_reference_cases.json, 252 cases.
// Quantize each ordered X/Y coordinate to 1e-8 before hashing.
test('all ordered motif coordinates match Python V2 reference fingerprint',()=>{
 const cases=[];let count=0;
 for(const name of motifNames)for(const d of [.015,.045,.09,.15])for(const g of [0,.004,.08]){
 const p=positions(name,d,g);count+=p.length;cases.push([name,p.map(pair=>pair.map(v=>Math.round(v*1e8)))]);
 }
 assert.equal(cases.length,252);assert.equal(count,12282);
 assert.equal(coordinateHash('sha256').update(JSON.stringify(cases)).digest('hex'),'08ba54df65c79938b056a56d4829e045e591266585ea63ad28c2cd5dcfb09c83');
});

import {createThumbnailCache} from '../src/thumbnail-cache.mjs';
test('thumbnail loader deduplicates pending requests, evicts and retries failures',async()=>{
 let loads=0;class FakeImage{set src(url){loads++;queueMicrotask(()=>url==='bad'?this.onerror(Error('bad')):this.onload());}}
 const c=createThumbnailCache(2,FakeImage);const p=c.load('a');assert.equal(c.load('a'),p);await p;await c.load('b');await c.load('c');assert.equal(c.size,2);await c.load('a');assert.equal(loads,4);await assert.rejects(c.load('bad'));await assert.rejects(c.load('bad'));assert.equal(loads,6);
});
test('worker message handler matches synchronous mask geometry and reports invalid input',async()=>{
 const messages=[];globalThis.self={postMessage:v=>messages.push(v)};
 try{await import('../src/lettering.worker.mjs');const width=30,height=30,mask=new Uint8Array(width*height);for(let y=5;y<25;y++)for(let x=5;x<25;x++)mask[y*width+x]=1;
 const data={mask,width,height,diameter:4,gap:1};self.onmessage({data});assert.deepEqual(messages[0].points,sampleMask(mask,width,height,4,1));self.onmessage({data:{...data,width:0}});assert.equal(typeof messages[1].error,'string');}finally{delete globalThis.self;}
});

import {ensureLetteringFont} from '../src/lettering-fonts.mjs';
test('self-hosted lettering faces use exact descriptors and deduplicate concurrent loads',async()=>{
 const added=[];class Face{constructor(...args){this.args=args}async load(){return this}}
 const doc={baseURI:'https://example.test/mittenbox/',fonts:{add:f=>added.push(f),load:async()=>added,check:()=>true}};
 await Promise.all([ensureLetteringFont('Romantic Serif','Happy',doc,Face),ensureLetteringFont('Romantic Serif','Hello',doc,Face)]);
 assert.deepEqual(added[0].args,['MittenBox DejaVu Serif','url("https://example.test/assets/fonts/romantic.woff2") format("woff2")',{style:'italic',weight:'400'}]);
 assert.equal(added.length,1);
 for(const style of ['Classic Serif','Playful Rounded','Elegant Script'])await ensureLetteringFont(style,'Happy',doc,Face);
 assert.equal(added.length,4);
 doc.fonts.load=async()=>[];await assert.rejects(ensureLetteringFont('Elegant Script','Happy',doc,Face),/unavailable/);
});
test('failed font downloads can retry without fallback',async()=>{
 let attempts=0;const added=[];class Face{async load(){if(++attempts===1)throw Error('network');return this}}
 const doc={baseURI:'https://example.test/',fonts:{add:f=>added.push(f),load:async()=>added,check:()=>true}};
 await assert.rejects(ensureLetteringFont('Elegant Script','Hi',doc,Face),/network/);
 await ensureLetteringFont('Elegant Script','Hi',doc,Face);
 assert.equal(attempts,2);
});

import {frameRegistry,getFrame} from '../src/frame-registry.mjs';
import {textureRegistry,getTexture,canPublishTexture} from '../src/texture-registry.mjs';
test('5F frozen registry counts, IDs and slot counts',()=>{
 assert.equal(frameRegistry.length,22);assert.equal(textureRegistry.length,20);
 assert.deepEqual(frameRegistry.map(f=>f.id),Array.from({length:22},(_,i)=>'F'+String(i+1).padStart(2,'0')));
 assert.equal(new Set(textureRegistry.map(t=>t.id)).size,20);
 assert.deepEqual(frameRegistry.map(f=>f.slotCount),[1,1,4,1,4,1,3,1,2,1,1,1,4,2,2,4,1,1,1,4,3,6]);
 for(const f of frameRegistry){assert.ok(getTexture(f.preset.texture.id));assert.match(f.preset.baseColor,/^#[0-9A-F]{6}$/);assert.match(f.preset.pattern.color,/^#[0-9A-F]{6}$/);assert.equal(f.preset.frameId,f.id)}
});
test('5F bespoke recipes and approved V7 preset preserved',()=>{
 assert.deepEqual(frameRegistry.slice(0,7).map(f=>f.preset.recipeId),['pink','lace','four','stripe','hearts','land','strip']);
 for(const f of frameRegistry.slice(0,7)){assert.equal(f.preset.pattern.size,null);assert.equal(f.preset.pattern.spacing,null)}
 assert.deepEqual(getFrame('F19').preset.pattern,{motif:'star',placement:'gingham',color:'#304D82',size:10,spacing:18});
 assert.equal(getFrame('F14').preset.pattern.placement,'plaid');
 assert.equal(getFrame('F21').preset.pattern.placement,'plain');
});
test('5F texture rights gate blocks unverified assets and unsafe paths',()=>{
 for(const t of textureRegistry){assert.equal(t.assetPath,null);assert.equal(canPublishTexture(t),false);assert.equal(t.width,236);assert.equal(t.height,436)}
 const t=getTexture('fine-paper');assert.equal(canPublishTexture({...t,assetRights:'verified',assetPath:'assets/textures/fine-paper.png'}),true);
 for(const assetPath of ['../fine-paper.png','https://example.com/a.png','assets/textures/../a.png',null])assert.equal(canPublishTexture({...t,assetRights:'verified',assetPath}),false);
 assert.equal(canPublishTexture(null),false);
});

import {getFrozenGeometry,materialMaskSVG} from '../src/frozen-frame-geometry.mjs';
test('5F geometry matches registry dimensions and slot counts for all 22 frames',()=>{
 for(const f of frameRegistry){const g=getFrozenGeometry(f.id);assert.equal(g.w*3,f.referenceWidth);assert.equal(g.h*3,f.referenceHeight);assert.equal(g.slots.length,f.slotCount);assert.ok(g.outer.length);assert.ok(Object.isFrozen(g.slots));const svg=materialMaskSVG(f.id);assert.ok(svg.includes('maskUnits="userSpaceOnUse"'));assert.ok(svg.includes('fill="black"'))}
 assert.equal(getFrozenGeometry('unknown'),null);assert.throws(()=>materialMaskSVG('unknown'),RangeError);
});
test('5F scalloped eyelets separate from photo slots and mixed collage geometry',()=>{
 const g=getFrozenGeometry('F02');assert.equal(g.eyelets.length,50);assert.equal(g.outer.length,51);assert.equal(g.slots.length,1);
 assert.deepEqual(getFrozenGeometry('F22').slots.map(s=>s.type),['ellipse','rect','rect','rect','rect','ellipse']);
 assert.equal(getFrozenGeometry('F21').slots.every(s=>s.type==='path'),true);
 assert.equal(getFrozenGeometry('F07').slots.length,3);assert.equal(getFrozenGeometry('F16').slots.length,4);
});

test('5F frozen accessories preserve source layer order',()=>{
 assert.deepEqual(['F07','F09','F10','F17','F18'].map(id=>getFrozenGeometry(id).accessories[0].layer),['pattern','behind','behind','front','front']);
 assert.equal((getFrozenGeometry('F10').accessories[0].svg.match(/<circle /g)||[]).length,14);
 assert.equal(Object.values(frameRegistry).filter(f=>getFrozenGeometry(f.id).accessories.length).length,5);
});

import {tintTexture,tileTexture} from '../src/texture-engine.mjs';
test('5F texture tint neutral, clipping and zero strength',()=>{
 assert.deepEqual([...tintTexture(Uint8Array.of(128,0,255),'#102030',1)],[16,32,48,255,0,0,0,255,143,159,175,255]);
 assert.deepEqual([...tintTexture(Uint8Array.of(0),'#102030',0)],[16,32,48,255]);
 assert.throws(()=>tintTexture(Uint8Array.of(128),'bad'),RangeError);
});
test('5F texture tiles repeat both axes',()=>{
 assert.deepEqual([...tileTexture(Uint8Array.of(1,2,3,4),2,2,3,3)],[1,2,1,3,4,3,1,2,1]);
 assert.throws(()=>tileTexture(Uint8Array.of(1),2,2,3,3),RangeError);
});

import {normalizePaper,normalizeBox,patchPaper,paperStyle} from '../src/paper-settings.mjs';
import {record as paperRecord,travel as paperTravel} from '../src/editor-history.mjs';
test('paper migration preserves legacy items and defaults',()=>{
 const items=[{id:'legacy',kind:'photo',frame:{type:'polaroid'}}];
 assert.equal(normalizeBox(items).items,items);
 assert.equal(normalizeBox(items).paper.color,'#FAF7EF');
 assert.deepEqual(normalizePaper({ratio:'bad',color:'bad',strength:9,textureId:'fine-paper'}),normalizePaper());
});
test('paper history preserves items and isolates boxes',()=>{
 const items=[{id:'a'}],j={present:{1:items,2:[{id:'b'}]},past:{},future:{}};
 const changed=paperRecord(j,old=>({...old,1:patchPaper(old[1],{color:'#123456',ratio:'1:1'})}));
 assert.equal(normalizeBox(changed.present[1]).items,items);
 assert.equal(normalizeBox(changed.present[1]).paper.color,'#123456');
 assert.equal(changed.present[2],j.present[2]);
 const undone=paperTravel(changed,1);
 assert.equal(normalizeBox(undone.present[1]).paper.color,'#FAF7EF');
 assert.equal(normalizeBox(paperTravel(undone,1,true).present[1]).paper.ratio,'1:1');
});
test('paper rendering ignores legacy texture choices',()=>{
 assert.deepEqual(paperStyle({color:'#123456',textureId:'fine-paper'}),{backgroundColor:'#123456'});
});

import {normalizeOpened,readOpened,writeOpened,allOpened,openingDuration} from '../src/opening-state.mjs';
test('opening progress validates ids and survives reload and reset',()=>{
 const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
 assert.deepEqual(normalizeOpened([1,1,3,99,'2'],[1,2,3]),[1,3]);
 writeOpened(storage,'home',[1,2,3]);assert.equal(allOpened(readOpened(storage,'home',[1,2,3]),[1,2,3]),true);
 writeOpened(storage,'home',[]);assert.deepEqual(readOpened(storage,'home',[1,2,3]),[]);
 assert.equal(allOpened([],[]),false);assert.deepEqual(readOpened(storage,'missing',[1]),[]);
});
test('opening durations support ribbon, picture and reduced motion',()=>{
 assert.equal(openingDuration('gift','ribbon',false),850);
 assert.equal(openingDuration('picture','plain',false),650);
 assert.equal(openingDuration('gift','plain',true),0);
});

import {readFileSync as readHybridFile} from 'node:fs';
test('Hybrid V2 imports all 22 approved frames without unverified textures',()=>{const frames=JSON.parse(readHybridFile(new URL('../src/hybrid-frame-data.json',import.meta.url),'utf8'));assert.equal(frames.length,22);assert.equal(new Set(frames.map(f=>f.id)).size,22);for(const f of frames){assert.equal(f.approval,'approved');assert.equal(f.texture,null);assert.ok(f.slots.length>0);for(const k of ['base','pattern','material-mask','decorations','recombined'])assert.ok(f.layers[k].startsWith('data:image/png;base64,'));}});

import {beadAppearance,beadMaterialPatch,beadProfilePatch} from '../src/bead-material.mjs';
test('photographic bead materials select the approved round masters and preserve independent tints',()=>{
 const crystal={material:'acrylic',color:'#48AAFF',mode:'Iridescent',strength:0};
 assert.deepEqual(beadAppearance(crystal),{...crystal,path:'/assets/stickers/acrylic-07.png'});
 let pearl={...crystal,...beadMaterialPatch(crystal,'pearls')};
 assert.equal(beadAppearance(pearl).path,'/assets/stickers/pearls-04.png');
 assert.equal(pearl.strength,1);
 pearl={...pearl,...beadProfilePatch(pearl,{color:'#FFBBAA',strength:.5})};
 const restored={...pearl,...beadMaterialPatch(pearl,'acrylic')};
 assert.deepEqual(beadAppearance(restored),beadAppearance(crystal));
 assert.deepEqual(beadAppearance({...restored,...beadMaterialPatch(restored,'Pearl')}),beadAppearance(pearl));
 assert.equal(beadAppearance({material:'Crystal',color:'#48AAFF'}).strength,1);
});

test('Thai and mixed lettering supports shaped marks and rejects isolated marks',()=>{
 for(const text of ['ไทย','กุ้ง','กู้','น้ำใจ','ปี่','เก่ง','สุขสันต์ ๑๒๓','Thank you ค่ะ!','A๙','ก'.repeat(100)]) assert.equal(validText(text),true,text);
 for(const text of ['้ก','ุ','A่','ไทย 😀','คำ\nไทย','ก'.repeat(101)]) assert.equal(validText(text),false,text);
});
test('Thai font is explicitly loaded and mixed lettering uses both shipped faces',async()=>{
 const added=[];
 class Face {constructor(...args){this.args=args} async load(){return this}}
 const doc={baseURI:'https://example.test/',fonts:{add:face=>added.push(face),load:async()=>added,check:()=>true}};
 assert.equal(await ensureLetteringFont('Elegant Script','กุ้ง',doc,Face),'normal 400 190px "MittenBox Mali"');
 assert.match(added[0].args[1],/mali-regular\.ttf/);
 assert.equal(added[0].args[2].unicodeRange,'U+0E00-0E7F');
 assert.equal(await ensureLetteringFont('Classic Serif','น้ำ A',doc,Face),
  'normal 700 190px "MittenBox Mali", "MittenBox DejaVu Serif"');
 assert.equal(added.length,2);
});

import {musicLink} from '../src/music-link.mjs';
test('music providers return official embeds and external fallbacks',()=>{
 const short=musicLink('https://youtube.com/shorts/M7lc1UVf-VE?si=tracking');
 assert.equal(short.embed,'https://www.youtube.com/embed/M7lc1UVf-VE');
 assert.equal(musicLink('https://music.youtube.com/watch?v=M7lc1UVf-VE').provider,'YouTube Music');
 assert.equal(musicLink('https://open.spotify.com/intl-en/track/0VjIjW4GlUZAMYd2vXMi3b').embed,
  'https://open.spotify.com/embed/track/0VjIjW4GlUZAMYd2vXMi3b');
 assert.equal(musicLink('https://music.apple.com/us/album/sample/1234?i=5678').embed,
  'https://embed.music.apple.com/us/album/sample/1234?i=5678');
 assert.equal(musicLink('https://www.youtube.com/@musician').embed,null);
 assert.equal(musicLink('https://youtube.com.invalid/watch?v=M7lc1UVf-VE'),null);
 assert.equal(musicLink('https://someone:password@youtube.com/watch?v=M7lc1UVf-VE'),null);
});
