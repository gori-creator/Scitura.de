/**
 * Rechenlogik „Boden und Dünger“ (Nr. 95, Welle 6, schlank): Boden-pH und
 * Kalkbedarf, Verfügbarkeit von Nährstoffen und Beweglichkeit von Aluminium
 * und Schwermetallen, Kationenaustausch am Tonteilchen, Minimumgesetz,
 * Ertrag und Nitrat im Sickerwasser.
 *
 * Bodenwerte sind Modellwerte (Größenordnung Lehrbuch und VDLUFA-Standpunkt
 * „Kalkbedarf“). Prüfwerte von Hand im Steckbrief
 * `docs/chemie/steckbriefe/boden.md`.
 */
import { checkBalance, molarMass, parseEquation } from '../../../sim-core/chem';

export interface Localized {
  de: string;
  en: string;
}

const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Bodenarten, pH und Kalkbedarf                                       */
/* ------------------------------------------------------------------ */

export type SoilId = 'sand' | 'lehm' | 'ton' | 'wald';

export interface Soil {
  id: SoilId;
  name: Localized;
  /** pH bei der Messung (Calciumchlorid-Lösung) */
  ph: number;
  /** Zielbereich */
  target: [number, number];
  /** Kalkbedarf in t CaCO₃ je Hektar und pH-Einheit (0–20 cm) */
  limePerPh: number;
  /** Austauschkapazität in cmol(+)/kg (Modell, Größenordnung) */
  cec: number;
  note: Localized;
}

export const SOILS: Record<SoilId, Soil> = {
  sand: { id: 'sand', name: L('Sandboden', 'sandy soil'), ph: 5.0, target: [5.4, 5.8], limePerPh: 2.5, cec: 5, note: L('wenig Ton und Humus: wenig Puffer', 'little clay and humus: little buffering') },
  lehm: { id: 'lehm', name: L('Lehmboden', 'loam soil'), ph: 5.8, target: [6.3, 7.0], limePerPh: 5.0, cec: 15, note: L('Mischung aus Sand, Schluff und Ton', 'mixture of sand, silt and clay') },
  ton: { id: 'ton', name: L('Tonboden', 'clay soil'), ph: 6.9, target: [6.4, 7.2], limePerPh: 8.0, cec: 30, note: L('viel Ton: großer Puffer, viele Austauschplätze', 'much clay: strong buffering, many exchange sites') },
  wald: { id: 'wald', name: L('Waldboden', 'forest soil'), ph: 4.2, target: [4.5, 5.5], limePerPh: 3.0, cec: 8, note: L('versauert (Nadelstreu, saurer Regen); Kalkung schützt den Wald', 'acidified (needle litter, acid rain); liming protects the forest') },
};

export const SOIL_IDS: readonly SoilId[] = ['sand', 'lehm', 'ton', 'wald'];

/** pH nach dem Kalken (linear im Modell, höchstens 8,0) */
export function phAfterLime(soil: Soil, limeT: number): number {
  return Math.min(8.0, soil.ph + limeT / soil.limePerPh);
}

/** Kalkbedarf in t CaCO₃/ha, um vom pH auf den unteren Zielwert zu kommen */
export function limeNeed(soil: Soil, ph = soil.ph): number {
  return Math.max(0, (soil.target[0] - ph) * soil.limePerPh);
}

export function inTarget(soil: Soil, ph: number): 'low' | 'ok' | 'high' {
  if (ph < soil.target[0] - 1e-9) return 'low';
  if (ph > soil.target[1] + 1e-9) return 'high';
  return 'ok';
}

/** Kalkung als Ionengleichung */
export const LIMING_EQUATION = 'CaCO3(s) + 2 H3O+(aq) -> Ca^2+(aq) + CO2(g) + 3 H2O(l)';

export function limingBalanced(): boolean {
  return checkBalance(parseEquation(LIMING_EQUATION)).balanced;
}

/* ------------------------------------------------------------------ */
/* Verfügbarkeit gegen pH (qualitativ nach Truog)                      */
/* ------------------------------------------------------------------ */

export type NutrientId = 'n' | 'p' | 'k' | 'camg' | 'femn' | 'al' | 'cd';

export interface Availability {
  id: NutrientId;
  name: Localized;
  /** schädlich, wenn beweglich (Aluminium, Schwermetalle) */
  harmful: boolean;
}

export const AVAILABILITY: readonly Availability[] = [
  { id: 'n', name: L('Stickstoff', 'nitrogen'), harmful: false },
  { id: 'p', name: L('Phosphor', 'phosphorus'), harmful: false },
  { id: 'k', name: L('Kalium', 'potassium'), harmful: false },
  { id: 'camg', name: L('Calcium, Magnesium', 'calcium, magnesium'), harmful: false },
  { id: 'femn', name: L('Eisen, Mangan', 'iron, manganese'), harmful: false },
  { id: 'al', name: L('Aluminium (giftig für Wurzeln)', 'aluminium (toxic to roots)'), harmful: true },
  { id: 'cd', name: L('Schwermetalle (Cadmium, Zink)', 'heavy metals (cadmium, zinc)'), harmful: true },
];

/** weiche Stufe von 0 auf 1 um x0 mit Breite w */
const step = (x: number, x0: number, w: number): number => 1 / (1 + Math.exp(-(x - x0) / w));

/**
 * Verfügbarkeit bzw. Beweglichkeit 0 … 1 im pH-Bereich 4 … 9 (qualitativ):
 * N am besten bei 6–8, P bei 6–7 (sauer an Al/Fe gebunden, alkalisch an Ca),
 * K steigt bis 6, Ca/Mg steigen mit dem pH, Fe/Mn fallen oberhalb von 7,
 * Aluminium beweglich unter 5, Schwermetalle unter etwa 6.
 */
export function availability(id: NutrientId, ph: number): number {
  switch (id) {
    case 'n':
      return 0.15 + 0.85 * step(ph, 5.3, 0.35) * (1 - 0.4 * step(ph, 8.3, 0.3));
    case 'p':
      return 0.15 + 0.85 * step(ph, 5.6, 0.3) * (1 - step(ph, 7.4, 0.3));
    case 'k':
      return 0.25 + 0.75 * step(ph, 5.2, 0.4);
    case 'camg':
      return 0.1 + 0.9 * step(ph, 5.8, 0.5);
    case 'femn':
      return 0.15 + 0.85 * (1 - step(ph, 7.2, 0.35));
    case 'al':
      return 1 - step(ph, 4.9, 0.2);
    case 'cd':
      return 1 - step(ph, 6.0, 0.35);
  }
}

/** pH, bei dem eine Kurve im Bereich 4 … 9 am größten ist (Schritt 0,05) */
export function bestPh(id: NutrientId): number {
  let best = 4;
  let v = -1;
  for (let ph = 4; ph <= 9.0001; ph += 0.05) {
    const a = availability(id, ph);
    if (a > v + 1e-9) {
      v = a;
      best = ph;
    }
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* Kationenaustausch am Tonteilchen                                    */
/* ------------------------------------------------------------------ */

export type IonId = 'Al' | 'H' | 'Ca' | 'Mg' | 'K' | 'NH4' | 'Na' | 'NO3' | 'SO4' | 'Cl';

export interface IonInfo {
  id: IonId;
  /** Formel für die Anzeige */
  formula: string;
  charge: number;
  /** Bindungsstärke am Austauscher je Ladung (Modell); 0 = Anion, nie gebunden */
  affinity: number;
  name: Localized;
}

export const IONS: Record<IonId, IonInfo> = {
  Al: { id: 'Al', formula: 'Al^3+', charge: 3, affinity: 10, name: L('Aluminium-Ion', 'aluminium ion') },
  H: { id: 'H', formula: 'H3O+', charge: 1, affinity: 7, name: L('Oxonium-Ion', 'oxonium ion') },
  Ca: { id: 'Ca', formula: 'Ca^2+', charge: 2, affinity: 4, name: L('Calcium-Ion', 'calcium ion') },
  Mg: { id: 'Mg', formula: 'Mg^2+', charge: 2, affinity: 3, name: L('Magnesium-Ion', 'magnesium ion') },
  K: { id: 'K', formula: 'K+', charge: 1, affinity: 1.5, name: L('Kalium-Ion', 'potassium ion') },
  NH4: { id: 'NH4', formula: 'NH4+', charge: 1, affinity: 1.5, name: L('Ammonium-Ion', 'ammonium ion') },
  Na: { id: 'Na', formula: 'Na+', charge: 1, affinity: 0.5, name: L('Natrium-Ion', 'sodium ion') },
  NO3: { id: 'NO3', formula: 'NO3-', charge: -1, affinity: 0, name: L('Nitrat-Ion', 'nitrate ion') },
  SO4: { id: 'SO4', formula: 'SO4^2-', charge: -2, affinity: 0, name: L('Sulfat-Ion', 'sulfate ion') },
  Cl: { id: 'Cl', formula: 'Cl-', charge: -1, affinity: 0, name: L('Chlorid-Ion', 'chloride ion') },
};

export const CATIONS: readonly IonId[] = ['Al', 'H', 'Ca', 'Mg', 'K', 'NH4', 'Na'];
export const ANIONS: readonly IonId[] = ['NO3', 'SO4', 'Cl'];

/** Plätze (negative Ladungen) am Tonteilchen des Modells */
export const SITES = 24;

/** Ladungsäquivalente je Ion (gebunden bzw. in der Bodenlösung) */
export type Amounts = Record<IonId, number>;

export const zero = (): Amounts => ({ Al: 0, H: 0, Ca: 0, Mg: 0, K: 0, NH4: 0, Na: 0, NO3: 0, SO4: 0, Cl: 0 });

export interface ExchangeState {
  /** am Tonteilchen gebunden (Ladungen) */
  bound: Amounts;
  /** in der Bodenlösung (Ladungen) */
  solution: Amounts;
  /** mit dem Sickerwasser ausgewaschen (Ladungen, aufsummiert) */
  leached: Amounts;
}

/** Startzustand: fruchtbarer Ackerboden (Ladungen am Tonteilchen) */
export function startState(): ExchangeState {
  const bound = zero();
  bound.Ca = 14;
  bound.Mg = 4;
  bound.K = 3;
  bound.NH4 = 1;
  bound.Na = 1;
  bound.H = 1;
  const solution = zero();
  solution.Ca = 1;
  solution.Cl = 1;
  return { bound, solution, leached: zero() };
}

const total = (a: Amounts, ids: readonly IonId[]): number => ids.reduce((s, i) => s + a[i], 0);

/**
 * Gleichgewicht am Austauscher (Modell): Die Plätze teilen sich die Kationen
 * nach Bindungsstärke mal Menge in der Lösung auf,
 * gebunden_i = SITES · k_i · gelöst_i / Σ k_j · gelöst_j, gelöst = gesamt − gebunden.
 * Mit μ = SITES / Σ k_j · gelöst_j folgt gebunden_i = μ k_i T_i / (1 + μ k_i);
 * μ wird so gesucht (Bisektion), dass alle Plätze belegt sind. Reichen die
 * Kationen nicht für alle Plätze, sind alle gebunden.
 */
export function equilibrate(state: ExchangeState): ExchangeState {
  const tot = zero();
  for (const i of CATIONS) tot[i] = state.bound[i] + state.solution[i];
  const bound = zero();
  if (total(tot, CATIONS) <= SITES) {
    for (const i of CATIONS) bound[i] = tot[i];
  } else {
    const boundAt = (mu: number, i: IonId) => (mu * IONS[i].affinity * tot[i]) / (1 + mu * IONS[i].affinity);
    const filled = (mu: number) => CATIONS.reduce((s, i) => s + boundAt(mu, i), 0);
    let lo = 0;
    let hi = 1;
    while (filled(hi) < SITES && hi < 1e12) hi *= 2;
    for (let it = 0; it < 200; it++) {
      const mid = (lo + hi) / 2;
      if (filled(mid) < SITES) lo = mid;
      else hi = mid;
    }
    for (const i of CATIONS) bound[i] = boundAt(hi, i);
  }
  const solution = zero();
  for (const i of CATIONS) solution[i] = Math.max(0, tot[i] - bound[i]);
  for (const i of ANIONS) solution[i] = state.solution[i];
  return { bound, solution, leached: { ...state.leached } };
}

/** Sickerwasser nimmt einen Teil der Bodenlösung mit */
export function leach(state: ExchangeState, share: number): ExchangeState {
  const solution = { ...state.solution };
  const leached = { ...state.leached };
  for (const i of [...CATIONS, ...ANIONS]) {
    const out = solution[i] * share;
    solution[i] -= out;
    leached[i] += out;
  }
  return { bound: { ...state.bound }, solution, leached };
}

export type ExchangeAction = 'acidRain' | 'rain' | 'lime' | 'potash' | 'ammoniumNitrate' | 'root';

export const ACTIONS: Record<ExchangeAction, { name: Localized; detail: Localized }> = {
  acidRain: { name: L('Saurer Regen', 'Acid rain'), detail: L('6 Oxonium-, 2 Nitrat- und 2 Sulfat-Ionen kommen dazu, dann sickert Wasser durch', '6 oxonium, 2 nitrate and 2 sulfate ions are added, then water seeps through') },
  rain: { name: L('Regen', 'Rain'), detail: L('Sickerwasser nimmt die Hälfte der Bodenlösung mit', 'seepage water takes half of the soil solution') },
  lime: { name: L('Kalken', 'Liming'), detail: L('Kalk reagiert mit Oxonium-Ionen; dabei entstehen Calcium-Ionen', 'lime reacts with oxonium ions, forming calcium ions') },
  potash: { name: L('Kaliumdünger', 'Potash fertiliser'), detail: L('Kaliumchlorid: 6 Kalium- und 6 Chlorid-Ionen', 'potassium chloride: 6 potassium and 6 chloride ions') },
  ammoniumNitrate: { name: L('Ammoniumnitrat', 'Ammonium nitrate'), detail: L('4 Ammonium- und 4 Nitrat-Ionen', '4 ammonium and 4 nitrate ions') },
  root: { name: L('Pflanzenwurzel', 'Plant root'), detail: L('nimmt 3 Kalium-Ionen auf und gibt 3 Oxonium-Ionen ab', 'takes up 3 potassium ions and releases 3 oxonium ions') },
};

export const ACTION_IDS: readonly ExchangeAction[] = ['acidRain', 'rain', 'lime', 'potash', 'ammoniumNitrate', 'root'];

/** Kalkportion: neutralisiert höchstens so viele Ladungen H₃O⁺ (4 Formeleinheiten CaCO₃) */
export const LIME_PORTION = 8;

/** Anteil der Bodenlösung, den ein Regen auswäscht */
export const RAIN_SHARE = 0.5;

/** Eine Aktion ausführen und danach ins Gleichgewicht bringen */
export function applyAction(state: ExchangeState, action: ExchangeAction): ExchangeState {
  const s: ExchangeState = { bound: { ...state.bound }, solution: { ...state.solution }, leached: { ...state.leached } };
  switch (action) {
    case 'acidRain':
      s.solution.H += 6;
      // Begleit-Anionen: Saurer Regen enthält Salpetersäure (NO₃⁻) und Schwefelsäure (SO₄²⁻), kein Chlorid.
      // 2 NO₃⁻ (2 Ladungen) und 2 SO₄²⁻ (4 Ladungen) gleichen die 6 Ladungen der Oxonium-Ionen aus.
      s.solution.NO3 += 2;
      s.solution.SO4 += 4;
      return leach(equilibrate(s), RAIN_SHARE);
    case 'rain':
      return leach(equilibrate(s), RAIN_SHARE);
    case 'lime': {
      // CaCO₃ + 2 H₃O⁺ → Ca²⁺ + CO₂ + 3 H₂O: Kalk reagiert nur mit Oxonium-Ionen.
      // Je neutralisierter Ladung H₃O⁺ geht eine Ladung Ca²⁺ in Lösung; die
      // Calcium-Ionen verdrängen gebundene Oxonium-Ionen, die wieder neutralisiert
      // werden, bis der Kalk (LIME_PORTION Ladungen) verbraucht ist.
      let e = equilibrate(s);
      let cap = LIME_PORTION;
      for (let it = 0; it < 50 && cap > 1e-9; it++) {
        const h = Math.min(e.solution.H, cap);
        if (h < 1e-9) break;
        e.solution.H -= h;
        e.solution.Ca += h;
        cap -= h;
        e = equilibrate(e);
      }
      return e;
    }
    case 'potash':
      s.solution.K += 6;
      s.solution.Cl += 6;
      return equilibrate(s);
    case 'ammoniumNitrate':
      s.solution.NH4 += 4;
      s.solution.NO3 += 4;
      return equilibrate(s);
    case 'root': {
      // Kalium zuerst aus der Lösung, dann vom Tonteilchen; dafür Oxonium-Ionen
      let take = 3;
      const fromSol = Math.min(s.solution.K, take);
      s.solution.K -= fromSol;
      take -= fromSol;
      const fromBound = Math.min(s.bound.K, take);
      s.bound.K -= fromBound;
      s.solution.H += fromSol + fromBound;
      return equilibrate(s);
    }
  }
}

/** belegte Plätze (Ladungen) am Tonteilchen */
export const occupied = (s: ExchangeState): number => total(s.bound, CATIONS);

/** Ladungsbilanz der Lösung (Kationen − Anionen), im Modell nicht erzwungen */
export const solutionCharge = (s: ExchangeState): number => total(s.solution, CATIONS) - total(s.solution, ANIONS);

/** Zahl der Teilchen aus Ladungen (für die Zeichnung) */
export const particles = (id: IonId, charges: number): number => Math.round(charges / Math.abs(IONS[id].charge));

/* ------------------------------------------------------------------ */
/* Düngung, Minimumgesetz, Nitrat                                      */
/* ------------------------------------------------------------------ */

export type MainNutrient = 'N' | 'P' | 'K';

/** Höchstertrag Weizen in t/ha */
export const Y_MAX = 10;

/** Mitscherlich-Faktoren je kg/ha */
export const MITSCHERLICH: Record<MainNutrient, { c: number; name: Localized }> = {
  N: { c: 0.0115, name: L('Stickstoff', 'nitrogen') },
  P: { c: 0.0384, name: L('Phosphor', 'phosphorus') },
  K: { c: 0.0115, name: L('Kalium', 'potassium') },
};

export type ReserveId = 'gut' | 'arm';

/** Bodenvorrat in kg/ha: gut versorgter bzw. ausgelaugter Boden */
export const RESERVES: Record<ReserveId, { name: Localized; kg: Record<MainNutrient, number> }> = {
  gut: { name: L('gut versorgt', 'well supplied'), kg: { N: 60, P: 100, K: 350 } },
  arm: { name: L('ausgelaugt', 'depleted'), kg: { N: 60, P: 30, K: 60 } },
};

/** Stickstoffaufnahme in kg N je t Korn (mit Stroh) */
export const N_PER_T = 23;

/** Anteil vom Höchstertrag, den ein Nährstoff erlaubt */
export function nutrientFactor(n: MainNutrient, fertKg: number, reserve: ReserveId = 'gut'): number {
  return 1 - Math.exp(-MITSCHERLICH[n].c * (RESERVES[reserve].kg[n] + fertKg));
}

export interface Harvest {
  /** Faktor je Nährstoff (Daube der Minimumtonne) */
  factors: Record<MainNutrient, number>;
  /** begrenzender Nährstoff */
  limiting: MainNutrient;
  /** Ertrag in t/ha */
  yield: number;
  /** Stickstoffaufnahme in kg/ha */
  uptake: number;
  /** Stickstoffüberschuss in kg/ha (nicht negativ) */
  surplus: number;
}

/** Minimumgesetz: Der knappste Nährstoff bestimmt den Ertrag */
export function harvest(fert: Record<MainNutrient, number>, reserve: ReserveId = 'gut'): Harvest {
  const factors = { N: nutrientFactor('N', fert.N, reserve), P: nutrientFactor('P', fert.P, reserve), K: nutrientFactor('K', fert.K, reserve) };
  const limiting = (['N', 'P', 'K'] as const).reduce((a, b) => (factors[b] < factors[a] ? b : a));
  const y = Y_MAX * factors[limiting];
  const uptake = N_PER_T * y;
  const surplus = Math.max(0, RESERVES[reserve].kg.N + fert.N - uptake);
  return { factors, limiting, yield: y, uptake, surplus };
}

/** M(NO₃⁻)/M(N) */
export const NO3_PER_N = molarMass('NO3') / molarMass('N');

/** Grenzwert Nitrat im Trinkwasser in mg/L (Trinkwasserverordnung) */
export const NITRATE_LIMIT = 50;

/**
 * Rechenweg für die Anzeige: Überschuss (0,1 kg N/ha) und Faktor 442,7 (0,1) gerundet,
 * das Ergebnis aus genau diesen gezeigten Zahlen. So stimmt die gezeigte Rechnung beim
 * Nachrechnen mit dem Taschenrechner (intern wird ungerundet gerechnet).
 */
export function nitrateSteps(surplusKgN: number, seepageMm: number): { surplus: number; factor: number; result: number } {
  const surplus = Math.round(surplusKgN * 10) / 10;
  const factor = Math.round(NO3_PER_N * 1000) / 10;
  return { surplus, factor, result: seepageMm > 0 ? Math.round((surplus * factor) / seepageMm) : 0 };
}

/**
 * Nitrat im Sickerwasser in mg/L aus dem N-Überschuss (kg/ha) und der
 * Sickerwassermenge (mm): 1 mm auf 1 ha = 10 000 L.
 */
export function nitrateMgL(surplusKgN: number, seepageMm: number): number {
  if (seepageMm <= 0) return 0;
  return (surplusKgN * NO3_PER_N * 1e6) / (seepageMm * 1e4);
}

/** größter Überschuss (kg N/ha), der den Grenzwert gerade einhält */
export function maxSurplus(seepageMm: number): number {
  return (NITRATE_LIMIT * seepageMm * 1e4) / (NO3_PER_N * 1e6);
}
