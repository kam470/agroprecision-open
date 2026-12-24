import {parseWeights,summarizeWeights,registeredPopulation,weighingCsv} from './uniformity.mjs';
const $=id=>document.getElementById(id);
const fmt=(n,d=2)=>new Intl.NumberFormat('es-CO',{maximumFractionDigits:d}).format(n);
let ctx=null,lotId=null,selectedAge=null,editingAge=null;
function node(tag,value,cls){const e=document.createElement(tag);if(value!=null)e.textContent=value;if(cls)e.className=cls;return e;}
function action(label,cls,fn,disabled){const b=node('button',label,cls);b.type='button';b.disabled=disabled;b.onclick=fn;return b;}
function clear(lot){const f=$('weighing-form');f.reset();editingAge=null;f.elements.age.readOnly=false;f.elements.age.min=lot?.flock.initialAge??0;f.elements.age.value=lot?Math.max(lot.flock.initialAge,...lot.records.map(r=>r.age)):'';$('weighing-save').textContent='Guardar muestra';$('weighing-cancel').hidden=true;}
function show(lot,sample){
 const metrics=$('uniformity-metrics'),bands=$('uniformity-bands');metrics.replaceChildren();bands.replaceChildren();$('uniformity-note').textContent='';
 if(!sample){$('uniformity-title').textContent='Sin muestras guardadas';return;}
 const s=summarizeWeights(sample.weights),p=registeredPopulation(lot,sample.age);
 $('uniformity-title').textContent='Resultados · día '+sample.age;
 for(const [label,value] of [['Aves pesadas',fmt(s.n,0)],['Peso medio',fmt(s.mean,1)+' g'],['Mediana',fmt(s.median,1)+' g'],['Uniformidad ±10%',fmt(s.uniformityPct,1)+' %'],['Coeficiente de variación',fmt(s.cv,2)+' %'],['Desviación estándar muestral',fmt(s.sd,1)+' g'],['Peso mínimo',fmt(s.min,1)+' g'],['Peso máximo',fmt(s.max,1)+' g']]){const box=node('div',null,'metric');box.append(node('span',label),node('strong',value));metrics.append(box);}
 const groups=[['Por debajo de '+fmt(s.low,1)+' g',s.below,'below'],['Dentro de ±10% de la media',s.within,'within'],['Por encima de '+fmt(s.high,1)+' g',s.above,'above']];
 for(const [label,n,cls] of groups){const line=node('div',null,'uniformity-band');const header=node('div',null,'uniformity-band-label');header.append(node('span',label),node('strong',n+' / '+s.n+' · '+fmt(100*n/s.n,1)+' %'));const track=node('div',null,'uniformity-track');const fill=node('div',null,'uniformity-fill '+cls);fill.style.width=(100*n/s.n)+'%';track.append(fill);line.append(header,track);bands.append(line);}
 $('uniformity-note').textContent='Muestra: '+s.n+' de '+p.birds+' aves vivas registradas a esa edad.'+(p.complete?'':' El historial diario hasta esa edad es incompleto: el total vivo puede diferir del real.')+' La representatividad depende de cómo se eligieron las aves. Estos resultados no modifican el peso medio diario ni diagnostican problemas.';
}
export function initUniformity(context){
 ctx=context;
 $('weighing-form').onsubmit=e=>{e.preventDefault();try{
  const lot=ctx.active();if(!lot||ctx.blocked())return;
  const f=e.target,age=Number(f.elements.age.value),weights=parseWeights(f.elements.weights.value),previous=lot.weighings??[];
  if(editingAge===null&&previous.some(s=>s.age===age))throw Error('Ya existe una muestra para ese día. Usa Editar en el historial.');
  selectedAge=age;ctx.changeLot({weighings:[...previous.filter(s=>s.age!==age),{age,weights}].sort((a,b)=>a.age-b.age)});
  clear(ctx.active());ctx.status('Muestra de pesajes guardada.');
 }catch(err){ctx.status(err.message,true);}};
 $('weighing-cancel').onclick=()=>clear(ctx.active());
 $('weighing-export').onclick=()=>{const lot=ctx.active();if(lot?.weighings?.length)ctx.download('pesajes-individuales.csv',weighingCsv(lot.weighings),'text/csv;charset=utf-8');};
}
export function renderUniformity(lot,blocked){
 const f=$('weighing-form'),rows=$('weighing-history');rows.replaceChildren();
 if(lotId!==(lot?.id??null)){lotId=lot?.id??null;selectedAge=null;clear(lot);}
 for(const element of f.elements)element.disabled=!lot||blocked;
 $('weighing-export').disabled=!lot?.weighings?.length;
 $('weighing-context').textContent=lot?'Lote activo: '+lot.flock.name:'Crea o selecciona un lote para registrar pesajes.';
 if(!lot){show(null,null);return;}
 const samples=[...(lot.weighings??[])].sort((a,b)=>b.age-a.age);
 const selected=samples.find(s=>s.age===selectedAge)??samples[0];selectedAge=selected?.age??null;show(lot,selected);
 for(const sample of samples){
  const s=summarizeWeights(sample.weights),tr=node('tr');
  for(const value of [sample.age,s.n,fmt(s.mean,1),fmt(s.uniformityPct,1)+' %',fmt(s.cv,2)+' %'])tr.append(node('td',String(value)));
  const td=node('td');
  td.append(action('Ver','secondary',()=>{selectedAge=sample.age;show(ctx.active(),sample);},false),
    action('Editar','secondary',()=>{editingAge=sample.age;selectedAge=sample.age;f.elements.age.value=sample.age;f.elements.age.readOnly=true;f.elements.weights.value=sample.weights.join('\n');$('weighing-save').textContent='Actualizar muestra';$('weighing-cancel').hidden=false;show(ctx.active(),sample);f.elements.weights.focus();},blocked),
    action('Eliminar','danger',()=>{if(!confirm('¿Eliminar la muestra del día '+sample.age+'?'))return;try{ctx.changeLot({weighings:(ctx.active().weighings??[]).filter(x=>x.age!==sample.age)});if(editingAge===sample.age)clear(ctx.active());ctx.status('Muestra eliminada.');}catch(err){ctx.status(err.message,true);}},blocked));
  tr.append(td);rows.append(tr);
 }
}
