// Units: grams per bird, kilograms of feed consumed, days of age.
function requireNumber(value, label, { integer = false, min = 0, max = Infinity } = {}) {
  if (typeof value !== 'number' || !Number.isFinite(value) || (integer && !Number.isInteger(value)) || value < min || value > max) {
    throw new Error(`${label}: valor no valido.`);
  }
}

export function summarize(flock, records = []) {
  requireNumber(flock.initialBirds, 'Aves iniciales', { integer: true, min: 1 });
  requireNumber(flock.initialAge, 'Edad inicial', { integer: true });
  requireNumber(flock.initialWeightG, 'Peso inicial', { min: Number.EPSILON });
  const sorted = [...records].sort((a, b) => a.age - b.age);
  let birds = flock.initialBirds, feedKg = 0, previousAge = flock.initialAge;
  let missingDays = 0;
  for (const record of sorted) {
    requireNumber(record.age, 'Edad', { integer: true, min: previousAge + 1 });
    requireNumber(record.deaths, 'Bajas', { integer: true, max: birds });
    requireNumber(record.feedKg, 'Alimento', { min: 0 });
    birds -= record.deaths;
    if (birds === 0) {
      if (record.weightG !== null) throw new Error('Sin aves vivas, el peso debe quedar vacio.');
    } else if (record.weightG !== null) {
      requireNumber(record.weightG, 'Peso promedio', { min: Number.EPSILON });
    }
    missingDays += record.age - previousAge - 1;
    previousAge = record.age;
    feedKg += record.feedKg;
  }
  const last = sorted.at(-1);
  const age = last?.age ?? flock.initialAge;
  const weightG = last ? last.weightG : flock.initialWeightG;
  const elapsedDays = age - flock.initialAge;
  const biomassKg = weightG === null ? (birds === 0 ? 0 : null) : weightG * birds / 1000;
  const initialBiomassKg = flock.initialWeightG * flock.initialBirds / 1000;
  const netBiomassGainKg = biomassKg === null ? null : biomassKg - initialBiomassKg;
  // Apparent feed conversion on net live biomass gain, not mortality-adjusted.
  const apparentFcr = missingDays === 0 && elapsedDays > 0 && netBiomassGainKg !== null && netBiomassGainKg > 0 && feedKg > 0
    ? feedKg / netBiomassGainKg : null;
  return {
    age, birds, deaths: flock.initialBirds - birds, mortalityPct: 100 * (flock.initialBirds - birds) / flock.initialBirds,
    feedKg, weightG, elapsedDays, missingDays, biomassKg, netBiomassGainKg, apparentFcr,
    avgDailyGainG: elapsedDays > 0 && weightG !== null ? (weightG - flock.initialWeightG) / elapsedDays : null
  };
}

export function toCsv(records) {
  return ['edad_dias,peso_promedio_g,alimento_consumido_kg,bajas',
    ...[...records].sort((a,b) => a.age - b.age).map(r => [r.age, r.weightG ?? '', r.feedKg, r.deaths].join(','))].join('\n') + '\n';
}
