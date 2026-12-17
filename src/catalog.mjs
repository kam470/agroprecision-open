// Source-linked genetic profiles. A commercial strain is not a traditional breed.
const commons='https://commons.wikimedia.org/wiki/File:';
export const PHOTOS=Object.freeze({
 broiler:{file:'Broiler_Chickens.jpg',url:'https://upload.wikimedia.org/wikipedia/commons/a/a5/Broiler_Chickens.jpg',credit:'Abza1',license:'CC0 1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',alt:'Pollos de engorde blancos; línea genética no identificada'},
 rhode:{file:'Rhode_Island_Red.jpg',url:'https://upload.wikimedia.org/wikipedia/commons/8/8d/Rhode_Island_Red.jpg',credit:'Sherool',license:'Dominio público',licenseUrl:'https://commons.wikimedia.org/wiki/File:Rhode_Island_Red.jpg',alt:'Gallina Rhode Island Red'},
 plymouth:{file:'Plymouth_Rock_hen.jpg',url:'https://upload.wikimedia.org/wikipedia/commons/b/bf/Plymouth_Rock_hen.jpg',credit:'Palmer Tetley',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',alt:'Gallina Plymouth Rock'},
 cornish:{file:'Indian_Game_hen.png',url:'https://upload.wikimedia.org/wikipedia/commons/d/df/Indian_Game_hen.png',credit:'Danbomaverick',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',alt:'Gallina Cornish / Indian Game, variedad de doble ribeteado'},
 sussex:{file:'Light_Sussex_Hen.jpg',url:'https://upload.wikimedia.org/wikipedia/commons/e/e7/Light_Sussex_Hen.jpg',credit:'Smudger94',license:'CC BY-SA 3.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',alt:'Gallina Sussex de la variedad Light'},
 leghorn:{file:'ARS-White_Leghorn_hen.jpg',url:'https://upload.wikimedia.org/wikipedia/commons/f/f2/ARS-White_Leghorn_hen.jpg',credit:'Stephen Ausmus / USDA ARS',license:'Dominio público (EE. UU.)',licenseUrl:'https://commons.wikimedia.org/wiki/File:ARS-White_Leghorn_hen.jpg',alt:'Gallina Leghorn blanca'}
});
export const GENETICS=Object.freeze([
 {id:'ross308',name:'Ross 308 / 308 FF',kind:'commercial',purpose:'Carne',description:'Línea de engorde seleccionada para crecimiento, eficiencia alimenticia y producción de carne.',source:'Aviagen · Ross 308',url:'https://aviagen.com/la/brands/ross/products/ross-308',referenceId:'ross308'},
 {id:'ross308ap',name:'Ross 308 AP',kind:'commercial',purpose:'Carne',description:'Producto de engorde sexable por plumaje, con objetivos propios de rendimiento. No es intercambiable con Ross 308.',source:'Aviagen · Ross 308 AP',url:'https://aviagen.com/es/brands/ross/products/ross-308-ap',referenceId:''},
 {id:'cobb500',name:'Cobb 500',kind:'commercial',purpose:'Carne',description:'Línea de pollo de engorde orientada a eficiencia productiva y uniformidad.',source:'Cobb · Productos',url:'https://www.cobbgenetics.com/products',referenceId:'cobb500'},
 {id:'hubbard',name:'Hubbard Efficiency Plus',kind:'commercial',purpose:'Carne',description:'Línea comercial de engorde con documentación específica de manejo, nutrición y rendimiento.',source:'Hubbard · Efficiency Plus',url:'https://www.hubbardbreeders.com/es/hubbard-efficiency-plus',referenceId:''},
 {id:'rhode',name:'Rhode Island Red',kind:'breed',purpose:'Carne y huevos',description:'Raza estadounidense de doble propósito, con plumaje rojizo y huevos de cáscara marrón.',source:'The Livestock Conservancy',url:'https://livestockconservancy.org/heritage-breeds/heritage-breeds-list/rhode-island-red-chicken/',referenceId:'',photo:'rhode'},
 {id:'plymouth',name:'Plymouth Rock',kind:'breed',purpose:'Carne y huevos',description:'Raza tradicional estadounidense de doble propósito; la variedad barrada es una de sus presentaciones.',source:'The Livestock Conservancy',url:'https://livestockconservancy.org/plymouth-rock-chicken/',referenceId:'',photo:'plymouth'},
 {id:'cornish',name:'Cornish / Indian Game',kind:'breed',purpose:'Carne',description:'Raza inglesa de aptitud cárnica, cuerpo musculoso y participación histórica en cruzamientos para pollos de engorde.',source:'The Livestock Conservancy',url:'https://livestockconservancy.org/cornish-chicken/',referenceId:'',photo:'cornish'},
 {id:'sussex',name:'Sussex',kind:'breed',purpose:'Carne y huevos',description:'Raza inglesa de doble propósito con varias variedades de plumaje. La fotografía corresponde a la variedad Light.',source:'The Livestock Conservancy',url:'https://livestockconservancy.org/sussex-chicken/',referenceId:'',photo:'sussex'},
 {id:'leghorn',name:'Leghorn / Livorno',kind:'breed',purpose:'Huevos',description:'Raza de origen italiano seleccionada por su aptitud de puesta. La imagen muestra una gallina blanca; existen otras variedades.',source:'The Livestock Conservancy',url:'https://livestockconservancy.org/leghorn-chicken/',referenceId:'',photo:'leghorn'}
]);
export function genetic(id){return GENETICS.find(g=>g.id===id)??null;}
export function geneticId(flock){return genetic(flock?.geneticId)?.id??genetic(flock?.referenceId)?.id??'';}
export function referenceFor(id){return genetic(id)?.referenceId??'';}
export function photoPage(p){return commons+p.file;}

// Pure search/filter logic, preserving the source entries without mutation.
const normalizeSearch=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').trim();
export function filterGenetics({kind='all',purpose='',query=''}={}){
 const terms=normalizeSearch(query).split(/\s+/).filter(Boolean);
 return GENETICS.filter(g=>(kind==='all'||g.kind===kind)&&(!purpose||g.purpose===purpose)&&terms.every(t=>normalizeSearch([g.name,g.description,g.source,g.purpose].join(' ')).includes(t))).sort((a,b)=>(a.kind===b.kind?0:a.kind==='breed'?-1:1)||a.name.localeCompare(b.name,'es'));
}
