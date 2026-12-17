import {GENETICS,PHOTOS,geneticId,photoPage} from './catalog.mjs';
import {FEEDS,NUTRIENTS,asFed,evaluateBlend} from './nutrition.mjs';
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const link=(text,url)=>{const a=el('a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;};
const fmt=(v,d=2)=>v==null?'—':new Intl.NumberFormat('es-CO',{maximumFractionDigits:d}).format(v);
let photosEnabled=true;
function photo(key){
 const p=PHOTOS[key],fig=el('figure',null,'genetic-photo');
 const holder=el('div','Fotografía disponible en Wikimedia Commons','photo-placeholder');
 if(photosEnabled){const img=el('img');img.alt=p.alt;img.loading='lazy';img.referrerPolicy='no-referrer';img.onerror=()=>{if(!img.dataset.retry){img.dataset.retry='1';img.src='https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(p.file);return;}img.replaceWith(holder);holder.textContent='No se pudo cargar la imagen. Abre el original.';};img.src=p.url;fig.append(img);}else fig.append(holder);
 const cap=el('figcaption');cap.append(link(p.credit+' · Wikimedia Commons',photoPage(p)),document.createTextNode(' · '),link(p.license,p.licenseUrl));fig.append(cap);return fig;
}
function drawCatalog(){
 const filter=$('genetic-filter').value,grid=$('genetic-cards');grid.replaceChildren();
 $('broiler-photo').replaceChildren(photo('broiler'));
 for(const g of GENETICS.filter(g=>filter==='all'||g.kind===filter)){
  const card=el('article',null,'library-card');
  if(g.photo){card.append(photo(g.photo));}
  else{const visual=el('div',null,'commercial-visual '+g.id);const display={ross308:['R','308 / FF','AVIAGEN'],ross308ap:['R','308 AP','AVIAGEN'],cobb500:['C','500','COBB'],hubbard:['H','EFFICIENCY PLUS','HUBBARD']}[g.id]??['AP',g.name,'LÍNEA COMERCIAL'];visual.append(el('span',display[0],'commercial-initial'),el('strong',display[1]),el('small',display[2]+' · IDENTIFICACIÓN TIPOGRÁFICA'));card.append(visual,el('p','Consulta imágenes y datos en la ficha original del fabricante. No se atribuye una fotografía sin verificar.','muted'));}
  card.append(el('p',g.kind==='commercial'?'LÍNEA COMERCIAL':'RAZA TRADICIONAL','eyebrow small'),el('h3',g.name),el('p',g.purpose,'catalog-purpose'),el('p',g.description),el('p',g.referenceId?'Comparador de crecimiento disponible':'Sin curva de crecimiento incorporada','muted'),link(g.source,g.url));
  grid.append(card);
 }
}
export function initCatalog(onChange){
 const choices=[['','No identificada'],...GENETICS.map(g=>[g.id,g.name])];
 for(const select of [$('genetic-select'),$('setup').elements.referenceId]){
  select.replaceChildren();for(const [id,name] of choices){const option=el('option',name);option.value=id;select.append(option);}
 }
 $('genetic-select').onchange=e=>onChange(e.target.value);
 $('genetic-filter').onchange=drawCatalog;
 $('load-photos').onclick=()=>{photosEnabled=!photosEnabled;$('load-photos').textContent=photosEnabled?'Ocultar fotos externas':'Cargar fotografías';drawCatalog();};
 drawCatalog();
}
export function syncCatalog(flock,blocked=false){
 $('genetic-select').disabled=!flock||blocked;$('genetic-select').value=geneticId(flock);
 $('genetic-note').textContent=flock?'Identidad del lote: '+(GENETICS.find(g=>g.id===geneticId(flock))?.name??'sin identificar')+'. Confirma con el proveedor; la apariencia no basta.':'Crea o selecciona un lote antes de asignar su identidad genética.';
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
