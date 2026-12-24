import { summarize } from './metrics.mjs';
import { validateFarmLot } from './farm.mjs';
import { validateMarketLot } from './market.mjs';
import { validateWeighings } from './uniformity.mjs';

export const PHASES = Object.freeze({starter:'Iniciación',grower:'Crecimiento',finisher:'Finalización',other:'Otra'});
export const CATEGORIES = Object.freeze({
  chicks:'Compra de aves', feed:'Alimento', bedding:'Cama', health:'Sanidad', utilities:'Agua y energía', labor:'Mano de obra', transport:'Transporte', other:'Otros gastos', bird_sale:'Venta de aves', other_income:'Otros ingresos'
});
const REVENUE = new Set(['bird_sale','other_income']);
export const emptyState = () => ({schemaVersion:2,activeId:null,lots:[]});
const validId = id => typeof id==='string' && id.length>0 && id.length<=100;
const finite = (v,min,max=Infinity) => typeof v==='number' && Number.isFinite(v) && v>=min && v<=max;
const optional = (v,min,max=Infinity) => v==null || finite(v,min,max);
const known = (obj,key) => typeof key==='string' && Object.hasOwn(obj,key);
function assert(condition,message){if(!condition)throw new Error(message);}
export function validateDaily(record){
  assert(optional(record.waterL,0),'Agua: valor no válido.');
  assert(optional(record.temperatureC,-273.15),'Temperatura: valor no válido.');
  assert(optional(record.humidityPct,0,100),'Humedad: debe estar entre 0 y 100%.');
  assert(record.phase==null || record.phase==='' || known(PHASES,record.phase),'Fase alimenticia no válida.');
  return record;
}
export function validateTransaction(t){
  assert(t && validId(t.id),'Identificador de movimiento no válido.');
  assert(known(CATEGORIES,t.category),'Categoría no válida.');
  assert(t.kind===(REVENUE.has(t.category)?'income':'expense'),'Tipo de movimiento no coincide con la categoría.');
  assert(typeof t.date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(t.date),'Fecha no válida.');
  const dt=new Date(t.date+'T00:00:00Z');
  assert(Number.isFinite(dt.getTime()) && dt.toISOString().slice(0,10)===t.date,'Fecha no válida.');
  assert(Number.isSafeInteger(t.amountCOP) && t.amountCOP>0,'Introduce un valor entero positivo en COP.');
  assert(typeof t.note==='string' && t.note.length<=200,'Nota no válida.');
  return t;
}
export function validateState(state){
  assert(state && state.schemaVersion===2 && Array.isArray(state.lots),'Formato de datos no reconocido.');
  const ids=new Set();
  for(const lot of state.lots){
    assert(lot && validId(lot.id) && !ids.has(lot.id),'Identificador de lote duplicado o no válido.');
    ids.add(lot.id);
    assert(lot.flock && typeof lot.flock.name==='string' && lot.flock.name.trim().length>0 && lot.flock.name.length<=80,'Nombre de lote no válido.');
    assert(Array.isArray(lot.records) && Array.isArray(lot.transactions),'Registros de lote no válidos.');
    for(const r of lot.records){assert(r && typeof r==='object','Registro diario no válido.');validateDaily(r);}
    summarize(lot.flock,lot.records);
    validateFarmLot(lot);
    validateMarketLot(lot);
    validateWeighings(lot);
    const tids=new Set();
    for(const t of lot.transactions){validateTransaction(t);assert(!tids.has(t.id),'Movimiento duplicado.');tids.add(t.id);}
    const total=lot.transactions.reduce((n,t)=>n+t.amountCOP,0);
    assert(Number.isSafeInteger(total),'Total de movimientos demasiado grande.');
  }
  assert(state.activeId===null || ids.has(state.activeId),'Lote activo no válido.');
  return state;
}
export function migrateLegacy(legacy,id='legacy-1'){
  if(!legacy || typeof legacy!=='object' || !('flock' in legacy) || !Array.isArray(legacy.records))throw new Error('La copia anterior no es válida.');
  if(legacy.flock===null){assert(legacy.records.length===0,'Copia anterior inconsistente.');return emptyState();}
  return validateState({schemaVersion:2,activeId:id,lots:[{id,flock:{...legacy.flock},records:legacy.records.map(r=>({...r})),transactions:[]}]});
}
export function addLot(state,id,flock){
  return validateState({...state,activeId:id,lots:[...state.lots,{id,flock,records:[],transactions:[]}]});
}
export function updateLot(state,id,changes){
  assert(state.lots.some(l=>l.id===id),'Lote no encontrado.');
  return validateState({...state,lots:state.lots.map(l=>l.id===id?{...l,...changes,id}:l)});
}
export function summarizeManagement(lot){
  const production=summarize(lot.flock,lot.records);
  const sorted=[...lot.records].sort((a,b)=>a.age-b.age);
  const water=sorted.filter(r=>r.waterL!=null);
  const waterL=water.length?water.reduce((sum,r)=>sum+r.waterL,0):null;
  const pairedFeed=water.reduce((sum,r)=>sum+r.feedKg,0);
  const waterFeedRatio=water.length && pairedFeed>0?waterL/pairedFeed:null;
  const last=sorted.at(-1);
  let expensesCOP=0,incomeCOP=0,feedExpenseCOP=0;
  for(const t of lot.transactions){
    validateTransaction(t);
    if(t.kind==='expense'){expensesCOP+=t.amountCOP;if(t.category==='feed')feedExpenseCOP+=t.amountCOP;}
    else incomeCOP+=t.amountCOP;
  }
  return {production,waterL,waterDays:water.length,waterFeedRatio,temperatureC:last?.temperatureC??null,humidityPct:last?.humidityPct??null,phase:last?.phase||null,latestAge:last?.age??null,expensesCOP,incomeCOP,feedExpenseCOP,netCashCOP:incomeCOP-expensesCOP,expensePerInitialBirdCOP:expensesCOP/lot.flock.initialBirds};
}
export function dailyCsv(records){
  return ['edad_dias,peso_promedio_g,alimento_consumido_kg,bajas,agua_l,temperatura_c,humedad_pct,fase',
    ...[...records].sort((a,b)=>a.age-b.age).map(r=>[r.age,r.weightG??'',r.feedKg,r.deaths,r.waterL??'',r.temperatureC??'',r.humidityPct??'',known(PHASES,r.phase)?r.phase:''].join(','))].join('\n')+'\n';
}
// Quote and guard free-text cells against spreadsheet formula interpretation.
function csvCell(v){let s=String(v??'');if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
export function ledgerCsv(transactions){
  return ['fecha,tipo,categoria,valor_cop,nota',...[...transactions].sort((a,b)=>a.date.localeCompare(b.date)).map(t=>[t.date,t.kind,t.category,t.amountCOP,t.note].map(csvCell).join(','))].join('\n')+'\n';
}
