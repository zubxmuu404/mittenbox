import test from 'node:test';
import assert from 'node:assert/strict';
import {openingAlpha} from '../src/frame-opening.mjs';

test('photo opening selects interior transparency and excludes exterior corners', () => {
  const rows = [
    '0011100',
    '0110110',
    '1100011',
    '1000001',
    '1100011',
    '0110110',
    '0011100',
  ];
  const frame = new Uint8Array(7 * 7 * 4);
  rows.join('').split('').forEach((value, index) => {frame[index * 4] = Number(value) * 255;});
  const alpha = openingAlpha(frame,7,0,0,7,7);
  assert.equal(alpha[3 * 7 + 3],255);
  assert.equal(alpha[1 * 7 + 2],255);
  assert.equal(alpha[0],0);
  assert.equal(alpha[48],0);
});
