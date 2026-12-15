/**
 * Rechenlogik „Arzneimittel“ (Nr. 96, Welle 6, schlank): Synthese von
 * Acetylsalicylsäure (Massenbilanz, Ausbeute, Atomökonomie, Reinheitsprobe
 * mit Eisen(III)-chlorid), Anteil ungeladener Säureteilchen bei Magen-, Darm-
 * und Blut-pH, Enzymhemmung als Zähler und Pharmakokinetik eines
 * Modellwirkstoffs (Ein-Kompartiment-Modell, Aufnahme erster Ordnung,
 * Bateman-Funktion, mehrere Gaben durch Überlagerung).
 *
 * Der Modellwirkstoff ist erfunden (runde Werte); die Simulation ist keine
 * Dosierungshilfe. Prüfwerte von Hand im Steckbrief
 * `docs/chemie/steckbriefe/arzneimittel.md`.
 */
import { checkBalance, molarMass, parseEquation } from '../../../sim-core/chem';

export interface Localized {
  de: string;
  en: string;
}

const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Synthese                                                            */
/* ------------------------------------------------------------------ */

/** Salicylsäure + Essigsäureanhydrid → Acetylsalicylsäure + Essigsäure */
export const SYNTHESIS_EQUATION = 'C7H6O3 + C4H6O3 -> C9H8O4 + C2H4O2';

export const FORMULAS = {
  salicylic: 'C7H6O3',
  anhydride: 'C4H6O3',
  ass: 'C9H8O4',
  acetic: 'C2H4O2',
} as const;

export type Species = keyof typeof FORMULAS;

export const NAMES: Record<Species, Localized> = {
  salicylic: L('Salicylsäure', 'salicylic acid'),
  anhydride: L('Essigsäureanhydrid', 'acetic anhydride'),
  ass: L('Acetylsalicylsäure (ASS)', 'acetylsalicylic acid (ASA)'),
  acetic: L('Essigsäure', 'acetic acid'),
};

export function molar(s: Species): number {
  return molarMass(FORMULAS[s]);
}

/** Zersetzung alter Tabletten: ASS + Wasser → Salicylsäure + Essigsäure */
export const DECOMPOSITION_EQUATION = 'C9H8O4 + H2O -> C7H6O3 + C2H4O2';

/** true, wenn die Synthesegleichung nach Atomen und Ladung ausgeglichen ist */
export function synthesisBalanced(): boolean {
  return checkBalance(parseEquation(SYNTHESIS_EQUATION)).balanced;
}

/** true, wenn die Zersetzungsgleichung nach Atomen und Ladung ausgeglichen ist */
export function decompositionBalanced(): boolean {
  return checkBalance(parseEquation(DECOMPOSITION_EQUATION)).balanced;
}

/** Atomökonomie der Synthese (0..1): M(ASS) / (M(Salicylsäure) + M(Anhydrid)) */
export function atomEconomy(): number {
  return molar('ass') / (molar('salicylic') + molar('anhydride'));
}

export interface SynthesisResult {
  /** Stoffmenge Salicylsäure in mol */
  n: number;
  /** theoretische Masse ASS in g (vollständiger Umsatz) */
  theoretical: number;
  /** entstandene ASS in g (Umsatz) */
  ass: number;
  /** übrig gebliebene Salicylsäure in g */
  leftover: number;
  /** entstandene Essigsäure in g */
  acetic: number;
  /** Massenanteil Salicylsäure im Rohprodukt (0..1) */
  impurity: number;
}

/**
 * Synthese mit Essigsäureanhydrid im Überschuss.
 * @param mSalicylic Masse Salicylsäure in g
 * @param conversion Umsatz (0..1)
 */
export function synthesis(mSalicylic: number, conversion: number): SynthesisResult {
  const c = Math.min(1, Math.max(0, conversion));
  const n = mSalicylic / molar('salicylic');
  const theoretical = n * molar('ass');
  const ass = theoretical * c;
  const leftover = mSalicylic * (1 - c);
  const acetic = n * c * molar('acetic');
  const solid = ass + leftover;
  return { n, theoretical, ass, acetic, leftover, impurity: solid > 0 ? leftover / solid : 0 };
}

/** Ausbeute (0..1) aus erhaltener Masse ASS und eingesetzter Salicylsäure */
export function yieldFraction(mSalicylic: number, mObtained: number): number {
  const th = synthesis(mSalicylic, 1).theoretical;
  return th > 0 ? mObtained / th : 0;
}

/**
 * Alte Tablette: Anteil ASS, der mit Feuchtigkeit zersetzt ist
 * (ASS + Wasser → Salicylsäure + Essigsäure). Modellwert.
 */
export const OLD_TABLET_DECOMPOSED = 0.3;

/** Massenanteil Salicylsäure in einer teilweise zersetzten ASS-Probe */
export function decomposedImpurity(fraction: number): number {
  const f = Math.min(1, Math.max(0, fraction));
  // je 1 mol ASS (180,16 g) entsteht 1 mol Salicylsäure (138,12 g)
  const sal = f * (molar('salicylic') / molar('ass'));
  const ass = 1 - f;
  return sal / (sal + ass);
}

/**
 * Stärke der Violettfärbung mit Eisen(III)-chlorid (0..1) aus dem
 * Massenanteil Salicylsäure. Schon wenige Prozent färben deutlich
 * (Sättigung, Modell); unter 0,5 % keine sichtbare Färbung.
 */
export function violetIntensity(impurity: number): number {
  const x = Math.max(0, impurity - 0.005);
  return 1 - Math.exp(-x / 0.06);
}

/** sichtbar violett ab dieser Färbungsstärke */
export const VIOLET_VISIBLE = 0.15;

export function isViolet(impurity: number): boolean {
  return violetIntensity(impurity) >= VIOLET_VISIBLE;
}

/* ------------------------------------------------------------------ */
/* Aufnahme: Säure-Base                                                */
/* ------------------------------------------------------------------ */

export const PKS_ASS = 3.5;
export const PKS_SALICYLIC = 3.0;

export type Site = 'magen' | 'darm' | 'blut';

export const SITES: Record<Site, { ph: number; name: Localized }> = {
  magen: { ph: 1.5, name: L('Magen', 'stomach') },
  darm: { ph: 6.5, name: L('Dünndarm', 'small intestine') },
  blut: { ph: 7.4, name: L('Blut', 'blood') },
};

/** Anteil nicht dissoziierter (ungeladener) Säureteilchen bei pH (0..1) */
export function unchargedFraction(ph: number, pks = PKS_ASS): number {
  return 1 / (1 + Math.pow(10, ph - pks));
}

/** Zahl ungeladener Teilchen von total im Teilchenbild (gerundet) */
export function unchargedCount(ph: number, total = 100, pks = PKS_ASS): number {
  return Math.round(unchargedFraction(ph, pks) * total);
}

/* ------------------------------------------------------------------ */
/* Enzymhemmung                                                        */
/* ------------------------------------------------------------------ */

/**
 * Anteil noch aktiver Cyclooxygenase nach ASS (irreversible Hemmung).
 * @param blocked Anteil gehemmter Enzyme (0..1)
 * @param hours Zeit nach der Gabe in h
 * @param renew true, wenn die Zelle neue Enzyme bildet (nicht in Blutplättchen)
 */
export function activeEnzyme(blocked: number, hours: number, renew: boolean): number {
  const b = Math.min(1, Math.max(0, blocked));
  if (!renew) return 1 - b;
  // Neubildung mit Halbwertszeit 6 h (Modellwert)
  return 1 - b * Math.pow(0.5, Math.max(0, hours) / ENZYME_RENEW_HALF);
}

export const ENZYME_RENEW_HALF = 6;

/** Anteil der Enzyme, den eine Gabe ASS blockiert (Modellwert) */
export const ENZYME_BLOCKED = 0.9;

/* ------------------------------------------------------------------ */
/* Medikamentenentwicklung                                             */
/* ------------------------------------------------------------------ */

export interface Stage {
  id: string;
  name: Localized;
  text: Localized;
  /** Dauer in Jahren (Größenordnung) */
  years: [number, number];
}

export const STAGES: Stage[] = [
  { id: 'suche', name: L('Wirkstoffsuche', 'drug discovery'), text: L('Viele tausend Stoffe werden im Labor auf Wirkung getestet.', 'Many thousands of substances are tested in the lab.'), years: [2, 5] },
  { id: 'praeklinik', name: L('Labor- und Tierversuche', 'preclinical tests'), text: L('Wirkung und Giftigkeit an Zellen und Tieren.', 'Effect and toxicity in cells and animals.'), years: [1, 3] },
  { id: 'phase1', name: L('Phase I', 'phase I'), text: L('Wenige Gesunde: Ist der Stoff verträglich?', 'A few healthy people: is it tolerated?'), years: [1, 2] },
  { id: 'phase2', name: L('Phase II', 'phase II'), text: L('Wenige Kranke: Wirkt er, welche Dosis?', 'A few patients: does it work, which dose?'), years: [1, 3] },
  { id: 'phase3', name: L('Phase III', 'phase III'), text: L('Viele Kranke: Vergleich mit bisheriger Behandlung.', 'Many patients: comparison with current treatment.'), years: [2, 4] },
  { id: 'zulassung', name: L('Zulassung', 'approval'), text: L('Die Behörde prüft alle Daten.', 'The authority checks all data.'), years: [1, 2] },
  { id: 'phase4', name: L('Beobachtung', 'monitoring'), text: L('Seltene Nebenwirkungen werden weiter gesammelt.', 'Rare side effects keep being collected.'), years: [0, 0] },
];

/** untersuchte Stoffe je zugelassenes Medikament (Größenordnung) */
export const CANDIDATES_PER_DRUG: [number, number] = [5000, 10000];

/** Gesamtdauer bis zur Zulassung (Größenordnung, Jahre) */
export const TOTAL_YEARS: [number, number] = [10, 15];

/* ------------------------------------------------------------------ */
/* Pharmakokinetik (Modellwirkstoff)                                   */
/* ------------------------------------------------------------------ */

/** Verteilungsvolumen in L (Modell) */
export const VOLUME = 40;
/** Anteil, der ins Blut gelangt (Modell) */
export const BIOAVAILABILITY = 1;
/** Aufnahmekonstante in 1/h: schnell freisetzend bzw. Retard */
export const KA_FAST = 1.5;
export const KA_RETARD = 0.4;
/** therapeutisches Fenster in mg/L (Modell) */
export const MEC = 4;
export const MTC = 15;

export interface Dosing {
  /** Dosis je Tablette in mg */
  dose: number;
  /** Abstand der Einnahme in h */
  interval: number;
  /** Zahl der Tabletten */
  count: number;
  /** Halbwertszeit in h */
  halfLife: number;
  /** verzögerte Freisetzung */
  retard: boolean;
}

export function ke(halfLife: number): number {
  return Math.LN2 / halfLife;
}

export function ka(retard: boolean): number {
  return retard ? KA_RETARD : KA_FAST;
}

/** Konzentration einer einzelnen Gabe zur Zeit t (h) nach der Einnahme in mg/L */
export function singleDose(t: number, dose: number, halfLife: number, retard: boolean): number {
  if (t <= 0) return 0;
  const a = ka(retard);
  const e = ke(halfLife);
  const c0 = (BIOAVAILABILITY * dose) / VOLUME;
  if (Math.abs(a - e) < 1e-9) return c0 * a * t * Math.exp(-e * t);
  return ((c0 * a) / (a - e)) * (Math.exp(-e * t) - Math.exp(-a * t));
}

/** Konzentration zur Zeit t bei mehreren Gaben (Überlagerung) in mg/L */
export function concentration(t: number, d: Dosing): number {
  let c = 0;
  for (let i = 0; i < d.count; i++) c += singleDose(t - i * d.interval, d.dose, d.halfLife, d.retard);
  return c;
}

/** Zeit bis zum Höchstwert einer einzelnen Gabe in h */
export function tMaxSingle(halfLife: number, retard: boolean): number {
  const a = ka(retard);
  const e = ke(halfLife);
  if (Math.abs(a - e) < 1e-9) return 1 / e;
  return Math.log(a / e) / (a - e);
}

/** Anreicherungsfaktor bei gleichmäßigen Abständen */
export function accumulation(halfLife: number, interval: number): number {
  return 1 / (1 - Math.exp(-ke(halfLife) * interval));
}

export interface CurveStats {
  /** Höchstwert in mg/L */
  cmax: number;
  /** Zeit des Höchstwerts in h */
  tmax: number;
  /** Zeit im Fenster (MEC ≤ c ≤ MTC) in h */
  inWindow: number;
  /** Zeit über der Giftgrenze in h */
  toxic: number;
  /** Zeit über der Wirkgrenze (c ≥ MEC) in h */
  effective: number;
  /** erster Zeitpunkt mit c ≥ MEC (oder null) */
  onset: number | null;
}

/** Kennwerte der Kurve von 0 bis tEnd (h), numerisch mit Schritt dt */
export function curveStats(d: Dosing, tEnd = 24, dt = 0.01): CurveStats {
  let cmax = 0;
  let tmax = 0;
  let inWindow = 0;
  let toxic = 0;
  let effective = 0;
  let onset: number | null = null;
  const steps = Math.round(tEnd / dt);
  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    const c = concentration(t, d);
    if (c > cmax) {
      cmax = c;
      tmax = t;
    }
    const w = i === 0 || i === steps ? dt / 2 : dt;
    if (c >= MEC) {
      effective += w;
      if (onset === null) onset = t;
      if (c <= MTC) inWindow += w;
    }
    if (c > MTC) toxic += w;
  }
  return { cmax, tmax, inWindow, toxic, effective, onset };
}

/** Bewertung einer Einnahme */
export type Verdict = 'toxic' | 'tooLow' | 'ok';

export function verdict(d: Dosing, tEnd = 24): Verdict {
  const s = curveStats(d, tEnd);
  if (s.toxic > 0) return 'toxic';
  if (s.effective === 0) return 'tooLow';
  return 'ok';
}

/** Anteil, der nach n Halbwertszeiten noch übrig ist */
export function remainingAfter(halfLives: number): number {
  return Math.pow(0.5, halfLives);
}
