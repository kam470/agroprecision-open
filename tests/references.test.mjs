import test from 'node:test';
import assert from 'node:assert/strict';
import { REFERENCES, getReference, referenceWeight, compareWeight } from '../src/references.mjs';
const expected=[[0,44,42],[7,213,202],[14,533,570],[21,1012,1116],[28,1616,1783],[35,2296,2521],[42,2998,3278],[45,3295,3595]];
test('2022 source checkpoints',()=>{for(const [age,ross,cobb] of expected){assert.equal(referenceWeight('ross308',age),ross);assert.equal(referenceWeight('cobb500',age),cobb);}});
test('daily series include exactly day 0 through 45, increasing',()=>{for(const r of Object.values(REFERENCES)){assert.equal(r.weightG.length,46);assert.ok(r.weightG.every((v,i,a)=>Number.isInteger(v)&&v>0&&(!i||v>a[i-1])));assert.ok(r.url.startsWith('https://'));}});
test('unknown strain or unsupported age has no reference',()=>{for(const id of ['',null,'unknown','__proto__','constructor'])assert.equal(getReference(id),null);for(const day of [-1,46,7.5,'7',null])assert.equal(referenceWeight('ross308',day),null);});
test('comparison uses recorded weight and age, not an assumed prediction',()=>{const v=compareWeight('ross308',7,200);assert.equal(v.targetG,213);assert.equal(v.differenceG,-13);assert.ok(Math.abs(v.attainmentPct-200/213*100)<1e-9);assert.equal(compareWeight('cobb500',7,202).attainmentPct,100);});
test('no comparison for missing or invalid measurement',()=>{for(const v of [null,undefined,0,-1,NaN,Infinity,'200'])assert.equal(compareWeight('ross308',7,v),null);assert.equal(compareWeight('',7,200),null);assert.equal(compareWeight('ross308',46,3300),null);});
