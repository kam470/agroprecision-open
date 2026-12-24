// Independent individual-weight samples (grams); no imputed daily mean or target classification.
export const MAX_SAMPLE_SIZE=2000;
const need=(condition,message)=>{if(!condition)throw new Error(message);};
const validWeight=w=>typeof w==='number'&&Number.isFinite(w)&&w>0&&w<=100000;
export function parseWeights(text){
 need(typeof text==='string'&&text.length<=32000,'Lista demasiado larga.');
 const items=text.split(/[;\n\r]+/).map(s=>s.trim()).filter(Boolean);
 need(items.length>=2&&items.length<=MAX_SAMPLE_SIZE,'Registra entre 2 y 2.000 pesajes individuales.');
 return items.map(s=>{need(/^\d+(?:[.,]\d+)?$/.test(s),'Usa un peso en gramos por línea o separado por punto y coma.');const w=Number(s.replace(',','.'));need(validWeight(w),'Cada peso debe ser positivo y no superar 100.000 g.');return w;});
}
export function summarizeWeights(weights){
 need(Array.isArray(weights)&&weights.length>=2&&weights.length<=MAX_SAMPLE_SIZE&&weights.every(validWeight),'Muestra de pesos inválida.');
 const n=weights.length,mean=weights.reduce((s,w)=>s+w,0)/n;
 const sd=Math.sqrt(weights.reduce((s,w)=>s+(w-mean)**2,0)/(n-1));
 const sorted=[...weights].sort((a,b)=>a-b),median=n%2?sorted[(n-1)/2]:(sorted[n/2-1]+sorted[n/2])/2;
 const low=mean*.9,high=mean*1.1,epsilon=mean*1e-12;
 const below=weights.filter(w=>w<low-epsilon).length,above=weights.filter(w=>w>high+epsilon).length,within=n-below-above;
 return {n,mean,sd,median,min:sorted[0],max:sorted[n-1],cv:100*sd/mean,low,high,below,within,above,uniformityPct:100*within/n};
}
export function registeredPopulation(lot,age){
 const records=lot.records.filter(r=>r.age<=age);
 return {birds:lot.flock.initialBirds-records.reduce((n,r)=>n+r.deaths,0),complete:records.length===age-lot.flock.initialAge};
}
export function validateWeighings(lot){
 if(lot.weighings===undefined)return lot;
 need(Array.isArray(lot.weighings),'Historial de pesajes inválido.');
 const ages=new Set();
 for(const sample of lot.weighings){
  need(sample&&Number.isSafeInteger(sample.age)&&sample.age>=lot.flock.initialAge,'Edad de pesaje inválida.');
  need(!ages.has(sample.age),'Hay dos muestras para la misma edad.');ages.add(sample.age);
  const stats=summarizeWeights(sample.weights),population=registeredPopulation(lot,sample.age);
  need(stats.n<=population.birds,'La muestra del día '+sample.age+' supera las aves vivas registradas. Revisa primero el pesaje o el historial de bajas.');
 }
 return lot;
}
export function weighingCsv(samples){
 return ['edad_dias,ave_muestra,peso_g',...[...samples].sort((a,b)=>a.age-b.age).flatMap(s=>s.weights.map((w,i)=>[s.age,i+1,w].join(',')))].join('\n')+'\n';
}
