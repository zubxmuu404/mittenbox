import test from 'node:test';
import assert from 'node:assert/strict';
import {transformObject} from '../src/object-transform.mjs';

const paper={left:10,top:20,width:400,height:600};
const position={x:20,y:25,w:30,h:35,angle:0};
const start={x:0,y:0};
const nearly=(actual, expected)=>assert.ok(Math.abs(actual-expected)<1e-5,`Expected ${expected}, got ${actual}`);

test('side handles change one dimension and anchor the opposite edge',()=>{
  const right=transformObject(position,'e',start,{x:40,y:50},paper);
  assert.deepEqual(right,{...position,w:40});
  const left=transformObject(position,'w',start,{x:-40,y:30},paper);
  assert.deepEqual(left,{...position,x:10,w:40});
});

test('rotated corner resizing uses local axes on a non-square page',()=>{
  const rotated={...position,angle:90};
  const result=transformObject(rotated,'se',start,{x:-60,y:40},paper);
  nearly(result.w,40);
  nearly(result.h,45);
  nearly(result.x,7.5);
  nearly(result.y,25-5+20/6);
});

test('corner resize and move keep positions in the valid bounds',()=>{
  const large=transformObject(position,'nw',start,{x:-1000,y:-1000},paper);
  assert.ok(large.x>=0 && large.y>=0);
  assert.ok(large.w>30 && large.h>35);
  const moved=transformObject(position,'move',start,{x:1000,y:-1000},paper);
  assert.deepEqual(moved,{...position,x:70,y:0});
});

test('rotation uses the actual center in page pixels and wraps across 180 degrees',()=>{
  const cx=150,cy=275;
  const result=transformObject({...position,angle:150},'rotate',{x:cx,y:cy-100},{x:cx+100,y:cy},paper);
  nearly(result.angle,-120);
});
