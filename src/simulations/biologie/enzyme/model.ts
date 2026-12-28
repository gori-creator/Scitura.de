/**
 * Rechenmodell „Enzyme“: Sättigung (Michaelis-Menten), Temperatur (RGT-Regel mal
 * Anteil gefalteter Enzyme), pH-Glockenkurve, reversible Hemmung und der Versuch zum
 * Stärkeabbau. Alle Zahlen sind Modell- oder Richtwerte (Steckbrief
 * docs/biologie/steckbriefe/enzyme.md).
 */

/* ---------- Substratmenge und Hemmung ---------- */

/** Michaelis-Konstante in mmol/L (Modellwert) */
export const KM = 2;
/** Hemmkonstante in mmol/L (Modellwert) */
export const KI = 1;
/** Enzymzahl im Bild, für die v_max = 100 % gilt */
export const E_REF = 10;

export type InhibitorKind = 'ohne' | 'komp' | 'nicht';

/** Anteil der besetzten aktiven Zentren = v/v_max (0 … 1) */
export function saturation(S: number, km = KM): number {
  return S <= 0 ? 0 : S / (km + S);
}

/** Geschwindigkeit in % von v_max (bei 10 Enzymen) */
export function rateAt(S: number, enzymes = E_REF): number {
  return 100 * saturation(S) * (enzymes / E_REF);
}

/** scheinbares K_M (mmol/L) mit Hemmstoff */
export function apparentKm(kind: InhibitorKind, I: number): number {
  return kind === 'komp' ? KM * (1 + I / KI) : KM;
}

/** scheinbares v_max in % mit Hemmstoff */
export function apparentVmax(kind: InhibitorKind, I: number): number {
  return kind === 'nicht' ? 100 / (1 + I / KI) : 100;
}

/** Geschwindigkeit mit Hemmstoff in % von v_max ohne Hemmstoff */
export function inhibitedRate(S: number, kind: InhibitorKind, I: number): number {
  return apparentVmax(kind, I) * saturation(S, apparentKm(kind, I));
}

/** Anteile der Enzymzustände: arbeitend, nur Hemmstoff, Hemmstoff und Substrat, frei */
export function enzymeShares(S: number, kind: InhibitorKind, I: number): { working: number; blocked: number; both: number; free: number } {
  const s = Math.max(0, S) / KM;
  const i = kind === 'ohne' ? 0 : Math.max(0, I) / KI;
  if (kind === 'komp') {
    const z = 1 + s + i;
    return { working: s / z, blocked: i / z, both: 0, free: 1 / z };
  }
  const z = (1 + s) * (1 + i);
  return { working: s / z, blocked: i / z, both: (s * i) / z, free: 1 / z };
}

/** Anteile auf n Enzyme verteilen (ganze Zahlen, Summe n; größte Reste zuerst) */
export function distribute(shares: readonly number[], n: number): number[] {
  const sum = shares.reduce((a, b) => a + b, 0) || 1;
  const raw = shares.map((x) => (x / sum) * n);
  const out = raw.map((x) => Math.floor(x + 1e-9));
  let rest = n - out.reduce((a, b) => a + b, 0);
  const order = raw.map((x, i) => [x - out[i]!, i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (const [, i] of order) {
    if (rest <= 0) break;
    out[i]!++;
    rest--;
  }
  return out;
}

/* ---------- Temperatur ---------- */

/** Temperatur, bei der im Modell die Hälfte der Enzyme entfaltet ist (°C) */
export const T_HALF = 52;
export const T_WIDTH = 2.2;
/** Vergleichstemperatur (°C) */
export const T_REF = 20;
/** Vorbehandlung: Temperatur in °C */
export const PRETREAT = { ohne: null, kalt: 0, heiss: 80 } as const;
export type Pretreat = keyof typeof PRETREAT;

/** Anteil der richtig gefalteten Enzyme bei der Temperatur T (feste Einwirkzeit) */
export function nativeShare(T: number): number {
  return 1 / (1 + Math.exp((T - T_HALF) / T_WIDTH));
}

/** Anteil gefalteter Enzyme nach Vorbehandlung; Hitze wirkt nach, Kälte nicht */
export function foldedShare(T: number, pre: Pretreat = 'ohne'): number {
  const p = PRETREAT[pre];
  return p === null ? nativeShare(T) : Math.min(nativeShare(T), nativeShare(p));
}

/** Geschwindigkeit gegenüber 20 °C (ohne Vorbehandlung) */
export function tempFactor(T: number, pre: Pretreat = 'ohne'): number {
  return (Math.pow(2, (T - T_REF) / 10) * foldedShare(T, pre)) / nativeShare(T_REF);
}

/** Optimum der Temperaturkurve (°C): 1 − N(T) = ln 2 / 10 · 2,2 */
export const T_OPT = (() => {
  const u = (Math.LN2 / 10) * T_WIDTH;
  return T_HALF + T_WIDTH * Math.log(u / (1 - u));
})();

/** Geschwindigkeit in % des Höchstwerts */
export function tempPercent(T: number, pre: Pretreat = 'ohne'): number {
  return (100 * tempFactor(T, pre)) / tempFactor(T_OPT);
}

/* ---------- pH-Wert ---------- */

export type EnzymeId = 'pepsin' | 'amylase' | 'trypsin';

/** Flanken a und b der Glockenkurve; das Optimum liegt in der Mitte (Richtwerte) */
export const PH: Record<EnzymeId, { a: number; b: number; opt: number }> = {
  pepsin: { a: 0.8, b: 3.2, opt: 2 },
  amylase: { a: 5.4, b: 8.2, opt: 6.8 },
  trypsin: { a: 6.6, b: 9.4, opt: 8 },
};
export const ENZYMES: readonly EnzymeId[] = ['pepsin', 'amylase', 'trypsin'];

const bell = (pH: number, a: number, b: number): number => 1 / (1 + Math.pow(10, a - pH) + Math.pow(10, pH - b));

/** Geschwindigkeit in % des eigenen Höchstwerts */
export function phPercent(id: EnzymeId, pH: number): number {
  const e = PH[id];
  return (100 * bell(pH, e.a, e.b)) / bell(e.opt, e.a, e.b);
}

/* ---------- Schlüssel und Schloss ---------- */

export type SubstrateId = 'lactose' | 'maltose' | 'saccharose';
/** Baustein-Formen eines Substrats, links und rechts */
export type UnitShape = 'hex' | 'round' | 'pent';
export const SUBSTRATES: Record<SubstrateId, readonly [UnitShape, UnitShape]> = {
  lactose: ['hex', 'round'],
  maltose: ['round', 'round'],
  saccharose: ['round', 'pent'],
};
/** Form der Tasche der Lactase */
export const POCKET: readonly [UnitShape, UnitShape] = ['hex', 'round'];

export function fits(sub: readonly [UnitShape, UnitShape], pocket: readonly [UnitShape, UnitShape] = POCKET): boolean {
  return sub[0] === pocket[0] && sub[1] === pocket[1];
}

/** Grenzen der Schritte auf dem Ablauf-Regler (0 … 100) */
export const STEP_AT = { dock: 35, bound: 50, done: 65 } as const;

/** Schritt des Ablaufs: 0 annähern, 1 binden, 2 umsetzen, 3 lösen (passt nicht: 0 annähern, 1 anstoßen, 3 lösen) */
export function stepOf(progress: number, fit: boolean): 0 | 1 | 2 | 3 {
  if (progress < STEP_AT.dock) return 0;
  if (progress < STEP_AT.bound) return 1;
  if (progress < STEP_AT.done) return fit ? 2 : 1;
  return 3;
}

/* ---------- Versuch: Abbau der Stärke ---------- */

/** Zeit bis zur Entfärbung bei 20 °C und pH 6,8 in Minuten (Modellwert, hängt von der Enzymmenge ab) */
export const T_CLEAR_REF = 8;
export const WELLS = 12;
/** Anteil der Stärke, ab dem die Iodprobe gelbbraun bleibt */
const CLEAR = Math.exp(-3);

/** Zeit bis zur Entfärbung in Minuten (∞, wenn praktisch nichts passiert) */
export function clearTime(T: number, pH: number): number {
  const r = tempFactor(T) * (phPercent('amylase', pH) / 100);
  return r < 1e-4 ? Infinity : T_CLEAR_REF / r;
}

/** Anteil der Stärke nach t Minuten (0 … 1) */
export function starchLeft(t: number, T: number, pH: number): number {
  const c = clearTime(T, pH);
  return Number.isFinite(c) ? Math.exp((-3 * Math.max(0, t)) / c) : 1;
}

/** Bleibt die Iodprobe gelbbraun? (kleiner Spielraum für das Ablesen mit dem Auge) */
export function isClear(share: number): boolean {
  return share <= CLEAR * 1.1;
}

/** Erste Probe ohne Blaufärbung: Zeit in Minuten oder null im Zeitraum der zwölf Proben */
export function firstClear(T: number, pH: number, step: number): number | null {
  for (let i = 0; i < WELLS; i++) if (isClear(starchLeft(i * step, T, pH))) return i * step;
  return null;
}

/* ---------- Zufall ---------- */

/** feste Pseudo-Zufallszahl zu einem Index (für ruhige Bilder) */
export function hash(k: number): number {
  const s = Math.sin(k * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
