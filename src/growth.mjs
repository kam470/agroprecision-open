import { REFERENCES, getReference, compareWeight, MILESTONES } from './references.mjs';
const ns='http://www.w3.org/2000/svg';
const $=id=>document.getElementById(id);
const format=(n,d=1)=>new Intl.NumberFormat('es-CO',{maximumFractionDigits:d}).format(n);
function el(tag,attrs={},text){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n;}
function points(flock,records){
  if(!flock)return [];
  return [{age:flock.initialAge,weightG:flock.initialWeightG},...records.filter(r=>typeof r.weightG==='number')].sort((a,b)=>a.age-b.age);
}
export function renderGrowth(flock,records,summary){
  const selected=getReference(flock?.referenceId);
  const refs=selected?[[flock.referenceId,selected]]:Object.entries(REFERENCES);
  const measured=points(flock,records);
  const referenceText=flock?selected?selected.name+' · edición 2022':'Línea sin identificar: no se calcula cumplimiento.':'Configura un lote para iniciar mediciones.';
  $('reference-label').textContent=referenceText;
  $('reference-select').disabled=!flock;
  $('reference-select').value=selected?flock.referenceId:'';
  const result=summary&&selected?compareWeight(flock.referenceId,summary.age,summary.weightG):null;
  $('reference-target').textContent=result?format(result.targetG,0)+' g':'—';
  $('reference-delta').textContent=result?(result.differenceG>0?'+':'')+format(result.differenceG,1)+' g':'—';
  $('reference-attainment').textContent=result?format(result.attainmentPct)+' %':'—';
  $('reference-note').textContent=result?'Comparación a los '+summary.age+' días. No indica por sí sola salud, calidad ni rentabilidad.':!selected?'Selecciona la línea únicamente si está identificada. Las curvas se muestran como referencia.':'Sin peso registrado para esta edad, o fuera del intervalo de referencia (0–45 días).';
  const svg=$('growth-chart');svg.replaceChildren();
  const w=800,h=310,p={l:66,r:22,t:16,b:45};
  const maxAge=Math.max(45,...measured.map(r=>r.age));
  const maxG=Math.ceil(Math.max(4000,...measured.map(r=>r.weightG))/1000)*1000;
  const x=age=>p.l+age/maxAge*(w-p.l-p.r);
  const y=weight=>h-p.b-weight/maxG*(h-p.t-p.b);
  svg.append(el('title',{},'Peso vivo promedio por edad: objetivos genéticos y mediciones registradas'));
  for(let i=0;i<=4;i++){const value=maxG*i/4;const yy=y(value);svg.append(el('line',{x1:p.l,y1:yy,x2:w-p.r,y2:yy,stroke:'#dce6e0'}),el('text',{x:p.l-8,y:yy+4,'text-anchor':'end',class:'axis'},format(value,0)));}
  const ticks=[...MILESTONES.filter(d=>d<=maxAge)];if(maxAge>45)ticks.push(maxAge);
  for(const d of ticks)svg.append(el('text',{x:x(d),y:h-p.b+18,'text-anchor':'middle',class:'axis'},String(d)));
  svg.append(el('text',{x:p.l,y:12,class:'axis'},'g/ave'),el('text',{x:w/2,y:h-5,'text-anchor':'middle',class:'axis'},'Edad (días)'));
  const colors={ross308:'#2766a1',cobb500:'#ab641d'};
  for(const [id,ref] of refs){svg.append(el('polyline',{points:ref.weightG.map((weight,age)=>x(age)+','+y(weight)).join(' '),fill:'none',stroke:colors[id],'stroke-width':2.5,'stroke-dasharray':'7 4','stroke-linejoin':'round'}));}
  // Points are connected only to display observed progression, not to impute missing weights.
  if(measured.length>1)svg.append(el('polyline',{points:measured.map(r=>x(r.age)+','+y(r.weightG)).join(' '),fill:'none',stroke:'#16734c','stroke-width':3,'stroke-linejoin':'round'}));
  for(const r of measured){const dot=el('circle',{cx:x(r.age),cy:y(r.weightG),r:4.5,fill:'#16734c',stroke:'#fff','stroke-width':1.5});dot.append(el('title',{},'Día '+r.age+': '+format(r.weightG)+' g medidos'));svg.append(dot);}
  $('reference-legend').replaceChildren();
  for(const [id,ref] of refs){const span=document.createElement('span');span.className='legend-item';const line=document.createElement('i');line.style.borderColor=colors[id];span.append(line,document.createTextNode(ref.name+' · objetivo'));$('reference-legend').append(span);}
  const observed=document.createElement('span');observed.className='legend-item';const line=document.createElement('i');line.className='observed';observed.append(line,document.createTextNode('Mediciones registradas'));$('reference-legend').append(observed);
  const body=$('reference-table');body.replaceChildren();
  for(const age of MILESTONES){const tr=document.createElement('tr');for(const value of [age,format(REFERENCES.ross308.weightG[age],0),format(REFERENCES.cobb500.weightG[age],0)]){const td=document.createElement('td');td.textContent=value;tr.append(td);}body.append(tr);}
  $('reference-sources').replaceChildren();
  for(const ref of Object.values(REFERENCES)){const li=document.createElement('li');const a=document.createElement('a');a.href=ref.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=ref.source;li.append(a);$('reference-sources').append(li);}
}
