import {BIO_ITEMS,EVENT_TYPES,HOUSE_TYPES,CHECK_STATUS,housingMetrics,inspectionCounts} from './farm.mjs';
import {DISEASES,FARM_PHOTOS} from './farm-library.mjs';
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const a=(text,url)=>{const e=el('a',text);e.href=url;e.target='_blank';e.rel='noopener noreferrer';return e;};
const fmt=(n,d=2)=>n==null?'—':new Intl.NumberFormat('es-CO',{maximumFractionDigits:d}).format(n);
const NS='http://www.w3.org/2000/svg';
function svg(tag,attrs={},text){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n;}
const num=v=>v===''?null:Number(v);
const dateNow=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const id=()=>crypto.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
let api,previousId=null;
function say(s,error=false){api.status(s,error);}
function go(fn){try{fn();}catch(e){say(e.message,true);}}
function metric(box,values){box.replaceChildren();for(const [k,v] of values){const m=el('div',null,'metric');m.append(el('span',k),el('strong',v));box.append(m);}}
function recordRow(container,values,remove){
 const tr=el('tr');for(const value of values)tr.append(el('td',value));const cell=el('td');const b=el('button','Eliminar','danger');b.type='button';b.disabled=api.blocked();b.onclick=()=>{if(confirm('¿Eliminar este registro?'))go(remove);};cell.append(b);tr.append(cell);container.append(tr);
}
function plan(h){
 const s=$('house-plan');s.replaceChildren();s.append(svg('title',{},'Esquema de galpón, no plano constructivo'));
 if(!h){s.append(svg('text',{x:360,y:155,'text-anchor':'middle',fill:'#526f64','font-size':18},'Registra las dimensiones útiles del galpón'));return;}
 const scale=Math.min(510/h.lengthM,220/h.widthM),w=h.lengthM*scale,hh=h.widthM*scale,x=(720-w)/2,y=(330-hh)/2;
 const pattern=svg('pattern',{id:'floor-grid',width:16,height:16,patternUnits:'userSpaceOnUse'});pattern.append(svg('path',{d:'M 16 0 L 0 0 0 16',fill:'none',stroke:'#d5e5d9','stroke-width':.7}));const defs=svg('defs');defs.append(pattern);s.append(defs,svg('rect',{x,y,width:w,height:hh,fill:'#eaf3e9',stroke:'#527966','stroke-width':2,rx:2}),svg('rect',{x,y,width:w,height:hh,fill:'url(#floor-grid)'}));
 s.append(svg('line',{x1:x,y1:y-15,x2:x+w,y2:y-15,stroke:'#607b70'}),svg('text',{x:x+w/2,y:y-22,'text-anchor':'middle',fill:'#325747','font-size':13},fmt(h.lengthM)+' m'),svg('text',{x:x-12,y:y+hh/2,'text-anchor':'end',fill:'#325747','font-size':12},fmt(h.widthM)+' m'));
 const types=[['feeders','#c18b35'],['drinkers','#3387b3'],['heaters','#d56d37'],['fans','#637e8a']].filter(([k])=>h[k]>0);
 // At most 12 icons per row; the icon count is illustrative, not an equipment layout.
 types.forEach(([k,color],row)=>{const y2=y+hh*(row+1)/(types.length+1),count=Math.min(h[k],12);for(let i=0;i<count;i++){const x2=x+w*(i+1)/(count+1),r=Math.min(7,w/(count+1)/3,hh/(types.length+1)/4);s.append(svg('circle',{cx:x2,cy:y2,r,fill:color,stroke:'white','stroke-width':1}));}});
 s.append(svg('text',{x:360,y:320,'text-anchor':'middle',fill:'#536f61','font-size':12},HOUSE_TYPES[h.type]+' · distribución simbólica'));
}
function syncHouse(lot,changed){
 const h=lot?.housing??null,form=$('housing-form');
 if(changed||!form.dataset.dirty){for(const field of form.elements){if(!field.name)continue;field.value=h?.[field.name]??(field.name==='type'?'open':'');}form.dataset.dirty='';}
 const m=h?housingMetrics(h,api.production(lot)):null;
 metric($('housing-metrics'),[['Área útil',m?fmt(m.areaM2)+' m²':'—'],['Densidad registrada',m?.birdsPerM2==null?'—':fmt(m.birdsPerM2)+' aves/m²'],['Carga viva estimada',m?.kgPerM2==null?'—':fmt(m.kgPerM2)+' kg/m²'],['Aves / comedero',fmt(m?.birdsPerFeeder)],['Aves / bebedero',fmt(m?.birdsPerDrinker)]]);
 plan(h);
 $('housing-note').textContent=h?'Galpón: '+h.name+'. Cálculo solo para el lote activo, suponiendo que ocupa toda el área útil declarada. No suma otros lotes ni certifica la capacidad.':'Registra un galpón para visualizar área y densidad.';
}
function addLibrary(){
 const c=$('disease-cards');
 for(const d of DISEASES){const card=el('article',null,'library-card disease-card');const badge=el('div',null,'disease-visual');const icon=svg('svg',{viewBox:'0 0 100 60',width:'100%',height:'70','aria-hidden':'true'});icon.append(svg('circle',{cx:50,cy:30,r:24,fill:'#e3f0e7'}));
 const paths={resp:'M49 12V27 M49 27C26 10 20 29 27 44Q37 52 46 40L49 27 M51 27C74 10 80 29 73 44Q63 52 54 40L51 27',gut:'M30 15Q69 6 71 21Q72 32 41 28Q24 29 31 40Q45 48 65 39',immune:'M50 12L69 20V32Q67 46 50 52Q33 46 31 32V20Z M42 31L48 37L59 25',nerve:'M50 10V49 M50 23L28 16 M50 23L72 16 M50 34L28 42 M50 34L72 42'};
 icon.append(svg('path',{d:paths[d.icon],fill:'none',stroke:'#39775e','stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'}));badge.append(icon,el('span','Esquema educativo','muted'));card.append(badge,el('p',d.official?'VIGILANCIA OFICIAL':'FICHA SANITARIA','eyebrow small'),el('h3',d.name),el('p',d.agent,'catalog-purpose'));
 for(const [label,v] of [['Signos posibles',d.signs],['Transmisión',d.spread],['Prevención',d.prevention]]){const p=el('p');p.append(el('strong',label+': '),document.createTextNode(v));card.append(p);}
 card.append(el('p','Requiere evaluación profesional; los signos se superponen entre enfermedades.','muted'),a(d.source,d.url));c.append(card);}
 let loaded=false;
 function gallery(){const c=$('farm-gallery');c.replaceChildren();for(const p of FARM_PHOTOS){const f=el('figure',null,'library-card farm-photo');const page='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.file.replaceAll(' ','_'));const fallback=el('div','Ver fotografía original','photo-placeholder');if(loaded){const img=el('img');img.alt=p.name;img.loading='lazy';img.referrerPolicy='no-referrer';img.onerror=()=>img.replaceWith(fallback);img.src='https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(p.file.replaceAll(' ','_'))+'?width=640';f.append(img);}else f.append(fallback);const caption=el('figcaption');caption.append(el('strong',p.name),el('div',p.author,'muted'),a('Original',page),document.createTextNode(' · '),a(p.license,p.licenseUrl));f.append(caption);c.append(f);}}
 $('farm-photos').onclick=()=>{loaded=!loaded;$('farm-photos').textContent=loaded?'Ocultar fotos externas':'Cargar fotografías';gallery();};gallery();
}
function resetHealth(){for(const name of ['health-form','bio-form']){$(name).reset();$(name).elements.date.value=dateNow();}}
export function initFarm(callbacks){
 api=callbacks;const b=$('bio-items');
 for(const [key,label] of BIO_ITEMS){const wrap=el('label',label),select=el('select');select.name='check_'+key;for(const k of ['unknown','yes','no']){const o=el('option',CHECK_STATUS[k]);o.value=k;select.append(o);}wrap.append(select);b.append(wrap);}
 const types=$('health-form').elements.type;for(const [k,v] of Object.entries(EVENT_TYPES)){const o=el('option',v);o.value=k;types.append(o);}
 const houses=$('housing-form').elements.type;for(const [k,v] of Object.entries(HOUSE_TYPES)){const o=el('option',v);o.value=k;houses.append(o);}
 resetHealth();addLibrary();
 $('housing-form').addEventListener('input',()=>{$('housing-form').dataset.dirty='yes';});
 $('housing-form').onsubmit=e=>{e.preventDefault();go(()=>{const f=new FormData(e.target);const h={};for(const k of ['name','type','litter','ventilation','lighting','notes'])h[k]=String(f.get(k)??'').trim();for(const k of ['lengthM','widthM','heightM','feeders','drinkers','heaters','fans'])h[k]=num(String(f.get(k)??''));e.target.dataset.dirty='';api.changeLot({housing:h});say('Ficha de infraestructura guardada.');});};
 $('health-form').onsubmit=e=>{e.preventDefault();go(()=>{const lot=api.active();if(!lot)return;const f=new FormData(e.target),event={id:id()};for(const k of ['type','date','subject','signs','product','dose','route','responsible','notes','followUp'])event[k]=String(f.get(k)??'').trim();event.age=num(String(f.get('age')??''));event.affected=num(String(f.get('affected')??''));api.changeLot({healthEvents:[...(lot.healthEvents??[]),event]});e.target.reset();e.target.elements.date.value=dateNow();say('Evento sanitario registrado.');});};
 $('bio-form').onsubmit=e=>{e.preventDefault();go(()=>{const lot=api.active();if(!lot)return;const f=new FormData(e.target),inspection={id:id(),date:String(f.get('date')),notes:String(f.get('notes')??'').trim(),items:Object.fromEntries(BIO_ITEMS.map(([key])=>[key,String(f.get('check_'+key))]))};api.changeLot({biosecurityChecks:[...(lot.biosecurityChecks??[]),inspection]});e.target.reset();e.target.elements.date.value=dateNow();say('Inspección registrada.');});};
}
export function renderFarm(lot,blocked){
 const changed=(lot?.id??null)!==previousId;
 if(changed){resetHealth();$('housing-form').dataset.dirty='';}
 previousId=lot?.id??null;
 for(const name of ['housing-form','health-form','bio-form'])for(const control of $(name).elements)control.disabled=!lot||blocked;
 syncHouse(lot,changed);
 const events=[...(lot?.healthEvents??[])].sort((a,b)=>b.date.localeCompare(a.date)),checks=[...(lot?.biosecurityChecks??[])].sort((a,b)=>b.date.localeCompare(a.date)),latest=checks[0],summary=latest?inspectionCounts(latest):null;
 metric($('health-metrics'),[['Eventos registrados',fmt(events.length,0)],['Vacunaciones registradas',fmt(events.filter(e=>e.type==='vaccination').length,0)],['Seguimientos con fecha',fmt(events.filter(e=>e.followUp).length,0)]]);
 metric($('bio-metrics'),[['Última inspección',latest?.date??'—'],['Cumple según observación',fmt(summary?.yes,0)],['Pendientes de corregir',fmt(summary?.no,0)],['Sin evaluar',fmt(summary?.unknown,0)]]);
 $('health-history').replaceChildren();$('bio-history').replaceChildren();
 for(const e of events)recordRow($('health-history'),[e.date,EVENT_TYPES[e.type],e.subject,e.age??'—',e.affected??'—',[e.signs,e.product,e.dose,e.route,e.responsible,e.notes].filter(Boolean).join(' · ')||'—',e.followUp||'—'],()=>{api.changeLot({healthEvents:api.active().healthEvents.filter(x=>x.id!==e.id)});say('Evento eliminado.');});
 for(const e of checks){const m=inspectionCounts(e);recordRow($('bio-history'),[e.date,m.yes,m.no,m.unknown,BIO_ITEMS.map(([k,label])=>label+': '+CHECK_STATUS[e.items[k]]).join(' · '),e.notes||'—'],()=>{api.changeLot({biosecurityChecks:api.active().biosecurityChecks.filter(x=>x.id!==e.id)});say('Inspección eliminada.');});}
 $('farm-context').textContent=lot?'Lote activo: '+lot.flock.name:'Sin lote activo';
 $('farm-overview').textContent=lot?(lot.housing?'Galpón registrado':'Sin ficha de galpón')+' · '+events.length+' eventos sanitarios · '+(latest?'Última inspección '+latest.date:'Sin inspección'):'Crea un lote para registrar producción y sanidad.';
}
