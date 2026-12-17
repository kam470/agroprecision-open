// Economic scenario, not a guarantee or a prescription to reduce feed.
export const CHANNELS=Object.freeze({live:'Pollo en pie',fresh:'Pollo entero fresco sin vísceras',frozen:'Pollo entero congelado sin vísceras'});
export const QUOTE_TYPES=Object.freeze({...CHANNELS,feed:'Alimento balanceado (COP/kg)'});
const finite=(v,min=0,max=1e12)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const str=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const known=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
export function validMarketDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;}
export function validateQuote(q){require(q&&str(q.id,100)&&known(QUOTE_TYPES,q.channel)&&validMarketDate(q.date)&&str(q.place,150)&&str(q.source,300)&&finite(q.price,.01,1e8),'Cotización inválida: verifica producto, fecha, fuente, lugar y precio.');return q;}
export function validatePlan(p){
 require(p&&known(CHANNELS,p.channel),'Selecciona una presentación de venta.');
 require(Number.isSafeInteger(p.birds)&&finite(p.birds,1,10000000),'Aves a vender inválidas.');
 require(finite(p.weightKg,.001,100),'Peso vivo promedio inválido.');
 if(p.channel!=='live')require(finite(p.yieldPct,.01,100),'Indica el rendimiento comercial real o estimado (% del peso vivo).');
 for(const k of ['chicksCost','feedKg','feedPrice','otherCosts','sellingCosts','otherIncome'])require(finite(p[k]),'Completa todos los costos e ingresos adicionales (cero si corresponde).');
 require(finite(p.salePrice,.01,1e8),'Precio de venta inválido.');
 require(validMarketDate(p.date)&&str(p.place,150)&&str(p.source,300),'Fecha, lugar y origen de precio requeridos.');
 return p;
}
export function evaluatePlan(p){
 validatePlan(p);const liveKg=p.birds*p.weightKg;
 const saleKg=liveKg*(p.channel==='live'?1:p.yieldPct/100);
 const feedCost=p.feedKg*p.feedPrice,baseCosts=p.chicksCost+p.otherCosts+p.sellingCosts,totalCost=baseCosts+feedCost;
 const sales=saleKg*p.salePrice,income=sales+p.otherIncome,profit=income-totalCost;
 return {liveKg,saleKg,feedCost,totalCost,sales,income,profit,marginPct:100*profit/income,returnPct:totalCost>0?100*profit/totalCost:null,unitCost:totalCost/saleKg,breakEven:Math.max(0,(totalCost-p.otherIncome)/saleKg),feedShare:totalCost>0?100*feedCost/totalCost:null,profitPerBird:profit/p.birds,
 stress: evaluateChange(p,-10,10),feedSavings:feedCost*.05,priceGain:sales*.05,
 targetPrice10:Math.max(0,(totalCost/.9-p.otherIncome)/saleKg)};
}
function evaluateChange(p,salePct,feedPct){
 const kg=p.birds*p.weightKg*(p.channel==='live'?1:p.yieldPct/100);
 return kg*p.salePrice*(1+salePct/100)+p.otherIncome-p.chicksCost-p.feedKg*p.feedPrice*(1+feedPct/100)-p.otherCosts-p.sellingCosts;
}
export function validateMarketLot(lot){
 if(lot.marketQuotes!==undefined){require(Array.isArray(lot.marketQuotes),'Cotizaciones inválidas.');const ids=new Set();for(const q of lot.marketQuotes){validateQuote(q);require(!ids.has(q.id),'Cotización duplicada.');ids.add(q.id);}}
 if(lot.profitPlan!=null){validatePlan(lot.profitPlan);require(lot.profitPlan.birds<=lot.flock.initialBirds,'Aves previstas exceden las iniciales.');}
 return lot;
}
export function validateSnapshot(s){
 require(s&&validMarketDate(s.periodEnd)&&str(s.source,300)&&str(s.sourceUrl,400)&&/^https:\/\//.test(s.sourceUrl)&&Array.isArray(s.rows)&&s.rows.length>0&&s.rows.length<=5000,'Fuente de mercado no válida.');
 const seen=new Set();for(const r of s.rows){
  require(r&&['fresh','frozen'].includes(r.channel)&&str(r.place,200)&&finite(r.mean,.01,1e8)&&finite(r.min,.01,1e8)&&finite(r.max,.01,1e8)&&r.min<=r.mean&&r.mean<=r.max,'Fila de mercado inválida.');
  const key=r.channel+'|'+r.place;require(!seen.has(key),'Fila duplicada.');seen.add(key);
 }
 return s;
}
export function recommendations(p,r){
 const out=[];
 if(r.profit<0)out.push('El escenario proyecta pérdida. Negocia una cotización real del comprador y revisa los costos completos antes de ampliar el lote.');
 else if(r.profit===0)out.push('El escenario está en equilibrio; cualquier aumento de costos o caída del precio puede producir una pérdida.');
 else out.push('El escenario tiene excedente positivo, condicionado a que se cumplan todos los supuestos. Confirma demanda, costos y cobro.');
 if(r.stress<0)out.push('Con precio de venta 10% menor y alimento 10% más caro, el escenario pierde dinero. Busca margen de seguridad y acuerdos de venta.');
 if(r.feedCost>0)out.push('Compara proveedores por costo entregado por kg, calidad y composición equivalente; reduce desperdicios medidos sin restringir la ración ni comprometer bienestar.');
 out.push('Compara venta directa y otros compradores por ingreso neto tras transporte, faenado autorizado, cadena de frío, mermas y comisiones; no mezcles peso vivo con peso de canal.');
 out.push('Registra mano de obra, agua, energía, sanidad, depreciación o alquiler, mortalidad y cualquier gasto omitido. No optimices eliminando medidas sanitarias.');
 return out;
}
