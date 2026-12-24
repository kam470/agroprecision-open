import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateState,summarizeManagement} from '../src/management.mjs';
import {summarizeWeights} from '../src/uniformity.mjs';
import {housingMetrics} from '../src/farm.mjs';
import {evaluatePlan} from '../src/market.mjs';
const sample=JSON.parse(readFileSync(new URL('../examples/demo-flock.json',import.meta.url),'utf8'));
test('public synthetic demo is a valid schema v2 backup with reproducible production and cash metrics',()=>{
 const state=validateState(sample),lot=state.lots[0],m=summarizeManagement(lot);
 assert.match(lot.flock.name,/DEMO SINTETICO/);
 assert.equal(m.production.age,9);assert.equal(m.production.birds,10);
 assert.equal(m.production.weightG,300);assert.equal(m.production.feedKg,1.1);
 assert.equal(m.production.avgDailyGainG,50);assert.equal(m.production.biomassKg,3);
 assert.ok(Math.abs(m.production.apparentFcr-1.1)<1e-10);
 assert.equal(m.production.mortalityPct,0);assert.equal(m.netCashCOP,-32200);
 const w=summarizeWeights(lot.weighings[0].weights);assert.equal(w.mean,300);assert.equal(w.uniformityPct,100);assert.ok(Math.abs(w.cv-8.16496580927726)<1e-9);
 const h=housingMetrics(lot.housing,m.production);assert.equal(h.areaM2,4);assert.equal(h.birdsPerM2,2.5);
});
test('public synthetic demo full-cycle scenario is explicitly fictional and separate from cash ledger',()=>{
 const lot=validateState(sample).lots[0];assert.match(lot.profitPlan.source,/fict|educativo/i);
 const r=evaluatePlan(lot.profitPlan);assert.equal(r.income,200000);assert.equal(r.totalCost,150000);assert.equal(r.profit,50000);assert.equal(r.breakEven,6000);
});
