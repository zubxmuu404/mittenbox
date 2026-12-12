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
