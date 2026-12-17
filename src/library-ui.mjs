import {GENETICS,PHOTOS,geneticId,photoPage,filterGenetics} from './catalog.mjs';
import {FEEDS,NUTRIENTS,asFed,evaluateBlend} from './nutrition.mjs';
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const link=(text,url)=>{const a=el('a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;};
const fmt=(v,d=2)=>v==null?'—':new Intl.NumberFormat('es-CO',{maximumFractionDigits:d}).format(v);
let photosEnabled=true,activeGenetic='',lotAvailable=false,assignGenetic=null,kind='all';
function photo(key){
 const p=PHOTOS[key],fig=el('figure',null,'genetic-photo');
 const frame=el('div',null,'genetic-photo-frame'),holder=el('div',photosEnabled?'Imagen no disponible · ver original':'Fotografía oculta','photo-placeholder');
 if(photosEnabled){
  const img=el('img');img.alt=p.alt;img.loading=key==='broiler'?'eager':'lazy';img.decoding='async';img.referrerPolicy='no-referrer';
  const sources=['./assets/breeds/'+key+'.webp',p.url,'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(p.file)];
  let index=0;img.onerror=()=>{index++;if(index<sources.length)img.src=sources[index];else img.replaceWith(holder);};img.src=sources[0];frame.append(img);
 }else frame.append(holder);
 const cap=el('figcaption');cap.append(link(p.credit,photoPage(p)),document.createTextNode(' · '),link(p.license,p.licenseUrl));fig.append(frame,cap);return fig;
}
function commercialVisual(g){
 const visual=el('div',null,'commercial-visual '+g.id);
 const v={ross308:['R','308 / FF','AVIAGEN'],ross308ap:['R','308 AP','AVIAGEN'],cobb500:['C','500','COBB'],hubbard:['H','EFFICIENCY PLUS','HUBBARD']}[g.id]??['AP',g.name,'LÍNEA COMERCIAL'];
 visual.append(el('span',v[0],'commercial-initial'),el('small',v[2]+' · LÍNEA COMERCIAL'),el('strong',v[1]),el('span','Ficha técnica del fabricante','commercial-caption'));
 return visual;
}
function syncCardSelection(){
 for(const card of $('genetic-cards').querySelectorAll('[data-genetic-id]')){
  const selected=card.dataset.geneticId===activeGenetic;
  card.classList.toggle('genetic-selected',selected);
  const button=card.querySelector('.assign-genetic');button.disabled=!lotAvailable||selected;
  button.textContent=selected?'Asignada al lote':lotAvailable?'Asignar al lote':'Selecciona un lote';
 }
}
function drawCatalog(){
 const grid=$('genetic-cards');grid.replaceChildren();
 const entries=filterGenetics({kind,purpose:$('genetic-purpose').value,query:$('genetic-search').value});
 $('genetic-result-count').textContent=entries.length+' de '+GENETICS.length+' fichas disponibles';
 for(const g of entries){
  const card=el('article',null,'library-card genetic-card');card.dataset.geneticId=g.id;
  const media=el('div',null,'genetic-media');
  media.append(g.photo?photo(g.photo):commercialVisual(g));
  const body=el('div',null,'genetic-card-body'),tags=el('div',null,'genetic-tags');
  tags.append(el('span',g.kind==='commercial'?'Línea comercial':'Raza tradicional','genetic-type '+g.kind),el('span',g.purpose,'genetic-purpose'));
  body.append(tags,el('h3',g.name),el('p',g.description,'genetic-description'));
  const ref=el('div',null,'reference-state '+(g.referenceId?'available':'pending'));ref.append(el('span','', 'reference-dot'),el('span',g.referenceId?'Curva de crecimiento integrada':'Sin curva integrada'));body.append(ref);
  const source=link('Fuente: '+g.source,g.url);source.className='genetic-source';body.append(source);
  const action=el('button','Asignar al lote','secondary assign-genetic');action.type='button';action.onclick=()=>{if(!lotAvailable)return;if(confirm('¿Confirmas que el proveedor o los registros identifican el lote como '+g.name+'?'))assignGenetic?.(g.id);};body.append(action);card.append(media,body);grid.append(card);
 }
 if(!entries.length){const empty=el('div',null,'catalog-empty');empty.append(el('h3','No encontramos coincidencias'),el('p','Prueba con otro nombre o cambia los filtros.','muted'));const clear=el('button','Ver todas las fichas','secondary');clear.type='button';clear.onclick=resetFilters;empty.append(clear);grid.append(empty);}
 syncCardSelection();
}
function selectKind(next){kind=next;for(const b of document.querySelectorAll('[data-genetic-kind]'))b.setAttribute('aria-pressed',String(b.dataset.geneticKind===kind));drawCatalog();}
function resetFilters(){$('genetic-search').value='';$('genetic-purpose').value='';selectKind('all');}
function drawHero(){ $('broiler-photo').replaceChildren(photo('broiler')); }
export function initCatalog(onChange){
 assignGenetic=onChange;
 const choices=[['','No identificada'],...GENETICS.map(g=>[g.id,g.name])];
 for(const select of [$('genetic-select'),$('setup').elements.referenceId]){
  select.replaceChildren();for(const [id,name] of choices){const option=el('option',name);option.value=id;select.append(option);}
 }
 $('genetic-total').textContent=GENETICS.length;$('genetic-breeds').textContent=GENETICS.filter(g=>g.kind==='breed').length;$('genetic-commercial').textContent=GENETICS.filter(g=>g.kind==='commercial').length;
 $('genetic-select').onchange=e=>onChange(e.target.value);
 for(const b of document.querySelectorAll('[data-genetic-kind]'))b.onclick=()=>selectKind(b.dataset.geneticKind);
 $('genetic-search').oninput=drawCatalog;$('genetic-purpose').onchange=drawCatalog;$('genetic-reset').onclick=resetFilters;
 $('load-photos').onclick=()=>{photosEnabled=!photosEnabled;$('load-photos').textContent=photosEnabled?'Ocultar fotografías':'Mostrar fotografías';$('load-photos').setAttribute('aria-pressed',String(photosEnabled));drawHero();drawCatalog();};
 drawHero();drawCatalog();
}
export function syncCatalog(flock,blocked=false){
 activeGenetic=geneticId(flock);lotAvailable=!!flock&&!blocked;
 $('genetic-select').disabled=!lotAvailable;$('genetic-select').value=activeGenetic;
 $('genetic-note').textContent=flock?'Lote: '+flock.name+' · '+(GENETICS.find(g=>g.id===activeGenetic)?.name??'Genética no identificada')+'. Confirma la identidad con el proveedor.':'Crea o selecciona un lote para vincular una raza.';
 syncCardSelection();
}
function input(label,type='number',value='',max=null){const wrap=el('label',label),field=el('input');field.type=type;field.value=value;if(type==='number'){field.step='any';field.min='0';if(max!=null)field.max=String(max);}else field.maxLength=300;wrap.append(field);return [wrap,field];}
let ingredients=[];
function drawFeedLibrary(){
 const container=$('feed-library');container.replaceChildren();
 for(const feed of FEEDS){
  const card=el('article',null,'library-card'),converted=asFed(feed);
  card.append(el('h3',feed.name),el('p','MS '+fmt(feed.dm)+'% · PB '+fmt(feed.cpDM)+'% de MS','catalog-purpose'),el('p','PB estimada tal cual: '+fmt(converted.cp)+'%. Promedios tabulares, no análisis del lote.','muted'),link('Feedipedia · '+feed.table,feed.url));
  const b=el('button','Añadir como referencia','secondary');b.type='button';b.onclick=()=>{addIngredient(feed);};card.append(b);container.append(card);
 }
}
function addIngredient(feed=null){
 if(ingredients.length>=100){$('blend-status').textContent='Máximo 100 ingredientes.';return;}
 const box=el('article',null,'ingredient-card'),header=el('div',null,'heading');
 const name=input('Ingrediente','text',feed?.name??''),remove=el('button','Quitar','danger');remove.type='button';
 header.append(name[0],remove);box.append(header);
 const source=input('Origen / análisis / tabla','text',feed?'Feedipedia: '+feed.table+' | '+feed.url:'');box.append(source[0]);
 const group=el('div',null,'fields'),kg=input('Cantidad tal cual (kg)'),price=input('Precio (COP/kg)');
 group.append(kg[0],price[0]);const values=feed?asFed(feed):{},fields={};
 for(const f of NUTRIENTS){const item=input(f.label+' ('+f.unit+', tal cual)','number',values[f.key]??'',f.unit==='%'?100:100000);fields[f.key]=item[1];group.append(item[0]);}
 box.append(group);$('blend-ingredients').append(box);
 const row={box,name:name[1],source:source[1],kg:kg[1],price:price[1],fields};ingredients.push(row);
 remove.onclick=()=>{ingredients=ingredients.filter(r=>r!==row);box.remove();invalidate();};
 box.addEventListener('input',invalidate);invalidate();
}
function optional(v){return v.value.trim()===''?null:Number(v.value);}
function readRows(){return ingredients.map(r=>({name:r.name.value.trim(),source:r.source.value.trim(),kg:optional(r.kg),price:optional(r.price),nutrients:Object.fromEntries(Object.entries(r.fields).map(([k,v])=>[k,optional(v)]))}));}
let last=null;
function invalidate(){last=null;$('blend-output').replaceChildren();$('blend-export').disabled=true;$('blend-status').textContent='Introduce cantidades, datos de composición y precios. Calcula de nuevo después de cada cambio.';}
function renderBlend(){
 try{
  const rows=readRows(),result=evaluateBlend(rows);last={basis:'as-fed',currency:'COP',rows,result,disclaimer:'Cálculo descriptivo, no dieta recomendada. Sin evaluación de requerimientos, vitaminas, fósforo disponible, inocuidad o límites de inclusión.'};
  const output=$('blend-output');output.replaceChildren();
  const totals=el('div',null,'metrics');
  for(const [l,v] of [['Peso de mezcla',fmt(result.kg)+' kg'],['Costo total',result.cost===null?'—':fmt(result.cost,0)+' COP'],['Costo por kg',result.costPerKg===null?'—':fmt(result.costPerKg)+' COP/kg']]){const m=el('div',null,'metric');m.append(el('span',l),el('strong',v));totals.append(m);}output.append(totals);
  const table=el('table'),thead=el('thead'),head=el('tr');for(const text of ['Nutriente (tal cual)','Resultado','Cobertura de datos'])head.append(el('th',text));thead.append(head);table.append(thead);const body=el('tbody');
  for(const f of NUTRIENTS){const tr=el('tr');tr.append(el('td',f.label),el('td',result.nutrients[f.key]===null?'Sin datos completos':fmt(result.nutrients[f.key],3)+' '+f.unit),el('td',fmt(result.coverage[f.key],1)+'% de la masa'));body.append(tr);}table.append(body);const scroll=el('div',null,'scroll');scroll.append(table);output.append(scroll);
  const inclusion=el('ul',null,'muted');rows.forEach((r,i)=>inclusion.append(el('li',r.name+': '+fmt(result.inclusion[i])+'% de la mezcla')));output.append(inclusion);
  $('blend-status').textContent='Cálculo descriptivo terminado. No certifica una ración completa o segura.';$('blend-export').disabled=false;
 }catch(err){last=null;$('blend-output').replaceChildren();$('blend-status').textContent=err.message;$('blend-export').disabled=true;}
}
export function initNutrition(){
 drawFeedLibrary();$('add-ingredient').onclick=()=>addIngredient();$('blend-calculate').onclick=renderBlend;
 $('blend-clear').onclick=()=>{if(ingredients.length&&!confirm('¿Vaciar la mezcla en edición?'))return;ingredients=[];$('blend-ingredients').replaceChildren();invalidate();};
 $('blend-export').onclick=()=>{if(!last)return;const url=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='mezcla-agroprecision.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 invalidate();
}
