// Feedipedia source averages: DM as-fed %, protein/ADF/NDF % DM, minerals g/kg DM.
const base='https://feedipedia.fao.org/feeds/';
export const FEEDS=Object.freeze([
 {id:'maize',name:'Maíz · Centro y Sudamérica',dm:86.7,cpDM:9.2,adfDM:2.7,ndfDM:13.3,caGkgDM:0.4,pGkgDM:3.3,url:base+'maize-grain?tab=nutritional-tables',table:'Maize grain, Central and South America'},
 {id:'soy',name:'Harina de soya · tipo 48',dm:88,cpDM:52.6,adfDM:8.4,ndfDM:14.2,caGkgDM:3.8,pGkgDM:7.1,url:base+'soybean-meal?tab=nutritional-tables',table:'Soybean meal, type 48 and similar'},
 {id:'sorghum',name:'Sorgo · todos los tipos',dm:87.4,cpDM:10.8,adfDM:4.3,ndfDM:11,caGkgDM:0.3,pGkgDM:3.3,url:base+'sorghum-grain?tab=nutritional-tables',table:'Sorghum grain (all types)'},
 {id:'bran',name:'Salvado de trigo',dm:87,cpDM:17.3,adfDM:13.4,ndfDM:45.2,caGkgDM:1.4,pGkgDM:11.1,url:base+'wheat-bran?tab=nutritional-tables',table:'Wheat bran'}
]);
export const NUTRIENTS=Object.freeze([
 {key:'dm',label:'Materia seca',unit:'%'},{key:'cp',label:'Proteína bruta',unit:'%'},{key:'ame',label:'EMAn aves',unit:'kcal/kg'},
 {key:'fat',label:'Grasa bruta',unit:'%'},{key:'ndf',label:'FDN',unit:'%'},{key:'adf',label:'FDA',unit:'%'},
 {key:'ca',label:'Calcio total',unit:'%'},{key:'p',label:'Fósforo total',unit:'%'},{key:'lys',label:'Lisina digestible ileal estandarizada',unit:'%'},{key:'met',label:'Metionina digestible ileal estandarizada',unit:'%'}
]);
const n=(v,min,max=Infinity)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
export function asFed(feed){
 const factor=feed.dm/100;
 return {dm:feed.dm,cp:feed.cpDM*factor,adf:feed.adfDM*factor,ndf:feed.ndfDM*factor,ca:feed.caGkgDM/10*factor,p:feed.pGkgDM/10*factor};
}
export function evaluateBlend(rows){
 if(!Array.isArray(rows)||!rows.length||rows.length>100)throw Error('Añade entre 1 y 100 ingredientes.');
 for(const r of rows){
  if(typeof r.name!=='string'||!r.name.trim())throw Error('Cada ingrediente requiere nombre.');
  if(!n(r.kg,0,1e9))throw Error('Cantidad inválida en '+r.name);
  if(r.price!=null&&!n(r.price,0,1e9))throw Error('Precio inválido en '+r.name);
  if(!r.nutrients||typeof r.nutrients!=='object')throw Error('Composición no válida.');
  let known=false;
  for(const field of NUTRIENTS){const v=r.nutrients[field.key];if(v!=null){known=true;if(!n(v,0,field.unit==='%'?100:100000))throw Error('Valor inválido de '+field.label+' en '+r.name);}}
  if(r.kg>0&&known&&!(typeof r.source==='string'&&r.source.trim()))throw Error('Indica el origen de los valores nutricionales de '+r.name+'.');
 }
 const used=rows.filter(r=>r.kg>0),kg=used.reduce((sum,r)=>sum+r.kg,0);
 if(!kg)throw Error('La mezcla debe tener una cantidad total mayor a cero.');
 const cost=used.every(r=>r.price!=null)?used.reduce((sum,r)=>sum+r.kg*r.price,0):null;
 const nutrients={},coverage={};
 for(const {key} of NUTRIENTS){
  const present=used.filter(r=>r.nutrients[key]!=null),covered=present.reduce((sum,r)=>sum+r.kg,0);
  coverage[key]=covered/kg*100;
  nutrients[key]=present.length===used.length?present.reduce((sum,r)=>sum+r.kg*r.nutrients[key],0)/kg:null;
 }
 return {kg,cost,costPerKg:cost===null?null:cost/kg,nutrients,coverage,inclusion:rows.map(r=>100*r.kg/kg)};
}
