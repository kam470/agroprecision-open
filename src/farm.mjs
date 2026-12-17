// All inputs are observations or user-entered inventory, never recommended doses or stocking limits.
export const BIO_ITEMS=Object.freeze([
 ['cleaning','Limpieza y desinfección'],['access','Control de ingreso y calzado'],['pests','Control de roedores y plagas'],['wild','Separación de aves silvestres'],['mortality','Manejo de mortalidades'],['water','Revisión de calidad del agua'],['litter','Estado de la cama'],['vaccines','Registros de vacunación'],['equipment','Mantenimiento de equipos']
]);
export const EVENT_TYPES=Object.freeze({observation:'Observación clínica',vaccination:'Vacunación realizada',treatment:'Tratamiento administrado',visit:'Visita veterinaria',other:'Otro evento'});
export const HOUSE_TYPES=Object.freeze({open:'Abierto / ventilación natural',closed:'Cerrado / control ambiental',mixed:'Mixto',other:'Otro'});
export const CHECK_STATUS=Object.freeze({yes:'Cumple según observación',no:'Pendiente de corregir',unknown:'No evaluado'});
const validText=(v,max,required=false)=>typeof v==='string'&&v.length<=max&&(!required||v.trim().length>0);
const number=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const optional=(v,min,max)=>v==null||number(v,min,max);
const id=v=>validText(v,100,true);
const known=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
function need(ok,msg){if(!ok)throw Error(msg);}
export function validDate(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const d=new Date(v+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v;}
export function validateHouse(h){
 need(h&&validText(h.name,80,true)&&known(HOUSE_TYPES,h.type),'Nombre o tipo de galpón inválido.');
 need(number(h.lengthM,.01,10000)&&number(h.widthM,.01,10000),'Dimensiones útiles inválidas.');
 need(optional(h.heightM,.01,1000),'Altura inválida.');
 for(const k of ['feeders','drinkers','heaters','fans'])need(h[k]==null||(Number.isSafeInteger(h[k])&&number(h[k],0,1000000)),'Cantidad de equipos inválida.');
 for(const k of ['litter','ventilation','lighting','notes'])need(validText(h[k],k==='notes'?500:100),'Descripción de infraestructura inválida.');
 return h;
}
export function housingMetrics(h,production){
 validateHouse(h);const areaM2=h.lengthM*h.widthM;
 const birds=production?.birds,kg=production?.biomassKg;
 return {areaM2,birdsPerM2:number(birds,0,1e12)?birds/areaM2:null,kgPerM2:number(kg,0,1e15)?kg/areaM2:null,birdsPerFeeder:h.feeders>0&&number(birds,0,1e12)?birds/h.feeders:null,birdsPerDrinker:h.drinkers>0&&number(birds,0,1e12)?birds/h.drinkers:null};
}
export function validateEvent(e,initialBirds){
 need(e&&id(e.id)&&known(EVENT_TYPES,e.type)&&validDate(e.date),'Evento sanitario inválido.');
 need(e.age==null||(Number.isSafeInteger(e.age)&&number(e.age,0,100000)),'Edad inválida.');
 need(e.affected==null||(Number.isSafeInteger(e.affected)&&number(e.affected,0,initialBirds)),'Número de aves afectadas inválido.');
 for(const k of ['subject','signs','product','dose','route','responsible','notes'])need(validText(e[k],k==='signs'||k==='notes'?500:150,k==='subject'),'Texto del registro inválido.');
 need(e.followUp===''||(validDate(e.followUp)&&e.followUp>=e.date),'Fecha de seguimiento inválida.');
 return e;
}
export function validateInspection(e){
 need(e&&id(e.id)&&validDate(e.date)&&validText(e.notes,500),'Inspección inválida.');
 need(e.items&&typeof e.items==='object'&&!Array.isArray(e.items),'Lista inválida.');
 need(Object.keys(e.items).length===BIO_ITEMS.length&&BIO_ITEMS.every(([k])=>known(CHECK_STATUS,e.items[k])),'Respuesta de bioseguridad inválida.');
 return e;
}
export function inspectionCounts(e){
 validateInspection(e);const values=Object.values(e.items);
 return {yes:values.filter(v=>v==='yes').length,no:values.filter(v=>v==='no').length,unknown:values.filter(v=>v==='unknown').length};
}
export function validateFarmLot(lot){
 if(lot.housing!=null)validateHouse(lot.housing);
 for(const [field,check] of [['healthEvents',e=>validateEvent(e,lot.flock.initialBirds)],['biosecurityChecks',validateInspection]]){
  if(lot[field]===undefined)continue;
  need(Array.isArray(lot[field]),'Registros adicionales inválidos.');
  const ids=new Set();for(const e of lot[field]){check(e);need(!ids.has(e.id),'Registro duplicado.');ids.add(e.id);}
 }
 return lot;
}
