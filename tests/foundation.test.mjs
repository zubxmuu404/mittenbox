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
