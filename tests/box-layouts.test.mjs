import test from 'node:test';
import assert from 'node:assert/strict';
import {alternateLayout,boxTypes} from '../src/box-layouts.mjs';

test('15 box categories and tappable alternate arrangements for every count and ratio',()=>{
  assert.equal(new Set(boxTypes.map(({size,shape})=>size+shape)).size,15);
  for(const ratio of ['1:1','4:3','3:4','16:9']){
    const [w,h]=ratio.split(':').map(Number);
    for(let count=5;count<=25;count++){
      const {cells,minCanvasWidth}=alternateLayout(count,ratio);
      assert.equal(cells.length,count);
      assert.ok(Math.abs(cells.reduce((area,c)=>area+c.w*c.h,0)-1)<1e-9);
      cells.forEach((c,i)=>{
        assert.equal(c.id,i+1);
        assert.ok(c.x+c.w<1+1e-9&&c.y+c.h<1+1e-9);
        assert.ok(minCanvasWidth*Math.min(c.w,c.h*h/w)>=46-1e-9);
        for(const other of cells.slice(0,i)){
          const overlapX=Math.min(other.x+other.w,c.x+c.w)-Math.max(other.x,c.x);
          const overlapY=Math.min(other.y+other.h,c.y+c.h)-Math.max(other.y,c.y);
          assert.ok(overlapX<1e-9||overlapY<1e-9);
        }
      });
    }
  }
});
