import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
test('84 unique layout combinations',()=>{const l=read('layouts/master-layouts.json');assert.equal(l.length,84);assert.equal(new Set(l.map(x=>x.boxCount+'-'+x.aspectRatio)).size,84)});
test('locale key parity',()=>assert.deepEqual(Object.keys(read('locales/en.json')).sort(),Object.keys(read('locales/th.json')).sort()));
