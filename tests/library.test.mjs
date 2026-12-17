import test from 'node:test';
import assert from 'node:assert/strict';
import {GENETICS,geneticId,referenceFor,PHOTOS,filterGenetics} from '../src/catalog.mjs';
import {FEEDS,asFed,evaluateBlend,NUTRIENTS} from '../src/nutrition.mjs';
test('commercial genetics and traditional breeds are distinguished',()=>{assert.equal(GENETICS.length,9);assert.equal(new Set(GENETICS.map(g=>g.id)).size,9);assert.equal(GENETICS.filter(g=>g.kind==='breed').length,5);});
test('reference mapping is explicit, not based on appearance',()=>{assert.equal(referenceFor('ross308'),'ross308');assert.equal(referenceFor('cobb500'),'cobb500');for(const id of ['ross308ap','hubbard','rhode','plymouth','cornish','sussex','leghorn','unknown'])assert.equal(referenceFor(id),'');assert.equal(geneticId({referenceId:'ross308'}),'ross308');assert.equal(geneticId({geneticId:'cornish',referenceId:''}),'cornish');});
test('photos have attribution and license links',()=>{for(const p of Object.values(PHOTOS)){assert.ok(p.credit&&p.alt&&p.license&&p.licenseUrl.startsWith('https://'));}});
test('source averages converted from dry matter and grams per kg correctly',()=>{const x=asFed(FEEDS[0]);assert.ok(Math.abs(x.cp-7.9764)<1e-9);assert.ok(Math.abs(x.ca-.03468)<1e-9);assert.equal(x.ame,undefined);});
const row=(name,kg,price,nutrients,source='Synthetic test')=>({name,kg,price,nutrients,source});
test('weighted composition and COP cost',()=>{const x=evaluateBlend([row('A',60,1000,{cp:10,ame:3000}),row('B',40,2000,{cp:40,ame:2500})]);assert.equal(x.kg,100);assert.equal(x.cost,140000);assert.equal(x.costPerKg,1400);assert.equal(x.nutrients.cp,22);assert.equal(x.nutrients.ame,2800);assert.deepEqual(x.inclusion,[60,40]);});
test('missing data is not zero and partial coverage is explicit',()=>{const x=evaluateBlend([row('A',60,1000,{cp:10}),row('B',40,null,{})]);assert.equal(x.cost,null);assert.equal(x.nutrients.cp,null);assert.equal(x.coverage.cp,60);assert.equal(x.nutrients.ame,null);});
test('zero inclusion does not require nutrient values or price',()=>{const x=evaluateBlend([row('A',1,0,{cp:0}),row('B',0,null,{},'')]);assert.equal(x.cost,0);assert.equal(x.nutrients.cp,0);assert.equal(x.coverage.cp,100);});
test('reject invalid quantity, composition and missing provenance',()=>{for(const r of [row('A',-1,1,{}),row('A',0,1,{}),row('A',1,-1,{}),row('A',1,1,{cp:101}),row('A',1,1,{cp:10},''),row('A',null,1,{})])assert.throws(()=>evaluateBlend([r]));});

test('each breed has its own image and commercial lines do not reuse the generic broiler image',()=>{const breeds=GENETICS.filter(g=>g.kind==='breed');assert.equal(new Set(breeds.map(g=>g.photo)).size,breeds.length);for(const g of breeds){assert.ok(PHOTOS[g.photo]);assert.notEqual(g.photo,'broiler');}for(const g of GENETICS.filter(g=>g.kind==='commercial'))assert.equal(g.photo,undefined);});

test('catalog filters are accent-insensitive, combine criteria and preserve source data',()=>{assert.equal(filterGenetics().length,9);assert.equal(filterGenetics({kind:'breed'}).length,5);assert.deepEqual(filterGenetics({query:'SUSSEX',kind:'breed'}).map(g=>g.id),['sussex']);assert.deepEqual(filterGenetics({purpose:'Huevos'}).map(g=>g.id),['leghorn']);assert.equal(filterGenetics({query:'no match'}).length,0);assert.equal(GENETICS.length,9);});
