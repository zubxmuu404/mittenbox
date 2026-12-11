import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
test('84 unique layout combinations',()=>{const l=read('layouts/master-layouts.json');assert.equal(l.length,84);assert.equal(new Set(l.map(x=>x.boxCount+'-'+x.aspectRatio)).size,84)});
test('locale key parity',()=>assert.deepEqual(Object.keys(read('locales/en.json')).sort(),Object.keys(read('locales/th.json')).sort()));

test('all builder layouts have correct cell counts and bounded coordinates',()=>{for(const l of read('layouts/master-layouts.json')){assert.equal(l.cells.length,l.boxCount);assert.ok(l.minCanvasWidth>0);assert.equal(new Set(l.cells.map(c=>c.id)).size,l.boxCount);for(const c of l.cells){assert.ok(c.x>=0&&c.y>=0&&c.w>0&&c.h>0);assert.ok(c.x+c.w<=1.00001&&c.y+c.h<=1.00001)}}});

import {pictureCells,contrastInk} from '../src/window-layout.mjs';
test('all 84 picture layouts preserve numbering, margins and separated doors',()=>{for(const l of read('layouts/master-layouts.json')){const cells=pictureCells(l.cells);assert.deepEqual(cells.map(c=>c.id),l.cells.map(c=>c.id));for(const [i,c] of cells.entries()){assert.ok(c.x>=.045&&c.y>=.045&&c.x+c.w<=.95501&&c.y+c.h<=.95501);assert.ok(c.w>0&&c.h>0);for(const d of cells.slice(i+1)){assert.ok(c.x+c.w<d.x||d.x+d.w<c.x||c.y+c.h<d.y||d.y+d.h<c.y)}}}});
test('default ink adapts to light and dark gift colors',()=>{assert.equal(contrastInk('#54372A'),'#FAF7EF');assert.equal(contrastInk('#E0C8AF'),'#54372A')});
