/**
 * Rechenlogik der Simulation „pH-Wert“.
 *
 * - Lösungen starker und schwacher Säuren und Basen sowie zweier Salze: pH exakt
 *   aus der Ladungsbilanz (Chemie-Kern `solvePH`), daneben die Schulformeln
 *   (stark: pH = −lg c₀; schwach: pH = ½ · (pK_S − lg c₀)) und ihre Abweichung.
 * - Verdünnungsreihe 1 : 10: pH nähert sich 7, überschreitet es aber nie.
 * - Autoprotolyse: K_W und pH reinen Wassers zwischen 0 und 100 °C.
 * - Universalindikator als Farbverlauf, Alltagsstoffe als Richtwerte.
 * - Aufgaben auf zwei Niveaus.
 */
import { joinThousands } from '../../../sim-core';
import { acidById, pKw, solvePH, speciesFractions, type SolutionSpec } from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/** Reproduzierbarer Zufall (Mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// Stoffe
// ---------------------------------------------------------------------------

export type SubstanceId = 'hcl' | 'acetic' | 'nh4cl' | 'naac' | 'nh3' | 'naoh';
export const SUBSTANCE_IDS: SubstanceId[] = ['hcl', 'acetic', 'nh4cl', 'naac', 'nh3', 'naoh'];

export type Kind = 'strongAcid' | 'weakAcid' | 'weakBase' | 'strongBase';

export interface Substance {
  id: SubstanceId;
  name: Loc;
  formula: string;
  kind: Kind;
  /** pK_S des Säure-Base-Paars (bei schwachen Stoffen), sonst null */
  pKa: number | null;
  /** Protolysegleichung */
  equation: string;
  /** Teilchen in der Lösung: [unprotolysiert, protolysiert, entstandenes Ion] */
  particles: [string, string, string];
}

const ACETIC_PKA = acidById('acetic')!.pKa[0]!;
const NH4_PKA = acidById('nh4')!.pKa[0]!;

export const SUBSTANCES: Record<SubstanceId, Substance> = {
  hcl: {
    id: 'hcl',
    name: L('Salzsäure', 'Hydrochloric acid'),
    formula: 'HCl',
    kind: 'strongAcid',
    pKa: null,
    equation: 'HCl + H₂O → H₃O⁺ + Cl⁻',
    particles: ['HCl', 'Cl⁻', 'H₃O⁺'],
  },
  acetic: {
    id: 'acetic',
    name: L('Essigsäure', 'Acetic acid'),
    formula: 'CH₃COOH',
    kind: 'weakAcid',
    pKa: ACETIC_PKA,
    equation: 'CH₃COOH + H₂O ⇌ H₃O⁺ + CH₃COO⁻',
    particles: ['CH₃COOH', 'CH₃COO⁻', 'H₃O⁺'],
  },
  nh4cl: {
    id: 'nh4cl',
    name: L('Ammoniumchlorid', 'Ammonium chloride'),
    formula: 'NH₄Cl',
    kind: 'weakAcid',
    pKa: NH4_PKA,
    equation: 'NH₄⁺ + H₂O ⇌ H₃O⁺ + NH₃',
    particles: ['NH₄⁺', 'NH₃', 'H₃O⁺'],
  },
  naac: {
    id: 'naac',
    name: L('Natriumacetat', 'Sodium acetate'),
    formula: 'CH₃COONa',
    kind: 'weakBase',
    pKa: ACETIC_PKA,
    equation: 'CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻',
    particles: ['CH₃COO⁻', 'CH₃COOH', 'OH⁻'],
  },
  nh3: {
    id: 'nh3',
    name: L('Ammoniak', 'Ammonia'),
    formula: 'NH₃',
    kind: 'weakBase',
    pKa: NH4_PKA,
    equation: 'NH₃ + H₂O ⇌ NH₄⁺ + OH⁻',
    particles: ['NH₃', 'NH₄⁺', 'OH⁻'],
  },
  naoh: {
    id: 'naoh',
    name: L('Natronlauge', 'Sodium hydroxide solution'),
    formula: 'NaOH',
    kind: 'strongBase',
    pKa: null,
    equation: 'NaOH → Na⁺ + OH⁻',
    particles: ['NaOH', 'Na⁺', 'OH⁻'],
  },
};

export const isAcid = (s: Substance) => s.kind === 'strongAcid' || s.kind === 'weakAcid';
export const isWeak = (s: Substance) => s.kind === 'weakAcid' || s.kind === 'weakBase';

/** Lösung für den Gleichgewichtsrechner des Kerns. */
export function spec(id: SubstanceId, c: number, celsius = 25): SolutionSpec {
  switch (id) {
    case 'hcl':
      return { components: [], spectatorCharge: -c, celsius };
    case 'naoh':
      return { components: [], spectatorCharge: c, celsius };
    case 'acetic':
      return { components: [{ pKa: [ACETIC_PKA], charge: 0, c }], celsius };
    case 'naac':
      return { components: [{ pKa: [ACETIC_PKA], charge: 0, c }], spectatorCharge: c, celsius };
    case 'nh3':
      return { components: [{ pKa: [NH4_PKA], charge: 1, c }], celsius };
    case 'nh4cl':
      return { components: [{ pKa: [NH4_PKA], charge: 1, c }], spectatorCharge: -c, celsius };
  }
}

/** pH exakt (Ladungsbilanz, 25 °C). */
export function exactPH(id: SubstanceId, c: number): number {
  return solvePH(spec(id, c));
}

/** Schulformel: stark −lg c, schwach ½(pK_S − lg c); Basen über pOH. */
export function approxPH(id: SubstanceId, c: number, pkw = 14): number {
  const s = SUBSTANCES[id];
  const lc = Math.log10(c);
  switch (s.kind) {
    case 'strongAcid':
      return -lc;
    case 'strongBase':
      return pkw + lc;
    case 'weakAcid':
      return 0.5 * (s.pKa! - lc);
    case 'weakBase':
      return pkw - 0.5 * (pkw - s.pKa! - lc);
  }
}

/** Name der Schulformel. */
export function approxFormula(id: SubstanceId, lang: 'de' | 'en' = 'de'): string {
  const ka = lang === 'de' ? 'pK_S' : 'pK_a';
  const kb = lang === 'de' ? 'pK_B' : 'pK_b';
  switch (SUBSTANCES[id].kind) {
    case 'strongAcid':
      return 'pH = −lg c₀';
    case 'strongBase':
      return 'pOH = −lg c₀';
    case 'weakAcid':
      return `pH = ½ · (${ka} − lg c₀)`;
    case 'weakBase':
      return `pOH = ½ · (${kb} − lg c₀)`;
  }
}

export interface SolutionState {
  pH: number;
  pOH: number;
  h3o: number;
  oh: number;
  approx: number;
  /** Protolysegrad: Anteil des gelösten Stoffs, der mit Wasser reagiert hat (0 … 1) */
  alpha: number;
}

/** Zustand einer Lösung bei 25 °C. */
export function solution(id: SubstanceId, c: number): SolutionState {
  const pH = exactPH(id, c);
  const pkw = pKw(25);
  const s = SUBSTANCES[id];
  let alpha = 1;
  if (s.pKa !== null) {
    const [prot, deprot] = speciesFractions([s.pKa], pH);
    alpha = isAcid(s) ? deprot! : prot!;
  }
  return { pH, pOH: pkw - pH, h3o: 10 ** -pH, oh: 10 ** (pH - pkw), approx: approxPH(id, c, pkw), alpha };
}

/** pH nach n Verdünnungen 1 : 10. */
export function dilutionPH(id: SubstanceId, c0: number, n: number): number {
  return exactPH(id, c0 / 10 ** n);
}

// ---------------------------------------------------------------------------
// Autoprotolyse
// ---------------------------------------------------------------------------

/** K_W in mol²/L² bei ϑ (°C). */
export function kw(celsius: number): number {
  return 10 ** -pKw(celsius);
}

/** pH reinen Wassers bei ϑ (°C). */
export function neutralPH(celsius: number): number {
  return pKw(celsius) / 2;
}

/** Stoffmengenkonzentration von Wasser in reinem Wasser (mol/L, 25 °C). */
export const C_WATER = 55.3;

/** Wie viele Wassermoleküle kommen auf ein H₃O⁺-Ion (reines Wasser)? */
export function waterPerIon(celsius: number): number {
  return C_WATER / 10 ** -neutralPH(celsius);
}

// ---------------------------------------------------------------------------
// Universalindikator und Alltagsstoffe
// ---------------------------------------------------------------------------

export type UniColor = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'violet';

/** Farbstufen eines Universalindikators (Richtwerte, je nach Hersteller etwas anders). */
export const UNIVERSAL_STOPS: [pH: number, color: UniColor][] = [
  [1, 'red'],
  [3.5, 'orange'],
  [5.5, 'yellow'],
  [7, 'green'],
  [9.5, 'blue'],
  [12, 'violet'],
];

/** Farbstufen links und rechts und Mischanteil t (0 … 1) für einen pH-Wert. */
export function universalMix(pH: number): { a: UniColor; b: UniColor; t: number } {
  const s = UNIVERSAL_STOPS;
  if (pH <= s[0]![0]) return { a: s[0]![1], b: s[0]![1], t: 0 };
  for (let i = 1; i < s.length; i++) {
    const [p1, c1] = s[i]!;
    const [p0, c0] = s[i - 1]!;
    if (pH <= p1) return { a: c0, b: c1, t: (pH - p0) / (p1 - p0) };
  }
  const last = s[s.length - 1]![1];
  return { a: last, b: last, t: 0 };
}

export interface Everyday {
  name: Loc;
  pH: number;
}

/** Richtwerte aus Schulbüchern; echte Proben schwanken. */
export const EVERYDAY: Everyday[] = [
  { name: L('Magensaft', 'gastric juice'), pH: 1.5 },
  { name: L('Zitronensaft', 'lemon juice'), pH: 2.4 },
  { name: L('Cola', 'cola'), pH: 2.5 },
  { name: L('Kaffee', 'coffee'), pH: 5 },
  { name: L('Regenwasser', 'rainwater'), pH: 5.6 },
  { name: L('Milch', 'milk'), pH: 6.6 },
  { name: L('Blut', 'blood'), pH: 7.4 },
  { name: L('Meerwasser', 'seawater'), pH: 8.1 },
  { name: L('Seifenlauge', 'soapy water'), pH: 10 },
  { name: L('Ammoniak-Reiniger', 'ammonia cleaner'), pH: 11.5 },
  { name: L('Abflussreiniger', 'drain cleaner'), pH: 13.5 },
];

/** Wie oft mehr H₃O⁺-Ionen hat eine Lösung mit pH a als eine mit pH b? */
export function ratioH3O(a: number, b: number): number {
  return 10 ** (b - a);
}

// ---------------------------------------------------------------------------
// Zahlformat (Aufgabentexte)
// ---------------------------------------------------------------------------

function sci(x: number, d: number, lang: 'de' | 'en'): string {
  let e = Math.floor(Math.log10(Math.abs(x)));
  let m = x / 10 ** e;
  if (Math.abs(Number(m.toFixed(d))) >= 10) {
    m /= 10;
    e += 1;
  }
  const sup = String(e)
    .split('')
    .map((ch) => (ch === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(ch)]!))
    .join('');
  const ms = m.toFixed(d);
  const mant = Number(ms) === 1 ? '' : `${lang === 'de' ? ms.replace('.', ',') : ms} · `;
  return `${mant}10${sup}`;
}
function fmt(lang: 'de' | 'en', x: number, d = 2): string {
  const s = Math.abs(x) >= 1e5 || (Math.abs(x) < Math.max(1e-3, 10 ** -d) && x !== 0) ? sci(x, d, lang) : x.toFixed(d);
  return lang === 'de' ? s.replace('.', ',').replace('-', '−') : s.replace('-', '−');
}
export const de = (x: number, d = 2) => fmt('de', x, d);
export const en = (x: number, d = 2) => fmt('en', x, d);

// ---------------------------------------------------------------------------
// Aufgaben
// ---------------------------------------------------------------------------

export type TaskKind = 'strong' | 'conc' | 'dilute' | 'base' | 'ratio' | 'pOH' | 'weak' | 'weakBase' | 'nonInt' | 'water' | 'alpha' | 'limit';
export const TASK_KINDS: TaskKind[] = ['strong', 'conc', 'dilute', 'base', 'ratio', 'pOH', 'weak', 'weakBase', 'nonInt', 'water', 'alpha', 'limit'];

export interface PhTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  answer: number;
  unit: string;
  /** relative Toleranz; bei pH-Antworten absolute Toleranz über absTol */
  tol: number;
  absTol?: number;
  solution: Loc;
  choices?: Loc[];
}

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  const order = all.map((_, i) => i).sort(() => r() - 0.5);
  return { choices: order.map((i) => all[i]!), answer: order.indexOf(0) + 1 };
}

export function makeTask(n: number): PhTask {
  const kind = TASK_KINDS[(n - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 503);
  const pick = <T>(xs: T[]): T => xs[Math.floor(r() * xs.length)]!;
  switch (kind) {
    case 'strong': {
      const e = pick([1, 2, 3, 4]);
      return {
        kind,
        level: 1,
        text: L(`Berechne den pH-Wert von Salzsäure mit c(HCl) = ${de(10 ** -e, e)} mol/L.`, `Calculate the pH of hydrochloric acid with c(HCl) = ${en(10 ** -e, e)} mol/L.`),
        answer: e,
        unit: '',
        tol: 0,
        absTol: 0.05,
        solution: L(
          `HCl ist eine starke Säure und gibt sein Proton vollständig ab: c(H₃O⁺) = ${de(10 ** -e, e)} mol/L = 10⁻${'⁰¹²³⁴⁵⁶⁷⁸⁹'[e]} mol/L. pH = −lg c(H₃O⁺) = ${e}.`,
          `HCl is a strong acid and gives up its proton completely: c(H₃O⁺) = ${en(10 ** -e, e)} mol/L = 10⁻${'⁰¹²³⁴⁵⁶⁷⁸⁹'[e]} mol/L. pH = −lg c(H₃O⁺) = ${e}.`,
        ),
      };
    }
    case 'conc': {
      const p = pick([2, 3, 5, 9, 11]);
      const h = 10 ** -p;
      return {
        kind,
        level: 1,
        text: L(`Eine Lösung hat den pH-Wert ${p}. Wie groß ist c(H₃O⁺) in mol/L?`, `A solution has pH ${p}. What is c(H₃O⁺) in mol/L?`),
        answer: h,
        unit: 'mol/L',
        tol: 0.02,
        solution: L(`c(H₃O⁺) = 10^(−pH) mol/L = 10^(−${p}) mol/L = ${de(h, 0)} mol/L.`, `c(H₃O⁺) = 10^(−pH) mol/L = 10^(−${p}) mol/L = ${en(h, 0)} mol/L.`),
      };
    }
    case 'dilute': {
      const p = pick([1, 2, 3]);
      const k = pick([1, 2]);
      const f = 10 ** k;
      return {
        kind,
        level: 1,
        text: L(
          `Salzsäure mit pH ${p} wird mit Wasser auf das ${f}-fache Volumen verdünnt. Welchen pH-Wert hat die verdünnte Lösung?`,
          `Hydrochloric acid with pH ${p} is diluted with water to ${f} times its volume. What is the pH of the diluted solution?`,
        ),
        answer: p + k,
        unit: '',
        tol: 0,
        absTol: 0.05,
        solution: L(
          `c(H₃O⁺) wird ${f}-mal kleiner, also um ${k} Zehnerpotenz${k > 1 ? 'en' : ''}. Der pH-Wert steigt um ${k} auf ${p + k}.`,
          `c(H₃O⁺) becomes ${f} times smaller, i.e. by ${k} power${k > 1 ? 's' : ''} of ten. The pH rises by ${k} to ${p + k}.`,
        ),
      };
    }
    case 'base': {
      const e = pick([1, 2, 3]);
      return {
        kind,
        level: 1,
        text: L(`Berechne den pH-Wert von Natronlauge mit c(NaOH) = ${de(10 ** -e, e)} mol/L (25 °C).`, `Calculate the pH of sodium hydroxide solution with c(NaOH) = ${en(10 ** -e, e)} mol/L (25 °C).`),
        answer: 14 - e,
        unit: '',
        tol: 0,
        absTol: 0.05,
        solution: L(
          `c(OH⁻) = ${de(10 ** -e, e)} mol/L, also pOH = ${e}. Mit pH + pOH = 14: pH = 14 − ${e} = ${14 - e}.`,
          `c(OH⁻) = ${en(10 ** -e, e)} mol/L, so pOH = ${e}. With pH + pOH = 14: pH = 14 − ${e} = ${14 - e}.`,
        ),
      };
    }
    case 'ratio': {
      const a = pick([2, 3, 4]);
      const d = pick([1, 2, 3]);
      const x = 10 ** d;
      return {
        kind,
        level: 1,
        text: L(
          `Lösung A hat pH ${a}, Lösung B hat pH ${a + d}. Wie viel Mal größer ist c(H₃O⁺) in Lösung A?`,
          `Solution A has pH ${a}, solution B has pH ${a + d}. How many times greater is c(H₃O⁺) in solution A?`,
        ),
        answer: x,
        unit: '',
        tol: 0.001,
        solution: L(
          `Jede pH-Stufe ist ein Faktor 10. ${d} Stufe${d > 1 ? 'n' : ''} Unterschied: 10^${d} = ${x}-mal so viel H₃O⁺ in A.`,
          `Each pH step is a factor of 10. ${d} step${d > 1 ? 's' : ''} difference: 10^${d} = ${x} times as much H₃O⁺ in A.`,
        ),
      };
    }
    case 'pOH': {
      const { choices, answer } = shuffled(r, L('pH 7: c(H₃O⁺) = c(OH⁻) = 10⁻⁷ mol/L', 'pH 7: c(H₃O⁺) = c(OH⁻) = 10⁻⁷ mol/L'), [
        L('pH 7: In der Lösung sind weder H₃O⁺- noch OH⁻-Ionen.', 'pH 7: the solution contains neither H₃O⁺ nor OH⁻ ions.'),
        L('pH 0: In der Lösung sind keine H₃O⁺-Ionen.', 'pH 0: the solution contains no H₃O⁺ ions.'),
        L('pH 14: c(H₃O⁺) = 14 mol/L', 'pH 14: c(H₃O⁺) = 14 mol/L'),
      ]);
      return {
        kind,
        level: 1,
        text: L('Welche Aussage über wässrige Lösungen bei 25 °C stimmt? Gib die Nummer an.', 'Which statement about aqueous solutions at 25 °C is correct? Enter the number.'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): Durch die Autoprotolyse des Wassers sind immer beide Ionen da; c(H₃O⁺) · c(OH⁻) = 10⁻¹⁴ mol²/L². Bei pH 7 sind beide gleich groß. pH 0 bedeutet c(H₃O⁺) = 1 mol/L.`,
          `(${answer}): Because of the autoprotolysis of water both ions are always present; c(H₃O⁺) · c(OH⁻) = 10⁻¹⁴ mol²/L². At pH 7 both are equal. pH 0 means c(H₃O⁺) = 1 mol/L.`,
        ),
      };
    }
    case 'weak': {
      const c = pick([0.1, 0.01, 1]);
      const p = 0.5 * (ACETIC_PKA - Math.log10(c));
      return {
        kind,
        level: 2,
        text: L(
          `Berechne den pH-Wert einer Essigsäure mit c₀ = ${de(c, c < 0.1 ? 2 : 1)} mol/L (pK_S = ${de(ACETIC_PKA, 2)}) mit der Näherung für schwache Säuren.`,
          `Calculate the pH of acetic acid with c₀ = ${en(c, c < 0.1 ? 2 : 1)} mol/L (pK_a = ${en(ACETIC_PKA, 2)}) using the approximation for weak acids.`,
        ),
        answer: p,
        unit: '',
        tol: 0,
        absTol: 0.03,
        solution: L(
          `pH = ½ · (pK_S − lg c₀) = ½ · (${de(ACETIC_PKA, 2)} − (${de(Math.log10(c), 0)})) = ${de(p, 2)}. Genau (Ladungsbilanz): ${de(exactPH('acetic', c), 2)}.`,
          `pH = ½ · (pK_a − lg c₀) = ½ · (${en(ACETIC_PKA, 2)} − (${en(Math.log10(c), 0)})) = ${en(p, 2)}. Exact (charge balance): ${en(exactPH('acetic', c), 2)}.`,
        ),
      };
    }
    case 'weakBase': {
      const c = pick([0.1, 0.01]);
      const pkb = 14 - NH4_PKA;
      const pOH = 0.5 * (pkb - Math.log10(c));
      return {
        kind,
        level: 2,
        text: L(
          `Berechne den pH-Wert einer Ammoniaklösung mit c₀ = ${de(c, 2)} mol/L (pK_B = ${de(pkb, 2)}).`,
          `Calculate the pH of an ammonia solution with c₀ = ${en(c, 2)} mol/L (pK_b = ${en(pkb, 2)}).`,
        ),
        answer: 14 - pOH,
        unit: '',
        tol: 0,
        absTol: 0.03,
        solution: L(
          `pOH = ½ · (pK_B − lg c₀) = ½ · (${de(pkb, 2)} + ${de(-Math.log10(c), 0)}) = ${de(pOH, 2)}. pH = 14 − pOH = ${de(14 - Number(pOH.toFixed(2)), 2)}.`,
          `pOH = ½ · (pK_b − lg c₀) = ½ · (${en(pkb, 2)} + ${en(-Math.log10(c), 0)}) = ${en(pOH, 2)}. pH = 14 − pOH = ${en(14 - Number(pOH.toFixed(2)), 2)}.`,
        ),
      };
    }
    case 'nonInt': {
      const m = pick([2, 3, 5]);
      const e = pick([2, 3]);
      const c = m * 10 ** -e;
      const p = -Math.log10(c);
      return {
        kind,
        level: 2,
        text: L(`Berechne den pH-Wert von Salzsäure mit c(HCl) = ${de(c, 3)} mol/L.`, `Calculate the pH of hydrochloric acid with c(HCl) = ${en(c, 3)} mol/L.`),
        answer: p,
        unit: '',
        tol: 0,
        absTol: 0.02,
        solution: L(`pH = −lg ${de(c, 3)} = ${de(p, 2)}.`, `pH = −lg ${en(c, 3)} = ${en(p, 2)}.`),
      };
    }
    case 'water': {
      const t = pick([0, 50, 60, 100]);
      const p = neutralPH(t);
      return {
        kind,
        level: 2,
        text: L(
          `Bei ${t} °C ist K_W = ${de(kw(t), 2)} mol²/L². Berechne den pH-Wert von reinem Wasser bei dieser Temperatur.`,
          `At ${t} °C K_W = ${en(kw(t), 2)} mol²/L². Calculate the pH of pure water at this temperature.`,
        ),
        answer: p,
        unit: '',
        tol: 0,
        absTol: 0.02,
        solution: L(
          `In reinem Wasser ist c(H₃O⁺) = c(OH⁻) = √K_W = ${de(10 ** -p, 2)} mol/L. pH = ${de(p, 2)}. Das Wasser ist trotzdem neutral, weil beide Konzentrationen gleich sind.`,
          `In pure water c(H₃O⁺) = c(OH⁻) = √K_W = ${en(10 ** -p, 2)} mol/L. pH = ${en(p, 2)}. The water is still neutral because both concentrations are equal.`,
        ),
      };
    }
    case 'alpha': {
      const c = pick([0.1, 0.01, 0.001]);
      const st = solution('acetic', c);
      return {
        kind,
        level: 2,
        text: L(
          `Essigsäure (pK_S = ${de(ACETIC_PKA, 2)}) mit c₀ = ${de(c, 3)} mol/L hat den pH-Wert ${de(st.pH, 2)}. Wie viel Prozent der Essigsäure-Moleküle haben ein Proton abgegeben?`,
          `Acetic acid (pK_a = ${en(ACETIC_PKA, 2)}) with c₀ = ${en(c, 3)} mol/L has pH ${en(st.pH, 2)}. What percentage of the acetic acid molecules have given up a proton?`,
        ),
        answer: st.alpha * 100,
        unit: '%',
        tol: 0.05,
        solution: L(
          `c(CH₃COO⁻) ≈ c(H₃O⁺) = 10^(−${de(st.pH, 2)}) = ${de(st.h3o, 2)} mol/L. Anteil = ${de(st.h3o, 2)} / ${de(c, 3)} = ${de(st.alpha * 100, 1)} %. Je verdünnter, desto größer der Anteil.`,
          `c(CH₃COO⁻) ≈ c(H₃O⁺) = 10^(−${en(st.pH, 2)}) = ${en(st.h3o, 2)} mol/L. Fraction = ${en(st.h3o, 2)} / ${en(c, 3)} = ${en(st.alpha * 100, 1)} %. The more dilute, the larger the fraction.`,
        ),
      };
    }
    case 'limit': {
      const e = pick([8, 9]);
      const p = exactPH('hcl', 10 ** -e);
      // bei 10⁻⁹ mol/L drei Stellen, sonst stünde „knapp unter 7 (etwa 7,00)“
      const d = e === 9 ? 3 : 2;
      const { choices, answer } = shuffled(r, L(`knapp unter 7 (etwa ${de(p, d)})`, `just below 7 (about ${en(p, d)})`), [
        L(`${e}`, `${e}`),
        L('genau 7', 'exactly 7'),
        L('über 7', 'above 7'),
      ]);
      return {
        kind,
        level: 2,
        text: L(
          `Salzsäure wird so weit verdünnt, dass c(HCl) = 10⁻${'⁰¹²³⁴⁵⁶⁷⁸⁹'[e]} mol/L ist. Welchen pH-Wert hat die Lösung? Gib die Nummer an.`,
          `Hydrochloric acid is diluted until c(HCl) = 10⁻${'⁰¹²³⁴⁵⁶⁷⁸⁹'[e]} mol/L. What is the pH of the solution? Enter the number.`,
        ),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): Die Formel pH = −lg c₀ versagt hier. Das Wasser selbst liefert schon 10⁻⁷ mol/L H₃O⁺; die Säure gibt nur noch wenig dazu. Eine Säure kann durch Verdünnen nie basisch werden. Genau: pH = ${de(p, d)}.`,
          `(${answer}): The formula pH = −lg c₀ fails here. The water itself already supplies 10⁻⁷ mol/L H₃O⁺; the acid adds only a little. An acid can never become basic by dilution. Exact: pH = ${en(p, d)}.`,
        ),
      };
    }
  }
}

/** Zahl aus der Eingabe (Komma oder Punkt, „−“, auch 1,2e-3 oder 1,2·10^-3). */
export function parseAnswer(input: string): number | null {
  let s = input.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/[·x×*]10\^?/i, 'e');
  // „10^-5“ und „10-5“ als Zehnerpotenz, aber „100“ bleibt hundert
  if (/^10(\^-?|-)\d+$/.test(s)) s = s.replace(/^10\^?/, '1e');
  if (!s) return null;
  s = s.replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: PhTask, input: string): boolean | null {
  input = joinThousands(input, task.answer);
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.absTol !== undefined) return Math.abs(x - task.answer) <= task.absTol + 1e-12;
  if (task.tol === 0) return Math.abs(x - task.answer) < 1e-9;
  return Math.abs(x - task.answer) <= Math.abs(task.answer) * task.tol + 1e-12;
}
