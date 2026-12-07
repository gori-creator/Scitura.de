/**
 * Redoxtitration: Potenzial einer Platinelektrode während der Titration eines
 * Reduktionsmittels (Probe) mit einem Oxidationsmittel (Maßlösung).
 *
 * Beide Redoxpaare werden in der allgemeinen Form
 *   Ox + h H⁺ + z e⁻ ⇌ r Red (+ Wasser)
 * beschrieben. Nernst: E = E° + (s/z) · lg([Ox]·[H⁺]^h / [Red]^r), s = 0,0592 V.
 * Gerechnet wird im Gleichgewicht über die Elektronenbilanz: Die Probe gibt
 * genau so viele Elektronen ab, wie die Maßlösung aufnimmt. Das Potenzial wird
 * durch Intervallhalbierung bestimmt; damit stimmen Kurvenanfang, Pufferbereich,
 * Äquivalenzpunkt und Überschuss ohne Fallunterscheidung.
 *
 * Konzentrationen statt Aktivitäten; [H⁺] bleibt durch den Säureüberschuss
 * konstant (Modellannahme); Volumen addieren sich.
 */
import { nernstSlope } from './electrochem';

export interface RedoxPair {
  /** Standard- oder Formalpotenzial in V */
  E0: number;
  /** Elektronen je Formeleinheit Ox */
  z: number;
  /** Red-Teilchen je Formeleinheit Ox (Cr₂O₇²⁻ → 2 Cr³⁺: 2; I₂ → 2 I⁻: 2) */
  r: number;
  /** H⁺ je Formeleinheit Ox in der Reduktionsgleichung (MnO₄⁻: 8) */
  h: number;
}

export interface RedoxTitrationSetup {
  /** Paar der Probe (sie liegt anfangs als Red vor) */
  analyte: RedoxPair;
  /** Paar der Maßlösung (sie wird als Ox zugegeben) */
  titrant: RedoxPair;
  /** Konzentration der Probe in mol/L, gezählt in Red-Teilchen (Fe²⁺) */
  cAnalyte: number;
  /** Volumen der Probe in mL */
  vAnalyte: number;
  /** Konzentration der Maßlösung in mol/L (Ox-Formeleinheiten, MnO₄⁻) */
  cTitrant: number;
  /** pH der Lösung (konstant) */
  pH?: number;
  /** Spur der oxidierten Form vor der Titration, bezogen auf die Probe (Luft; Standard 0,001); zählt nicht zum Äquivalenzvolumen */
  preOxidized?: number;
  /** Temperatur in K (Standard 298,15) */
  T?: number;
}

export interface RedoxTitrationState {
  /** zugegebenes Volumen in mL */
  v: number;
  /** Potenzial in V (gegen Standard-Wasserstoffelektrode) */
  E: number;
  /** Konzentrationen in mol/L */
  analyteOx: number;
  analyteRed: number;
  titrantOx: number;
  titrantRed: number;
  /** Titrationsgrad: zugegebene Elektronenaufnahme / Elektronenabgabe der ganzen Probe */
  degree: number;
}

/** Red-Konzentration u eines Paars aus k·u^r·r + u = C (Massenbilanz der Probe in Red-Einheiten). */
function solveAnalyteRed(k: number, r: number, C: number): number {
  if (C <= 0) return 0;
  if (r === 1) return C / (1 + k);
  if (r === 2) return (2 * C) / (1 + Math.sqrt(1 + 8 * k * C));
  return bisect((u) => r * k * u ** r + u - C, 0, C);
}

/** Red-Konzentration w eines Paars aus k·w^r + w/r = D (Massenbilanz der Maßlösung in Ox-Einheiten). */
function solveTitrantRed(k: number, r: number, D: number): number {
  if (D <= 0) return 0;
  if (r === 1) return D / (1 + k);
  if (r === 2) return (2 * D) / (0.5 + Math.sqrt(0.25 + 4 * k * D));
  return bisect((w) => k * w ** r + w / r - D, 0, r * D);
}

/** Nullstelle einer steigenden Funktion zwischen a und b. */
function bisect(f: (x: number) => number, a: number, b: number, n = 80): number {
  let lo = a;
  let hi = b;
  for (let i = 0; i < n; i++) {
    const m = (lo + hi) / 2;
    if (f(m) > 0) hi = m;
    else lo = m;
  }
  return (lo + hi) / 2;
}

/** Konzentrationen beider Paare bei gegebenem Potenzial E. */
function speciesAt(s: RedoxTitrationSetup, v: number, E: number, pre: number) {
  const slope = nernstSlope(s.T);
  const H = 10 ** -(s.pH ?? 0);
  const V = (s.vAnalyte + v) / 1000;
  const C = ((s.cAnalyte * s.vAnalyte) / 1000 / V) * (1 + pre);
  const D = (s.cTitrant * v) / 1000 / V;
  const a = s.analyte;
  const t = s.titrant;
  // [Ox] = k · [Red]^r mit k = 10^(z(E−E°)/s) / [H⁺]^h
  const kA = 10 ** ((a.z * (E - a.E0)) / slope - a.h * Math.log10(H));
  const kT = 10 ** ((t.z * (E - t.E0)) / slope - t.h * Math.log10(H));
  const aRed = solveAnalyteRed(kA, a.r, C);
  const aOx = (C - aRed) / a.r;
  const tRed = solveTitrantRed(kT, t.r, D);
  const tOx = D - tRed / t.r;
  return { aOx, aRed, tOx, tRed, C, D };
}

/** Volumen der Maßlösung am Äquivalenzpunkt in mL. */
export function redoxEquivalenceVolume(s: RedoxTitrationSetup): number {
  const electrons = ((s.cAnalyte * s.vAnalyte) / s.analyte.r) * s.analyte.z;
  return electrons / (s.titrant.z * s.cTitrant);
}

/** Zustand der Lösung nach Zugabe von `v` mL Maßlösung. */
export function redoxTitrationState(s: RedoxTitrationSetup, v: number): RedoxTitrationState {
  const pre = Math.min(0.5, Math.max(1e-9, s.preOxidized ?? 1e-3));
  const vEq = redoxEquivalenceVolume(s);
  // Elektronenbilanz (je Liter): z_A·([Ox_A] − vorher oxidiert) = z_T·[Red_T]/r_T
  const balance = (E: number) => {
    const sp = speciesAt(s, v, E, pre);
    const pre0 = ((pre / (1 + pre)) * sp.C) / s.analyte.r;
    return s.analyte.z * (sp.aOx - pre0) - (s.titrant.z * sp.tRed) / s.titrant.r;
  };
  const E = bisect(balance, -1.5, 3.5, 70);
  const sp = speciesAt(s, v, E, pre);
  return { v, E, analyteOx: sp.aOx, analyteRed: sp.aRed, titrantOx: sp.tOx, titrantRed: sp.tRed, degree: vEq > 0 ? v / vEq : 0 };
}

/** Potenzial E (V) nach Zugabe von `v` mL. */
export function redoxTitrationPotential(s: RedoxTitrationSetup, v: number): number {
  return redoxTitrationState(s, v).E;
}

/** Titrationskurve E(V) von 0 bis `maxML` in `steps` Schritten. */
export function redoxTitrationCurve(s: RedoxTitrationSetup, maxML: number, steps = 300): { v: number; E: number }[] {
  const out: { v: number; E: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const v = (maxML * i) / steps;
    out.push({ v, E: redoxTitrationPotential(s, v) });
  }
  return out;
}

/**
 * Potenzial am Äquivalenzpunkt nach der Schulformel (r = 1 bei beiden Paaren):
 * E = (z_A·E°_A + z_T·E°_T)/(z_A + z_T) − s·(h_A + h_T)/(z_A + z_T)·pH.
 * Für r ≠ 1 (Dichromat) fehlt das Konzentrationsglied; dann nur Näherung.
 */
export function redoxEquivalencePotential(s: Pick<RedoxTitrationSetup, 'analyte' | 'titrant' | 'pH' | 'T'>): number {
  const a = s.analyte;
  const t = s.titrant;
  const pH = s.pH ?? 0;
  return (a.z * a.E0 + t.z * t.E0) / (a.z + t.z) - (nernstSlope(s.T) * (a.h + t.h) * pH) / (a.z + t.z);
}

/**
 * Anteil der oxidierten Form eines Redoxindikators (Ox + z e⁻ ⇌ Red) beim Potenzial E.
 * Umschlagbereich etwa E° ± s/z.
 */
export function redoxIndicatorOxFraction(E: number, E0: number, z: number, T?: number): number {
  return 1 / (1 + 10 ** ((-z * (E - E0)) / nernstSlope(T)));
}

/** Volumen, bei dem das Potenzial erstmals `target` erreicht (Umschlag eines Indikators); null, wenn nie. */
export function redoxVolumeAtPotential(s: RedoxTitrationSetup, target: number, maxML: number): number | null {
  if (redoxTitrationPotential(s, maxML) < target) return null;
  if (redoxTitrationPotential(s, 0) >= target) return 0;
  return bisect((v) => redoxTitrationPotential(s, v) - target, 0, maxML, 50);
}
