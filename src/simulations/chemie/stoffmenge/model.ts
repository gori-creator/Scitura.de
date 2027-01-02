/**
 * Rechenlogik „Stoffmenge und molare Masse“: Stoffe, n = m : M, N = n · N_A,
 * molare Masse aus der Formel, Aufgaben.
 */
import { AVOGADRO, elementBySymbol, FormulaError, molarMass, parseFormula } from '../../../sim-core/chem';

const L = (de: string, en: string) => ({ de, en });
export type Loc = { de: string; en: string };

export const NA = AVOGADRO;

/* ------------------------------------------------------------------ */
/* Stoffe                                                              */
/* ------------------------------------------------------------------ */

export type ParticleKind = 'atom' | 'molekuel' | 'ion';

export interface Substance {
  id: string;
  name: Loc;
  formula: string;
  /** Dichte bei 20 °C in g/cm³ */
  density: number;
  liquid: boolean;
  color: string;
  kind: ParticleKind;
}

export const SUBSTANCES: Substance[] = [
  { id: 'eisen', name: L('Eisen', 'Iron'), formula: 'Fe', density: 7.87, liquid: false, color: '#8b8f94', kind: 'atom' },
  { id: 'kupfer', name: L('Kupfer', 'Copper'), formula: 'Cu', density: 8.96, liquid: false, color: '#b8734a', kind: 'atom' },
  { id: 'aluminium', name: L('Aluminium', 'Aluminium'), formula: 'Al', density: 2.7, liquid: false, color: '#c3c7cc', kind: 'atom' },
  { id: 'gold', name: L('Gold', 'Gold'), formula: 'Au', density: 19.32, liquid: false, color: '#d4af37', kind: 'atom' },
  { id: 'kohlenstoff', name: L('Kohlenstoff (Graphit)', 'Carbon (graphite)'), formula: 'C', density: 2.26, liquid: false, color: '#3b3c3f', kind: 'atom' },
  { id: 'schwefel', name: L('Schwefel', 'Sulfur'), formula: 'S', density: 2.07, liquid: false, color: '#e6cf33', kind: 'atom' },
  { id: 'wasser', name: L('Wasser', 'Water'), formula: 'H2O', density: 1.0, liquid: true, color: '#8cc2ee', kind: 'molekuel' },
  { id: 'ethanol', name: L('Ethanol', 'Ethanol'), formula: 'C2H5OH', density: 0.79, liquid: true, color: '#cfe6f4', kind: 'molekuel' },
  { id: 'kochsalz', name: L('Kochsalz', 'Table salt'), formula: 'NaCl', density: 2.16, liquid: false, color: '#f2f2ef', kind: 'ion' },
  { id: 'zucker', name: L('Zucker', 'Sugar'), formula: 'C12H22O11', density: 1.59, liquid: false, color: '#f6f4ee', kind: 'molekuel' },
];

export const substanceById = (id: string): Substance => SUBSTANCES.find((s) => s.id === id) ?? SUBSTANCES[0]!;

export const PARTICLE_NAME: Record<ParticleKind, Loc> = {
  atom: L('Atome', 'atoms'),
  molekuel: L('Moleküle', 'molecules'),
  ion: L('Formeleinheiten (Na⁺Cl⁻)', 'formula units (Na⁺Cl⁻)'),
};

/** Molare Masse in g/mol aus der Formel */
export const molarMassOf = (s: Substance): number => molarMass(s.formula);

export interface Amount {
  m: number;
  M: number;
  n: number;
  N: number;
  /** Volumen in cm³ */
  V: number;
  /** Masse eines Teilchens in g */
  m1: number;
}

export function amount(s: Substance, m: number): Amount {
  const M = molarMassOf(s);
  const n = m / M;
  return { m, M, n, N: n * NA, V: m / s.density, m1: M / NA };
}

/** Wie lange (Jahre) dauert das Zählen, 1 Teilchen pro Sekunde */
export const countingYears = (N: number): number => N / (365.25 * 24 * 3600);

/* ------------------------------------------------------------------ */
/* Molare Masse aus der Formel                                         */
/* ------------------------------------------------------------------ */

export interface MassRow {
  symbol: string;
  name: Loc;
  count: number;
  M: number;
  total: number;
}

export type Breakdown = { ok: true; rows: MassRow[]; M: number } | { ok: false; error: Loc };

/** Elemente in der Reihenfolge des ersten Auftretens in der Formel */
export function breakdown(input: string): Breakdown {
  const t = input.trim();
  if (!t) return { ok: false, error: L('Gib eine Formel ein, z. B. H2SO4.', 'Enter a formula, e.g. H2SO4.') };
  try {
    const f = parseFormula(t);
    if (f.electron) return { ok: false, error: L('Ein Elektron hat praktisch keine Masse.', 'An electron has practically no mass.') };
    const order: string[] = [];
    for (const m of t.matchAll(/[A-Z][a-z]?/g)) if (!order.includes(m[0]) && m[0] in f.atoms) order.push(m[0]);
    for (const s of Object.keys(f.atoms)) if (!order.includes(s)) order.push(s);
    const rows = order.map((symbol) => {
      const el = elementBySymbol(symbol)!;
      const count = f.atoms[symbol]!;
      return { symbol, name: L(el.name.de, el.name.en), count, M: el.molarMass, total: el.molarMass * count };
    });
    return { ok: true, rows, M: rows.reduce((a, r) => a + r.total, 0) };
  } catch (e) {
    const reason = e instanceof FormulaError ? e.reason : null;
    return { ok: false, error: reason ? L(`Formel nicht lesbar: ${reason.de}`, `Cannot read formula: ${reason.en}`) : L('Formel nicht lesbar.', 'Cannot read formula.') };
  }
}

/* ------------------------------------------------------------------ */
/* Zahlen                                                              */
/* ------------------------------------------------------------------ */

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

/** Dezimalzahl mit d Nachkommastellen (deutsch mit Komma) */
export function num(lang: 'de' | 'en', x: number, d = 2): string {
  const s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d);
  const t = s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
  return (lang === 'de' ? t.replace('.', ',') : t).replace(/^-/, '−');
}

/** Wissenschaftliche Schreibweise „6,02 · 10²³“ */
export function sci(lang: 'de' | 'en', x: number, d = 2): string {
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  let mant = x / 10 ** e;
  if (Math.round(mant * 10 ** d) / 10 ** d >= 10) return sci(lang, x * 1.0000001, d);
  if (e >= -2 && e <= 3) return num(lang, x, Math.max(0, d - e));
  mant = Math.round(mant * 10 ** d) / 10 ** d;
  const ex = String(e).split('').map((c) => SUP[c] ?? c).join('');
  return `${num(lang, mant, d)} · 10${ex}`;
}

/** Sinnvolle Rundung je nach Größe */
export function smart(lang: 'de' | 'en', x: number): string {
  const a = Math.abs(x);
  if (a >= 1e4 || (a > 0 && a < 0.001)) return sci(lang, x, 2);
  return num(lang, x, a >= 100 ? 1 : a >= 1 ? 2 : 3);
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export function rng(seed: number): () => number {
  let s = (Math.floor(seed) * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

export type TaskKind = 'M' | 'nFromM' | 'mFromN' | 'NFromN' | 'compare' | 'atomsIn' | 'Mhard' | 'nFromNN' | 'particleMass' | 'sameMass' | 'mix' | 'counting';
export const TASK_KINDS: TaskKind[] = ['M', 'nFromM', 'mFromN', 'NFromN', 'compare', 'atomsIn', 'Mhard', 'nFromNN', 'particleMass', 'sameMass', 'mix', 'counting'];

export interface MolTask {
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
/** Formel mit tiefgestellten Zahlen; Faktoren wie die 5 in „·5H2O“ bleiben normal groß */
const ft = (s: string) => s.replace(/([A-Za-z)])(\d+)/g, (_, pre: string, d: string) => pre + d.split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)]).join(''));

function shuffle(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong.slice(0, 3)];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

/** Rundung der molaren Masse wie in der Schule (eine Nachkommastelle) */
const M1 = (f: string) => Math.round(molarMass(f) * 10) / 10;

export function makeTask(n: number): MolTask {
  const k = TASK_KINDS[(Math.max(1, Math.round(n)) - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 17);
  switch (k) {
    case 'M': {
      const f = pick(r, ['H2O', 'CO2', 'NaCl', 'O2', 'NH3', 'CH4']);
      const M = M1(f);
      return {
        kind: k,
        level: 1,
        text: L(`Berechne die molare Masse von ${ft(f)} in g/mol.`, `Calculate the molar mass of ${ft(f)} in g/mol.`),
        answer: M,
        tol: 0.01,
        unit: 'g/mol',
        solution: L(`M(${ft(f)}) ≈ ${num('de', M, 1)} g/mol – Summe der Atommassen aus dem Periodensystem.`, `M(${ft(f)}) ≈ ${num('en', M, 1)} g/mol – sum of the atomic masses from the periodic table.`),
      };
    }
    case 'nFromM': {
      const s = pick(r, SUBSTANCES.filter((x) => x.kind !== 'ion' && x.id !== 'zucker'));
      const M = M1(s.formula);
      const nn = pick(r, [0.5, 1, 2, 3, 0.25]);
      const m = Math.round(nn * M * 10) / 10;
      const res = m / M;
      return {
        kind: k,
        level: 1,
        text: L(`Wie viel mol sind ${num('de', m, 1)} g ${s.name.de}? (M = ${num('de', M, 1)} g/mol)`, `How many mol are ${num('en', m, 1)} g of ${s.name.en.toLowerCase()}? (M = ${num('en', M, 1)} g/mol)`),
        answer: res,
        tol: 0.02,
        unit: 'mol',
        solution: L(`n = m : M = ${num('de', m, 1)} g : ${num('de', M, 1)} g/mol ≈ ${num('de', res, 2)} mol`, `n = m : M = ${num('en', m, 1)} g : ${num('en', M, 1)} g/mol ≈ ${num('en', res, 2)} mol`),
      };
    }
    case 'mFromN': {
      const f = pick(r, ['H2O', 'CO2', 'NaCl', 'Fe', 'Cu']);
      const M = M1(f);
      const nn = pick(r, [0.5, 2, 3, 0.1, 1.5]);
      const m = nn * M;
      return {
        kind: k,
        level: 1,
        text: L(`Welche Masse (in g) haben ${num('de', nn, 2)} mol ${ft(f)}? (M = ${num('de', M, 1)} g/mol)`, `What is the mass (in g) of ${num('en', nn, 2)} mol of ${ft(f)}? (M = ${num('en', M, 1)} g/mol)`),
        answer: m,
        tol: 0.02,
        unit: 'g',
        solution: L(`m = n · M = ${num('de', nn, 2)} mol · ${num('de', M, 1)} g/mol ≈ ${num('de', m, 1)} g`, `m = n · M = ${num('en', nn, 2)} mol · ${num('en', M, 1)} g/mol ≈ ${num('en', m, 1)} g`),
      };
    }
    case 'NFromN': {
      const nn = pick(r, [2, 0.5, 3, 5, 0.1]);
      const N = nn * 6.022;
      return {
        kind: k,
        level: 1,
        text: L(`Wie viele Teilchen sind ${num('de', nn, 2)} mol? Gib die Zahl in Einheiten von 10²³ an.`, `How many particles are ${num('en', nn, 2)} mol? Give the number in units of 10²³.`),
        answer: N,
        tol: 0.01,
        unit: '· 10²³',
        solution: L(`N = n · N_A = ${num('de', nn, 2)} mol · 6,022 · 10²³ /mol = ${num('de', N, 2)} · 10²³`, `N = n · N_A = ${num('en', nn, 2)} mol · 6.022 · 10²³ /mol = ${num('en', N, 2)} · 10²³`),
      };
    }
    case 'compare': {
      const right = L('Gleich viele', 'The same number');
      const { choices, answer } = shuffle(r, right, [L('Im Eisen mehr', 'More in the iron'), L('Im Aluminium mehr', 'More in the aluminium'), L('Kann man nicht sagen', 'Cannot be said')]);
      return {
        kind: k,
        level: 1,
        text: L('1 mol Eisen (55,8 g) und 1 mol Aluminium (27,0 g): Wo sind mehr Atome?', '1 mol of iron (55.8 g) and 1 mol of aluminium (27.0 g): which has more atoms?'),
        choices,
        answer,
        tol: 0,
        solution: L('Gleich viele: 1 mol sind immer 6,022 · 10²³ Teilchen. Eisenatome sind nur schwerer.', 'The same: 1 mol is always 6.022 · 10²³ particles. Iron atoms are just heavier.'),
      };
    }
    case 'atomsIn': {
      const [f, per, el] = pick(r, [
        ['H2O', 2, 'H'],
        ['CO2', 2, 'O'],
        ['NH3', 3, 'H'],
        ['CH4', 4, 'H'],
        ['H2SO4', 4, 'O'],
      ] as [string, number, string][]);
      const nn = pick(r, [1, 2, 3, 0.5]);
      const res = nn * per;
      return {
        kind: k,
        level: 1,
        text: L(`Wie viel mol ${el}-Atome stecken in ${num('de', nn, 1)} mol ${ft(f)}?`, `How many mol of ${el} atoms are in ${num('en', nn, 1)} mol of ${ft(f)}?`),
        answer: res,
        tol: 0.001,
        unit: 'mol',
        solution: L(`Jedes ${ft(f)}-Teilchen enthält ${per} ${el}-Atome: ${num('de', nn, 1)} mol · ${per} = ${num('de', res, 1)} mol.`, `Each ${ft(f)} particle contains ${per} ${el} atoms: ${num('en', nn, 1)} mol · ${per} = ${num('en', res, 1)} mol.`),
      };
    }
    case 'Mhard': {
      const f = pick(r, ['H2SO4', 'CaCO3', 'C6H12O6', 'Ca(OH)2', 'Al2(SO4)3', 'CuSO4·5H2O']);
      const M = M1(f);
      return {
        kind: k,
        level: 2,
        text: L(`Berechne die molare Masse von ${ft(f)} in g/mol.`, `Calculate the molar mass of ${ft(f)} in g/mol.`),
        answer: M,
        tol: 0.005,
        unit: 'g/mol',
        solution: L(`M(${ft(f)}) ≈ ${num('de', M, 1)} g/mol. Klammern und Kristallwasser mitzählen.`, `M(${ft(f)}) ≈ ${num('en', M, 1)} g/mol. Count brackets and water of crystallisation.`),
      };
    }
    case 'nFromNN': {
      const N = pick(r, [3.011, 12.044, 1.2044, 30.11]);
      const nn = N / 6.022;
      return {
        kind: k,
        level: 2,
        text: L(`Eine Probe enthält ${sci('de', N * 1e23, 3)} Moleküle. Wie viel mol sind das?`, `A sample contains ${sci('en', N * 1e23, 3)} molecules. How many mol is that?`),
        answer: nn,
        tol: 0.01,
        unit: 'mol',
        solution: L(`n = N : N_A = ${sci('de', N * 1e23, 3)} : 6,022 · 10²³ /mol = ${num('de', nn, 2)} mol`, `n = N : N_A = ${sci('en', N * 1e23, 3)} : 6.022 · 10²³ /mol = ${num('en', nn, 2)} mol`),
      };
    }
    case 'particleMass': {
      const f = pick(r, ['H2O', 'Fe', 'CO2', 'Au']);
      const M = molarMass(f);
      const m1 = (M / NA) * 1e23;
      return {
        kind: k,
        level: 2,
        text: L(`Wie schwer ist ein einzelnes ${ft(f)}-Teilchen? Gib die Masse in 10⁻²³ g an.`, `How heavy is a single ${ft(f)} particle? Give the mass in 10⁻²³ g.`),
        answer: m1,
        tol: 0.01,
        unit: '· 10⁻²³ g',
        solution: L(`m = M : N_A = ${num('de', M, 1)} g/mol : 6,022 · 10²³ /mol ≈ ${num('de', m1, 2)} · 10⁻²³ g`, `m = M : N_A = ${num('en', M, 1)} g/mol : 6.022 · 10²³ /mol ≈ ${num('en', m1, 2)} · 10⁻²³ g`),
      };
    }
    case 'sameMass': {
      const right = L('Aluminium', 'aluminium');
      const { choices, answer } = shuffle(r, right, [L('Eisen', 'iron'), L('Kupfer', 'copper'), L('Gold', 'gold')]);
      return {
        kind: k,
        level: 2,
        text: L('Je 10 g Eisen, Kupfer, Gold und Aluminium: In welcher Probe sind die meisten Atome?', '10 g each of iron, copper, gold and aluminium: which sample has the most atoms?'),
        choices,
        answer,
        tol: 0,
        solution: L('Aluminium hat die kleinste molare Masse (27,0 g/mol). Bei gleicher Masse ist n = m : M dann am größten.', 'Aluminium has the smallest molar mass (27.0 g/mol). For the same mass n = m : M is then largest.'),
      };
    }
    case 'mix': {
      const m = pick(r, [9, 18, 36, 45]);
      const nn = m / M1('H2O');
      const atoms = nn * 3;
      return {
        kind: k,
        level: 2,
        text: L(`Wie viel mol Atome (H und O zusammen) stecken in ${m} g Wasser?`, `How many mol of atoms (H and O together) are in ${m} g of water?`),
        answer: atoms,
        tol: 0.02,
        unit: 'mol',
        solution: L(`n(H₂O) = ${m} g : 18,0 g/mol = ${num('de', nn, 2)} mol; jedes Molekül hat 3 Atome: ${num('de', atoms, 2)} mol Atome.`, `n(H₂O) = ${m} g : 18.0 g/mol = ${num('en', nn, 2)} mol; each molecule has 3 atoms: ${num('en', atoms, 2)} mol of atoms.`),
      };
    }
    case 'counting': {
      const right = L('etwa 19 Billiarden Jahre (1,9 · 10¹⁶ Jahre)', 'about 19 quadrillion years (1.9 · 10¹⁶ years)');
      const { choices, answer } = shuffle(r, right, [L('etwa 19 Jahre', 'about 19 years'), L('etwa 19 Millionen Jahre', 'about 19 million years'), L('etwa 1900 Jahre', 'about 1900 years')]);
      return {
        kind: k,
        level: 2,
        text: L('Du zählst die Moleküle in 18 g Wasser (1 mol), eins pro Sekunde, ohne Pause. Wie lange dauert das?', 'You count the molecules in 18 g of water (1 mol), one per second, without a break. How long does it take?'),
        choices,
        answer,
        tol: 0,
        solution: L('6,022 · 10²³ s : (3,16 · 10⁷ s pro Jahr) ≈ 1,9 · 10¹⁶ Jahre – mehr als eine Million Mal so alt wie das Universum. Darum zählt man durch Wiegen.', '6.022 · 10²³ s : (3.16 · 10⁷ s per year) ≈ 1.9 · 10¹⁶ years – more than a million times the age of the universe. That is why we count by weighing.'),
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const t = input.trim().replace(/\s/g, '').replace(',', '.').replace(/(g\/mol|mol|g)$/i, '');
  if (!t || !/^[-+]?\d*\.?\d+$/.test(t)) return null;
  return Number(t);
}

export function checkTask(task: MolTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.choices) return Math.round(x) === task.answer;
  return Math.abs(x - task.answer) <= Math.max(task.tol * Math.abs(task.answer), 1e-9);
}

