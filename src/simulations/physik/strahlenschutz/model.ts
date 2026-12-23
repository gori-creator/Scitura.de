/**
 * Rechenlogik zum Strahlenschutz: Abstandsgesetz, Zählstatistik, Abschirmung,
 * Dosisgrößen, Alltagsdosen und Wirkung. Alle Zahlen stehen hier mit Quelle.
 *
 * Quellen:
 * - ICRP Publication 103 (2007): Strahlungs- und Gewebe-Wichtungsfaktoren, Risikokoeffizienten.
 * - NIST XAAMDI (Hubbell/Seltzer), Tabellen 3 und 4: Massenschwächungskoeffizienten μ/ρ.
 * - L. Katz, A. S. Penfold, Rev. Mod. Phys. 24, 28 (1952): Reichweite von Elektronen.
 * - StrlSchG §§ 77, 78, 80, 124, 126: Grenz- und Referenzwerte.
 * - BfS: natürliche Strahlenexposition in Deutschland, Flugdosen, Röntgendiagnostik.
 *
 * ENTWURF: Die Originalseiten von NIST und BfS waren beim Bau nicht erreichbar. Die μ/ρ-Werte und
 * die übrigen Zahlen sind aus dem Gedächtnis eingetragen (nur einzelne BfS-Angaben über
 * Suchtreffer bestätigt) und müssen vor einer Freigabe gegen die Quellen geprüft werden.
 * Als „Richtwert“ gekennzeichnete Zahlen sind gerundete Mittelwerte bzw. Faustformeln.
 */
import { seededRandom } from '../../../sim-core';

export type Ray = 'alpha' | 'beta' | 'gamma';

/* ======================================================================
 * Abstand und Dosisleistung
 * ====================================================================== */

/** Faktor des quadratischen Abstandsgesetzes gegenüber dem Bezugsabstand r0. */
export function distanceFactor(r: number, r0: number): number {
  if (!(r > 0) || !(r0 > 0)) return 0;
  return (r0 / r) ** 2;
}

export interface RuleSettings {
  /** Dosisleistung in 1 m Abstand ohne Abschirmung in µSv/h. */
  h0: number;
  /** Abstand in m. */
  r: number;
  /** Aufenthaltsdauer in h. */
  t: number;
  /** Zahl der Halbwertsdicken zwischen Quelle und Ort. */
  layers: number;
  /** Aktivität in Prozent der Ausgangsaktivität. */
  activity: number;
}

export interface RuleFactors {
  distance: number;
  shield: number;
  activity: number;
  time: number;
  /** Dosisleistung am Ort in µSv/h. */
  rate: number;
  /** Dosis in µSv. */
  dose: number;
}

export function ruleDose(s: RuleSettings): RuleFactors {
  const distance = distanceFactor(s.r, 1);
  const shield = 0.5 ** Math.max(0, s.layers);
  const activity = Math.max(0, s.activity) / 100;
  const time = Math.max(0, s.t);
  const rate = s.h0 * distance * shield * activity;
  return { distance, shield, activity, time, rate, dose: rate * time };
}

/* ======================================================================
 * Zählrohr
 * ====================================================================== */

/** Bezugsabstand der Zählraten in cm. */
export const R_REF = 10;
/** Nullrate eines kleinen Schul-Zählrohrs in Impulsen je Sekunde (Richtwert). */
export const BACKGROUND = 0.4;
/** Kleinster Abstand, für den die Quelle als punktförmig gelten kann (cm, Modellgrenze). */
export const MIN_DISTANCE = 5;
/** Feste Messabstände der Messreihe in cm. */
export const SERIES_CM = [10, 15, 20, 30, 40, 60] as const;

/** Erwartete Zählrate (1/s) in r cm Abstand, c0 = Nettorate in 10 cm. */
export function expectedRate(c0: number, r: number, background = BACKGROUND): number {
  return c0 * distanceFactor(r, R_REF) + background;
}

/** Poisson-verteilte Zufallszahl; für große Mittelwerte als Normalverteilung genähert. */
export function poisson(mean: number, random: () => number): number {
  if (!(mean > 0)) return 0;
  if (mean > 50) {
    const u1 = Math.max(1e-12, random());
    const u2 = random();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return Math.max(0, Math.round(mean + Math.sqrt(mean) * z));
  }
  const limit = Math.exp(-mean);
  let k = 0;
  let prod = random();
  while (prod > limit) {
    k++;
    prod *= random();
  }
  return k;
}

export interface Measurement {
  r: number;
  /** Gezählte Impulse in der Messzeit. */
  counts: number;
  /** Bruttorate in 1/s. */
  rate: number;
  /** Nettorate (Brutto minus Nullrate) in 1/s. */
  net: number;
  /** Statistische Unsicherheit der Rate (√N / Messzeit). */
  error: number;
}

/** Eine Messung: gleiche Zufallsnummer und gleicher Abstand liefern dasselbe Ergebnis. */
export function measure(c0: number, r: number, seconds: number, seed: number): Measurement {
  const random = seededRandom(Math.round(seed) * 7919 + Math.round(r * 10) * 131 + Math.round(seconds) * 17 + 3);
  random();
  const counts = poisson(expectedRate(c0, r) * seconds, random);
  const rate = counts / seconds;
  return { r, counts, rate, net: rate - BACKGROUND, error: Math.sqrt(counts) / seconds };
}

export function series(c0: number, seconds: number, seed: number): Measurement[] {
  return SERIES_CM.map((r) => measure(c0, r, seconds, seed));
}

/* ======================================================================
 * Gammaschwächung
 * ====================================================================== */

export type GammaSource = 'tc99m' | 'cs137' | 'co60';
/** Photonenenergie in MeV (Co-60: Mittel der beiden Linien 1,17 und 1,33 MeV). */
export const GAMMA_ENERGY: Record<GammaSource, number> = { tc99m: 0.1405, cs137: 0.662, co60: 1.25 };

export type GammaMaterial = 'water' | 'concrete' | 'aluminium' | 'lead';
export const GAMMA_MATERIALS: readonly GammaMaterial[] = ['water', 'concrete', 'aluminium', 'lead'];
/** Dichten in g/cm³ (NIST XAAMDI, Tabelle 2). */
export const DENSITY = { water: 1.0, concrete: 2.3, aluminium: 2.699, lead: 11.35, plexiglass: 1.19, air: 0.001205 } as const;

const ENERGIES = [0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.0, 1.25, 1.5] as const;
/** μ/ρ in cm²/g (NIST XAAMDI; Eintrag je Energie in ENERGIES). */
export const MASS_ATT: Record<GammaMaterial, readonly number[]> = {
  water: [0.1707, 0.1505, 0.137, 0.1186, 0.1061, 0.09687, 0.08956, 0.07865, 0.07072, 0.06323, 0.05754],
  concrete: [0.1738, 0.1436, 0.1282, 0.1097, 0.09783, 0.08915, 0.08236, 0.07227, 0.06495, 0.05807, 0.05288],
  aluminium: [0.1704, 0.1378, 0.1223, 0.1042, 0.09276, 0.08445, 0.07802, 0.06841, 0.06146, 0.05496, 0.05006],
  lead: [5.549, 2.014, 0.9985, 0.4031, 0.2323, 0.1614, 0.1248, 0.0887, 0.07102, 0.05876, 0.05222],
};

/** μ/ρ bei der Energie E (MeV), doppelt logarithmisch zwischen den Tabellenwerten interpoliert. */
export function massAttenuation(material: GammaMaterial, energy: number): number {
  const table = MASS_ATT[material];
  const n = ENERGIES.length;
  const e = Math.min(ENERGIES[n - 1]!, Math.max(ENERGIES[0]!, energy));
  let i = 0;
  while (i < n - 2 && ENERGIES[i + 1]! < e) i++;
  const f = Math.log(e / ENERGIES[i]!) / Math.log(ENERGIES[i + 1]! / ENERGIES[i]!);
  return table[i]! * Math.pow(table[i + 1]! / table[i]!, f);
}

/** Linearer Schwächungskoeffizient in 1/mm. */
export function linearAttenuation(material: GammaMaterial, energy: number): number {
  return (massAttenuation(material, energy) * DENSITY[material]) / 10;
}

/** Halbwertsdicke in mm (schmales Bündel, ohne Aufbaufaktor). */
export function halfValueLayer(material: GammaMaterial, source: GammaSource): number {
  return Math.LN2 / linearAttenuation(material, GAMMA_ENERGY[source]);
}

/** Durchgelassener Anteil ungestreuter Gammaquanten. */
export function gammaTransmission(material: GammaMaterial, source: GammaSource, d: number): number {
  return Math.exp(-linearAttenuation(material, GAMMA_ENERGY[source]) * Math.max(0, d));
}

/** Nötige Dicke in mm, damit nur noch der Anteil `rest` (0 < rest ≤ 1) durchkommt. */
export function thicknessFor(halfValue: number, rest: number): number {
  if (!(rest > 0) || rest >= 1) return 0;
  return halfValue * (Math.log(1 / rest) / Math.LN2);
}

/* ======================================================================
 * Betastrahlung
 * ====================================================================== */

export type BetaSource = 'c14' | 'cs137' | 'sr90';
/** Maximale Elektronenenergie in MeV (Sr-90 mit Tochter Y-90: 2,28 MeV). */
export const BETA_EMAX: Record<BetaSource, number> = { c14: 0.156, cs137: 0.514, sr90: 2.28 };

export type BetaMaterial = 'air' | 'water' | 'plexiglass' | 'aluminium' | 'lead';
export const BETA_MATERIALS: readonly BetaMaterial[] = ['air', 'water', 'plexiglass', 'aluminium', 'lead'];
/** Effektive Ordnungszahl für die Bremsstrahlung. */
export const Z_EFF: Record<BetaMaterial, number> = { air: 7.6, water: 7.4, plexiglass: 6.6, aluminium: 13, lead: 82 };

/** Maximale Reichweite als Flächendichte in g/cm² (Katz und Penfold). */
export function betaRangeMass(emax: number): number {
  if (!(emax > 0)) return 0;
  const mg = emax <= 2.5 ? 412 * Math.pow(emax, 1.265 - 0.0954 * Math.log(emax)) : 530 * emax - 106;
  return Math.max(0, mg) / 1000;
}

/** Maximale Reichweite in mm in einem Material. */
export function betaRange(source: BetaSource, material: BetaMaterial): number {
  return (betaRangeMass(BETA_EMAX[source]) / DENSITY[material]) * 10;
}

/**
 * Durchgelassener Anteil der Elektronen. Lernmodell: nur die Reichweite ist belegt,
 * der gleichmäßige (nahezu exponentielle) Abfall ist schematisch.
 */
export function betaTransmission(source: BetaSource, material: BetaMaterial, d: number): number {
  const range = betaRange(source, material);
  if (d <= 0) return 1;
  if (d >= range) return 0;
  const a = 4;
  return (Math.exp((-a * d) / range) - Math.exp(-a)) / (1 - Math.exp(-a));
}

/** Anteil der Betaenergie, der in Bremsstrahlung übergeht (Faustformel 3,5·10⁻⁴·Z·E). */
export function bremsFraction(source: BetaSource, material: BetaMaterial): number {
  return 3.5e-4 * Z_EFF[material] * BETA_EMAX[source];
}

/* ======================================================================
 * Alphastrahlung
 * ====================================================================== */

export type AlphaSource = 'po210' | 'am241' | 'po214';
/** Energie der Alphateilchen in MeV. */
export const ALPHA_ENERGY: Record<AlphaSource, number> = { po210: 5.3, am241: 5.49, po214: 7.69 };

/** Reichweite in Luft in cm (Faustformel R ≈ 0,322·E^1,5, gültig etwa 4 bis 8 MeV). */
export function alphaRangeAir(source: AlphaSource): number {
  return 0.322 * ALPHA_ENERGY[source] ** 1.5;
}

/** Reichweite in Wasser bzw. Gewebe in mm (über die Flächendichte gleich gesetzt, Richtwert). */
export function alphaRangeTissue(source: AlphaSource): number {
  return alphaRangeAir(source) * 10 * (DENSITY.air / DENSITY.water);
}

/** Dicke eines Blatts Schreibpapier in mm (Richtwert). */
export const PAPER_MM = 0.1;

/** Kommt Alphastrahlung durch? Papier oder die tote Hornschicht der Haut stoppen sie. */
export function alphaTransmission(source: AlphaSource, airCm: number, paper: boolean): number {
  if (paper) return 0;
  return airCm < alphaRangeAir(source) ? 1 : 0;
}

/* ======================================================================
 * Dosisgrößen
 * ====================================================================== */

export type Radiation = 'gamma' | 'beta' | 'proton' | 'alpha';
/** Strahlungs-Wichtungsfaktoren w_R nach ICRP 103 (Neutronen energieabhängig, hier weggelassen). */
export const W_R: Record<Radiation, number> = { gamma: 1, beta: 1, proton: 2, alpha: 20 };

export type Organ =
  | 'body'
  | 'marrow'
  | 'colon'
  | 'lung'
  | 'stomach'
  | 'breast'
  | 'remainder'
  | 'gonads'
  | 'bladder'
  | 'oesophagus'
  | 'liver'
  | 'thyroid'
  | 'bone'
  | 'brain'
  | 'salivary'
  | 'skin';

/** Gewebe-Wichtungsfaktoren w_T nach ICRP 103 (ohne Ganzkörper; Summe 1). */
export const W_T: Record<Exclude<Organ, 'body'>, number> = {
  marrow: 0.12,
  colon: 0.12,
  lung: 0.12,
  stomach: 0.12,
  breast: 0.12,
  remainder: 0.12,
  gonads: 0.08,
  bladder: 0.04,
  oesophagus: 0.04,
  liver: 0.04,
  thyroid: 0.04,
  bone: 0.01,
  brain: 0.01,
  salivary: 0.01,
  skin: 0.01,
};

export const ORGANS = ['body', ...(Object.keys(W_T) as Exclude<Organ, 'body'>[])] as readonly Organ[];
export const organWeight = (o: Organ): number => (o === 'body' ? 1 : W_T[o]);

export interface DoseChain {
  /** Aufgenommene Energie in mJ. */
  energy: number;
  /** Energiedosis in mGy. */
  absorbed: number;
  /** Äquivalent- bzw. Organdosis in mSv. */
  equivalent: number;
  /** Beitrag zur effektiven Dosis in mSv. */
  effective: number;
  wR: number;
  wT: number;
}

/** D (mGy) auf die Masse m (kg): Energie, Organdosis und effektive Dosis. */
export function doseChain(absorbed: number, mass: number, radiation: Radiation, organ: Organ): DoseChain {
  const d = Math.max(0, absorbed);
  const wR = W_R[radiation];
  const wT = organWeight(organ);
  const equivalent = d * wR;
  return { energy: d * Math.max(0, mass), absorbed: d, equivalent, effective: equivalent * wT, wR, wT };
}

/** Temperaturerhöhung von Wasser durch eine Energiedosis in Gy (c = 4184 J/(kg·K)). */
export const heating = (gray: number): number => gray / 4184;

/* ======================================================================
 * Alltag und Grenzwerte
 * ====================================================================== */

/** Mittlere natürliche Dosis in Deutschland in mSv je Jahr (BfS, gerundet). */
export const NATURAL = { radon: 1.1, cosmic: 0.3, ground: 0.4, food: 0.3 } as const;
export const NATURAL_TOTAL = 2.1;
/** Mittlere Radonkonzentration in Wohnungen in Bq/m³ (Richtwert). */
export const RADON_MEAN = 50;
/** Referenzwert der Radonkonzentration in Aufenthaltsräumen (StrlSchG § 124). */
export const RADON_REFERENCE = 300;
/** Flug Frankfurt – New York und zurück in mSv (BfS, rund 100 µSv). */
export const FLIGHT_ROUND_TRIP = 0.1;
/** Richtwerte der effektiven Dosis einer Untersuchung in mSv (BfS, gerundet). */
export const EXAM = { dental: 0.01, chest: 0.02, ctHead: 2, ctChest: 5, ctAbdomen: 10 } as const;
export type Ct = 'none' | 'head' | 'chest' | 'abdomen';
export const CT_DOSE: Record<Ct, number> = { none: 0, head: EXAM.ctHead, chest: EXAM.ctChest, abdomen: EXAM.ctAbdomen };

export const LIMITS = {
  /** Bevölkerung, zusätzliche Dosis aus Tätigkeiten, mSv je Jahr (StrlSchG § 80). */
  public: 1,
  /** Beruflich exponierte Personen, mSv je Jahr (StrlSchG § 78). */
  worker: 20,
  /** Berufslebensdosis in mSv (StrlSchG § 77). */
  career: 400,
} as const;

export interface Personal {
  /** Radonkonzentration der Wohnung in Bq/m³. */
  radon: number;
  flights: number;
  dental: number;
  chest: number;
  ct: Ct;
}

export interface BalanceRow {
  id: 'radon' | 'cosmic' | 'ground' | 'food' | 'flight' | 'dental' | 'chest' | 'ct';
  group: 'natural' | 'travel' | 'medical';
  /** Auf zwei Nachkommastellen gerundet, damit die Summe zur Anzeige passt. */
  dose: number;
}

export const round2 = (x: number): number => Math.round(x * 100 + 1e-9) / 100;

/** Radon-Dosis wird linear aus der Konzentration geschätzt (Lernmodell, Richtwert). */
export const radonDose = (concentration: number): number => (NATURAL.radon * Math.max(0, concentration)) / RADON_MEAN;

export function balance(p: Personal): { rows: BalanceRow[]; natural: number; travel: number; medical: number; total: number } {
  const raw: BalanceRow[] = [
    { id: 'radon', group: 'natural', dose: radonDose(p.radon) },
    { id: 'cosmic', group: 'natural', dose: NATURAL.cosmic },
    { id: 'ground', group: 'natural', dose: NATURAL.ground },
    { id: 'food', group: 'natural', dose: NATURAL.food },
    { id: 'flight', group: 'travel', dose: p.flights * FLIGHT_ROUND_TRIP },
    { id: 'dental', group: 'medical', dose: p.dental * EXAM.dental },
    { id: 'chest', group: 'medical', dose: p.chest * EXAM.chest },
    { id: 'ct', group: 'medical', dose: CT_DOSE[p.ct] },
  ];
  const rows = raw.map((r) => ({ ...r, dose: round2(r.dose) }));
  const sum = (g?: BalanceRow['group']) => round2(rows.filter((r) => !g || r.group === g).reduce((s, r) => s + r.dose, 0));
  return { rows, natural: sum('natural'), travel: sum('travel'), medical: sum('medical'), total: sum() };
}

/* ======================================================================
 * Wirkung
 * ====================================================================== */

/** Gezeigte Dosisstufen in mSv. */
export const DOSE_STEPS = [0.01, 0.1, 1, 2.1, 10, 20, 100, 250, 500, 1000, 2000, 4000, 6000] as const;
/** Nominaler Risikokoeffizient für die Gesamtbevölkerung (ICRP 103, gerundet): 5 % je Sievert. */
export const RISK_PER_SV = 0.05;
/** Unterhalb davon ist ein zusätzliches Krebsrisiko statistisch nicht sicher nachgewiesen (mSv). */
export const EPI_LIMIT = 100;
/** Ohnehin erkranken im Lauf des Lebens rund so viele von 10 000 an Krebs (Richtwert). */
export const BASELINE_CANCER = 4500;

/** Rechnerisch zusätzliche Krebsfälle unter `persons` Personen nach dem linearen Modell. */
export function modelCases(msv: number, persons = 10000): number {
  return (Math.max(0, msv) / 1000) * RISK_PER_SV * persons;
}

export interface Threshold {
  id: 'none' | 'blood' | 'sickness' | 'severe';
  /** Ab dieser kurzzeitigen Ganzkörperdosis in mSv (Richtwerte). */
  from: number;
}

/** Schwellen deterministischer Wirkungen bei kurzzeitiger Ganzkörperdosis (Richtwerte nach ICRP 103/118, BfS). */
export const THRESHOLDS: readonly Threshold[] = [
  { id: 'none', from: 0 },
  { id: 'blood', from: 500 },
  { id: 'sickness', from: 1000 },
  { id: 'severe', from: 4000 },
];

export function deterministicEffect(msv: number): Threshold['id'] {
  let id: Threshold['id'] = 'none';
  for (const t of THRESHOLDS) if (msv >= t.from) id = t.id;
  return id;
}

/* ======================================================================
 * Quellen (Punktquellen für Beispiele)
 * ====================================================================== */

/** Dosisleistungskonstante (Luftkerma) Γ in µSv·m²/(MBq·h), Richtwerte. */
export const GAMMA_CONSTANT: Record<GammaSource, number> = { tc99m: 0.0141, cs137: 0.0771, co60: 0.306 };

/** Dosisleistung in µSv/h einer Punktquelle mit Aktivität A (MBq) in r Metern. */
export function pointDoseRate(source: GammaSource, activityMBq: number, r: number): number {
  if (!(r > 0)) return 0;
  return (GAMMA_CONSTANT[source] * Math.max(0, activityMBq)) / (r * r);
}
