// Published breeder weight objectives (g/bird), metric, as-hatched, days 0–45.
// Numeric reference facts only; not experimental or field measurements.
// Source editions and original links are kept with the series.
export const REFERENCES = Object.freeze({
  ross308: Object.freeze({
    name: 'Ross 308 / 308 FF',
    source: 'Aviagen, Ross 308/308 FF Broiler: Performance Objectives (2022), p. 3',
    url: 'https://en.aviagen.com/assets/Tech_Center/Ross_Broiler/RossxRoss308-BroilerPerformanceObjectives2022-EN.pdf#page=4',
    weightG: Object.freeze([44,62,81,102,125,151,181,213,249,288,330,376,425,477,533,592,655,720,789,860,935,1012,1092,1174,1258,1345,1434,1524,1616,1710,1805,1901,1999,2097,2196,2296,2396,2496,2597,2697,2798,2898,2998,3097,3197,3295])
  }),
  cobb500: Object.freeze({
    name: 'Cobb 500',
    source: 'Cobb, Cobb500 Broiler Performance & Nutrition Supplement (2022), p. 2',
    url: 'https://www.cobbgenetics.com/assets/Cobb-Files/2022-Cobb500-Broiler-Performance-Nutrition-Supplement.pdf#page=4',
    weightG: Object.freeze([42,55,71,90,112,138,168,202,240,283,330,382,440,503,570,639,711,786,864,945,1029,1116,1205,1296,1390,1486,1583,1682,1783,1886,1989,2094,2200,2306,2413,2521,2629,2738,2846,2954,3062,3170,3278,3384,3490,3595])
  })
});
export function getReference(id) {
  return Object.hasOwn(REFERENCES, id) ? REFERENCES[id] : null;
}
export function referenceWeight(id, age) {
  const ref = getReference(id);
  return ref && Number.isInteger(age) && age >= 0 && age < ref.weightG.length ? ref.weightG[age] : null;
}
export function compareWeight(id, age, measuredG) {
  const targetG = referenceWeight(id, age);
  if (targetG === null || typeof measuredG !== 'number' || !Number.isFinite(measuredG) || measuredG <= 0) return null;
  return { targetG, measuredG, differenceG: measuredG - targetG, attainmentPct: 100 * measuredG / targetG };
}
export const MILESTONES = Object.freeze([0,7,14,21,28,35,42,45]);
