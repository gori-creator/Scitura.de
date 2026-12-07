/**
 * Rechenlogik der radikalischen Substitution (ohne Zeichnen, getestet in
 * `tests/radikalische-substitution.test.ts`).
 *
 * - Teilgleichungen des Mechanismus (Start, Kette, Abbruch, falscher Weg B)
 * - Energetik der Kettenschritte aus Bindungsdissoziationsenthalpien und
 *   zum Vergleich über Bildungsenthalpien (Satz von Hess)
 * - Grenzwellenlängen λ = h·c·N_A / ΔH
 * - Regioselektivität nach den relativen Reaktivitäten je C–H-Bindung
 *   (Vollhardt/Schore, Kapitel 3) mit einem Temperaturmodell
 * - Mehrfachsubstitution im statistischen Modell (geschlossen und mit RK4)
 * - Konzentrations-Zeit-Verlauf der Kettenreaktion (Modellwerte, RK4)
 * - Aufgaben mit Lösungsweg
 */
/** Zweisprachiger Text. */
export type Localized = { de: string; en: string };
import {
  bondDissociationEnthalpy,
  checkBalance,
  GAS_CONSTANT,
  integrate,
  parseEquation,
  photonWavelengthNm,
  reactionEnergetics,
  rk4Step,
  type KineticStep,
} from '../../../sim-core/chem';

const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Halogene                                                            */
/* ------------------------------------------------------------------ */

export type Halogen = 'F' | 'Cl' | 'Br' | 'I';
export const HALOGENS: readonly Halogen[] = ['F', 'Cl', 'Br', 'I'];

export const HALOGEN_NAME: Record<Halogen, Localized> = {
  F: L('Fluor', 'fluorine'),
  Cl: L('Chlor', 'chlorine'),
  Br: L('Brom', 'bromine'),
  I: L('Iod', 'iodine'),
};

/** Halogenmethan-Name je Halogen. */
export const METHYL_HALIDE_NAME: Record<Halogen, Localized> = {
  F: L('Fluormethan', 'fluoromethane'),
  Cl: L('Chlormethan', 'chloromethane'),
  Br: L('Brommethan', 'bromomethane'),
  I: L('Iodmethan', 'iodomethane'),
};

/** Wie das Halogen mit Methan im Licht reagiert (qualitativ, Lehrbuchaussage). */
export type Reactivity = 'explosive' | 'fast' | 'slow' | 'none';

export function reactivity(x: Halogen): Reactivity {
  return x === 'F' ? 'explosive' : x === 'Cl' ? 'fast' : x === 'Br' ? 'slow' : 'none';
}

/* ------------------------------------------------------------------ */
/* Teilgleichungen                                                     */
/* ------------------------------------------------------------------ */

export type StepKind = 'start' | 'chain1' | 'chain2' | 'sum' | 'term1' | 'term2' | 'term3';
export const STEPS: readonly StepKind[] = ['start', 'chain1', 'chain2', 'sum', 'term1', 'term2', 'term3'];

/** Phase eines Schritts: Start, Kettenfortpflanzung, Summe, Abbruch. */
export function stepPhase(s: StepKind): 'start' | 'chain' | 'sum' | 'term' {
  return s === 'start' ? 'start' : s === 'chain1' || s === 'chain2' ? 'chain' : s === 'sum' ? 'sum' : 'term';
}

/**
 * Teilgleichung als Text für `parseEquation` (ASCII-Ziffern, Radikalpunkt „·“).
 * `path` 'b' ersetzt die Kettenschritte durch den falschen Weg B
 * (X· + CH₄ → CH₃X + H·, dann H· + X₂ → HX + X·).
 */
export function stepEquation(s: StepKind, x: Halogen, path: 'a' | 'b' = 'a'): string {
  if (path === 'b' && s === 'chain1') return `${x}· + CH4 -> CH3${x} + H·`;
  if (path === 'b' && s === 'chain2') return `H· + ${x}2 -> H${x} + ${x}·`;
  switch (s) {
    case 'start':
      return `${x}2 -> 2 ${x}·`;
    case 'chain1':
      return `${x}· + CH4 -> H${x} + CH3·`;
    case 'chain2':
      return `CH3· + ${x}2 -> CH3${x} + ${x}·`;
    case 'sum':
      return `CH4 + ${x}2 -> CH3${x} + H${x}`;
    case 'term1':
      return `${x}· + ${x}· -> ${x}2`;
    case 'term2':
      return `CH3· + CH3· -> C2H6`;
    case 'term3':
      return `CH3· + ${x}· -> CH3${x}`;
  }
}

/** Alle Gleichungen, die die Simulation zeigt (für den Bilanztest). */
export function allEquations(): string[] {
  const out: string[] = [];
  for (const x of HALOGENS) {
    for (const s of STEPS) {
      out.push(stepEquation(s, x, 'a'));
      if (s === 'chain1' || s === 'chain2') out.push(stepEquation(s, x, 'b'));
    }
    out.push(`${x}· + CH3${x} -> H${x} + CH2${x}·`, `CH2${x}· + ${x}2 -> CH2${x}2 + ${x}·`);
    out.push(`CH4 + 2 ${x}2 -> CH2${x}2 + 2 H${x}`, `CH4 + 3 ${x}2 -> CH${x}3 + 3 H${x}`, `CH4 + 4 ${x}2 -> C${x}4 + 4 H${x}`);
  }
  out.push('C3H8 + Cl2 -> C3H7Cl + HCl', 'C3H8 + Br2 -> C3H7Br + HBr', 'C4H10 + Cl2 -> C4H9Cl + HCl', 'C4H10 + Br2 -> C4H9Br + HBr');
  out.push('Cl· + C3H8 -> HCl + C3H7·', 'Br· + C4H10 -> HBr + C4H9·', 'C7H16 + Br2 -> C7H15Br + HBr');
  // Heterolyse zum Vergleich (Ionen statt Radikale)
  out.push('Cl2 -> Cl+ + Cl-');
  return out;
}

/** true, wenn Atome und Ladung stimmen. */
export function balanced(equation: string): boolean {
  return checkBalance(parseEquation(equation)).balanced;
}

/**
 * Bilanz der Summe aus zwei Teilgleichungen: alle Teilchen, die links und
 * rechts vorkommen, werden gekürzt. Ergebnis: übrig gebliebene Edukte und
 * Produkte (Formel → Koeffizient) und die gekürzten Teilchen.
 */
export function addEquations(a: string, b: string): { left: Record<string, number>; right: Record<string, number>; cancelled: string[] } {
  const left: Record<string, number> = {};
  const right: Record<string, number> = {};
  for (const e of [a, b]) {
    const eq = parseEquation(e);
    for (const t of eq.reactants) left[t.formula.source] = (left[t.formula.source] ?? 0) + t.coefficient;
    for (const t of eq.products) right[t.formula.source] = (right[t.formula.source] ?? 0) + t.coefficient;
  }
  const cancelled: string[] = [];
  for (const k of Object.keys(left)) {
    if (right[k] === undefined) continue;
    const m = Math.min(left[k]!, right[k]!);
    left[k]! -= m;
    right[k]! -= m;
    cancelled.push(k);
    if (left[k] === 0) delete left[k];
    if (right[k] === 0) delete right[k];
  }
  return { left, right, cancelled };
}

/* ------------------------------------------------------------------ */
/* Energetik                                                           */
/* ------------------------------------------------------------------ */

export interface ChainEnergetics {
  x: Halogen;
  /** Spaltung X–X (Startschritt), kJ/mol */
  start: number;
  /** Kettenschritt 1: X· + CH₄ → HX + CH₃· */
  step1: number;
  /** Kettenschritt 2: CH₃· + X₂ → CH₃X + X· */
  step2: number;
  /** Summe der Kettenschritte */
  sum: number;
  /** Summe über Bildungsenthalpien (Hess, Gasphase) */
  hess: number;
  /** Falscher Weg B, Schritt 1: X· + CH₄ → CH₃X + H· */
  wrong1: number;
  /** Falscher Weg B, Schritt 2: H· + X₂ → HX + X· */
  wrong2: number;
  /** Bindungsenthalpien, die verwendet werden */
  bonds: { ch: number; xx: number; hx: number; cx: number };
}

/** Energetik der Chlorierung (bzw. Halogenierung) von Methan aus Bindungsenthalpien. */
export function chainEnergetics(x: Halogen): ChainEnergetics {
  const ch = bondDissociationEnthalpy('CH3-H');
  const xx = bondDissociationEnthalpy(`${x}-${x}`);
  const hx = bondDissociationEnthalpy(`H-${x}`);
  const cx = bondDissociationEnthalpy(`CH3-${x}`);
  const step1 = ch - hx;
  const step2 = xx - cx;
  const hess = reactionEnergetics(parseEquation(`CH4(g) + ${x}2(g) -> CH3${x}(g) + H${x}(g)`)).dH;
  return {
    x,
    start: xx,
    step1,
    step2,
    sum: step1 + step2,
    hess,
    wrong1: ch - cx,
    wrong2: xx - hx,
    bonds: { ch, xx, hx, cx },
  };
}

/**
 * Modellwerte für die Aktivierungsenergie des ersten Kettenschritts
 * (X· + CH₄ → HX + CH₃·) in kJ/mol, gerundete Lehrbuchwerte
 * (Vollhardt/Schore, Kapitel 3: etwa 5, 16, 75 und 140 kJ/mol).
 * Für das Diagramm; Größenordnung, keine Messwerte.
 */
export const EA_STEP1: Record<Halogen, number> = { F: 5, Cl: 16, Br: 75, I: 140 };
/** Aktivierungsenergie des zweiten Kettenschritts (klein, Modellwert). */
export const EA_STEP2: Record<Halogen, number> = { F: 4, Cl: 8, Br: 8, I: 8 };

/**
 * Energiestufen der beiden Kettenschritte für das Diagramm: Edukte
 * (X· + CH₄ + X₂) = 0, Zwischenstufe (HX + CH₃· + X₂), Produkte (HX + CH₃X + X·).
 * Übergangszustände: Edukte + E_A (bzw. mindestens etwas über dem höheren Nachbarn).
 */
export function chainProfile(x: Halogen, path: 'a' | 'b' = 'a'): { energy: number; kind: 'state' | 'ts' }[] {
  const e = chainEnergetics(x);
  const mid = path === 'a' ? e.step1 : e.wrong1;
  const end = path === 'a' ? e.sum : e.wrong1 + e.wrong2;
  const ts1 = path === 'a' ? Math.max(EA_STEP1[x], mid + 4) : Math.max(0, mid) + 12;
  const ts2 = mid + Math.max(EA_STEP2[x], 4);
  return [
    { kind: 'state', energy: 0 },
    { kind: 'ts', energy: ts1 },
    { kind: 'state', energy: mid },
    { kind: 'ts', energy: ts2 },
    { kind: 'state', energy: end },
  ];
}

export interface BondLimit {
  id: string;
  bond: string;
  dH: number;
  nm: number;
}

/** Grenzwellenlängen der Bindungen, die bei der Chlorierung von Methan vorkommen. */
export function bondLimits(): BondLimit[] {
  const list: [string, string][] = [
    ['Cl-Cl', 'Cl–Cl'],
    ['Br-Br', 'Br–Br'],
    ['F-F', 'F–F'],
    ['I-I', 'I–I'],
    ['CH3-H', 'H_3C–H'],
    ['CH3-Cl', 'H_3C–Cl'],
    ['H-Cl', 'H–Cl'],
  ];
  return list.map(([id, bond]) => {
    const dH = bondDissociationEnthalpy(id);
    return { id, bond, dH, nm: photonWavelengthNm(dH) };
  });
}

/** Farbbereich einer Wellenlänge (für die Beschriftung). */
export function spectralRegion(nm: number): Localized {
  if (nm < 280) return L('UV-C', 'UV-C');
  if (nm < 315) return L('UV-B', 'UV-B');
  if (nm < 380) return L('UV-A', 'UV-A');
  if (nm < 450) return L('violett', 'violet');
  if (nm < 495) return L('blau', 'blue');
  if (nm < 570) return L('grün', 'green');
  if (nm < 590) return L('gelb', 'yellow');
  if (nm < 620) return L('orange', 'orange');
  if (nm < 750) return L('rot', 'red');
  return L('infrarot', 'infrared');
}

/** Kann Licht der Wellenlänge `nm` die Bindung mit ΔH (kJ/mol) spalten? */
export function canSplit(nm: number, dH: number): boolean {
  return nm <= photonWavelengthNm(dH);
}

/* ------------------------------------------------------------------ */
/* Regioselektivität                                                   */
/* ------------------------------------------------------------------ */

export type Alkane = 'methane' | 'ethane' | 'propane' | 'isobutane';
export const ALKANES: readonly Alkane[] = ['methane', 'ethane', 'propane', 'isobutane'];

export const ALKANE_NAME: Record<Alkane, Localized> = {
  methane: L('Methan', 'methane'),
  ethane: L('Ethan', 'ethane'),
  propane: L('Propan', 'propane'),
  isobutane: L('2-Methylpropan', '2-methylpropane'),
};

export type HType = 'prim' | 'sec' | 'tert';
export const H_TYPES: readonly HType[] = ['prim', 'sec', 'tert'];

/** Zahl der primären, sekundären und tertiären H-Atome. Methan zählt als primär (Methyl). */
export const H_COUNT: Record<Alkane, Record<HType, number>> = {
  methane: { prim: 4, sec: 0, tert: 0 },
  ethane: { prim: 6, sec: 0, tert: 0 },
  propane: { prim: 6, sec: 2, tert: 0 },
  isobutane: { prim: 9, sec: 0, tert: 1 },
};

/** Monohalogenprodukt je Art des ersetzten H-Atoms. */
export function productName(alkane: Alkane, h: HType, x: Halogen): Localized {
  const de = { F: 'Fluor', Cl: 'Chlor', Br: 'Brom', I: 'Iod' }[x];
  const en = { F: 'fluoro', Cl: 'chloro', Br: 'bromo', I: 'iodo' }[x];
  if (alkane === 'methane') return METHYL_HALIDE_NAME[x];
  if (alkane === 'ethane') return L(`${de}ethan`, `${en}ethane`);
  if (alkane === 'propane') return h === 'sec' ? L(`2-${de}propan`, `2-${en}propane`) : L(`1-${de}propan`, `1-${en}propane`);
  return h === 'tert' ? L(`2-${de}-2-methylpropan`, `2-${en}-2-methylpropane`) : L(`1-${de}-2-methylpropan`, `1-${en}-2-methylpropane`);
}

/**
 * Relative Reaktivität je C–H-Bindung (primär : sekundär : tertiär) nach
 * K. P. C. Vollhardt, N. E. Schore, Organische Chemie, Kapitel 3:
 * F 1 : 1,2 : 1,4 (25 °C), Cl 1 : 4 : 5 (25 °C), Br 1 : 80 : 1700 (150 °C).
 * Iod reagiert nicht (erster Kettenschritt zu stark endotherm).
 */
export const RELATIVE_REACTIVITY: Record<Exclude<Halogen, 'I'>, { prim: number; sec: number; tert: number; T: number }> = {
  F: { prim: 1, sec: 1.2, tert: 1.4, T: 298.15 },
  Cl: { prim: 1, sec: 4, tert: 5, T: 298.15 },
  Br: { prim: 1, sec: 80, tert: 1700, T: 423.15 },
};

/**
 * Relative Reaktivität bei der Temperatur T (in K). Modell: gleiche
 * Stoßfaktoren, nur die Aktivierungsenergien unterscheiden sich; dann ist
 * r(T) = r(T₀)^(T₀/T). Höhere Temperatur → weniger selektiv.
 */
export function reactivityAt(x: Exclude<Halogen, 'I'>, T?: number): Record<HType, number> {
  const r = RELATIVE_REACTIVITY[x];
  const f = T === undefined ? 1 : r.T / T;
  return { prim: 1, sec: r.sec ** f, tert: r.tert ** f };
}

/** Unterschied der Aktivierungsenergien (primär − andere) in kJ/mol aus dem Reaktivitätsverhältnis bei T₀. */
export function activationGap(x: Exclude<Halogen, 'I'>, h: 'sec' | 'tert'): number {
  const r = RELATIVE_REACTIVITY[x];
  return (GAS_CONSTANT * r.T * Math.log(r[h])) / 1000;
}

export interface Share {
  h: HType;
  /** Zahl der H-Atome dieser Art */
  n: number;
  /** relative Reaktivität je H */
  r: number;
  /** n · r */
  weight: number;
  /** Anteil am Produktgemisch (0…1) */
  share: number;
  /** statistischer Anteil (nur Zahl der H-Atome) */
  statistical: number;
}

/** Produktverteilung der Monohalogenierung (nur Arten mit H-Atomen). Iod: leer. */
export function productShares(alkane: Alkane, x: Halogen, T?: number): Share[] {
  if (x === 'I') return [];
  const r = reactivityAt(x, T);
  const counts = H_COUNT[alkane];
  const rows = H_TYPES.filter((h) => counts[h] > 0).map((h) => ({ h, n: counts[h], r: r[h], weight: counts[h] * r[h] }));
  const total = rows.reduce((s, row) => s + row.weight, 0);
  const totalH = rows.reduce((s, row) => s + row.n, 0);
  return rows.map((row) => ({ ...row, share: row.weight / total, statistical: row.n / totalH }));
}

/** Bindungsdissoziationsenthalpie der C–H-Bindung je Art (Radikalstabilität). */
export function chBond(h: HType | 'methyl'): number {
  return bondDissociationEnthalpy(h === 'methyl' ? 'CH3-H' : h === 'prim' ? 'nC3H7-H' : h === 'sec' ? 'iC3H7-H' : 'tC4H9-H');
}

/** Stabilisierung eines Alkylradikals gegenüber dem Methylradikal (kJ/mol, positiv = stabiler). */
export function radicalStabilization(h: HType): number {
  return chBond('methyl') - chBond(h);
}

/* ------------------------------------------------------------------ */
/* Mehrfachsubstitution                                                */
/* ------------------------------------------------------------------ */

/** Chlormethane CH₄, CH₃Cl, CH₂Cl₂, CHCl₃, CCl₄ (Index = Zahl der Cl-Atome). */
export const CHLOROMETHANES = ['CH4', 'CH3Cl', 'CH2Cl2', 'CHCl3', 'CCl4'] as const;

export const CHLOROMETHANE_NAME: readonly Localized[] = [
  L('Methan', 'methane'),
  L('Chlormethan', 'chloromethane'),
  L('Dichlormethan', 'dichloromethane'),
  L('Trichlormethan', 'trichloromethane'),
  L('Tetrachlormethan', 'tetrachloromethane'),
];

/** Siedetemperaturen in °C (CRC Handbook): Trennung durch Destillation. */
export const BOILING_POINT_C: readonly number[] = [-161.5, -24.1, 39.6, 61.2, 76.7];

function binomial(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}

/**
 * Statistisches Modell (jedes H-Atom gleich reaktiv, Cl· als gemeinsamer
 * Partner): Jedes der vier H-Atome ist mit der Wahrscheinlichkeit p ersetzt,
 * die Verteilung ist binomial. Verbrauchtes Chlor je Methan: 4p.
 *
 * `ratio` = n(Cl₂) : n(CH₄), `conversion` = umgesetzter Anteil des Chlors (0…1).
 * Ergebnis: Stoffmengenanteile CH₄ … CCl₄, bezogen auf das eingesetzte Methan.
 */
export function substitutionDistribution(ratio: number, conversion: number): number[] {
  const used = Math.max(0, Math.min(1, conversion)) * Math.max(0, ratio);
  const p = Math.min(1, used / 4);
  return [0, 1, 2, 3, 4].map((k) => binomial(4, k) * p ** k * (1 - p) ** (4 - k));
}

/** Anteil der einzelnen Chlorprodukte an allen Chlorprodukten (ohne Methan). */
export function productFractions(dist: readonly number[]): number[] {
  const sum = dist.slice(1).reduce((s, v) => s + v, 0);
  return dist.slice(1).map((v) => (sum > 0 ? v / sum : 0));
}

/**
 * Dieselbe Verteilung numerisch mit dem Kern-Integrator (RK4): Folgereaktionen
 * CH₄₋ₖClₖ + Cl· → …, Geschwindigkeit ∝ Zahl der H-Atome. Die Zeit ist eine
 * reduzierte Zeit τ (Cl· konstant). Dient als Probe für die geschlossene Formel.
 */
export function substitutionByIntegration(ratio: number, conversion: number, points = 400): number[] {
  const steps: KineticStep[] = [0, 1, 2, 3].map((k) => ({ reactants: { [k]: 1 }, products: { [k + 1]: 1 }, k: 4 - k }));
  const target = Math.min(1, Math.max(0, conversion) * Math.max(0, ratio) / 4);
  if (target <= 0) return [1, 0, 0, 0, 0];
  if (target >= 1) return [0, 0, 0, 0, 1];
  // p = 1 − e^(−τ) → τ = −ln(1 − p)
  const tau = -Math.log(1 - target);
  const run = integrate(steps, [1, 0, 0, 0, 0], tau, points, 4);
  return run[run.length - 1]!.c;
}

/** Mittlere Zahl der Cl-Atome je Kohlenstoff (Massenbilanz: = 4p). */
export function chlorinePerCarbon(dist: readonly number[]): number {
  return dist.reduce((s, v, k) => s + v * k, 0);
}

/* ------------------------------------------------------------------ */
/* Kettenreaktion: Konzentrations-Zeit-Verlauf (Modellwerte)          */
/* ------------------------------------------------------------------ */

/** Arten im Kinetik-Modell. */
export const KIN = { CH4: 0, X2: 1, X: 2, CH3: 3, HX: 4, CH3X: 5, C2H6: 6, CH2X: 7, CH2X2: 8 } as const;
export const KIN_COUNT = 9;

/**
 * Modell-Geschwindigkeitskonstanten (Einheiten: Konzentrationen relativ zur
 * Anfangskonzentration Methan, Zeit in s). Nur die Verhältnisse sind
 * sinnvoll: Kette viel schneller als Start, Abbruch zwischen Radikalen schnell.
 */
export interface ChainRates {
  /** Lichtstart je Lichtstärke 1 (s⁻¹) */
  kLight: number;
  /** Start ohne Licht (thermisch), s⁻¹ */
  kDark: number;
  /** Kettenschritt 1 */
  k1: number;
  /** Kettenschritt 2 */
  k2: number;
  /** Abbruch */
  kt: number;
}

export function chainRates(x: Halogen): ChainRates {
  // Kettenschritt 1 relativ zu Chlor; Fluor startet auch im Dunkeln (F–F schwach, Gemisch explodiert)
  const base = { kLight: 0.004, kDark: 0, k1: 60, k2: 600, kt: 400 };
  if (x === 'F') return { ...base, kDark: 0.02, k1: 1500, k2: 3000 };
  if (x === 'Br') return { ...base, kLight: 0.006, k1: 1 };
  if (x === 'I') return { ...base, kLight: 0.008, k1: 0 };
  return base;
}

export function chainSteps(x: Halogen, light: number, multi = true): KineticStep[] {
  const r = chainRates(x);
  const { CH4, X2, X, CH3, HX, CH3X, C2H6, CH2X, CH2X2 } = KIN;
  const steps: KineticStep[] = [
    { reactants: { [X2]: 1 }, products: { [X]: 2 }, k: r.kLight * light + r.kDark },
    { reactants: { [X]: 1, [CH4]: 1 }, products: { [HX]: 1, [CH3]: 1 }, k: r.k1 },
    { reactants: { [CH3]: 1, [X2]: 1 }, products: { [CH3X]: 1, [X]: 1 }, k: r.k2 },
    { reactants: { [X]: 2 }, products: { [X2]: 1 }, k: r.kt },
    { reactants: { [CH3]: 2 }, products: { [C2H6]: 1 }, k: r.kt },
    { reactants: { [CH3]: 1, [X]: 1 }, products: { [CH3X]: 1 }, k: r.kt * 2 },
  ];
  if (multi) {
    steps.push(
      { reactants: { [X]: 1, [CH3X]: 1 }, products: { [HX]: 1, [CH2X]: 1 }, k: (r.k1 * 3) / 4 },
      { reactants: { [CH2X]: 1, [X2]: 1 }, products: { [CH2X2]: 1, [X]: 1 }, k: r.k2 },
      { reactants: { [CH2X]: 1, [X]: 1 }, products: { [CH2X2]: 1 }, k: r.kt * 2 },
    );
  }
  return steps;
}

/** Index des Startschritts und der beiden Kettenschritte in `chainSteps`. */
export const STEP_INDEX = { start: 0, chain1: 1, chain2: 2 } as const;

/** Lichtprogramm: Lichtstärke (0…1) als Funktion der Zeit. */
export type LightProgram = 'on' | 'off' | 'flash';

export function lightAt(program: LightProgram, t: number, intensity = 1, flash = 2): number {
  if (program === 'off') return 0;
  if (program === 'flash') return t < flash ? intensity : 0;
  return intensity;
}

export interface ChainState {
  t: number;
  c: number[];
  /** gezählte Startschritte (Stoffmenge gespaltener X₂) */
  starts: number;
  /** gezählte Kettenschritte 1 */
  chain: number;
}

export function chainInitial(ratio: number): ChainState {
  const c = new Array<number>(KIN_COUNT).fill(0);
  c[KIN.CH4] = 1;
  c[KIN.X2] = ratio;
  return { t: 0, c, starts: 0, chain: 0 };
}

/** Kleiner Zeitschritt für die steife Kette (RK4 bleibt bei k2·[X₂]·dt < 2 stabil). */
export const CHAIN_DT = 0.0015;

/**
 * Rechnet den Zustand um `duration` Sekunden weiter. Die Schrittweite ist
 * höchstens `CHAIN_DT` und wird kleiner, wenn die Kette schnell ist
 * (RK4 bleibt stabil, solange k·c·dt unter etwa 2,8 liegt); reproduzierbar.
 */
export function chainAdvance(s: ChainState, x: Halogen, light: (t: number) => number, duration: number, multi = true): ChainState {
  let { t, c, starts, chain } = s;
  const r = chainRates(x);
  const end = t + duration;
  let guard = 0;
  while (t < end - 1e-12 && guard++ < 200000) {
    const stiff = r.k1 * c[KIN.CH4]! + r.k2 * c[KIN.X2]! + r.kt * 4 * (c[KIN.X]! + c[KIN.CH3]! + c[KIN.CH2X]!) + r.k1 * c[KIN.CH3X]!;
    const dt = Math.min(end - t, CHAIN_DT, 1.2 / Math.max(stiff, 1e-9));
    const steps = chainSteps(x, light(t), multi);
    // Zähler: Raten am Anfang des Schritts (für kleine dt genau genug)
    const r0 = steps[STEP_INDEX.start]!.k * c[KIN.X2]!;
    const r1 = steps[STEP_INDEX.chain1]!.k * c[KIN.X]! * c[KIN.CH4]!;
    c = rk4Step(steps, c, dt);
    starts += r0 * dt;
    chain += r1 * dt;
    t += dt;
  }
  return { t, c, starts, chain };
}

/** Ganzer Verlauf bis tEnd mit `points` Stützstellen. */
export function chainRun(x: Halogen, ratio: number, program: LightProgram, tEnd: number, points = 120, intensity = 1): ChainState[] {
  let s = chainInitial(ratio);
  const out = [s];
  for (let i = 1; i <= points; i++) {
    s = chainAdvance(s, x, (t) => lightAt(program, t, intensity), tEnd / points);
    out.push(s);
  }
  return out;
}

/** Kettenlänge: Kettenschritte je Startschritt (gespaltenes X₂ liefert zwei Radikale). */
export function chainLength(s: ChainState): number {
  return s.starts > 0 ? s.chain / (2 * s.starts) : 0;
}

/** Summe aller C-haltigen Stoffmengen (Methan-Kohlenstoff, Erhaltung). */
export function carbonTotal(c: readonly number[]): number {
  return c[KIN.CH4]! + c[KIN.CH3]! + c[KIN.CH3X]! + 2 * c[KIN.C2H6]! + c[KIN.CH2X]! + c[KIN.CH2X2]!;
}

/** Summe aller Halogenatome. */
export function halogenTotal(c: readonly number[]): number {
  return 2 * c[KIN.X2]! + c[KIN.X]! + c[KIN.HX]! + c[KIN.CH3X]! + c[KIN.CH2X]! + 2 * c[KIN.CH2X2]!;
}

/* ------------------------------------------------------------------ */
/* Schulversuch: Heptan + Brom                                         */
/* ------------------------------------------------------------------ */

/**
 * Bromgehalt im Reagenzglas (Anteil 0…1) nach t Sekunden bei Licht (Modell:
 * Abnahme erster Ordnung, Halbwertszeit `half` bei voller Lichtstärke).
 * Im Dunkeln bleibt die Farbe.
 */
export function bromineLeft(t: number, light: number, half = 40): number {
  if (light <= 0) return 1;
  return Math.exp((-Math.LN2 * light * t) / half);
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export const TASK_COUNT = 14;

export interface RsTask {
  /** 1…14 (Art der Aufgabe) */
  kind: number;
  level: 'basic' | 'advanced';
  question: Localized;
  /** Auswahlantworten (Nummer eingeben bzw. antippen) */
  options?: Localized[];
  /** Index der richtigen Option */
  correct?: number;
  /** Rechenwert und Toleranz */
  value?: number;
  tolerance?: number;
  unit?: string;
  solution: Localized;
}

function rng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

/** Optionen mischen; liefert die neue Position der richtigen Antwort. */
function shuffled(options: Localized[], correct: number, rand: () => number): { options: Localized[]; correct: number } {
  const order = options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return { options: order.map((i) => options[i]!), correct: order.indexOf(correct) };
}

const f1 = (v: number, lang: 'de' | 'en') => {
  const s = (Math.round(v * 10) / 10).toFixed(1);
  const t = lang === 'de' ? s.replace('.', ',') : s;
  return t.replace('-', '−');
};
const signed = (v: number, lang: 'de' | 'en') => (v > 0 ? '+' : '') + f1(v, lang);
const both = (fn: (lang: 'de' | 'en') => string): Localized => ({ de: fn('de'), en: fn('en') });

/** Aufgabe Nr. n (1, 2, …): Art = (n − 1) mod 14 + 1, Zahlen und Reihenfolge aus n. */
export function makeTask(n: number): RsTask {
  const kind = ((Math.max(1, Math.round(n)) - 1) % TASK_COUNT) + 1;
  const rand = rng(n * 7 + kind);
  const level = kind <= 6 ? 'basic' : 'advanced';
  const pick = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)]!;
  const choice = (question: Localized, options: Localized[], correct: number, solution: Localized): RsTask => ({ kind, level, question, solution, ...shuffled(options, correct, rand) });
  switch (kind) {
    case 1: {
      const which = pick(['start', 'chain', 'term'] as const);
      const eq = which === 'start' ? 'Cl₂ → 2 Cl·' : which === 'chain' ? pick(['Cl· + CH₄ → HCl + CH₃·', 'CH₃· + Cl₂ → CH₃Cl + Cl·']) : pick(['CH₃· + CH₃· → C₂H₆', 'Cl· + Cl· → Cl₂', 'CH₃· + Cl· → CH₃Cl']);
      return choice(
        L(`Zu welcher Phase gehört der Schritt ${eq}?`, `Which phase does the step ${eq} belong to?`),
        [L('Startreaktion', 'initiation'), L('Kettenfortpflanzung', 'propagation'), L('Kettenabbruch', 'termination')],
        which === 'start' ? 0 : which === 'chain' ? 1 : 2,
        which === 'start'
          ? L('Start: Aus einem Molekül ohne Radikal entstehen zwei Radikale (Homolyse durch Licht).', 'Initiation: a molecule without radicals gives two radicals (homolysis by light).')
          : which === 'chain'
            ? L('Kette: Ein Radikal reagiert, und es entsteht wieder ein Radikal. Die Zahl der Radikale bleibt gleich.', 'Propagation: a radical reacts and a new radical is formed. The number of radicals stays the same.')
            : L('Abbruch: Zwei Radikale verbinden sich, ihre Einzelelektronen bilden eine Bindung. Danach ist kein Radikal mehr übrig.', 'Termination: two radicals combine, their single electrons form a bond. No radical is left.'),
      );
    }
    case 2:
      return choice(
        L('Wie zeichnet man die Homolyse von Cl₂ richtig?', 'How do you draw the homolysis of Cl₂ correctly?'),
        [
          L('Zwei Halbpfeile: je einer von der Bindung zu jedem Cl-Atom', 'Two half-headed arrows: one from the bond to each Cl atom'),
          L('Ein voller Pfeil von der Bindung zu einem Cl-Atom', 'One full arrow from the bond to one Cl atom'),
          L('Ein Halbpfeil von einem Cl-Atom zum anderen', 'One half-headed arrow from one Cl atom to the other'),
          L('Gar kein Pfeil, nur ein Reaktionspfeil', 'No curved arrow, only a reaction arrow'),
        ],
        0,
        L(
          'Bei der Homolyse geht je ein Elektron des Bindungspaars an jedes Atom. Ein Elektron = Halbpfeil, also zwei Halbpfeile. Ein voller Pfeil stünde für ein Elektronenpaar (Heterolyse zu Cl⁺ und Cl⁻).',
          'In homolysis each atom gets one electron of the bonding pair. One electron = half-headed arrow, so two of them. A full arrow would mean an electron pair (heterolysis to Cl⁺ and Cl⁻).',
        ),
      );
    case 3:
      return choice(
        L('Die Lampe geht nach kurzer Zeit aus. Was passiert?', 'The lamp goes off after a short time. What happens?'),
        [
          L('Die Reaktion läuft noch kurz weiter und kommt dann zum Stillstand', 'The reaction continues briefly and then stops'),
          L('Die Reaktion stoppt im selben Augenblick', 'The reaction stops at the same instant'),
          L('Die Reaktion läuft unverändert weiter, bis alles verbraucht ist', 'The reaction continues unchanged until everything is used up'),
          L('Die Produkte zerfallen wieder', 'The products decompose again'),
        ],
        0,
        L(
          'Die vorhandenen Radikale führen die Kette weiter, bis sie durch Abbruchreaktionen verschwinden. Ohne Licht entstehen keine neuen Radikale – nach Bruchteilen einer Sekunde steht die Reaktion.',
          'The radicals present continue the chain until they are removed by termination. Without light no new radicals form – after a fraction of a second the reaction stops.',
        ),
      );
    case 4:
      return choice(
        L('Addiere die beiden Kettenschritte. Welche Summengleichung ergibt sich?', 'Add the two propagation steps. Which overall equation results?'),
        [L('CH₄ + Cl₂ → CH₃Cl + HCl', 'CH₄ + Cl₂ → CH₃Cl + HCl'), L('CH₄ + Cl· → CH₃Cl + H·', 'CH₄ + Cl· → CH₃Cl + H·'), L('CH₄ + 2 Cl· → CH₃Cl + HCl', 'CH₄ + 2 Cl· → CH₃Cl + HCl'), L('Cl₂ → 2 Cl·', 'Cl₂ → 2 Cl·')],
        0,
        L(
          'Cl· + CH₄ → HCl + CH₃· und CH₃· + Cl₂ → CH₃Cl + Cl·. Cl· und CH₃· stehen links und rechts – sie kürzen sich heraus. Übrig bleibt CH₄ + Cl₂ → CH₃Cl + HCl.',
          'Cl· + CH₄ → HCl + CH₃· and CH₃· + Cl₂ → CH₃Cl + Cl·. Cl· and CH₃· appear on both sides – they cancel. What remains is CH₄ + Cl₂ → CH₃Cl + HCl.',
        ),
      );
    case 5:
      return choice(
        L('Welche Nebenprodukte findet man bei der Chlorierung von Methan?', 'Which by-products are found in the chlorination of methane?'),
        [
          L('CH₂Cl₂, CHCl₃, CCl₄ und etwas Ethan', 'CH₂Cl₂, CHCl₃, CCl₄ and some ethane'),
          L('Nur Wasserstoff H₂', 'Only hydrogen H₂'),
          L('Keine – es entsteht nur CH₃Cl und HCl', 'None – only CH₃Cl and HCl form'),
          L('Chlorid-Ionen und Methyl-Kationen', 'Chloride ions and methyl cations'),
        ],
        0,
        L(
          'Cl· greift auch das schon gebildete CH₃Cl an (Mehrfachsubstitution bis CCl₄). Beim Abbruch CH₃· + CH₃· entsteht Ethan.',
          'Cl· also attacks the CH₃Cl already formed (multiple substitution up to CCl₄). The termination CH₃· + CH₃· gives ethane.',
        ),
      );
    case 6:
      return choice(
        L('Über dem belichteten Gemisch Heptan + Brom färbt sich feuchtes Indikatorpapier rot. Warum?', 'Above the irradiated mixture of heptane + bromine, moist indicator paper turns red. Why?'),
        [
          L('Es entsteht Bromwasserstoff, der mit Wasser saure Lösung bildet', 'Hydrogen bromide forms, which gives an acidic solution with water'),
          L('Brom-Dampf färbt das Papier rot', 'Bromine vapour stains the paper red'),
          L('Heptan ist eine Säure', 'Heptane is an acid'),
          L('Das Licht färbt das Papier', 'The light colours the paper'),
        ],
        0,
        L(
          'Bei jeder Substitution entsteht HBr. Das Gas löst sich im Wasser des Papiers: HBr + H₂O → H₃O⁺ + Br⁻. Die Lösung ist sauer, der Indikator wird rot.',
          'Each substitution forms HBr. The gas dissolves in the water of the paper: HBr + H₂O → H₃O⁺ + Br⁻. The solution is acidic, the indicator turns red.',
        ),
      );
    case 7: {
      const x = pick(['Cl', 'Br'] as const);
      const step = pick([1, 2] as const);
      const e = chainEnergetics(x);
      const v = step === 1 ? e.step1 : e.step2;
      const q =
        step === 1
          ? L(`Berechne Δ_{r}H für ${x}· + CH₄ → H${x} + CH₃· aus Bindungsenthalpien (H₃C–H ${f1(e.bonds.ch, 'de')}; H–${x} ${f1(e.bonds.hx, 'de')} kJ/mol).`, `Calculate Δ_{r}H for ${x}· + CH₄ → H${x} + CH₃· from bond enthalpies (H₃C–H ${f1(e.bonds.ch, 'en')}; H–${x} ${f1(e.bonds.hx, 'en')} kJ/mol).`)
          : L(`Berechne Δ_{r}H für CH₃· + ${x}₂ → CH₃${x} + ${x}· aus Bindungsenthalpien (${x}–${x} ${f1(e.bonds.xx, 'de')}; H₃C–${x} ${f1(e.bonds.cx, 'de')} kJ/mol).`, `Calculate Δ_{r}H for CH₃· + ${x}₂ → CH₃${x} + ${x}· from bond enthalpies (${x}–${x} ${f1(e.bonds.xx, 'en')}; H₃C–${x} ${f1(e.bonds.cx, 'en')} kJ/mol).`);
      const sol = both((lang) =>
        step === 1
          ? `${lang === 'de' ? 'Gespalten' : 'Broken'}: H₃C–H (+${f1(e.bonds.ch, lang)}), ${lang === 'de' ? 'gebildet' : 'formed'}: H–${x} (−${f1(e.bonds.hx, lang)}). Δ_{r}H = ${signed(v, lang)} kJ/mol.`
          : `${lang === 'de' ? 'Gespalten' : 'Broken'}: ${x}–${x} (+${f1(e.bonds.xx, lang)}), ${lang === 'de' ? 'gebildet' : 'formed'}: H₃C–${x} (−${f1(e.bonds.cx, lang)}). Δ_{r}H = ${signed(v, lang)} kJ/mol.`,
      );
      return { kind, level, question: q, value: v, tolerance: 1, unit: 'kJ/mol', solution: sol };
    }
    case 8:
      return choice(
        L('Warum reagiert Brom mit Methan viel langsamer als Chlor?', 'Why does bromine react with methane much more slowly than chlorine?'),
        [
          L('Der erste Kettenschritt ist bei Brom stark endotherm (+73 kJ/mol), die Aktivierungsenergie ist hoch', 'The first propagation step is strongly endothermic for bromine (+73 kJ/mol), the activation energy is high'),
          L('Die Br–Br-Bindung ist stärker als die Cl–Cl-Bindung', 'The Br–Br bond is stronger than the Cl–Cl bond'),
          L('Brom-Radikale sind geladen', 'Bromine radicals are charged'),
          L('Die Gesamtreaktion ist bei Brom endotherm', 'The overall reaction is endothermic for bromine'),
        ],
        0,
        L(
          'H–Br (366 kJ/mol) ist schwächer als H₃C–H (439 kJ/mol): Br· + CH₄ → HBr + CH₃· kostet 73 kJ/mol. Die Aktivierungsenergie ist mindestens so groß, deshalb sind nur wenige Stöße erfolgreich. Insgesamt ist auch die Bromierung exotherm (−28 kJ/mol), und Br–Br ist schwächer als Cl–Cl.',
          'H–Br (366 kJ/mol) is weaker than H₃C–H (439 kJ/mol): Br· + CH₄ → HBr + CH₃· costs 73 kJ/mol. The activation energy is at least that large, so few collisions succeed. Overall the bromination is still exothermic (−28 kJ/mol), and Br–Br is weaker than Cl–Cl.',
        ),
      );
    case 9: {
      const s = productShares('propane', 'Cl')[1]!;
      return {
        kind,
        level,
        question: L(
          'Propan wird bei 25 °C chloriert. Schätze den Anteil von 2-Chlorpropan in Prozent (relative Reaktivität primär : sekundär = 1 : 4).',
          'Propane is chlorinated at 25 °C. Estimate the share of 2-chloropropane in percent (relative reactivity primary : secondary = 1 : 4).',
        ),
        value: s.share * 100,
        tolerance: 3,
        unit: '%',
        solution: both((lang) =>
          lang === 'de'
            ? `6 primäre H · 1 = 6; 2 sekundäre H · 4 = 8. Anteil 2-Chlorpropan = 8 : 14 = ${f1(s.share * 100, lang)} %. Statistisch (nur Anzahl) wären es 25 %.`
            : `6 primary H · 1 = 6; 2 secondary H · 4 = 8. Share of 2-chloropropane = 8 / 14 = ${f1(s.share * 100, lang)} %. Statistically (count only) it would be 25 %.`,
        ),
      };
    }
    case 10: {
      const alk = pick(['propane', 'isobutane'] as const);
      const s = productShares(alk, 'Br');
      const main = s[s.length - 1]!;
      const name = productName(alk, main.h, 'Br');
      return {
        kind,
        level,
        question: L(
          `${ALKANE_NAME[alk].de} wird bei 150 °C bromiert. Berechne den Anteil von ${name.de} in Prozent (primär : sekundär : tertiär = 1 : 80 : 1700).`,
          `${cap(ALKANE_NAME[alk].en)} is brominated at 150 °C. Calculate the share of ${name.en} in percent (primary : secondary : tertiary = 1 : 80 : 1700).`,
        ),
        value: main.share * 100,
        tolerance: 0.6,
        unit: '%',
        solution: both((lang) => {
          const terms = s.map((r) => `${r.n} · ${r.r}`).join(' + ');
          return lang === 'de'
            ? `Gewichte: ${terms} = ${s.map((r) => r.weight).join(' + ')}. Anteil = ${main.weight} : ${s.reduce((a, r) => a + r.weight, 0)} = ${f1(main.share * 100, lang)} %. Brom ist sehr selektiv.`
            : `Weights: ${terms} = ${s.map((r) => r.weight).join(' + ')}. Share = ${main.weight} / ${s.reduce((a, r) => a + r.weight, 0)} = ${f1(main.share * 100, lang)} %. Bromine is very selective.`;
        }),
      };
    }
    case 11:
      return choice(
        L('Wie erhält man bei der Chlorierung von Methan vor allem Chlormethan?', 'How do you obtain mainly chloromethane when chlorinating methane?'),
        [
          L('Methan im großen Überschuss einsetzen', 'Use a large excess of methane'),
          L('Chlor im großen Überschuss einsetzen', 'Use a large excess of chlorine'),
          L('Ohne Licht arbeiten', 'Work without light'),
          L('Mehr Licht verwenden', 'Use more light'),
        ],
        0,
        L(
          'Cl· trifft dann fast immer auf CH₄ und kaum auf schon gebildetes CH₃Cl. Bei Chlor-Überschuss wird dagegen weiter substituiert, bis CCl₄ entsteht.',
          'Cl· then almost always meets CH₄ and rarely CH₃Cl already formed. With excess chlorine substitution continues until CCl₄ forms.',
        ),
      );
    case 12:
      return choice(
        L('Warum ist ein tertiäres Alkylradikal stabiler als ein primäres?', 'Why is a tertiary alkyl radical more stable than a primary one?'),
        [
          L('Die C–H-Bindung am tertiären C ist schwächer (404 statt 423 kJ/mol); Alkylgruppen stabilisieren das Einzelelektron', 'The C–H bond at the tertiary C is weaker (404 instead of 423 kJ/mol); alkyl groups stabilise the single electron'),
          L('Tertiäre Radikale haben zwei Einzelelektronen', 'Tertiary radicals have two single electrons'),
          L('Tertiäre Radikale sind negativ geladen', 'Tertiary radicals are negatively charged'),
          L('Es gibt mehr tertiäre H-Atome als primäre', 'There are more tertiary H atoms than primary ones'),
        ],
        0,
        L(
          'Je weniger Energie man braucht, um das H-Atom abzuspalten, desto stabiler ist das Radikal: H₃C–H 439, primär 423, sekundär 413, tertiär 404 kJ/mol. Die benachbarten C–C- und C–H-Bindungen geben dem Einzelelektron etwas Elektronendichte ab (Hyperkonjugation).',
          'The less energy needed to remove the H atom, the more stable the radical: H₃C–H 439, primary 423, secondary 413, tertiary 404 kJ/mol. Neighbouring C–C and C–H bonds donate some electron density to the single electron (hyperconjugation).',
        ),
      );
    case 13: {
      const e = chainEnergetics('Cl');
      return {
        kind,
        level,
        question: L(
          'Weg B wäre Cl· + CH₄ → CH₃Cl + H·. Berechne Δ_{r}H (H₃C–H 439,3; H₃C–Cl 350,2 kJ/mol).',
          'Path B would be Cl· + CH₄ → CH₃Cl + H·. Calculate Δ_{r}H (H₃C–H 439.3; H₃C–Cl 350.2 kJ/mol).',
        ),
        value: e.wrong1,
        tolerance: 1,
        unit: 'kJ/mol',
        solution: both((lang) =>
          lang === 'de'
            ? `Δ_{r}H = 439,3 − 350,2 = ${signed(e.wrong1, lang)} kJ/mol. Weg A (HCl + CH₃·) kostet nur ${signed(e.step1, lang)} kJ/mol – deshalb läuft die Reaktion über Weg A.`
            : `Δ_{r}H = 439.3 − 350.2 = ${signed(e.wrong1, lang)} kJ/mol. Path A (HCl + CH₃·) costs only ${signed(e.step1, lang)} kJ/mol – so the reaction goes via path A.`,
        ),
      };
    }
    default: {
      const x = pick(['Cl', 'Br'] as const);
      const dH = bondDissociationEnthalpy(`${x}-${x}`);
      const nm = photonWavelengthNm(dH);
      return {
        kind,
        level,
        question: L(
          `Berechne die größte Wellenlänge, die ${x}₂ spalten kann (${x}–${x}: ${f1(dH, 'de')} kJ/mol; h·c·N_A = 0,1196 J·m/mol).`,
          `Calculate the longest wavelength that can split ${x}₂ (${x}–${x}: ${f1(dH, 'en')} kJ/mol; h·c·N_A = 0.1196 J·m/mol).`,
        ),
        value: nm,
        tolerance: 4,
        unit: 'nm',
        solution: both((lang) =>
          lang === 'de'
            ? `λ = h·c·N_A / ΔH = 0,1196 J·m/mol : ${f1(dH * 1000, lang)} J/mol ≈ ${Math.round(nm)} nm. Für H₃C–H wären es nur 272 nm (UV); Methan ist farblos und absorbiert dieses Licht gar nicht. Das Licht spaltet das Halogen.`
            : `λ = h·c·N_A / ΔH = 0.1196 J·m/mol / ${f1(dH * 1000, lang)} J/mol ≈ ${Math.round(nm)} nm. For H₃C–H it would be only 272 nm (UV); methane is colourless and does not absorb this light at all. The light splits the halogen.`,
        ),
      };
    }
  }
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Antwort prüfen: Auswahl als Nummer (1, 2, …), Rechenwert mit Komma oder Punkt. */
export function checkTask(task: RsTask, answer: string): 'ok' | 'wrong' | 'invalid' {
  const a = answer.trim().replace(',', '.').replace('−', '-').replace(/\s*(%|nm|kJ\/mol)$/i, '');
  if (a === '') return 'invalid';
  const v = Number(a);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) return Math.round(v) - 1 === task.correct ? 'ok' : 'wrong';
  return Math.abs(v - task.value!) <= (task.tolerance ?? 0) ? 'ok' : 'wrong';
}
