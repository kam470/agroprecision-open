import {CHANNELS,QUOTE_TYPES,validateSnapshot,evaluatePlan,recommendations} from './market.mjs';
import {DEPARTMENTS,geography,municipalities,filterMarkets,summarizeMarket} from './market-geo.mjs';
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const fmt=(v,d=0)=>v==null?'—':new Intl.NumberFormat('es-CO',{maximumFractionDigits:d}).format(v);
const money=v=>v==null?'—':fmt(v)+' COP';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const uid=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
let api,market=null,previousId=null,previousPlan=null;
const NUMBERS=['birds','weightKg','yieldPct','salePrice','chicksCost','feedKg','feedPrice','otherCosts','sellingCosts','otherIncome'];
function report(fn){try{fn();}catch(e){api.status(e.message,true);}}
function link(label,url){const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function fillOptions(select,items){select.replaceChildren();for(const [k,v] of Object.entries(items)){const option=el('option',v);option.value=k;select.append(option);}}
function cellRow(values){const tr=el('tr');for(const v of values)tr.append(el('td',v));return tr;}
function metrics(target,values){target.replaceChildren();for(const [name,value] of values){const card=el('div',null,'metric');card.append(el('span',name),el('strong',value));target.append(card);}}
function filterOptions(select,values,all='Todos'){
 const selected=select.value;select.replaceChildren();const first=el('option',all);first.value='';select.append(first);
 for(const v of values){const o=el('option',v);o.value=v;select.append(o);}
 select.value=values.includes(selected)?selected:'';
}
function syncRegionOptions(){
 const rows=market?.rows??[];
 const departments=[...DEPARTMENTS];if(rows.some(r=>geography(r.place).department==='Sin clasificación'))departments.push('Sin clasificación');
 filterOptions($('market-department'),departments,'Todos los departamentos');
 filterOptions($('market-city'),municipalities(rows,$('market-department').value),'Todos los municipios');
}
function drawMarket(){
 const body=$('market-rows');body.replaceChildren();const detail=$('market-info');detail.replaceChildren();
 if(!market){detail.textContent='No hay datos de mercado cargados. Consulta la fuente oficial o registra una cotización propia.';return;}
 const age=Math.floor((Date.parse(today())-Date.parse(market.periodEnd))/86400000);
 detail.append(document.createTextNode('Semana hasta '+market.periodEnd+' · '+(age<0?'Fecha futura: revisar fuente':age>14?'Referencia antigua ('+age+' días)':'Antigüedad: '+age+' días')+' · '+market.source+' · '),link('Abrir fuente',market.sourceUrl));
 if(market.sourceUrl.includes('radicampo.com'))detail.append(document.createTextNode(' · '),link('Serie de pollo fresco','https://acomo.radicampo.com/precios/pollo-entero-fresco-sin-visceras/'));
 const filter={department:$('market-department').value,city:$('market-city').value,channel:$('market-product').value,term:$('market-region').value};
 const rows=filterMarkets(market.rows,filter).sort((a,b)=>{const x=geography(a.place),y=geography(b.place);return x.department.localeCompare(y.department,'es')||x.city.localeCompare(y.city,'es')||a.place.localeCompare(b.place,'es')||a.channel.localeCompare(b.channel);});
 const coverage=summarizeMarket(rows);
 metrics($('market-coverage'),[['Cotizaciones visibles',fmt(coverage.count)],['Municipios con datos',fmt(coverage.cities)],['Departamentos con datos',fmt(coverage.departments)],['Semana de referencia',market.periodEnd]]);
 $('market-empty').textContent=rows.length?'Mostrando '+rows.length+' cotizaciones por plaza y presentación (COP/kg).':'No hay cotizaciones publicadas en esta referencia para los filtros elegidos. Puedes registrar una cotización local con el comprador o proveedor; no se sustituye por el precio de otra ciudad.';
 for(const r of rows){const g=geography(r.place),tr=cellRow([g.department,g.city,r.place,CHANNELS[r.channel],fmt(r.min),fmt(r.mean),fmt(r.max)]);tr.children[5].classList.add('market-mean');const td=el('td'),btn=el('button','Usar como escenario','secondary');btn.type='button';btn.disabled=!api.active()||api.blocked();btn.onclick=()=>report(()=>{
 if(!confirm('Es precio mayorista de producto procesado, no precio en pie. ¿Utilizarlo únicamente como supuesto del escenario?'))return;
  const f=$('profit-form');f.elements.channel.value=r.channel;f.elements.salePrice.value=r.mean;f.elements.date.value=market.periodEnd;f.elements.place.value=r.place.slice(0,150);const sourceUrl=market.sourceUrl.includes('radicampo.com')&&r.channel==='fresh'?'https://acomo.radicampo.com/precios/pollo-entero-fresco-sin-visceras/':market.sourceUrl;f.elements.source.value=(market.source+' | '+sourceUrl).slice(0,300);f.elements.yieldPct.value='';syncYield();invalidate();f.scrollIntoView({block:'start'});

 });td.append(btn);tr.append(td);body.append(tr);}
 if(!rows.length){const tr=el('tr'),td=el('td','Sin cotizaciones para esta selección');td.colSpan=8;tr.append(td);body.append(tr);}
}
async function refreshMarket(remote=false){
 const message=$('market-update-status'),button=$('market-refresh');button.disabled=true;message.textContent='Consultando '+(remote?'el archivo público del repositorio':'la copia incluida')+'…';
 try{
  const url=remote?'https://raw.githubusercontent.com/kam470/agroprecision-open/main/data/market-prices.json':'./data/market-prices.json';
  const response=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error('Respuesta '+response.status);
  const s=validateSnapshot(await response.json());if(s.periodEnd>today())throw Error('Fecha de mercado futura.');
  if(market&&s.periodEnd<market.periodEnd)throw Error('La fuente devolvió una semana anterior.');
  market=s;syncRegionOptions();drawMarket();message.textContent='Referencia cargada: '+s.periodEnd+'. No es una cotización de compra o venta garantizada.';
 }catch(e){message.textContent='No fue posible actualizar ('+e.message+'). '+(market?'Se conserva la última referencia cargada.':'Consulta DANE o introduce precios propios.');}finally{button.disabled=false;}
}
function syncYield(){const f=$('profit-form'),live=f.elements.channel.value==='live';$('yield-field').hidden=live;f.elements.yieldPct.disabled=live||!api.active()||api.blocked();f.elements.yieldPct.required=!live;}
function readPlan(){const f=$('profit-form'),p={};for(const k of ['channel','date','place','source'])p[k]=f.elements[k].value.trim();for(const k of NUMBERS)p[k]=k==='yieldPct'&&p.channel==='live'?null:(f.elements[k].value===''?null:Number(f.elements[k].value));return p;}
function invalidate(){$('profit-output').replaceChildren();$('profit-message').textContent='Calcula y guarda el escenario después de modificar sus supuestos.';}
function drawPlan(p){
 const r=evaluatePlan(p);const result=$('profit-output');result.replaceChildren();
 const verdict=el('p',r.profit>0?'Excedente proyectado':r.profit<0?'Pérdida proyectada':'Punto de equilibrio','profit-verdict '+(r.profit<0?'negative':r.profit>0?'positive':'neutral'));result.append(verdict);
 const m=el('div',null,'metrics');metrics(m,[['Kg a vender',fmt(r.saleKg,2)+' kg'],['Ingresos proyectados',money(r.income)],['Costo total del ciclo',money(r.totalCost)],['Beneficio proyectado',money(r.profit)],['Margen sobre ingreso',fmt(r.marginPct,2)+' %'],['Retorno sobre costos',r.returnPct==null?'—':fmt(r.returnPct,2)+' %'],['Costo por kg comercial',money(r.unitCost)],['Precio de equilibrio por kg',money(Math.ceil(r.breakEven))],['Precio/kg para margen del 10 %',money(Math.ceil(r.targetPrice10))],['Alimento / costo total',r.feedShare==null?'—':fmt(r.feedShare,1)+' %']]);result.append(m);
 const cmp=el('div',null,'profit-scenarios');for(const [title,value,description] of [['Base',r.profit,'Con los supuestos ingresados'],['Estrés',r.stress,'Venta −10 %, precio del alimento +10 %'],['Ahorro potencial',r.profit+r.feedSavings,'Precio de compra del alimento −5 %, misma cantidad y calidad'],['Mejor negociación',r.profit+r.priceGain,'Precio de venta +5 %, mismos costos']]){const card=el('article',null,'library-card');card.append(el('h3',title),el('strong',money(value)),el('p',description,'muted'));cmp.append(card);}result.append(el('h3','Sensibilidad del beneficio'),cmp);
 const tips=el('ul',null,'profit-tips');for(const t of recommendations(p,r))tips.append(el('li',t));result.append(el('h3','Recomendaciones condicionadas'),tips,el('p','No es rentabilidad comprobada ni predicción del precio. Incluye el ciclo completo, sin sumar de nuevo los gastos del libro de caja.','muted'));
 $('profit-message').textContent='Escenario guardado en el lote activo. Precio del '+p.date+' · '+p.place+' · '+p.source;
}
export function initMarket(callbacks){
 api=callbacks;fillOptions($('quote-form').elements.channel,QUOTE_TYPES);fillOptions($('profit-form').elements.channel,CHANNELS);
 syncRegionOptions();$('market-department').onchange=()=>{$('market-city').value='';syncRegionOptions();drawMarket();};$('market-city').onchange=drawMarket;$('market-product').onchange=drawMarket;$('market-region').oninput=drawMarket;$('market-refresh').onclick=()=>refreshMarket(true);$('market-reset-filters').onclick=()=>{for(const id of ['market-department','market-city','market-product','market-region'])$(id).value='';syncRegionOptions();drawMarket();};
 $('quote-form').elements.date.value=today();$('profit-form').elements.date.value=today();
 $('quote-form').onsubmit=e=>{e.preventDefault();report(()=>{const lot=api.active();if(!lot)return;const f=new FormData(e.target);const q={id:uid(),channel:String(f.get('channel')),date:String(f.get('date')),place:String(f.get('place')).trim(),source:String(f.get('source')).trim(),price:Number(f.get('price'))};if(q.date>today())throw Error('La fecha de la cotización no puede ser futura.');api.changeLot({marketQuotes:[...(lot.marketQuotes??[]),q]});e.target.reset();e.target.elements.date.value=today();api.status('Cotización registrada.');});};
 $('profit-form').oninput=()=>{syncYield();invalidate();};
 $('profit-form').onsubmit=e=>{e.preventDefault();report(()=>{const lot=api.active();if(!lot)return;const p=readPlan();if(p.birds>lot.flock.initialBirds)throw Error('Las aves previstas no pueden exceder las iniciales del lote.');if(p.date>today())throw Error('Fecha de cotización futura.');evaluatePlan(p);api.changeLot({profitPlan:p});drawPlan(p);api.status('Escenario guardado.');});};
 $('profit-use-flock').onclick=()=>report(()=>{const lot=api.active();if(!lot)return;const p=api.production(lot),f=$('profit-form');f.elements.birds.value=p.birds;f.elements.weightKg.value=p.weightG==null?'':p.weightG/1000;invalidate();});
 $('profit-clear').onclick=()=>report(()=>{if(!api.active()||!confirm('¿Eliminar el escenario guardado de este lote?'))return;api.changeLot({profitPlan:null});$('profit-form').reset();$('profit-form').elements.date.value=today();syncYield();invalidate();});
 refreshMarket();
}
export function renderMarket(lot,blocked){
 const changed=(lot?.id??null)!==previousId,planChanged=(lot?.profitPlan??null)!==previousPlan;previousId=lot?.id??null;previousPlan=lot?.profitPlan??null;
 for(const name of ['profit-form','quote-form'])for(const e of $(name).elements)e.disabled=!lot||blocked;
 $('profit-use-flock').disabled=$('profit-clear').disabled=!lot||blocked;
 if(changed){$('quote-form').reset();$('quote-form').elements.date.value=today();}
 if(changed||planChanged){
  $('profit-form').reset();$('profit-form').elements.date.value=today();
  const p=lot?.profitPlan;if(p)for(const k of [...NUMBERS,'channel','date','place','source'])$('profit-form').elements[k].value=p[k]??'';
  if(p)drawPlan(p);else invalidate();
 }
 syncYield();drawMarket();
 const tbody=$('quote-rows');tbody.replaceChildren();
 for(const q of [...(lot?.marketQuotes??[])].sort((a,b)=>b.date.localeCompare(a.date))){
  const tr=cellRow([q.date,QUOTE_TYPES[q.channel],q.place,money(q.price),q.source]);const td=el('td'),use=el('button','Usar','secondary'),del=el('button','Eliminar','danger');use.type=del.type='button';use.disabled=del.disabled=blocked;
  use.onclick=()=>{const f=$('profit-form');if(q.channel==='feed')f.elements.feedPrice.value=q.price;else{f.elements.channel.value=q.channel;f.elements.salePrice.value=q.price;f.elements.date.value=q.date;f.elements.place.value=q.place;f.elements.source.value=q.source;f.elements.yieldPct.value='';}syncYield();invalidate();f.scrollIntoView({block:'start'});};
  del.onclick=()=>{if(confirm('¿Eliminar esta cotización?'))report(()=>{api.changeLot({marketQuotes:api.active().marketQuotes.filter(x=>x.id!==q.id)});api.status('Cotización eliminada.');});};td.append(use,del);tr.append(td);tbody.append(tr);
 }
}
