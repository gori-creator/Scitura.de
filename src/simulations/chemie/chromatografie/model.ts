/**
 * Rechenlogik der Chromatografie (ohne Zeichnen).
 *
 * Modell (im Lernmaterial genannt):
 * - Retentionsfaktor k = (Zeit an der stationären Phase) / (Zeit in der mobilen Phase);
 *   ein Teilchen wandert nur, solange es in der mobilen Phase ist, daher
 *   Rf = 1 / (1 + k).
 * - Lineares Modell der Elutionsstärke (Snyder): lg k = lg k_ref − A · (ε − ε_ref).
 *   A ist die Empfindlichkeit eines Stoffs für die Stärke ε des Fließmittels.
 * - Mischung zweier Fließmittel (Snyder):
 *   ε = ε_A + lg(x_B · 10^(α·n_B·(ε_B − ε_A)) + 1 − x_B) / (α·n_B).
 * - Fließmittelfront nach Lucas-Washburn: h² = K · t.
 * - Fleckbreite: σ² = σ₀² + H · z (Bodenhöhe H, Laufstrecke z);
 *   Auflösung R_s = Δz / (2 · (σ₁ + σ₂)).
 * - Gaschromatografie: t_R = t_M · (1 + k), k(T) nach van ’t Hoff,
 *   Peakbreite σ_t = t_R / √N, Fläche ∝ Stoffmenge.
 *
 * Alle Rf- und k-Werte der Farbstoffe sind Modellwerte in der richtigen
 * Reihenfolge und Größenordnung, keine Messwerte (sie hängen in echt von
 * Papier, Kammersättigung, Temperatur und Feuchte ab).
 */
import type { IndicatorColor } from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/* ------------------------------------------------------------------ */
/* Grundformeln                                                        */
/* ------------------------------------------------------------------ */

/** Rf-Wert aus Laufstrecke des Stoffs und des Fließmittels (beide ab Startlinie). */
export function rfValue(spot: number, front: number): number {
  if (!(front > 0)) return 0;
  return Math.max(0, Math.min(1, spot / front));
}

/** Rf = 1 / (1 + k) */
export function rfFromK(k: number): number {
  return 1 / (1 + Math.max(0, k));
}

/** k = 1/Rf − 1 */
export function kFromRf(rf: number): number {
  if (!(rf > 0)) return Infinity;
  return 1 / rf - 1;
}

/** Elutionsstärke einer Mischung aus A (schwach) und B (stark), Anteil x_B (0 … 1), nach Snyder. */
export function mixStrength(epsA: number, epsB: number, xB: number, alphaNb = 2.5): number {
  const x = Math.max(0, Math.min(1, xB));
  if (x === 0) return epsA;
  return epsA + Math.log10(x * 10 ** (alphaNb * (epsB - epsA)) + 1 - x) / alphaNb;
}

/** Höhe der Fließmittelfront nach Lucas-Washburn (h² = K·t), höchstens hMax. */
export function frontHeight(K: number, t: number, hMax = Infinity): number {
  return Math.min(hMax, Math.sqrt(Math.max(0, K * t)));
}

/** Zeit, bis die Front die Höhe h erreicht: t = h²/K */
export function timeToFront(K: number, h: number): number {
  return (h * h) / K;
}

/** Standardabweichung eines Flecks nach der Laufstrecke z (cm). */
export function spotSigma(z: number, sigma0 = 0.12, plateHeight = 0.004): number {
  return Math.sqrt(sigma0 * sigma0 + plateHeight * Math.max(0, z));
}

/** Auflösung zweier Flecke bzw. Peaks: R_s = Δz / (2(σ₁ + σ₂)) */
export function resolution(z1: number, s1: number, z2: number, s2: number): number {
  return Math.abs(z2 - z1) / (2 * (s1 + s2));
}

/** Retentionszeit t_R = t_M · (1 + k) */
export function retentionTime(tM: number, k: number): number {
  return tM * (1 + k);
}

/* ------------------------------------------------------------------ */
/* Farbstoffe und Fließmittel                                         */
/* ------------------------------------------------------------------ */

export type SystemId = 'papier' | 'kieselgel';

export type DyeId =
  | 'blau'
  | 'gelb'
  | 'rot'
  | 'orange'
  | 'violett'
  | 'rosa'
  | 'carotin'
  | 'chla'
  | 'chlb'
  | 'lutein'
  | 'neoxanthin';

/** Farbe als Indikatorfarbe des Themes; `mix` mischt eine zweite dazu (Anteil 0 … 1). */
export interface DyeColor {
  base: Exclude<IndicatorColor, 'colorless'>;
  mix?: Exclude<IndicatorColor, 'colorless'>;
  share?: number;
}

export interface Dye {
  id: DyeId;
  name: Loc;
  /** kurze Herkunft bzw. E-Nummer */
  note: Loc;
  system: SystemId;
  color: DyeColor;
  /** nur Kieselgel: Rf bei der Bezugsstärke `EPS_REF_SILICA` */
  rfRef: number;
  /** nur Kieselgel: Empfindlichkeit A in lg k = lg k_ref − A·(ε − ε_ref) */
  A: number;
}

/** Bezugsstärke der Blattfarbstoffe: 30 % Aceton in Petrolether auf Kieselgel. */
export const EPS_REF_SILICA = 0.34;

export const DYES: Record<DyeId, Dye> = {
  blau: { id: 'blau', name: L('Brillantblau', 'Brilliant blue'), note: L('E 133', 'E 133'), system: 'papier', color: { base: 'blue' }, rfRef: 0, A: 0 },
  gelb: { id: 'gelb', name: L('Tartrazin', 'Tartrazine'), note: L('E 102, gelb', 'E 102, yellow'), system: 'papier', color: { base: 'yellow' }, rfRef: 0, A: 0 },
  rot: { id: 'rot', name: L('Allurarot', 'Allura red'), note: L('E 129', 'E 129'), system: 'papier', color: { base: 'red' }, rfRef: 0, A: 0 },
  orange: { id: 'orange', name: L('Gelborange S', 'Sunset yellow'), note: L('E 110', 'E 110'), system: 'papier', color: { base: 'orange' }, rfRef: 0, A: 0 },
  violett: { id: 'violett', name: L('Kristallviolett', 'Crystal violet'), note: L('Tintenfarbstoff', 'ink dye'), system: 'papier', color: { base: 'violet' }, rfRef: 0, A: 0 },
  rosa: { id: 'rosa', name: L('Eosin', 'Eosin'), note: L('rote Tinte', 'red ink'), system: 'papier', color: { base: 'pink' }, rfRef: 0, A: 0 },
  carotin: { id: 'carotin', name: L('β-Carotin', 'β-carotene'), note: L('orange', 'orange'), system: 'kieselgel', color: { base: 'orange' }, rfRef: 0.95, A: 3 },
  chla: { id: 'chla', name: L('Chlorophyll a', 'Chlorophyll a'), note: L('blaugrün', 'blue-green'), system: 'kieselgel', color: { base: 'green', mix: 'blue', share: 0.35 }, rfRef: 0.55, A: 6 },
  chlb: { id: 'chlb', name: L('Chlorophyll b', 'Chlorophyll b'), note: L('gelbgrün', 'yellow-green'), system: 'kieselgel', color: { base: 'green', mix: 'yellow', share: 0.4 }, rfRef: 0.42, A: 6.5 },
  lutein: { id: 'lutein', name: L('Lutein (Xanthophyll)', 'Lutein (xanthophyll)'), note: L('gelb', 'yellow'), system: 'kieselgel', color: { base: 'yellow' }, rfRef: 0.33, A: 7 },
  neoxanthin: { id: 'neoxanthin', name: L('Neoxanthin', 'Neoxanthin'), note: L('blassgelb', 'pale yellow'), system: 'kieselgel', color: { base: 'yellow', mix: 'orange', share: 0.2 }, rfRef: 0.12, A: 8 },
};

export const PAPER_DYES = ['blau', 'gelb', 'rot', 'orange', 'violett', 'rosa'] as const satisfies readonly DyeId[];
export const LEAF_DYES: DyeId[] = ['carotin', 'chla', 'chlb', 'lutein', 'neoxanthin'];

export type EluentId = 'wasser' | 'salz' | 'ethanol' | 'benzin';

export interface Eluent {
  id: EluentId;
  name: Loc;
  polar: Loc;
}

export const ELUENTS: Record<EluentId, Eluent> = {
  wasser: { id: 'wasser', name: L('Wasser', 'Water'), polar: L('polar', 'polar') },
  salz: { id: 'salz', name: L('Kochsalzlösung (1 %)', 'Salt solution (1 %)'), polar: L('polar, mit Ionen', 'polar, with ions') },
  ethanol: { id: 'ethanol', name: L('Ethanol-Wasser (1 : 1)', 'Ethanol–water (1 : 1)'), polar: L('polar, mit Ethanol', 'polar, with ethanol') },
  benzin: { id: 'benzin', name: L('Waschbenzin', 'White spirit'), polar: L('unpolar', 'non-polar') },
};
export const ELUENT_IDS: EluentId[] = ['wasser', 'salz', 'ethanol', 'benzin'];

/**
 * Rf-Modellwerte auf Filterpapier (Reihenfolge wie in Schulversuchen:
 * Kochsalzlösung trennt Lebensmittelfarben gut, Ethanol vertauscht Rot und Gelb,
 * im unpolaren Benzin bleiben die polaren Farbstoffe am Start).
 */
export const PAPER_RF: Record<(typeof PAPER_DYES)[number], Record<EluentId, number>> = {
  blau: { wasser: 0.8, salz: 0.9, ethanol: 0.75, benzin: 0.02 },
  gelb: { wasser: 0.62, salz: 0.78, ethanol: 0.55, benzin: 0.02 },
  rot: { wasser: 0.45, salz: 0.4, ethanol: 0.7, benzin: 0.01 },
  orange: { wasser: 0.55, salz: 0.62, ethanol: 0.48, benzin: 0.02 },
  violett: { wasser: 0.25, salz: 0.15, ethanol: 0.6, benzin: 0.01 },
  rosa: { wasser: 0.7, salz: 0.55, ethanol: 0.85, benzin: 0.03 },
};

const isPaperDye = (d: DyeId): d is (typeof PAPER_DYES)[number] => (PAPER_DYES as readonly DyeId[]).includes(d);

/** Rf eines Papier-Farbstoffs im Fließmittel */
export function paperRf(id: DyeId, eluent: EluentId): number {
  return isPaperDye(id) ? PAPER_RF[id][eluent] : 0;
}

/** Retentionsfaktor k eines Blattfarbstoffs auf Kieselgel bei der Elutionsstärke ε (lineares Modell nach Snyder) */
export function leafK(id: DyeId, eps: number): number {
  const d = DYES[id];
  return kFromRf(d.rfRef) * 10 ** (-d.A * (eps - EPS_REF_SILICA));
}

/** Rf eines Blattfarbstoffs bei der Elutionsstärke ε */
export function leafRfAt(id: DyeId, eps: number): number {
  return rfFromK(leafK(id, eps));
}

/** Petrolether (schwach) und Aceton (stark) auf Kieselgel, Elutionsstärken nach Snyder */
export const EPS_PETROL = 0.01;
export const EPS_ACETONE = 0.53;

/** Elutionsstärke von Petrolether mit Aceton-Anteil (Volumenanteil in %) */
export function leafEluentStrength(acetonePercent: number): number {
  return mixStrength(EPS_PETROL, EPS_ACETONE, acetonePercent / 100);
}

/** Rf-Funktion der Blattfarbstoffe für einen Aceton-Anteil (für `spotsFor`) */
export const leafSpotRf =
  (acetonePercent: number) =>
  (d: DyeId): number =>
    leafRfAt(d, leafEluentStrength(acetonePercent));

/* ------------------------------------------------------------------ */
/* Proben                                                              */
/* ------------------------------------------------------------------ */

export type SampleId =
  | 'schwarz'
  | 'gruen'
  | 'braun'
  | 'violettstift'
  | 'lebensmittel'
  | 'blau'
  | 'gelb'
  | 'rot'
  | 'orange'
  | 'violett'
  | 'rosa'
  | 'blatt';

export interface Sample {
  id: SampleId;
  name: Loc;
  /** Bestandteile mit Menge (relativ) */
  parts: { dye: DyeId; amount: number }[];
  /** reiner Stoff (Vergleichssubstanz) */
  pure: boolean;
}

const pureSample = (d: DyeId): Sample => ({ id: d as SampleId, name: DYES[d].name, parts: [{ dye: d, amount: 1 }], pure: true });

export const SAMPLES: Record<SampleId, Sample> = {
  schwarz: {
    id: 'schwarz',
    name: L('schwarzer Filzstift', 'black felt-tip pen'),
    parts: [
      { dye: 'violett', amount: 0.8 },
      { dye: 'rot', amount: 0.9 },
      { dye: 'gelb', amount: 0.8 },
      { dye: 'blau', amount: 1 },
    ],
    pure: false,
  },
  gruen: { id: 'gruen', name: L('grüner Filzstift', 'green felt-tip pen'), parts: [{ dye: 'gelb', amount: 1 }, { dye: 'blau', amount: 0.9 }], pure: false },
  braun: {
    id: 'braun',
    name: L('brauner Filzstift', 'brown felt-tip pen'),
    parts: [
      { dye: 'rot', amount: 1 },
      { dye: 'orange', amount: 0.8 },
      { dye: 'blau', amount: 0.35 },
    ],
    pure: false,
  },
  violettstift: { id: 'violettstift', name: L('violetter Filzstift', 'purple felt-tip pen'), parts: [{ dye: 'rosa', amount: 0.9 }, { dye: 'blau', amount: 0.8 }], pure: false },
  lebensmittel: {
    id: 'lebensmittel',
    name: L('Überzug bunter Schokolinsen', 'coating of coloured chocolate sweets'),
    parts: [
      { dye: 'gelb', amount: 0.9 },
      { dye: 'orange', amount: 0.7 },
      { dye: 'rot', amount: 0.8 },
    ],
    pure: false,
  },
  blau: pureSample('blau'),
  gelb: pureSample('gelb'),
  rot: pureSample('rot'),
  orange: pureSample('orange'),
  violett: pureSample('violett'),
  rosa: pureSample('rosa'),
  blatt: {
    id: 'blatt',
    name: L('Blattfarbstoff-Extrakt (Spinat)', 'leaf pigment extract (spinach)'),
    parts: [
      { dye: 'carotin', amount: 0.6 },
      { dye: 'chla', amount: 1 },
      { dye: 'chlb', amount: 0.55 },
      { dye: 'lutein', amount: 0.6 },
      { dye: 'neoxanthin', amount: 0.3 },
    ],
    pure: false,
  },
};

export const PAPER_SAMPLES: SampleId[] = ['schwarz', 'gruen', 'braun', 'violettstift', 'lebensmittel', 'blau', 'gelb', 'rot', 'orange', 'violett', 'rosa'];

/** Bahnbelegung (vier Bahnen; 'leer' = keine Probe) */
export type LaneId = SampleId | 'leer';

/* ------------------------------------------------------------------ */
/* Chromatogramm (Papier und Dünnschicht)                             */
/* ------------------------------------------------------------------ */

/** Papierstreifen: Startlinie 1,5 cm über der Unterkante, Fließmittel bis 1 cm, Laufstrecke bis 8 cm */
export const PAPER = { length: 10, start: 1.5, liquid: 1.0, maxRun: 8 } as const;

/** Lucas-Washburn-Konstante in cm²/min: Papier mit Wasser ≈ 0,06 cm²/s = 3,6 cm²/min */
export const WASHBURN_K: Record<SystemId, number> = { papier: 3.6, kieselgel: 6 };

export interface Spot {
  dye: DyeId;
  amount: number;
  rf: number;
  /** Laufstrecke ab Startlinie in cm */
  z: number;
  /** Breite (Standardabweichung) in cm */
  sigma: number;
}

/**
 * Flecke einer Probe, wenn die Front `front` cm über der Startlinie steht.
 * `sunk`: Startlinie unter dem Fließmittelspiegel → Probe löst sich ins Fließmittel, kein Chromatogramm.
 */
export function spotsFor(sample: SampleId, rfOf: (d: DyeId) => number, front: number, sunk = false): Spot[] {
  if (sunk) return [];
  return SAMPLES[sample].parts.map((p) => {
    const rf = rfOf(p.dye);
    const z = rf * front;
    return { dye: p.dye, amount: p.amount, rf, z, sigma: spotSigma(z) };
  });
}

/**
 * Welcher Vergleichsstoff hat (fast) denselben Rf wie der Fleck?
 * Toleranz 0,03 (Ablesegenauigkeit ±1 mm bei 8 cm Laufstrecke ≈ 0,013 je Strecke).
 */
export function matchReference(rf: number, refs: readonly DyeId[], eluent: EluentId, tol = 0.03): DyeId | null {
  let best: DyeId | null = null;
  let bestD = Infinity;
  for (const r of refs) {
    const d = Math.abs(paperRf(r, eluent) - rf);
    if (d < bestD) {
      bestD = d;
      best = r;
    }
  }
  return bestD <= tol ? best : null;
}

/** Kleinste Auflösung zwischen benachbarten Flecken einer Probe (sortiert nach z) */
export function minResolution(spots: readonly Spot[]): { rs: number; pair: [DyeId, DyeId] | null } {
  const s = [...spots].sort((a, b) => a.z - b.z);
  let rs = Infinity;
  let pair: [DyeId, DyeId] | null = null;
  for (let i = 1; i < s.length; i++) {
    const r = resolution(s[i - 1]!.z, s[i - 1]!.sigma, s[i]!.z, s[i]!.sigma);
    if (r < rs) {
      rs = r;
      pair = [s[i - 1]!.dye, s[i]!.dye];
    }
  }
  return { rs, pair };
}

/** Bester Aceton-Anteil (0 … 100 %, Schritt 5 %) für die Blattfarbstoffe: größte kleinste Auflösung */
export function bestAcetone(front = 8): { percent: number; rs: number } {
  let best = { percent: 0, rs: -1 };
  for (let p = 0; p <= 100; p += 5) {
    const { rs } = minResolution(spotsFor('blatt', leafSpotRf(p), front));
    if (rs > best.rs) best = { percent: p, rs };
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* Teilchenmodell: Haften und Wandern                                  */
/* ------------------------------------------------------------------ */

export interface WalkResult {
  /** Anteil der Zeit in der mobilen Phase */
  mobileShare: number;
  /** Strecke, relativ zur Strecke der Front (= mittlere Geschwindigkeit / u) */
  distanceShare: number;
}

/**
 * Ein Teilchen wechselt zufällig zwischen mobil (mittlere Dauer tauMobile)
 * und haftend (mittlere Dauer k·tauMobile). Nur mobil wandert es mit der
 * Fließgeschwindigkeit. Für lange Zeiten gilt mobileShare → 1/(1+k).
 */
export function simulateWalk(k: number, steps: number, rnd: () => number, dt = 0.02, tauMobile = 0.4): WalkResult {
  const tauStuck = Math.max(1e-6, k * tauMobile);
  let mobile = true;
  let tMobile = 0;
  for (let i = 0; i < steps; i++) {
    if (mobile) tMobile += dt;
    const p = 1 - Math.exp(-dt / (mobile ? tauMobile : tauStuck));
    if (k > 0 && rnd() < p) mobile = !mobile;
  }
  const share = steps > 0 ? tMobile / (steps * dt) : 0;
  return { mobileShare: share, distanceShare: share };
}

/* ------------------------------------------------------------------ */
/* Gaschromatografie                                                   */
/* ------------------------------------------------------------------ */

export type AnalyteId = 'c5' | 'c6' | 'c7' | 'c8' | 'c9' | 'c10';

export interface Analyte {
  id: AnalyteId;
  name: Loc;
  formula: string;
  /** Siedetemperatur in °C (CRC Handbook) */
  bp: number;
  /** Verdampfungsenthalpie bei der Siedetemperatur in kJ/mol (CRC Handbook), als Sorptionsenthalpie im Modell */
  dH: number;
  /** k bei 100 °C (Modellwert, Faktor ≈ 2,2 je CH₂-Gruppe) */
  k100: number;
}

export const ANALYTES: Record<AnalyteId, Analyte> = {
  c5: { id: 'c5', name: L('Pentan', 'Pentane'), formula: 'C₅H₁₂', bp: 36.1, dH: 25.8, k100: 0.35 },
  c6: { id: 'c6', name: L('Hexan', 'Hexane'), formula: 'C₆H₁₄', bp: 68.7, dH: 28.9, k100: 0.8 },
  c7: { id: 'c7', name: L('Heptan', 'Heptane'), formula: 'C₇H₁₆', bp: 98.4, dH: 31.8, k100: 1.8 },
  c8: { id: 'c8', name: L('Octan', 'Octane'), formula: 'C₈H₁₈', bp: 125.6, dH: 34.4, k100: 4.0 },
  c9: { id: 'c9', name: L('Nonan', 'Nonane'), formula: 'C₉H₂₀', bp: 150.8, dH: 37.2, k100: 8.8 },
  c10: { id: 'c10', name: L('Decan', 'Decane'), formula: 'C₁₀H₂₂', bp: 174.1, dH: 39.6, k100: 19.5 },
};
export const ANALYTE_IDS: AnalyteId[] = ['c5', 'c6', 'c7', 'c8', 'c9', 'c10'];

export const GAS_R = 8.314462618;

/** k(T) nach van ’t Hoff: ln(k/k₁₀₀) = ΔH/R · (1/T − 1/373,15 K) */
export function gcK(id: AnalyteId, tempC: number): number {
  const a = ANALYTES[id];
  const T = tempC + 273.15;
  return a.k100 * Math.exp(((a.dH * 1000) / GAS_R) * (1 / T - 1 / 373.15));
}

export type GcSampleId = 'alkane' | 'benzin' | 'unbekannt';

export const GC_SAMPLES: Record<GcSampleId, { name: Loc; parts: { id: AnalyteId; amount: number }[] }> = {
  alkane: { name: L('Hexan bis Nonan (je gleich viel)', 'hexane to nonane (equal amounts)'), parts: (['c6', 'c7', 'c8', 'c9'] as AnalyteId[]).map((id) => ({ id, amount: 1 })) },
  benzin: {
    name: L('Benzin-Modellprobe', 'model petrol sample'),
    parts: [
      { id: 'c5', amount: 1.4 },
      { id: 'c6', amount: 1.0 },
      { id: 'c7', amount: 2.2 },
      { id: 'c8', amount: 0.6 },
    ],
  },
  unbekannt: {
    name: L('unbekannte Probe', 'unknown sample'),
    parts: [
      { id: 'c7', amount: 1 },
      { id: 'c9', amount: 2 },
    ],
  },
};

/** Totzeit t_M in min und Bodenzahl N der Modell-Säule */
export const GC_TM = 1.0;
export const GC_N = 2500;

export interface Peak {
  id: AnalyteId;
  amount: number;
  k: number;
  tR: number;
  sigma: number;
  /** Fläche (relativ) = Stoffmenge */
  area: number;
}

export function gcPeaks(sample: GcSampleId, tempC: number): Peak[] {
  return GC_SAMPLES[sample].parts.map((p) => {
    const k = gcK(p.id, tempC);
    const tR = retentionTime(GC_TM, k);
    return { id: p.id, amount: p.amount, k, tR, sigma: tR / Math.sqrt(GC_N), area: p.amount };
  });
}

/** Detektorsignal (Summe von Gauß-Peaks) zur Zeit t in min; Totzeit-Peak (Luft) klein dazu */
export function gcSignal(peaks: readonly Peak[], t: number): number {
  let s = 0;
  const air = { tR: GC_TM, sigma: GC_TM / Math.sqrt(GC_N), area: 0.15 };
  for (const p of [...peaks, air]) {
    const u = (t - p.tR) / p.sigma;
    s += (p.area / (p.sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * u * u);
  }
  return s;
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export type TaskKind =
  | 'rf'
  | 'distance'
  | 'count'
  | 'pencil'
  | 'sunk'
  | 'identify'
  | 'k'
  | 'share'
  | 'polar'
  | 'resolution'
  | 'tr'
  | 'area';

/** Reihenfolge: erst sechs Grund-, dann sechs Aufgaben des erhöhten Niveaus */
export const TASK_KINDS: TaskKind[] = ['rf', 'count', 'pencil', 'distance', 'sunk', 'identify', 'k', 'polar', 'share', 'resolution', 'tr', 'area'];

export interface ChromTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  /** relative Toleranz für Zahlen */
  tol: number;
  unit?: string;
  solution: Loc;
  /** Vorhersage-Aufgabe (erst vermuten, dann im Versuch prüfen) */
  predict?: boolean;
}

function rng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong.slice(0, 3)];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

/** Zahl in deutscher bzw. englischer Schreibweise mit fester Nachkommazahl */
export function numText(x: number, d: number): Loc {
  const s = x.toFixed(d);
  return { de: s.replace('.', ',').replace('-', '−'), en: s.replace('-', '−') };
}

const pickOf = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;

export function makeTask(n: number): ChromTask {
  const idx = Math.max(1, Math.round(n)) - 1;
  const kind = TASK_KINDS[idx % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 101);
  const level: 1 | 2 = TASK_KINDS.indexOf(kind) < 6 ? 1 : 2;
  switch (kind) {
    case 'rf': {
      const front = pickOf(r, [6, 7, 7.5, 8, 9]);
      const spot = Math.round((0.15 + r() * 0.75) * front * 10) / 10;
      const rf = spot / front;
      const s = numText(spot, 1);
      const f = numText(front, 1);
      const a = numText(rf, 2);
      return {
        kind,
        level,
        text: L(`Ein Fleck ist ${s.de} cm von der Startlinie gewandert, die Front ${f.de} cm. Berechne den Rf-Wert.`, `A spot moved ${s.en} cm from the start line, the solvent front ${f.en} cm. Calculate the Rf value.`),
        answer: rf,
        // auf zwei Nachkommastellen gerundete Antworten gelten auch bei kleinem Rf
        tol: Math.max(0.02, 0.0051 / rf),
        solution: L(`Rf = ${s.de} cm : ${f.de} cm ≈ ${a.de}`, `Rf = ${s.en} cm : ${f.en} cm ≈ ${a.en}`),
      };
    }
    case 'distance': {
      const rf = pickOf(r, [0.25, 0.4, 0.5, 0.6, 0.75, 0.8]);
      const front = pickOf(r, [6, 8, 10]);
      const z = rf * front;
      return {
        kind,
        level,
        text: L(
          `Ein Farbstoff hat den Rf-Wert ${numText(rf, 2).de}. Die Front steht ${front} cm über der Startlinie. Wie weit ist der Fleck gewandert (in cm)?`,
          `A dye has Rf = ${numText(rf, 2).en}. The front is ${front} cm above the start line. How far has the spot moved (in cm)?`,
        ),
        answer: z,
        tol: 0.02,
        unit: 'cm',
        solution: L(`z = Rf · Front = ${numText(rf, 2).de} · ${front} cm = ${numText(z, 1).de} cm`, `z = Rf · front = ${numText(rf, 2).en} · ${front} cm = ${numText(z, 1).en} cm`),
      };
    }
    case 'count': {
      const s = pickOf(r, ['schwarz', 'gruen', 'braun', 'violettstift', 'lebensmittel'] as SampleId[]);
      const c = SAMPLES[s].parts.length;
      return {
        kind,
        level,
        text: L(
          `Lade das Beispiel mit dem Stoff „${SAMPLES[s].name.de}“ und Wasser als Fließmittel (Ansicht Papierchromatografie). Aus wie vielen Farbstoffen besteht er?`,
          `Run “${SAMPLES[s].name.en}” with water as the solvent (paper chromatography view). How many dyes does it contain?`,
        ),
        answer: c,
        tol: 0,
        solution: L(`${c} Flecke, also ${c} Farbstoffe. Eine Farbe kann ein Gemisch sein.`, `${c} spots, so ${c} dyes. One colour can be a mixture.`),
      };
    }
    case 'pencil': {
      const { choices, answer } = shuffle(
        r,
        L('Graphit löst sich im Fließmittel nicht und wandert nicht mit.', 'Graphite does not dissolve in the solvent and does not move.'),
        [
          L('Bleistift ist leichter zu radieren, falls man sich vertut.', 'Pencil is easier to erase if you make a mistake.'),
          L('Kugelschreiber wäre zu dünn zum Ablesen.', 'A ballpoint line would be too thin to read.'),
          L('Bleistift saugt das Fließmittel schneller an.', 'Pencil soaks up the solvent faster.'),
        ],
      );
      return {
        kind,
        level,
        text: L('Warum zieht man die Startlinie mit Bleistift und nicht mit Kugelschreiber?', 'Why is the start line drawn in pencil and not with a ballpoint pen?'),
        choices,
        answer,
        tol: 0,
        solution: L(
          'Kugelschreiberfarbe ist selbst ein Farbstoffgemisch und würde mitwandern. Graphit ist unlöslich und bleibt als Bezugslinie liegen.',
          'Ballpoint ink is itself a dye mixture and would move too. Graphite is insoluble and stays as a reference line.',
        ),
      };
    }
    case 'sunk': {
      const { choices, answer } = shuffle(
        r,
        L('Die Farbe löst sich ins Fließmittel in der Kammer, es entsteht kein Chromatogramm.', 'The ink dissolves into the solvent in the tank; no chromatogram forms.'),
        [
          L('Die Flecke wandern schneller nach oben.', 'The spots move up faster.'),
          L('Die Trennung wird besser, weil mehr Fließmittel da ist.', 'Separation improves because there is more solvent.'),
          L('Es ändert sich nichts.', 'Nothing changes.'),
        ],
      );
      return {
        kind,
        level,
        predict: true,
        text: L(
          'Vermute zuerst: Was passiert, wenn das Fließmittel höher steht als die Startlinie? Prüfe danach mit dem Schalter „Startlinie unter dem Fließmittel“.',
          'Predict first: what happens if the solvent level is above the start line? Then check with the switch “start line below the solvent”.',
        ),
        choices,
        answer,
        tol: 0,
        solution: L('Die Probe wäscht sich in das Fließmittel aus. Deshalb liegt die Startlinie immer über dem Fließmittelspiegel.', 'The sample washes out into the solvent. That is why the start line is always above the solvent level.'),
      };
    }
    case 'identify': {
      const target = pickOf(r, ['blau', 'gelb', 'rot', 'violett'] as DyeId[]);
      const rf = paperRf(target, 'wasser');
      const front = 8;
      const z = Math.round(rf * front * 10) / 10;
      const refs = (['blau', 'gelb', 'rot', 'violett'] as DyeId[]).map((d) => ({ d, rf: paperRf(d, 'wasser') }));
      const right = DYES[target].name;
      const wrong = refs.filter((x) => x.d !== target).map((x) => DYES[x.d].name);
      const { choices, answer } = shuffle(r, right, wrong);
      const list = (lang: 'de' | 'en') => refs.map((x) => `${DYES[x.d].name[lang]} ${numText(x.rf, 2)[lang]}`).join(', ');
      return {
        kind,
        level,
        text: L(
          `Im schwarzen Filzstift liegt ein Fleck ${numText(z, 1).de} cm über der Startlinie (Front 8,0 cm). Vergleichsstoffe in Wasser: ${list('de')}. Welcher Stoff ist es?`,
          `In the black pen there is a spot ${numText(z, 1).en} cm above the start (front 8.0 cm). References in water: ${list('en')}. Which dye is it?`,
        ),
        choices,
        answer,
        tol: 0,
        solution: L(`Rf = ${numText(z, 1).de} : 8,0 ≈ ${numText(z / front, 2).de} → ${right.de}. Gleicher Rf ist ein starkes Indiz; sicher wird es mit einem zweiten Fließmittel.`, `Rf = ${numText(z, 1).en} : 8.0 ≈ ${numText(z / front, 2).en} → ${right.en}. Same Rf is strong evidence; a second solvent makes it certain.`),
      };
    }
    case 'k': {
      const rf = pickOf(r, [0.2, 0.25, 0.4, 0.5, 0.8]);
      const k = kFromRf(rf);
      return {
        kind,
        level,
        text: L(`Ein Farbstoff hat Rf = ${numText(rf, 2).de}. Berechne den Retentionsfaktor k (Haftzeit : Wanderzeit).`, `A dye has Rf = ${numText(rf, 2).en}. Calculate the retention factor k (time stuck : time moving).`),
        answer: k,
        tol: 0.02,
        solution: L(`Rf = 1/(1 + k) ⇒ k = 1/Rf − 1 = ${numText(k, 2).de}`, `Rf = 1/(1 + k) ⇒ k = 1/Rf − 1 = ${numText(k, 2).en}`),
      };
    }
    case 'share': {
      const stuck = pickOf(r, [1, 2, 3, 4, 9]);
      const rf = 1 / (1 + stuck);
      return {
        kind,
        level,
        text: L(
          `Ein Farbstoffteilchen haftet im Mittel ${stuck}-mal so lange am Papier, wie es im Fließmittel mitschwimmt. Welchen Rf-Wert erwartest du?`,
          `A dye particle on average sticks to the paper ${stuck} times as long as it moves with the solvent. What Rf do you expect?`,
        ),
        answer: rf,
        tol: 0.02,
        solution: L(`Es ist nur 1 von ${1 + stuck} Zeitanteilen unterwegs: Rf = 1/${1 + stuck} ≈ ${numText(rf, 2).de}`, `It moves for only 1 of ${1 + stuck} time shares: Rf = 1/${1 + stuck} ≈ ${numText(rf, 2).en}`),
      };
    }
    case 'polar': {
      const { choices, answer } = shuffle(
        r,
        L('Alle Rf-Werte steigen; die Flecke rücken nach oben zusammen.', 'All Rf values rise; spots crowd towards the top.'),
        [
          L('Alle Rf-Werte sinken.', 'All Rf values fall.'),
          L('Nichts ändert sich, Rf ist eine Stoffkonstante.', 'Nothing changes; Rf is a property of the substance.'),
          L('Nur die Front wird langsamer.', 'Only the front gets slower.'),
        ],
      );
      return {
        kind,
        level,
        predict: true,
        text: L(
          'Dünnschicht der Blattfarbstoffe auf Kieselgel (polar). Vermute: Was passiert, wenn du den Aceton-Anteil des Fließmittels stark erhöhst? Prüfe in der Ansicht „Fließmittel wählen“.',
          'Thin-layer chromatography of leaf pigments on silica (polar). Predict: what happens if you strongly increase the acetone share? Check in the view “Choose the solvent”.',
        ),
        choices,
        answer,
        tol: 0,
        solution: L(
          'Ein polareres Fließmittel verdrängt die Farbstoffe vom polaren Kieselgel: k sinkt, Rf steigt. Bei zu viel Aceton liegen die Flecke dicht unter der Front und trennen sich schlecht.',
          'A more polar solvent displaces the dyes from the polar silica: k falls, Rf rises. With too much acetone the spots bunch under the front and separate poorly.',
        ),
      };
    }
    case 'resolution': {
      const dz = pickOf(r, [0.4, 0.5, 0.6, 0.8, 0.9]);
      const s = pickOf(r, [0.1, 0.15, 0.2]);
      const rs = dz / (4 * s);
      return {
        kind,
        level,
        text: L(
          `Zwei Flecke liegen ${numText(dz, 1).de} cm auseinander, beide haben die Breite σ = ${numText(s, 2).de} cm. Berechne die Auflösung R_s = Δz / (2(σ₁ + σ₂)).`,
          `Two spots are ${numText(dz, 1).en} cm apart, both with width σ = ${numText(s, 2).en} cm. Calculate the resolution R_s = Δz / (2(σ₁ + σ₂)).`,
        ),
        answer: rs,
        tol: 0.03,
        solution: L(`R_s = ${numText(dz, 1).de} / (2 · ${numText(2 * s, 2).de}) ≈ ${numText(rs, 2).de}. Ab etwa 1 gelten Flecke als getrennt, ab 1,5 vollständig.`, `R_s = ${numText(dz, 1).en} / (2 · ${numText(2 * s, 2).en}) ≈ ${numText(rs, 2).en}. From about 1 spots count as separated, from 1.5 fully.`),
      };
    }
    case 'tr': {
      const tM = pickOf(r, [0.8, 1, 1.2, 1.5]);
      const k = pickOf(r, [1.5, 2, 3, 4.5, 6]);
      const tR = retentionTime(tM, k);
      return {
        kind,
        level,
        text: L(
          `Gaschromatografie: Die Totzeit beträgt t_M = ${numText(tM, 1).de} min, der Retentionsfaktor k = ${numText(k, 1).de}. Berechne die Retentionszeit t_R in min.`,
          `Gas chromatography: dead time t_M = ${numText(tM, 1).en} min, retention factor k = ${numText(k, 1).en}. Calculate the retention time t_R in min.`,
        ),
        answer: tR,
        tol: 0.02,
        unit: 'min',
        solution: L(`t_R = t_M · (1 + k) = ${numText(tM, 1).de} min · ${numText(1 + k, 1).de} = ${numText(tR, 2).de} min`, `t_R = t_M · (1 + k) = ${numText(tM, 1).en} min · ${numText(1 + k, 1).en} = ${numText(tR, 2).en} min`),
      };
    }
    case 'area': {
      const a1 = pickOf(r, [12, 18, 24, 30]);
      const f = pickOf(r, [1.5, 2, 3]);
      const a2 = a1 * f;
      return {
        kind,
        level,
        text: L(
          `Im Gaschromatogramm hat der Heptan-Peak die Fläche ${a1}, der Nonan-Peak die Fläche ${a2} (gleiche Empfindlichkeit des Detektors angenommen). Wievielmal so viel Nonan wie Heptan enthält die Probe?`,
          `In the gas chromatogram the heptane peak has area ${a1}, the nonane peak area ${a2} (assume equal detector response). How many times as much nonane as heptane does the sample contain?`,
        ),
        answer: f,
        tol: 0.02,
        solution: L(`Die Fläche ist proportional zur Stoffmenge: ${a2} : ${a1} = ${numText(f, 1).de}`, `Area is proportional to the amount: ${a2} : ${a1} = ${numText(f, 1).en}`),
      };
    }
  }
}

/** Antwort lesen (Komma oder Punkt) */
export function parseAnswer(input: string): number | null {
  const s = input.trim().replace(',', '.').replace('−', '-');
  if (!s) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: ChromTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.choices) return Math.round(x) === task.answer;
  return Math.abs(x - task.answer) <= Math.max(task.tol * Math.abs(task.answer), 1e-9);
}
