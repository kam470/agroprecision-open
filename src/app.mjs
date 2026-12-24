import { summarize } from './metrics.mjs';
import { initFarm, renderFarm } from './farm-ui.mjs';
import { initMarket, renderMarket } from './market-ui.mjs';
import { renderGrowth } from './growth.mjs';
import { initUniformity, renderUniformity } from './uniformity-ui.mjs';
import { genetic, referenceFor } from './catalog.mjs';
import { initCatalog, syncCatalog, initNutrition } from './library-ui.mjs';
import { PHASES, CATEGORIES, emptyState, validateState, migrateLegacy, addLot, updateLot, summarizeManagement, dailyCsv, ledgerCsv } from './management.mjs';

const $=id=>document.getElementById(id);
const KEY='agroprecision-open:v2', LEGACY='agroprecision-open:v1';
let state=emptyState(), storageError='';
try{
  const current=localStorage.getItem(KEY);
  if(current!==null)state=validateState(JSON.parse(current));
  else{
    const old=localStorage.getItem(LEGACY);
    if(old!==null){state=migrateLegacy(JSON.parse(old));localStorage.setItem(KEY,JSON.stringify(state));}
  }
}catch{storageError='No se pudo cargar o migrar la copia local. Los datos originales no se han borrado. No se guardarán cambios hasta resolverlo.';}
const active=()=>state.lots.find(l=>l.id===state.activeId)??null;
const uid=()=>globalThis.crypto?.randomUUID?.()??(Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
const fmt=(v,unit='',digits=2)=>v==null?'—':new Intl.NumberFormat('es-CO',{maximumFractionDigits:digits}).format(v)+(unit?' '+unit:'');
const money=v=>fmt(v,'COP',0);
const phaseName=p=>Object.hasOwn(PHASES,p)?PHASES[p]:'—';
function status(message,error=false){$('status').textContent=message;$('status').classList.toggle('error',error);}
function commit(next){
  if(storageError)throw new Error(storageError);
  validateState(next);
  localStorage.setItem(KEY,JSON.stringify(next));
  state=next;render();
}
function changeLot(changes){const lot=active();if(!lot)throw new Error('Selecciona un lote.');commit(updateLot(state,lot.id,changes));}
function attempt(fn){try{fn();}catch(e){status(e.message,true);}}
function metric(container,values){
  container.replaceChildren();
  for(const [label,value] of values){const box=document.createElement('div');box.className='metric';const name=document.createElement('span');name.textContent=label;const number=document.createElement('strong');number.textContent=value;box.append(name,number);container.append(box);}
}
function row(values){const tr=document.createElement('tr');for(const v of values){const td=document.createElement('td');td.textContent=v;tr.append(td);}return tr;}
function button(label,cls,onClick){const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.onclick=onClick;return b;}
const dailyFields=['age','weightG','feedKg','deaths','phase','waterL','temperatureC','humidityPct'];
function clearForms(){$('daily').reset();$('transaction').reset();}
function render(){
  const lot=active(),flock=lot?.flock??null;
  renderFarm(lot,!!storageError);
  renderUniformity(lot,!!storageError);
  renderMarket(lot,!!storageError);
  syncCatalog(flock,!!storageError);
  $('lot-select').replaceChildren();
  if(!state.lots.length){const opt=document.createElement('option');opt.value='';opt.textContent='Sin lotes';$('lot-select').append(opt);}
  else if(!lot){const opt=document.createElement('option');opt.value='';opt.textContent='Selecciona un lote';$('lot-select').append(opt);}
  for(const item of state.lots){const opt=document.createElement('option');opt.value=item.id;opt.textContent=item.flock.name+' · '+item.flock.initialBirds+' aves iniciales';$('lot-select').append(opt);}
  $('lot-select').value=state.activeId??'';$('lot-select').disabled=!state.lots.length||!!storageError;
  $('lot-count').textContent=state.lots.length+' lote(s) guardados en este navegador';
  for(const element of $('setup').elements)element.disabled=!!storageError;
  for(const form of ['daily','transaction'])for(const element of $(form).elements)element.disabled=!lot||!!storageError;
  for(const id of ['export','ledger-export','reset'])$(id).disabled=!lot||!!storageError;
  $('backup').disabled=!state.lots.length;$('restore').disabled=!!storageError;$('new-lot').disabled=!!storageError;
  $('setup-note').textContent=flock?'Lote activo: '+flock.name+' · '+flock.initialBirds+' aves al inicio, día '+flock.initialAge+', '+flock.initialWeightG+' g/ave.':'Crea un lote o selecciona uno existente.';
  for(const id of ['indicators','history','ledger','environment-metrics','economic-metrics'])$(id).replaceChildren();
  $('coverage').textContent='';$('environment-note').textContent='';
  if(!lot){$('indicators').textContent='Configura tu primer lote.';renderGrowth(null,[],null);return;}
  const m=summarize(flock,lot.records),a=summarizeManagement(lot);
  renderGrowth(flock,lot.records,m);$('reference-select').disabled=true;
  metric($('indicators'),[['Edad',fmt(m.age,'d',0)],['Aves vivas registradas',fmt(m.birds,'',0)],['Mortalidad registrada',fmt(m.mortalityPct,'%')],['Consumo registrado',fmt(m.feedKg,'kg')],['Peso medio actual',fmt(m.weightG,'g',1)],['Ganancia media diaria',fmt(m.avgDailyGainG,'g/d')],['Biomasa viva estimada',fmt(m.biomassKg,'kg')],['Conversión aparente',fmt(m.apparentFcr,'kg/kg')]]);
  metric($('environment-metrics'),[['Agua registrada',fmt(a.waterL,'L')],['Agua / alimento · días con datos',fmt(a.waterFeedRatio,'L/kg')],['Última temperatura',fmt(a.temperatureC,'°C',1)],['Última humedad',fmt(a.humidityPct,'%',1)],['Última fase',phaseName(a.phase)]]);
  $('environment-note').textContent=a.waterDays+' de '+m.elapsedDays+' días transcurridos tienen registro de agua. '+(a.latestAge===null?'Sin registros diarios.':'Último día registrado: '+a.latestAge+'.');
  metric($('economic-metrics'),[['Egresos registrados',money(a.expensesCOP)],['Ingresos registrados',money(a.incomeCOP)],['Saldo de caja',money(a.netCashCOP)],['Compras de alimento',money(a.feedExpenseCOP)],['Egresos / ave inicial',money(a.expensePerInitialBirdCOP)]]);
  $('coverage').textContent=m.missingDays?'Hay '+m.missingDays+' días sin registro; los acumulados son parciales y la conversión no se calcula.':'Sin días omitidos dentro del intervalo registrado.';
  $('daily').elements.age.min=flock.initialAge+1;$('daily').elements.age.value=m.age+1;
  for(const r of [...lot.records].sort((a,b)=>a.age-b.age)){
    const tr=row([r.age,fmt(r.weightG),fmt(r.feedKg),r.deaths,fmt(r.waterL),fmt(r.temperatureC),fmt(r.humidityPct),phaseName(r.phase)]);
    const td=document.createElement('td');
    const edit=button('Editar','secondary',()=>{for(const f of dailyFields)$('daily').elements[f].value=r[f]??'';location.hash='daily-section';requestAnimationFrame(()=>$('daily').elements.weightG.focus());});
    const remove=button('Eliminar','danger',()=>{if(confirm('¿Eliminar el registro del día '+r.age+'?'))attempt(()=>{changeLot({records:active().records.filter(x=>x.age!==r.age)});status('Registro eliminado.');});});
    edit.disabled=remove.disabled=!!storageError;td.append(edit,remove);tr.append(td);$('history').append(tr);
  }
  for(const t of [...lot.transactions].sort((a,b)=>b.date.localeCompare(a.date))){
    const tr=row([t.date,CATEGORIES[t.category],t.kind==='income'?'Ingreso':'Egreso',money(t.amountCOP),t.note]);
    const td=document.createElement('td'),del=button('Eliminar','danger',()=>{if(confirm('¿Eliminar este movimiento?'))attempt(()=>{changeLot({transactions:active().transactions.filter(x=>x.id!==t.id)});status('Movimiento eliminado.');});});del.disabled=!!storageError;td.append(del);tr.append(td);$('ledger').append(tr);
  }
}
$('new-lot').onclick=()=>{$('setup').reset();$('setup').elements.name.focus();};
$('lot-select').onchange=e=>attempt(()=>{clearForms();commit({...state,activeId:e.target.value||null});status('Lote seleccionado.');});
$('setup').onsubmit=e=>{e.preventDefault();attempt(()=>{const f=new FormData(e.target);const flock={name:String(f.get('name')).trim(),initialBirds:Number(f.get('initialBirds')),initialAge:Number(f.get('initialAge')),initialWeightG:Number(f.get('initialWeightG')),geneticId:genetic(f.get('referenceId'))?.id??'',referenceId:referenceFor(f.get('referenceId'))};clearForms();commit(addLot(state,uid(),flock));e.target.reset();status('Lote creado; los otros lotes se conservaron.');});};
$('daily').onsubmit=e=>{e.preventDefault();attempt(()=>{const lot=active();if(!lot)return;const f=new FormData(e.target);const opt=name=>f.get(name)===''?null:Number(f.get(name));const r={age:Number(f.get('age')),weightG:opt('weightG'),feedKg:Number(f.get('feedKg')),deaths:Number(f.get('deaths')),waterL:opt('waterL'),temperatureC:opt('temperatureC'),humidityPct:opt('humidityPct'),phase:String(f.get('phase')||'')};changeLot({records:[...lot.records.filter(x=>x.age!==r.age),r]});const nextAge=$('daily').elements.age.value;e.target.reset();$('daily').elements.age.value=nextAge;status('Registro guardado.');});};

$('transaction').onsubmit=e=>{e.preventDefault();attempt(()=>{const lot=active();if(!lot)return;const f=new FormData(e.target),category=String(f.get('category')),t={id:uid(),date:String(f.get('date')),category,kind:['bird_sale','other_income'].includes(category)?'income':'expense',amountCOP:Number(f.get('amountCOP')),note:String(f.get('note')||'').trim()};changeLot({transactions:[...lot.transactions,t]});e.target.reset();status('Movimiento registrado.');});};
function download(filename,content,mime){const url=URL.createObjectURL(new Blob([content],{type:mime}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('export').onclick=()=>{const lot=active();if(lot)download('registros-avicolas.csv',dailyCsv(lot.records),'text/csv;charset=utf-8');};
$('ledger-export').onclick=()=>{const lot=active();if(lot)download('movimientos-cop.csv',ledgerCsv(lot.transactions),'text/csv;charset=utf-8');};
$('backup').onclick=()=>download('agroprecision-todos-los-lotes.json',JSON.stringify(state,null,2),'application/json');
$('restore').onclick=()=>$('restore-file').click();
$('restore-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>10*1024*1024)throw new Error('Copia mayor a 10 MB.');const raw=JSON.parse(await file.text());const restored=raw.schemaVersion===2?validateState(raw):migrateLegacy(raw);if(confirm('Esta copia contiene '+restored.lots.length+' lote(s). Reemplazará TODOS los datos actuales. ¿Ya guardaste una copia y deseas continuar?')){clearForms();commit(restored);status('Copia restaurada.');}}catch(err){status(err.message,true);}finally{e.target.value='';}};
$('reset').onclick=()=>{const lot=active();if(lot&&confirm('¿Eliminar definitivamente el lote '+lot.flock.name+' y sus registros? Exporta una copia antes de hacerlo.'))attempt(()=>{const lots=state.lots.filter(l=>l.id!==lot.id);clearForms();commit({...state,lots,activeId:lots[0]?.id??null});status('Lote eliminado.');});};
initCatalog(id=>attempt(()=>{const lot=active();if(!lot)return;changeLot({flock:{...lot.flock,geneticId:genetic(id)?.id??'',referenceId:referenceFor(id)}});status('Identidad genética del lote actualizada.');}));
initUniformity({active,changeLot,status,download,blocked:()=>!!storageError});initNutrition();initFarm({active,changeLot,status,blocked:()=>!!storageError,production:lot=>summarize(lot.flock,lot.records)});initMarket({active,changeLot,status,blocked:()=>!!storageError,production:lot=>summarize(lot.flock,lot.records)});render();if(storageError)status(storageError,true);
