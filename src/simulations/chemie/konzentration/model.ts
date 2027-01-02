/**
 * Rechenlogik „Konzentration“: Lösungen ansetzen (β = m : V, c = n : V),
 * verdünnen (c₁ · V₁ = c₂ · V₂), Konzentrationen im Alltag, Aufgaben.
 */
import { molarMass } from '../../../sim-core/chem';

const L = (de: string, en: string) => ({ de, en });
export type Loc = { de: string; en: string };

/* ------------------------------------------------------------------ */
/* Gelöste Stoffe                                                      */
/* ------------------------------------------------------------------ */

export interface Solute {
  id: string;
  name: Loc;
  /** Formel der abgewogenen Substanz (bei Kupfersulfat das Pentahydrat) */
  formula: string;
  /** Formel der gelösten Teilchen für die Anzeige */
  shown: string;
  /** Farbe der Lösung bei hoher Konzentration (null = farblos) */
  tint: string | null;
  /** Konzentration (mol/L), bei der die Farbe zu 63 % gesättigt ist */
  tintC: number;
  /** Farbe der Körner bzw. Kristalle */
  grain: string;
  /** Teilchen in Lösung: Ionen oder Moleküle */
  ions: boolean;
  /** Löslichkeit bei 20 °C in g pro Liter Lösung (gerundet, obere Grenze für m/V) */
  maxBeta: number;
}

export const SOLUTES: Solute[] = [
  { id: 'kochsalz', name: L('Kochsalz', 'Table salt'), formula: 'NaCl', shown: 'NaCl', tint: null, tintC: 1, grain: '#f2f2ef', ions: true, maxBeta: 310 },
  { id: 'zucker', name: L('Zucker', 'Sugar'), formula: 'C12H22O11', shown: 'C12H22O11', tint: null, tintC: 1, grain: '#f6f4ee', ions: false, maxBeta: 1300 },
  { id: 'kupfersulfat', name: L('Kupfersulfat', 'Copper sulfate'), formula: 'CuSO4·5H2O', shown: 'CuSO4', tint: '#1f78c8', tintC: 0.12, grain: '#2f7fd6', ions: true, maxBeta: 300 },
  { id: 'permanganat', name: L('Kaliumpermanganat', 'Potassium permanganate'), formula: 'KMnO4', shown: 'KMnO4', tint: '#7a1f8f', tintC: 0.0003, grain: '#4b1257', ions: true, maxBeta: 60 },
  { id: 'natronlauge', name: L('Natriumhydroxid', 'Sodium hydroxide'), formula: 'NaOH', shown: 'NaOH', tint: null, tintC: 1, grain: '#f7f7f4', ions: true, maxBeta: 1000 },
];

export const soluteById = (id: string): Solute => SOLUTES.find((s) => s.id === id) ?? SOLUTES[0]!;

export const molarMassOf = (s: Solute): number => molarMass(s.formula);

/** Deckkraft der Lösungsfarbe 0…1 */
export function tintStrength(s: Solute, c: number): number {
  if (!s.tint) return 0;
  return 1 - Math.exp(-Math.max(0, c) / s.tintC);
}

/* ------------------------------------------------------------------ */
/* Lösung ansetzen                                                     */
/* ------------------------------------------------------------------ */

export interface Solution {
  /** Masse des gelösten Stoffes in g */
  m: number;
  /** Volumen der Lösung in mL */
  V: number;
  M: number;
  /** Stoffmenge in mol */
  n: number;
  /** Massenkonzentration in g/L */
  beta: number;
  /** Stoffmengenkonzentration in mol/L */
  c: number;
  /** Lösung übersättigt (mehr als die Löslichkeit) */
  tooMuch: boolean;
}

export function solution(s: Solute, m: number, VmL: number): Solution {
  const M = molarMassOf(s);
  const V = VmL / 1000;
  const n = m / M;
  const beta = m / V;
  return { m, V: VmL, M, n, beta, c: n / V, tooMuch: beta > s.maxBeta };
}

/* ------------------------------------------------------------------ */
/* Verdünnen                                                           */
/* ------------------------------------------------------------------ */

export interface Dilution {
  c1: number;
  V1: number;
  V2: number;
  /** Stoffmenge in der Pipette (mol) */
  n: number;
  c2: number;
  /** Verdünnungsfaktor V₂ : V₁ */
  factor: number;
  /** zugegebenes Wasser in mL */
  water: number;
}

export function dilute(c1: number, V1mL: number, V2mL: number): Dilution {
  const V2 = Math.max(V1mL, V2mL);
  const n = (c1 * V1mL) / 1000;
  return { c1, V1: V1mL, V2, n, c2: n / (V2 / 1000), factor: V2 / V1mL, water: V2 - V1mL };
}

/* ------------------------------------------------------------------ */
/* Alltag                                                              */
/* ------------------------------------------------------------------ */

export interface Everyday {
  id: string;
  name: Loc;
  what: Loc;
  /** Massenkonzentration in g/L */
  beta: number;
  /** molare Masse des Stoffes (für c) */
  M: number;
}

/** Gerundete Richtwerte; Meerwasser und Totes Meer: alle Salze zusammen, als NaCl gerechnet */
export const EVERYDAY: Everyday[] = [
  { id: 'blut', name: L('Blut (nüchtern)', 'Blood (fasting)'), what: L('Traubenzucker', 'glucose'), beta: 0.9, M: 180.2 },
  { id: 'infusion', name: L('Infusion („physiologische Kochsalzlösung“)', 'Saline drip (“normal saline”)'), what: L('Kochsalz', 'salt'), beta: 9, M: 58.4 },
  { id: 'meer', name: L('Meerwasser', 'Sea water'), what: L('Salze', 'salts'), beta: 35, M: 58.4 },
  { id: 'essig', name: L('Haushaltsessig (5 %)', 'Household vinegar (5 %)'), what: L('Essigsäure', 'acetic acid'), beta: 50, M: 60.1 },
  { id: 'cola', name: L('Cola', 'Cola'), what: L('Zucker', 'sugar'), beta: 106, M: 342.3 },
  { id: 'totesmeer', name: L('Totes Meer', 'Dead Sea'), what: L('Salze', 'salts'), beta: 340, M: 58.4 },
];

/* ------------------------------------------------------------------ */
/* Zahlen                                                              */
/* ------------------------------------------------------------------ */

/** Dezimalzahl mit höchstens d Nachkommastellen (deutsch mit Komma) */
export function num(lang: 'de' | 'en', x: number, d = 2): string {
  const s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d);
  const t = s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
  return (lang === 'de' ? t.replace('.', ',') : t).replace(/^-/, '−');
}

/** Sinnvolle Rundung (3 gültige Ziffern) */
export function smart(lang: 'de' | 'en', x: number): string {
  const a = Math.abs(x);
  if (a === 0) return '0';
  const d = Math.max(0, Math.min(5, 2 - Math.floor(Math.log10(a))));
  return num(lang, x, d);
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export function rng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

export type TaskKind = 'beta' | 'cFromN' | 'nFromC' | 'percent' | 'dilute' | 'compare' | 'massNeeded' | 'cFromMass' | 'stockNeeded' | 'betaToC' | 'mix' | 'waterToAdd';
export const TASK_KINDS: TaskKind[] = ['beta', 'cFromN', 'nFromC', 'percent', 'dilute', 'compare', 'massNeeded', 'cFromMass', 'stockNeeded', 'betaToC', 'mix', 'waterToAdd'];

export interface ConcTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  /** relative Toleranz */
  tol: number;
  unit?: string;
  solution: Loc;
}

const pick = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;
const ft = (s: string) => s.replace(/(\d+)/g, (d) => d.split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)]).join(''));
/** molare Masse auf eine Nachkommastelle, wie im Unterricht */
const M1 = (f: string) => Math.round(molarMass(f) * 10) / 10;
const both = (f: (l: 'de' | 'en') => string): Loc => ({ de: f('de'), en: f('en') });

function shuffle(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong.slice(0, 3)];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

const SALTS = [
  { f: 'NaCl', de: 'Kochsalz', en: 'table salt' },
  { f: 'NaOH', de: 'Natriumhydroxid', en: 'sodium hydroxide' },
  { f: 'KCl', de: 'Kaliumchlorid', en: 'potassium chloride' },
  { f: 'C6H12O6', de: 'Traubenzucker', en: 'glucose' },
];

export function makeTask(n: number): ConcTask {
  const k = TASK_KINDS[(Math.max(1, Math.round(n)) - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 31);
  switch (k) {
    case 'beta': {
      const m = pick(r, [5, 9, 12, 20, 35]);
      const V = pick(r, [250, 500, 1000]);
      const b = m / (V / 1000);
      return {
        kind: k,
        level: 1,
        text: both((l) => (l === 'de' ? `${m} g Salz werden zu ${V} mL Lösung gelöst. Berechne die Massenkonzentration β in g/L.` : `${m} g of salt are dissolved to make ${V} mL of solution. Calculate the mass concentration β in g/L.`)),
        answer: b,
        tol: 0.01,
        unit: 'g/L',
        solution: both((l) => `β = m / V = ${m} g : ${num(l, V / 1000, 3)} L = ${num(l, b, 1)} g/L`),
      };
    }
    case 'cFromN': {
      const nn = pick(r, [0.1, 0.2, 0.5, 0.05, 0.25]);
      const V = pick(r, [250, 500, 1000, 200]);
      const c = nn / (V / 1000);
      return {
        kind: k,
        level: 1,
        text: both((l) => (l === 'de' ? `In ${V} mL Lösung sind ${num(l, nn, 2)} mol Natriumhydroxid gelöst. Berechne c in mol/L.` : `${V} mL of solution contain ${num(l, nn, 2)} mol of sodium hydroxide. Calculate c in mol/L.`)),
        answer: c,
        tol: 0.01,
        unit: 'mol/L',
        solution: both((l) => `c = n / V = ${num(l, nn, 2)} mol : ${num(l, V / 1000, 3)} L = ${num(l, c, 3)} mol/L`),
      };
    }
    case 'nFromC': {
      const c = pick(r, [0.1, 0.5, 1, 2, 0.2]);
      const V = pick(r, [100, 250, 500, 50]);
      const nn = (c * V) / 1000;
      return {
        kind: k,
        level: 1,
        text: both((l) => (l === 'de' ? `Wie viel mol Chlorwasserstoff (HCl) sind in ${V} mL Salzsäure mit c = ${num(l, c, 1)} mol/L gelöst?` : `How many mol of hydrogen chloride (HCl) are dissolved in ${V} mL of hydrochloric acid with c = ${num(l, c, 1)} mol/L?`)),
        answer: nn,
        tol: 0.01,
        unit: 'mol',
        solution: both((l) => `n = c · V = ${num(l, c, 1)} mol/L · ${num(l, V / 1000, 3)} L = ${num(l, nn, 3)} mol`),
      };
    }
    case 'percent': {
      const ms = pick(r, [5, 10, 20, 25, 30]);
      const mw = pick(r, [95, 90, 80, 75, 170]);
      const w = (100 * ms) / (ms + mw);
      return {
        kind: k,
        level: 1,
        text: both((l) => (l === 'de' ? `${ms} g Zucker werden in ${mw} g Wasser gelöst. Wie groß ist der Massenanteil des Zuckers in Prozent?` : `${ms} g of sugar are dissolved in ${mw} g of water. What is the mass fraction of sugar in percent?`)),
        answer: w,
        tol: 0.02,
        unit: '%',
        solution: both((l) => `w = m(${l === 'de' ? 'Zucker' : 'sugar'}) : m(${l === 'de' ? 'Lösung' : 'solution'}) = ${ms} g : ${ms + mw} g = ${num(l, w, 1)} %`),
      };
    }
    case 'dilute': {
      const c1 = pick(r, [1, 2, 0.5]);
      const V1 = pick(r, [10, 20, 25, 50]);
      const V2 = pick(r, [100, 250, 500]);
      const d = dilute(c1, V1, V2);
      return {
        kind: k,
        level: 1,
        text: both((l) => (l === 'de' ? `${V1} mL Natronlauge (c = ${num(l, c1, 1)} mol/L) werden mit Wasser auf ${V2} mL aufgefüllt. Berechne die neue Konzentration in mol/L.` : `${V1} mL of sodium hydroxide solution (c = ${num(l, c1, 1)} mol/L) are made up to ${V2} mL with water. Calculate the new concentration in mol/L.`)),
        answer: d.c2,
        tol: 0.01,
        unit: 'mol/L',
        solution: both((l) => `c₂ = c₁ · V₁ / V₂ = ${num(l, c1, 1)} mol/L · ${V1} mL : ${V2} mL = ${num(l, d.c2, 3)} mol/L`),
      };
    }
    case 'compare': {
      const right = L('1 g Salz in 10 mL Lösung', '1 g of salt in 10 mL of solution');
      const wrong = [L('5 g Salz in 100 mL Lösung', '5 g of salt in 100 mL of solution'), L('20 g Salz in 1 L Lösung', '20 g of salt in 1 L of solution'), L('50 g Salz in 2 L Lösung', '50 g of salt in 2 L of solution')];
      const s = shuffle(r, right, wrong);
      return {
        kind: k,
        level: 1,
        text: L('Welche Salzlösung ist am stärksten konzentriert?', 'Which salt solution is the most concentrated?'),
        choices: s.choices,
        answer: s.answer,
        tol: 0,
        solution: L('Umrechnen auf 1 L: 100 g/L, 50 g/L, 20 g/L, 25 g/L. Am meisten: 1 g in 10 mL (100 g/L).', 'Convert to 1 L: 100 g/L, 50 g/L, 20 g/L, 25 g/L. Most: 1 g in 10 mL (100 g/L).'),
      };
    }
    case 'massNeeded': {
      const s = pick(r, SALTS);
      const c = pick(r, [0.1, 0.2, 0.5, 1]);
      const V = pick(r, [100, 250, 500, 1000]);
      const M = M1(s.f);
      const m = c * (V / 1000) * M;
      return {
        kind: k,
        level: 2,
        text: both((l) => (l === 'de' ? `Du sollst ${V} mL ${s.de}-Lösung mit c = ${num(l, c, 1)} mol/L ansetzen. Wie viel Gramm ${ft(s.f)} wiegst du ab?` : `You need ${V} mL of ${s.en} solution with c = ${num(l, c, 1)} mol/L. How many grams of ${ft(s.f)} do you weigh out?`)),
        answer: m,
        tol: 0.01,
        unit: 'g',
        solution: both((l) => `n = c · V = ${num(l, (c * V) / 1000, 3)} mol; m = n · M = ${num(l, (c * V) / 1000, 3)} mol · ${num(l, M, 1)} g/mol = ${num(l, m, 2)} g`),
      };
    }
    case 'cFromMass': {
      const s = pick(r, SALTS);
      const m = pick(r, [2, 5, 10, 20]);
      const V = pick(r, [100, 250, 500]);
      const M = M1(s.f);
      const c = m / M / (V / 1000);
      return {
        kind: k,
        level: 2,
        text: both((l) => (l === 'de' ? `${m} g ${s.de} (${ft(s.f)}) werden zu ${V} mL Lösung gelöst. Berechne c in mol/L.` : `${m} g of ${s.en} (${ft(s.f)}) are dissolved to make ${V} mL of solution. Calculate c in mol/L.`)),
        answer: c,
        tol: 0.015,
        unit: 'mol/L',
        solution: both((l) => `M = ${num(l, M, 1)} g/mol; n = ${m} g : ${num(l, M, 1)} g/mol = ${num(l, m / M, 4)} mol; c = n / V = ${num(l, m / M, 4)} mol : ${num(l, V / 1000, 3)} L = ${num(l, c, 3)} mol/L`),
      };
    }
    case 'stockNeeded': {
      const c1 = pick(r, [1, 2, 5]);
      const c2 = pick(r, [0.1, 0.2, 0.5]);
      const V2 = pick(r, [100, 250, 500]);
      const V1 = (c2 * V2) / c1;
      return {
        kind: k,
        level: 2,
        text: both((l) => (l === 'de' ? `Aus Salzsäure mit c = ${num(l, c1, 1)} mol/L sollen ${V2} mL mit c = ${num(l, c2, 1)} mol/L werden. Wie viel mL der starken Säure brauchst du?` : `From hydrochloric acid with c = ${num(l, c1, 1)} mol/L you need ${V2} mL with c = ${num(l, c2, 1)} mol/L. How many mL of the strong acid do you need?`)),
        answer: V1,
        tol: 0.01,
        unit: 'mL',
        solution: both((l) => `V₁ = c₂ · V₂ / c₁ = ${num(l, c2, 1)} mol/L · ${V2} mL : ${num(l, c1, 1)} mol/L = ${num(l, V1, 1)} mL`),
      };
    }
    case 'betaToC': {
      const e = pick(r, EVERYDAY.filter((x) => x.id === 'infusion' || x.id === 'blut' || x.id === 'cola'));
      const c = e.beta / e.M;
      return {
        kind: k,
        level: 2,
        text: both((l) =>
          l === 'de'
            ? `${e.name.de}: Die Massenkonzentration von ${e.what.de} beträgt etwa ${num(l, e.beta, 1)} g/L (M = ${num(l, e.M, 1)} g/mol). Berechne c in mol/L.`
            : `${e.name.en}: the mass concentration of ${e.what.en} is about ${num(l, e.beta, 1)} g/L (M = ${num(l, e.M, 1)} g/mol). Calculate c in mol/L.`,
        ),
        answer: c,
        tol: 0.015,
        unit: 'mol/L',
        solution: both((l) => `c = β / M = ${num(l, e.beta, 1)} g/L : ${num(l, e.M, 1)} g/mol = ${num(l, c, 4)} mol/L`),
      };
    }
    case 'mix': {
      const c1 = pick(r, [1, 0.5, 2]);
      const V1 = pick(r, [100, 200, 300]);
      const c2 = pick(r, [0.1, 0.2, 0.25]);
      const V2 = pick(r, [100, 200, 400]);
      const c = (c1 * V1 + c2 * V2) / (V1 + V2);
      return {
        kind: k,
        level: 2,
        text: both((l) =>
          l === 'de'
            ? `${V1} mL Kochsalzlösung (c = ${num(l, c1, 2)} mol/L) und ${V2} mL Kochsalzlösung (c = ${num(l, c2, 2)} mol/L) werden gemischt. Berechne die Konzentration der Mischung in mol/L.`
            : `${V1} mL of salt solution (c = ${num(l, c1, 2)} mol/L) and ${V2} mL of salt solution (c = ${num(l, c2, 2)} mol/L) are mixed. Calculate the concentration of the mixture in mol/L.`,
        ),
        answer: c,
        tol: 0.01,
        unit: 'mol/L',
        solution: both(
          (l) =>
            `n = ${num(l, c1, 2)} · ${num(l, V1 / 1000, 3)} + ${num(l, c2, 2)} · ${num(l, V2 / 1000, 3)} = ${num(l, (c1 * V1 + c2 * V2) / 1000, 3)} mol; V = ${num(l, (V1 + V2) / 1000, 3)} L; c = ${num(l, c, 3)} mol/L`,
        ),
      };
    }
    case 'waterToAdd': {
      const c1 = pick(r, [2, 1, 0.5]);
      const f = pick(r, [2, 4, 5, 10]);
      const V1 = pick(r, [50, 100, 25]);
      const water = V1 * (f - 1);
      return {
        kind: k,
        level: 2,
        text: both((l) =>
          l === 'de'
            ? `Du hast ${V1} mL Lösung mit c = ${num(l, c1, 1)} mol/L. Wie viel mL Wasser musst du dazugeben, damit c = ${num(l, c1 / f, 3)} mol/L wird?`
            : `You have ${V1} mL of solution with c = ${num(l, c1, 1)} mol/L. How many mL of water must you add to get c = ${num(l, c1 / f, 3)} mol/L?`,
        ),
        answer: water,
        tol: 0.01,
        unit: 'mL',
        solution: both((l) => `V₂ = c₁ · V₁ / c₂ = ${V1 * f} mL ${l === 'de' ? '(Faktor' : '(factor'} ${f}); ${l === 'de' ? 'Wasser' : 'water'}: ${V1 * f} mL − ${V1} mL = ${water} mL`),
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const t = input.trim().replace(/\s/g, '').replace(',', '.').replace(/(g\/l|mol\/l|mol|ml|g|%)$/i, '');
  if (!t || !/^[-+]?\d*\.?\d+$/.test(t)) return null;
  return Number(t);
}

export function checkTask(task: ConcTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.choices) return Math.round(x) === task.answer;
  return Math.abs(x - task.answer) <= Math.max(task.tol * Math.abs(task.answer), 1e-9);
}
