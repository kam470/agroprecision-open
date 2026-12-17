// Geography of reported SIPSA market labels. These are not farm locations.
// Administrative reference: DANE DIVIPOLA https://www.datos.gov.co/Mapas-Nacionales/DIVIPOLA-C-digos-municipios/gdxc-w37w
// Preserve the published market label. In particular a metropolitan market
// may physically lie in another municipality (e.g. Medellín/Central Mayorista).
export const DEPARTMENTS=Object.freeze(['Amazonas','Antioquia','Arauca','Atlántico','Bogotá D.C.','Bolívar','Boyacá','Caldas','Caquetá','Casanare','Cauca','Cesar','Chocó','Córdoba','Cundinamarca','Guainía','Guaviare','Huila','La Guajira','Magdalena','Meta','Nariño','Norte de Santander','Putumayo','Quindío','Risaralda','San Andrés, Providencia y Santa Catalina','Santander','Sucre','Tolima','Valle del Cauca','Vaupés','Vichada']);
export const normalize=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').replace(/\s+/g,' ').trim();
const locations=[
 ['Valledupar','Cesar'],['Cartagena','Bolívar'],['Barranquilla','Atlántico'],['Santa Marta','Magdalena'],['Montería','Córdoba'],['Cali','Valle del Cauca'],['Popayán','Cauca'],['Medellín','Antioquia'],['Villavicencio','Meta'],['Ibagué','Tolima'],['Bogotá','Bogotá D.C.'],['Sincelejo','Sucre'],['Cúcuta','Norte de Santander'],['Palmira','Valle del Cauca'],['Pasto','Nariño'],['Tuluá','Valle del Cauca'],['Armenia','Quindío'],
 ['Bucaramanga','Santander'],['Floridablanca','Santander'],['Piedecuesta','Santander'],['Girón','Santander'],['Pereira','Risaralda'],['Dosquebradas','Risaralda'],['Manizales','Caldas'],['Neiva','Huila'],['Tunja','Boyacá'],['Duitama','Boyacá'],['Sogamoso','Boyacá'],['Yopal','Casanare'],['Riohacha','La Guajira'],['Buenaventura','Valle del Cauca'],['Buga','Valle del Cauca'],['Cartago','Valle del Cauca'],['Ipiales','Nariño'],['Tumaco','Nariño'],['Florencia','Caquetá'],['Quibdó','Chocó'],['Mocoa','Putumayo'],['Itagüí','Antioquia'],['Bello','Antioquia'],['Soledad','Atlántico'],['Soacha','Cundinamarca'],['Fusagasugá','Cundinamarca'],['Facatativá','Cundinamarca'],['Zipaquirá','Cundinamarca'],['San Gil','Santander'],['Barrancabermeja','Santander'],['El Tambo','Cauca']
];
const index=new Map(locations.filter(([city])=>city!=='El Tambo').map(([city,department])=>[normalize(city),{city,department}]));
for(const [alias,city] of [['bogota d.c.','Bogotá'],['bogota d. c.','Bogotá'],['bogota dc','Bogotá'],['bogota d.c','Bogotá'],['santiago de cali','Cali'],['guadalajara de buga','Buga'],['san juan de pasto','Pasto'],['san jose de cucuta','Cúcuta'],['cartagena de indias','Cartagena']])index.set(alias,index.get(normalize(city)));
const sortNames=values=>[...new Set(values)].sort((a,b)=>a.localeCompare(b,'es'));
export function geography(place){
 const label=String(place??'').trim();
 const prefix=normalize(label.split(/,|\(/,1)[0]);
 const info=index.get(prefix);
 if(!info)return {department:'Sin clasificación',city:'Sin clasificación',place:label};
 return {...info,place:label};
}
export function municipalities(rows,department=''){
 const found=rows.map(r=>geography(r.place)).filter(g=>!department||g.department===department).map(g=>g.city);
 // Include El Tambo (Cauca) as an explicit no-quote option for local farm records.
 if(department==='Cauca')found.push('El Tambo');
 return sortNames(found);
}
export function filterMarkets(rows,{department='',city='',channel='',term=''}={}){
 const query=normalize(term);
 return rows.filter(r=>{const g=geography(r.place);return (!department||g.department===department)&&(!city||g.city===city)&&(!channel||r.channel===channel)&&(!query||normalize([g.department,g.city,r.place].join(' ')).includes(query));});
}
export function summarizeMarket(rows){
 const locations=rows.map(r=>geography(r.place));
 return {count:rows.length,cities:new Set(locations.filter(g=>g.city!=='Sin clasificación').map(g=>g.department+'|'+g.city)).size,departments:new Set(locations.filter(g=>g.department!=='Sin clasificación').map(g=>g.department)).size};
}
