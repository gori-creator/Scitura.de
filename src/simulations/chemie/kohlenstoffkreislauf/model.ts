/**
 * Kohlenstoffkreislauf und Klima: Speicher und Flüsse, CO₂-Gehalt der Luft
 * mit vereinfachtem Antwortmodell (Bern-Modell), Erwärmung über die
 * kumulierten Emissionen, Versauerung der Meere. Reine Rechenlogik.
 * Alle Zahlen sind gerundete Richtwerte (IPCC AR6, Global Carbon Budget).
 * Flüsse: Größenordnungen aus dem Kohlenstoffkreislauf-Schaubild des AR6 (Kap. 5), auf glatte Zahlen gerundet.
 */

type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/* ---------- Speicher und Flüsse ---------- */

export type ReservoirId = 'atm' | 'pflanzen' | 'boden' | 'ozean' | 'tiefsee' | 'fossil' | 'gestein';

export interface Reservoir {
  id: ReservoirId;
  name: Loc;
  /** Kohlenstoff in Gt (vorindustriell) */
  pre: number;
  /** Änderung seit 1850 in Gt C (ungefähr, bis heute) */
  delta: number;
  info: Loc;
}

export const RESERVOIRS: Reservoir[] = [
  { id: 'atm', name: L('Atmosphäre', 'atmosphere'), pre: 590, delta: 280, info: L('CO₂ in der Luft. Heute rund 870 Gt C – fast 50 % mehr als vor der Industrialisierung.', 'CO₂ in the air. Today about 870 Gt C – almost 50 % more than before industrialisation.') },
  { id: 'pflanzen', name: L('Pflanzen', 'plants'), pre: 450, delta: -30, info: L('Kohlenstoff in Holz, Blättern und Wurzeln. Fotosynthese bindet CO₂, Atmung und Brände setzen es frei. Rodung hat den Speicher verkleinert.', 'Carbon in wood, leaves and roots. Photosynthesis binds CO₂, respiration and fires release it. Clearing has shrunk this store.') },
  { id: 'boden', name: L('Böden', 'soils'), pre: 1700, delta: 0, info: L('Humus und abgestorbene Biomasse; Moore und Permafrost speichern besonders viel. Zersetzer setzen CO₂ frei.', 'Humus and dead biomass; peat bogs and permafrost store a lot. Decomposers release CO₂.') },
  { id: 'ozean', name: L('Oberflächenwasser', 'surface ocean'), pre: 900, delta: 30, info: L('CO₂ löst sich im Meerwasser und bildet Kohlensäure und Hydrogencarbonat. Das Meer nimmt etwa ein Viertel der Emissionen auf – und wird saurer.', 'CO₂ dissolves in sea water and forms carbonic acid and hydrogen carbonate. The ocean takes up about a quarter of the emissions – and becomes more acidic.') },
  { id: 'tiefsee', name: L('Tiefsee', 'deep ocean'), pre: 37000, delta: 150, info: L('Der größte aktive Speicher. Wasser sinkt in kalten Meeren ab und nimmt gelöstes CO₂ für Jahrhunderte mit in die Tiefe.', 'The largest active store. Water sinks in cold seas and carries dissolved CO₂ into the depths for centuries.') },
  { id: 'fossil', name: L('Kohle, Erdöl, Erdgas', 'coal, oil, gas'), pre: 1300, delta: -490, info: L('Über Jahrmillionen aus Pflanzen und Plankton entstanden. Verbrennen setzt diesen Kohlenstoff in wenigen Jahrhunderten frei.', 'Formed from plants and plankton over millions of years. Burning releases this carbon within a few centuries.') },
  { id: 'gestein', name: L('Kalkstein', 'limestone'), pre: 60000000, delta: 0, info: L('Der allergrößte Speicher: Carbonatgestein aus Muschelschalen und Korallen. Austausch nur sehr langsam (Verwitterung, Vulkane).', 'By far the largest store: carbonate rock from shells and corals. Exchange is very slow (weathering, volcanoes).') },
];

export const reservoirById = (id: string): Reservoir => RESERVOIRS.find((r) => r.id === id) ?? RESERVOIRS[0]!;

export interface Flux {
  from: ReservoirId;
  to: ReservoirId;
  /** Gt C pro Jahr */
  gt: number;
  name: Loc;
  human?: boolean;
}

export const FLUXES: Flux[] = [
  { from: 'atm', to: 'pflanzen', gt: 120, name: L('Fotosynthese', 'photosynthesis') },
  { from: 'pflanzen', to: 'atm', gt: 60, name: L('Atmung', 'respiration') },
  { from: 'boden', to: 'atm', gt: 60, name: L('Zersetzung', 'decomposition') },
  { from: 'pflanzen', to: 'boden', gt: 60, name: L('Laubfall, Absterben', 'litter fall, dying') },
  { from: 'atm', to: 'ozean', gt: 80, name: L('Lösen im Meer', 'dissolving in sea') },
  { from: 'ozean', to: 'atm', gt: 77, name: L('Ausgasen', 'outgassing') },
  { from: 'ozean', to: 'tiefsee', gt: 40, name: L('Absinken', 'sinking') },
  // Aufwärtsströmung: Tiefenwasser kommt mit gelöstem Kohlenstoff zurück an die Oberfläche (Größenordnung nach IPCC AR6, Kap. 5, gerundet).
  // Mit 37 Gt C/a bleibt das Oberflächenwasser ausgeglichen; der Rest (3 Gt C/a) ist die Netto-Aufnahme der Tiefsee.
  { from: 'tiefsee', to: 'ozean', gt: 37, name: L('Aufquellen', 'upwelling') },
  { from: 'fossil', to: 'atm', gt: 10, name: L('Verbrennung fossiler Stoffe', 'burning fossil fuels'), human: true },
  { from: 'pflanzen', to: 'atm', gt: 1, name: L('Rodung', 'clearing'), human: true },
];

/* ---------- Emissionen und Szenarien ---------- */

export type Scenario = 'hoch' | 'weiter' | 'mittel' | 'null';
export const SCENARIOS: Scenario[] = ['hoch', 'weiter', 'mittel', 'null'];

/** historische Emissionen (fossil + Landnutzung) in Gt C/Jahr, Stützstellen */
const HIST: [number, number][] = [
  [1850, 0.6],
  [1900, 1.7],
  [1930, 2.2],
  [1950, 3.0],
  [1960, 4.0],
  [1970, 5.5],
  [1980, 6.5],
  [1990, 7.4],
  [2000, 8.0],
  [2010, 10.3],
  [2020, 10.9],
  [2025, 11.0],
];

function interp(pts: [number, number][], x: number): number {
  if (x <= pts[0]![0]) return pts[0]![1];
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i]!;
    const [x0, y0] = pts[i - 1]!;
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1]![1];
}

/** jährliche Emission in Gt C im Jahr y */
export function emission(s: Scenario, y: number): number {
  if (y <= 2025) return interp(HIST, y);
  switch (s) {
    case 'hoch':
      return interp([[2025, 11], [2060, 20], [2100, 27]], y);
    case 'weiter':
      return 11;
    case 'mittel':
      return interp([[2025, 11], [2050, 9], [2100, 1]], y);
    case 'null':
      return interp([[2025, 11], [2050, 0], [2100, -1]], y);
  }
}

/** Antwortfunktion: Anteil eines CO₂-Pulses, der nach t Jahren noch in der Luft ist (Bern-Modell) */
export function airborne(t: number): number {
  return 0.217 + 0.259 * Math.exp(-t / 172.9) + 0.338 * Math.exp(-t / 18.51) + 0.186 * Math.exp(-t / 1.186);
}

/** Korrektur: Landsenke wächst mit dem CO₂-Gehalt (im einfachen Antwortmodell fehlend), angepasst an die Messreihe */
export const SINK_BOOST = 0.82;
/** Gt C je ppm CO₂ */
export const GT_PER_PPM = 2.124;
export const PPM_PRE = 280;
/** Erwärmung je 1000 Gt C kumulierter Emissionen (TCRE) */
export const TCRE = 1.65;

export interface YearState {
  year: number;
  emission: number;
  cumulative: number;
  ppm: number;
  dT: number;
  pH: number;
}

/** Jahresreihe 1850–2100 */
export function run(s: Scenario): YearState[] {
  const out: YearState[] = [];
  const em: number[] = [];
  let cum = 0;
  for (let y = 1850; y <= 2100; y++) {
    const e = emission(s, y);
    em.push(e);
    cum += e;
    let excess = 0;
    for (let k = 0; k < em.length; k++) excess += em[k]! * airborne(em.length - 1 - k);
    const ppm = PPM_PRE + (SINK_BOOST * excess) / GT_PER_PPM;
    out.push({ year: y, emission: e, cumulative: cum, ppm, dT: (TCRE * cum) / 1000, pH: oceanPH(ppm) });
  }
  return out;
}

/** pH des Oberflächenwassers (Näherung) */
export function oceanPH(ppm: number): number {
  return 8.18 - 0.28 * Math.log2(ppm / PPM_PRE);
}

/** gelöstes CO₂ im Meerwasser relativ zu vorindustriell (Henry: proportional zum Partialdruck) */
export const dissolvedRel = (ppm: number): number => ppm / PPM_PRE;

/** Carbonat-Ionen relativ zu vorindustriell (sinken mit steigendem CO₂, grobe Näherung) */
export function carbonateRel(ppm: number): number {
  return Math.max(0.2, 1 - 0.0011 * (ppm - PPM_PRE));
}

/* ---------- Aufgaben ---------- */

export type TaskKind = 'ppmGt' | 'fraction' | 'store' | 'photo' | 'ocean' | 'acid' | 'cum' | 'residence' | 'fossil' | 'sink' | 'tcre' | 'lime';
export const TASK_KINDS: TaskKind[] = ['store', 'photo', 'ppmGt', 'ocean', 'fossil', 'fraction', 'acid', 'cum', 'sink', 'tcre', 'residence', 'lime'];

export interface CarbonTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  solution: Loc;
}

const pick = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

const de = (x: number, d: number) => x.toFixed(d).replace('.', ',');
const en = (x: number, d: number) => x.toFixed(d);

export function makeTask(kind: TaskKind, r: () => number): CarbonTask {
  switch (kind) {
    case 'store': {
      const x = shuffled(r, L('Tiefsee', 'deep ocean'), [L('Atmosphäre', 'atmosphere'), L('Pflanzen', 'plants')]);
      return { kind, level: 1, text: L('Welcher dieser Speicher enthält am meisten Kohlenstoff?', 'Which of these stores contains the most carbon?'), ...x, tol: 0, solution: L('Die Tiefsee mit rund 37 000 Gt C – über 40-mal so viel wie die Atmosphäre (noch mehr steckt nur im Kalkgestein).', 'The deep ocean with about 37,000 Gt C – over 40 times as much as the atmosphere (only limestone holds more).') };
    }
    case 'photo': {
      const x = shuffled(r, L('Fotosynthese', 'photosynthesis'), [L('Atmung', 'respiration'), L('Verbrennung', 'combustion')]);
      return { kind, level: 1, text: L('Welcher Vorgang entzieht der Luft CO₂? 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂', 'Which process removes CO₂ from the air? 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂'), ...x, tol: 0, solution: L('Die Fotosynthese: Pflanzen bauen aus CO₂ und Wasser mit Lichtenergie Glucose auf. Atmung und Verbrennung kehren den Vorgang um.', 'Photosynthesis: plants build glucose from CO₂ and water using light energy. Respiration and combustion reverse the process.') };
    }
    case 'ppmGt': {
      const ppm = pick(r, [10, 20, 50]);
      const gt = ppm * GT_PER_PPM;
      return { kind, level: 2, text: L(`1 ppm CO₂ in der Atmosphäre entspricht 2,12 Gt Kohlenstoff. Wie viele Gt C sind ${ppm} ppm (auf ganze Zahlen)?`, `1 ppm of CO₂ in the atmosphere corresponds to 2.12 Gt of carbon. How many Gt C are ${ppm} ppm (to whole numbers)?`), answer: Math.round(gt), tol: 1, solution: L(`${ppm} · 2,12 Gt ≈ ${de(gt, 0)} Gt C.`, `${ppm} · 2.12 Gt ≈ ${en(gt, 0)} Gt C.`) };
    }
    case 'ocean': {
      const x = shuffled(r, L('CO₂ + H₂O ⇌ H₂CO₃ und H₂CO₃ + H₂O ⇌ HCO₃⁻ + H₃O⁺: Es entstehen mehr Oxonium-Ionen.', 'CO₂ + H₂O ⇌ H₂CO₃ and H₂CO₃ + H₂O ⇌ HCO₃⁻ + H₃O⁺: more oxonium ions form.'), [L('CO₂ ist selbst eine Säure mit H-Atomen.', 'CO₂ is itself an acid with H atoms.'), L('CO₂ verdrängt das Salz aus dem Wasser.', 'CO₂ pushes the salt out of the water.')]);
      return { kind, level: 1, text: L('Warum wird das Meer saurer, wenn es CO₂ aufnimmt?', 'Why does the ocean become more acidic when it takes up CO₂?'), ...x, tol: 0, solution: L('CO₂ reagiert mit Wasser zu Kohlensäure, die zu Hydrogencarbonat und Oxonium-Ionen protolysiert. Mehr H₃O⁺ heißt kleinerer pH-Wert.', 'CO₂ reacts with water to carbonic acid, which gives hydrogen carbonate and oxonium ions. More H₃O⁺ means a lower pH.') };
    }
    case 'fossil': {
      const kg = pick(r, [1, 2, 5]);
      const co2 = (kg * 44) / 12;
      return { kind, level: 2, text: L(`Wie viel kg CO₂ entstehen, wenn ${kg} kg Kohlenstoff vollständig verbrennen (C + O₂ → CO₂)? Auf eine Nachkommastelle.`, `How many kg of CO₂ form when ${kg} kg of carbon burn completely (C + O₂ → CO₂)? To one decimal place.`), answer: Math.round(co2 * 10) / 10, tol: 0.06, solution: L(`Aus 12 g C werden 44 g CO₂: ${kg} kg · 44/12 = ${de(co2, 1)} kg CO₂.`, `12 g of C give 44 g of CO₂: ${kg} kg · 44/12 = ${en(co2, 1)} kg CO₂.`) };
    }
    case 'fraction': {
      const up = pick(r, [5.5, 6, 5]);
      const e = 11;
      const f = (up / e) * 100;
      return { kind, level: 2, text: L(`Die Menschheit setzt jährlich etwa ${e} Gt C frei. Meer und Landpflanzen nehmen zusammen ${de(up, 1)} Gt C auf. Wie viel Prozent bleiben in der Luft (auf ganze Zahlen)?`, `Humanity releases about ${e} Gt C per year. Ocean and land plants together take up ${en(up, 1)} Gt C. What percentage stays in the air (to whole numbers)?`), answer: Math.round(100 - f), tol: 1, solution: L(`In der Luft bleiben ${de(e - up, 1)} Gt C, also ${de(100 - f, 0)} % (der „luftbürtige Anteil“).`, `${en(e - up, 1)} Gt C stay in the air, i.e. ${en(100 - f, 0)} % (the "airborne fraction").`) };
    }
    case 'acid': {
      const d = pick(r, [0.1, 0.3]);
      const f = 10 ** d;
      return { kind, level: 2, text: L(`Der pH-Wert des Meeres sinkt um ${de(d, 1)}. Um welchen Faktor steigt die Konzentration der Oxonium-Ionen (auf eine Nachkommastelle)?`, `The pH of the ocean falls by ${en(d, 1)}. By what factor does the concentration of oxonium ions rise (to one decimal place)?`), answer: Math.round(f * 10) / 10, tol: 0.06, solution: L(`Faktor 10^${de(d, 1)} = ${de(f, 1)}: Der pH-Wert ist logarithmisch.`, `Factor 10^${en(d, 1)} = ${en(f, 1)}: the pH scale is logarithmic.`) };
    }
    case 'cum': {
      const x = shuffled(r, L('die Summe aller bisherigen Emissionen', 'the sum of all emissions so far'), [L('nur die Emission des laufenden Jahres', 'only this year’s emission'), L('nur die Emissionen der letzten zehn Jahre', 'only the emissions of the last ten years')]);
      return { kind, level: 1, text: L('Wovon hängt die Erwärmung in erster Linie ab?', 'What does warming mainly depend on?'), ...x, tol: 0, solution: L('Von den kumulierten Emissionen: Ein großer Teil des CO₂ bleibt Jahrhunderte in der Luft. Darum hört die Erwärmung erst auf, wenn die Emissionen netto null erreichen.', 'On cumulative emissions: a large part of the CO₂ stays in the air for centuries. That is why warming only stops when emissions reach net zero.') };
    }
    case 'sink': {
      const x = shuffled(r, L('Ozean und Landpflanzen nehmen etwa die Hälfte auf.', 'Ocean and land plants take up about half.'), [L('Alles bleibt in der Luft.', 'All of it stays in the air.'), L('Die Pflanzen nehmen alles wieder auf.', 'Plants take it all back up.')]);
      return { kind, level: 1, text: L('Was passiert mit dem CO₂ aus der Verbrennung von Kohle, Öl und Gas?', 'What happens to the CO₂ from burning coal, oil and gas?'), ...x, tol: 0, solution: L('Etwa die Hälfte nehmen Meer (ein Viertel) und Landpflanzen (ein Viertel) auf; der Rest erhöht den CO₂-Gehalt der Luft.', 'Ocean (a quarter) and land plants (a quarter) take up about half; the rest raises the CO₂ content of the air.') };
    }
    case 'tcre': {
      const gt = pick(r, [600, 800, 1200]);
      const dT = (TCRE * gt) / 1000;
      return { kind, level: 2, text: L(`Je 1000 Gt C kumulierter Emissionen erwärmt sich die Erde um etwa 1,65 °C. Wie groß ist die Erwärmung nach ${gt} Gt C (zwei Nachkommastellen)?`, `For every 1000 Gt C of cumulative emissions the Earth warms by about 1.65 °C. How much warming results after ${gt} Gt C (two decimal places)?`), answer: Math.round(dT * 100) / 100, tol: 0.011, solution: L(`${gt}/1000 · 1,65 °C = ${de(dT, 2)} °C.`, `${gt}/1000 · 1.65 °C = ${en(dT, 2)} °C.`) };
    }
    case 'residence': {
      const x = shuffled(r, L('Ein Teil bleibt Jahrtausende, weil Tiefsee und Gestein es nur sehr langsam aufnehmen.', 'Part of it stays for millennia because the deep ocean and rock take it up only very slowly.'), [L('Nach einem Jahr ist alles abgebaut.', 'After one year it is all broken down.'), L('Pflanzen nehmen es innerhalb von zehn Jahren vollständig auf.', 'Plants take it up completely within ten years.')]);
      return { kind, level: 2, text: L('Wie lange wirkt zusätzliches CO₂ in der Atmosphäre?', 'How long does additional CO₂ act in the atmosphere?'), ...x, tol: 0, solution: L('Ein CO₂-Molekül wird zwar schnell mit Meer und Pflanzen ausgetauscht, der zusätzliche Kohlenstoff verteilt sich aber nur langsam: Nach 1000 Jahren sind noch etwa 20 % in der Luft.', 'A CO₂ molecule is exchanged quickly with ocean and plants, but the extra carbon is redistributed only slowly: after 1000 years about 20 % is still in the air.') };
    }
    case 'lime': {
      const x = shuffled(r, L('Kalkschalen und Korallen lösen sich leichter, weil Carbonat-Ionen fehlen.', 'Shells and corals dissolve more easily because carbonate ions are lacking.'), [L('Korallen wachsen schneller.', 'Corals grow faster.'), L('Das Meer friert leichter zu.', 'The sea freezes more easily.')]);
      return { kind, level: 1, text: L('Welche Folge hat die Versauerung des Meeres?', 'What is a consequence of ocean acidification?'), ...x, tol: 0, solution: L('H₃O⁺ + CO₃²⁻ → HCO₃⁻ + H₂O: Es gibt weniger Carbonat-Ionen. Muscheln, Schnecken und Korallen können schwerer Kalk (CaCO₃) bilden.', 'H₃O⁺ + CO₃²⁻ → HCO₃⁻ + H₂O: there are fewer carbonate ions. Mussels, snails and corals find it harder to build lime (CaCO₃).') };
    }
  }
}

export function taskFor(qn: number): CarbonTask {
  const n = Math.max(1, Math.round(qn));
  let seed = (n * 7919 + 78) % 2147483647;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return makeTask(TASK_KINDS[(n - 1) % TASK_KINDS.length]!, r);
}

export function checkTask(t: CarbonTask, raw: string): boolean | null {
  const v = Number(raw.trim().replace('−', '-').replace(',', '.'));
  if (raw.trim() === '' || !Number.isFinite(v)) return null;
  return Math.abs(v - t.answer) <= t.tol + 1e-9;
}
