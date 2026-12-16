import { summarize, toCsv } from './metrics.mjs';
import { getReference } from './references.mjs';
import { renderGrowth } from './growth.mjs';
const $ = id => document.getElementById(id);
const key = 'agroprecision-open:v1';
let state = { flock: null, records: [] };
let storageError = '';
try {
  const stored = localStorage.getItem(key);
  if (stored) {
    const parsed = JSON.parse(stored);
    if (parsed.flock) summarize(parsed.flock, parsed.records);
    state = parsed;
  }
} catch { storageError = 'No se pudo cargar la copia local.'; }
function status(message, error = false) { $('status').textContent = message; $('status').classList.toggle('error', error); }
function commit(next) {
  if (next.flock) summarize(next.flock, next.records);
  localStorage.setItem(key, JSON.stringify(next));
  state = next; render();
}
const fmt = (v, unit = '', digits = 2) => v === null ? '—' : `${new Intl.NumberFormat('es-CO',{maximumFractionDigits:digits}).format(v)}${unit ? ' ' + unit : ''}`;
function render() {
  const flock = state.flock;
  for (const element of $('setup').elements) element.disabled = Boolean(flock);
  for (const element of $('daily').elements) element.disabled = !flock;
  for (const id of ['export','backup','reset']) $(id).disabled = !flock;
  $('setup-note').textContent = flock ? `Lote: ${flock.name} · ${flock.initialBirds} aves al inicio, día ${flock.initialAge}, ${flock.initialWeightG} g/ave.` : '';
  $('indicators').replaceChildren(); $('history').replaceChildren(); $('coverage').textContent = '';
  if (!flock) { $('indicators').textContent = 'Configura tu primer lote.'; renderGrowth(null, [], null); return; }
  const m = summarize(flock,state.records);
  renderGrowth(flock,state.records,m);
  const values = [['Edad',fmt(m.age,'d',0)],['Aves vivas registradas',fmt(m.birds,'',0)],['Mortalidad registrada',fmt(m.mortalityPct,'%')],['Consumo registrado',fmt(m.feedKg,'kg')],['Peso medio actual',fmt(m.weightG,'g',1)],['Ganancia media diaria',fmt(m.avgDailyGainG,'g/d')],['Biomasa viva estimada',fmt(m.biomassKg,'kg')],['Conversión aparente',fmt(m.apparentFcr,'kg/kg')]];
  for (const [label, value] of values) {
    const box = document.createElement('div'); box.className='metric';
    const name=document.createElement('span'); name.textContent=label;
    const number=document.createElement('strong'); number.textContent=value;
    box.append(name,number); $('indicators').append(box);
  }
  $('coverage').textContent = m.missingDays ? `Hay ${m.missingDays} días sin registro; los acumulados son parciales y la conversión no se calcula.` : 'Sin días omitidos dentro del intervalo registrado.';
  $('daily').elements.age.min = flock.initialAge+1;
  $('daily').elements.age.value = m.age+1;
  for (const r of [...state.records].sort((a,b)=>a.age-b.age)) {
    const row=document.createElement('tr');
    for(const val of [r.age,fmt(r.weightG),fmt(r.feedKg),r.deaths]) {const td=document.createElement('td');td.textContent=val;row.append(td);}
    const cell=document.createElement('td');const edit=document.createElement('button');edit.className='secondary';edit.textContent='Editar';edit.onclick=()=>{for(const field of ['age','weightG','feedKg','deaths']) $('daily').elements[field].value=r[field]??'';$('daily').elements.weightG.focus();};
    const remove=document.createElement('button');remove.className='danger';remove.textContent='Eliminar';remove.style.marginLeft='6px';remove.onclick=()=>{if(!confirm(`Eliminar el registro del día ${r.age}?`))return;try{commit({...state,records:state.records.filter(x=>x.age!==r.age)});status('Registro eliminado.');}catch(e){status(e.message,true);}};
    cell.append(edit,remove);row.append(cell);$('history').append(row);
  }
}
$('setup').addEventListener('submit',e=>{e.preventDefault();try{const form=new FormData(e.target);const name=String(form.get('name')).trim();if(!name)throw new Error('Introduce el nombre del lote.');commit({flock:{name,initialBirds:Number(form.get('initialBirds')),initialAge:Number(form.get('initialAge')),initialWeightG:Number(form.get('initialWeightG')),referenceId:getReference(form.get('referenceId'))?form.get('referenceId'):''},records:[]});status('Lote creado.');}catch(e){status(e.message,true);}});
$('daily').addEventListener('submit',e=>{e.preventDefault();if(!state.flock)return;try{const form=new FormData(e.target);const record={age:Number(form.get('age')),weightG:form.get('weightG')===''?null:Number(form.get('weightG')),feedKg:Number(form.get('feedKg')),deaths:Number(form.get('deaths'))};const records=[...state.records.filter(r=>r.age!==record.age),record];commit({...state,records});for(const field of ['weightG','feedKg']) e.target.elements[field].value='';e.target.elements.deaths.value=0;status('Registro guardado.');}catch(e){status(e.message,true);}});
function download(filename,content,mime){const url=URL.createObjectURL(new Blob([content],{type:mime}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('export').onclick=()=>download('registros-avicolas.csv',toCsv(state.records),'text/csv;charset=utf-8');
$('backup').onclick=()=>download('lote-agroprecision.json',JSON.stringify(state,null,2),'application/json');
$('reset').onclick=()=>{if(confirm('Se borrará el lote local. Exporta antes si quieres conservarlo. ¿Continuar?')){try{commit({flock:null,records:[]});$('setup').reset();$('daily').reset();status('Listo para configurar un nuevo lote.');}catch(e){status(e.message,true);}}};
$('reference-select').addEventListener('change',e=>{if(!state.flock)return;try{const id=e.target.value;commit({...state,flock:{...state.flock,referenceId:getReference(id)?id:''}});status('Referencia actualizada; mediciones conservadas.');}catch(err){status(err.message,true);render();}});
render();if(storageError)status(storageError,true);
