/**
 * Formel-Werkzeug: chemische Formeln und Reaktionsgleichungen lesen,
 * Atome zählen, molare Masse, Bilanz prüfen, Gleichungen ausgleichen und
 * als Text mit Tief-/Hochstellung ausgeben.
 *
 * Schreibweise der Formeln (ASCII oder Unicode):
 * - Elemente mit Anzahl: `H2O`, `C6H12O6`, `H₂O`
 * - Klammern: `Ca(OH)2`, `[Fe(CN)6]^4-`
 * - Hydrate: `CuSO4·5H2O` (auch `CuSO4*5H2O`)
 * - Ladung am Ende: `Na+`, `Cl-`, `SO4^2-`, `Fe^3+`, `SO₄²⁻`; ohne `^` gilt nur
 *   ein einzelnes `+`/`−` (bei `SO42-` wäre unklar, was Index und was Ladung ist)
 * - Elektron: `e-` oder `e⁻`
 * - Radikal: Punkt am Ende oder am Anfang (`Cl·`, `CH3·`, `·CH3`, auch `•`);
 *   der Punkt zählt ungepaarte Elektronen, ändert Atome und Ladung nicht.
 *   Ein Punkt mitten in der Formel bleibt der Hydratpunkt (`CuSO4·5H2O`).
 * - Aggregatzustand am Ende: `(s)`, `(l)`, `(g)`, `(aq)`
 *
 * Gleichungen: Teilchen mit `+` getrennt, Pfeil `->`, `→`, `<=>`, `⇌` oder `=`,
 * Koeffizienten davor (`2 H2 + O2 -> 2 H2O`, auch ohne Leerzeichen `2H2`).
 */
import { elementBySymbol } from './elements';

export type State = 's' | 'l' | 'g' | 'aq';

export interface Formula {
  /** Eingabe ohne Aggregatzustand, z. B. „SO4^2-“. */
  source: string;
  /** Atome je Element (Hydratwasser mitgezählt). */
  atoms: Record<string, number>;
  charge: number;
  state?: State;
  /** true für das Elektron `e-`. */
  electron: boolean;
  /** Zahl der ungepaarten Elektronen (Radikalpunkte), fehlt bei Nicht-Radikalen. */
  radical?: number;
}

export class FormulaError extends Error {
  constructor(
    message: string,
    /** Kurzer Grund für die Anzeige, zweisprachig. */
    readonly reason: { de: string; en: string },
  ) {
    super(message);
    this.name = 'FormulaError';
  }
}

const SUB_DIGITS = '₀₁₂₃₄₅₆₇₈₉';
const SUP_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Unicode-Tief- und Hochzahlen sowie Sonderzeichen in die ASCII-Schreibweise bringen. */
function normalize(input: string): string {
  let out = '';
  let inSup = false;
  for (const ch of input.trim()) {
    const sub = SUB_DIGITS.indexOf(ch);
    const sup = SUP_DIGITS.indexOf(ch);
    if (sub >= 0) {
      out += String(sub);
      inSup = false;
    } else if (sup >= 0 || ch === '⁺' || ch === '⁻') {
      if (!inSup) out += '^';
      inSup = true;
      out += sup >= 0 ? String(sup) : ch === '⁺' ? '+' : '-';
    } else {
      inSup = false;
      out += ch === '−' || ch === '–' ? '-' : ch === '*' || ch === '•' || ch === '∙' ? '·' : ch;
    }
  }
  return out;
}

const err = (message: string, de: string, en: string) => new FormulaError(message, { de, en });

/** Liest eine Formel. Wirft `FormulaError` mit verständlichem Grund. */
export function parseFormula(input: string): Formula {
  let s = normalize(input).replace(/\s+/g, '');
  if (!s) throw err('empty formula', 'Leere Formel', 'Empty formula');

  let state: State | undefined;
  const stateMatch = /\((s|l|g|aq)\)$/.exec(s);
  if (stateMatch) {
    state = stateMatch[1] as State;
    s = s.slice(0, -stateMatch[0].length);
  }

  // Ladung am Ende abtrennen
  let charge = 0;
  const caret = /\^(\d*)([+-])$/.exec(s);
  if (caret) {
    charge = (caret[1] ? Number(caret[1]) : 1) * (caret[2] === '+' ? 1 : -1);
    s = s.slice(0, -caret[0].length);
  } else if (/[+-]$/.test(s)) {
    charge = s.endsWith('+') ? 1 : -1;
    s = s.slice(0, -1);
  }
  // Radikalpunkte am Ende oder am Anfang (nach dem Abtrennen der Ladung: „O2·-“ ist ein Radikal-Anion)
  let radical = 0;
  while (s.endsWith('·')) {
    radical++;
    s = s.slice(0, -1);
  }
  while (s.startsWith('·')) {
    radical++;
    s = s.slice(1);
  }
  if (/[+^-]/.test(s)) throw err(`bad charge in ${input}`, 'Ladung nur am Ende angeben (z. B. SO4^2-)', 'Put the charge at the end (e.g. SO4^2-)');

  if (s === 'e') {
    if (charge !== -1) throw err(`bad electron ${input}`, 'Elektron als e- schreiben', 'Write the electron as e-');
    return { source: input.trim(), atoms: {}, charge: -1, state, electron: true };
  }

  const atoms: Record<string, number> = {};
  const parts = s.split('·');
  for (const [index, part] of parts.entries()) {
    let body = part;
    let factor = 1;
    if (index > 0) {
      const lead = /^(\d+)/.exec(part);
      if (lead) {
        factor = Number(lead[1]);
        body = part.slice(lead[1]!.length);
      }
    }
    if (!body) throw err(`empty part in ${input}`, 'Leerer Teil nach „·“', 'Empty part after “·”');
    const counts = parseGroup(body, input);
    for (const [el, n] of Object.entries(counts)) atoms[el] = (atoms[el] ?? 0) + n * factor;
  }
  const source = normalize(input).replace(/\s+/g, '').replace(/\((s|l|g|aq)\)$/, '');
  return { source, atoms, charge, state, electron: false, ...(radical ? { radical } : {}) };
}

/** Liest Elemente, Zahlen und Klammern (rekursiv über einen Stapel). */
function parseGroup(s: string, input: string): Record<string, number> {
  const stack: Record<string, number>[] = [{}];
  const closers: string[] = [];
  let i = 0;
  const readNumber = () => {
    const m = /^\d+/.exec(s.slice(i));
    if (!m) return 1;
    i += m[0].length;
    const n = Number(m[0]);
    if (n === 0) throw err(`zero count in ${input}`, 'Anzahl 0 ist nicht erlaubt', 'A count of 0 is not allowed');
    return n;
  };
  while (i < s.length) {
    const ch = s[i]!;
    if (ch === '(' || ch === '[') {
      stack.push({});
      closers.push(ch === '(' ? ')' : ']');
      i++;
    } else if (ch === ')' || ch === ']') {
      if (closers.pop() !== ch) throw err(`unbalanced bracket in ${input}`, 'Klammern passen nicht zusammen', 'Brackets do not match');
      i++;
      const n = readNumber();
      const inner = stack.pop()!;
      const outer = stack[stack.length - 1]!;
      if (Object.keys(inner).length === 0) throw err(`empty brackets in ${input}`, 'Leere Klammer', 'Empty brackets');
      for (const [el, c] of Object.entries(inner)) outer[el] = (outer[el] ?? 0) + c * n;
    } else if (/[A-Z]/.test(ch)) {
      const m = /^[A-Z][a-z]?/.exec(s.slice(i))!;
      let symbol = m[0];
      // Zweiter Buchstabe klein gehört zum Symbol („Co“ Cobalt, „CO“ Kohlenstoffmonoxid)
      if (symbol.length === 2 && !elementBySymbol(symbol)) symbol = symbol[0]!;
      if (!elementBySymbol(symbol)) throw err(`unknown element ${symbol} in ${input}`, `Unbekanntes Element „${symbol}“`, `Unknown element “${symbol}”`);
      i += symbol.length;
      const n = readNumber();
      const top = stack[stack.length - 1]!;
      top[symbol] = (top[symbol] ?? 0) + n;
    } else {
      throw err(`unexpected ${ch} in ${input}`, `Unerwartetes Zeichen „${ch}“`, `Unexpected character “${ch}”`);
    }
  }
  if (closers.length) throw err(`unclosed bracket in ${input}`, 'Klammer nicht geschlossen', 'Bracket not closed');
  return stack[0]!;
}

/** Molare Masse in g/mol (Elektronenmasse vernachlässigt). */
export function molarMass(formula: Formula | string): number {
  const f = typeof formula === 'string' ? parseFormula(formula) : formula;
  let m = 0;
  for (const [el, n] of Object.entries(f.atoms)) m += elementBySymbol(el)!.molarMass * n;
  return m;
}

/** Summenformel in Hill-Reihenfolge (C, H, dann alphabetisch; ohne C alphabetisch). */
export function hillFormula(formula: Formula | string): string {
  const f = typeof formula === 'string' ? parseFormula(formula) : formula;
  const symbols = Object.keys(f.atoms).sort();
  const order = 'C' in f.atoms ? ['C', ...('H' in f.atoms ? ['H'] : []), ...symbols.filter((s) => s !== 'C' && s !== 'H')] : symbols;
  return order.map((s) => s + (f.atoms[s] === 1 ? '' : f.atoms[s])).join('');
}

/** Hochgestellte Ladung als Unicode, z. B. 2 → „²⁺“, −1 → „⁻“. */
export function chargeText(charge: number): string {
  if (charge === 0) return '';
  const n = Math.abs(charge);
  const digits = n === 1 ? '' : String(n).replace(/\d/g, (d) => SUP_DIGITS[Number(d)]!);
  return digits + (charge > 0 ? '⁺' : '⁻');
}

/**
 * Formel als Unicode-Text: Zahlen nach Elementen und Klammern tiefgestellt,
 * Ladung hochgestellt, Hydratpunkt „·“, Zustand in Klammern, z. B. „SO₄²⁻(aq)“.
 */
export function formulaText(formula: Formula | string, options: { state?: boolean } = {}): string {
  const f = typeof formula === 'string' ? parseFormula(formula) : formula;
  if (f.electron) return 'e⁻';
  const body = f.source.replace(/\^(\d*)([+-])$/, '').replace(/[+-]$/, '');
  let out = '';
  for (let i = 0; i < body.length; i++) {
    const ch = body[i]!;
    // Zahl direkt hinter „·“ ist Faktor (normal), sonst Index (tief)
    if (/\d/.test(ch) && i > 0 && body[i - 1] !== '·' && !/^\d+$/.test(body.slice(body.lastIndexOf('·', i) + 1, i + 1))) {
      out += SUB_DIGITS[Number(ch)];
    } else out += ch;
  }
  out += chargeText(f.charge);
  if (options.state !== false && f.state) out += `(${f.state})`;
  return out;
}

// ---------------------------------------------------------------------------
// Gleichungen

export interface Term {
  coefficient: number;
  formula: Formula;
}

export type Arrow = '→' | '⇌';

export interface Equation {
  reactants: Term[];
  products: Term[];
  arrow: Arrow;
}

const ARROW = /\s*(<=>|<->|⇌|⇄|->|→|=)\s*/;

/** Liest eine Gleichung; fehlende Koeffizienten sind 1. */
export function parseEquation(input: string): Equation {
  const parts = input.split(ARROW);
  if (parts.length !== 3) throw err(`need one arrow in ${input}`, 'Genau einen Reaktionspfeil angeben', 'Give exactly one reaction arrow');
  const arrow: Arrow = /<=>|<->|⇌|⇄/.test(parts[1]!) ? '⇌' : '→';
  return { reactants: parseSide(parts[0]!), products: parseSide(parts[2]!), arrow };
}

/**
 * Trennt eine Seite an den „+“ zwischen Teilchen. Ein „+“ ist Ladung, wenn es
 * direkt an einem Zeichen hängt und danach Ende, Leerzeichen, „+“ oder „(“
 * (Aggregatzustand) kommt: „Na+ + Cl-“, „Na++Cl-“, „H2+O2“.
 * (Ohne Lookbehind im regulären Ausdruck, den Safari 15 nicht kennt.)
 */
function splitSide(side: string): string[] {
  const pieces: string[] = [];
  let current = '';
  for (let i = 0; i < side.length; i++) {
    const ch = side[i]!;
    if (ch === '+') {
      const prev = side[i - 1];
      const next = side[i + 1];
      const isCharge = prev !== undefined && !/\s/.test(prev) && (next === undefined || /[\s+(]/.test(next));
      if (!isCharge) {
        pieces.push(current);
        current = '';
        continue;
      }
    }
    current += ch;
  }
  pieces.push(current);
  return pieces.map((p) => p.trim()).filter(Boolean);
}

function parseSide(side: string): Term[] {
  const pieces = splitSide(side);
  if (!pieces.length) throw err(`empty side`, 'Eine Seite der Gleichung ist leer', 'One side of the equation is empty');
  return pieces.map((p) => {
    const m = /^(\d+)\s*(?=[A-Z[(e])/.exec(p);
    const coefficient = m ? Number(m[1]) : 1;
    if (coefficient === 0) throw err(`zero coefficient`, 'Koeffizient 0 ist nicht erlaubt', 'A coefficient of 0 is not allowed');
    return { coefficient, formula: parseFormula(m ? p.slice(m[0].length) : p) };
  });
}

export interface BalanceCheck {
  balanced: boolean;
  /** Atome je Element: links minus rechts (nur Elemente mit Unterschied). */
  atomDifference: Record<string, number>;
  /** Ladung links minus rechts. */
  chargeDifference: number;
}

/** Prüft Atom- und Ladungsbilanz. */
export function checkBalance(eq: Equation): BalanceCheck {
  const diff: Record<string, number> = {};
  let charge = 0;
  const add = (terms: Term[], sign: number) => {
    for (const t of terms) {
      for (const [el, n] of Object.entries(t.formula.atoms)) diff[el] = (diff[el] ?? 0) + sign * n * t.coefficient;
      charge += sign * t.formula.charge * t.coefficient;
    }
  };
  add(eq.reactants, 1);
  add(eq.products, -1);
  for (const el of Object.keys(diff)) if (diff[el] === 0) delete diff[el];
  return { balanced: Object.keys(diff).length === 0 && charge === 0, atomDifference: diff, chargeDifference: charge };
}

// Ganzzahlige Bruchrechnung für das exakte Ausgleichen

type Frac = [num: bigint, den: bigint];
const gcd = (a: bigint, b: bigint): bigint => {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b) [a, b] = [b, a % b];
  return a;
};
const frac = (n: bigint, d: bigint = 1n): Frac => {
  if (d < 0n) [n, d] = [-n, -d];
  const g = gcd(n, d) || 1n;
  return [n / g, d / g];
};
const sub = (a: Frac, b: Frac): Frac => frac(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a: Frac, b: Frac): Frac => frac(a[0] * b[0], a[1] * b[1]);
const div = (a: Frac, b: Frac): Frac => frac(a[0] * b[1], a[1] * b[0]);

/**
 * Gleicht eine Gleichung aus: kleinste positive ganze Koeffizienten, so dass
 * Atome und Ladung stimmen. Vorhandene Koeffizienten werden ignoriert.
 * Wirft `FormulaError`, wenn es keine oder keine eindeutige Lösung gibt.
 */
export function balance(eq: Equation): Equation {
  const terms = [...eq.reactants, ...eq.products];
  const nR = eq.reactants.length;
  const elements = [...new Set(terms.flatMap((t) => Object.keys(t.formula.atoms)))];
  const rows: Frac[][] = elements.map((el) => terms.map((t, j) => frac(BigInt((t.formula.atoms[el] ?? 0) * (j < nR ? 1 : -1)))));
  if (terms.some((t) => t.formula.charge !== 0)) rows.push(terms.map((t, j) => frac(BigInt(t.formula.charge * (j < nR ? 1 : -1)))));

  // Gauß-Jordan auf reduzierte Stufenform
  const cols = terms.length;
  const pivots: number[] = [];
  let r = 0;
  for (let c = 0; c < cols && r < rows.length; c++) {
    const p = rows.findIndex((row, k) => k >= r && row[c]![0] !== 0n);
    if (p < 0) continue;
    [rows[r], rows[p]] = [rows[p]!, rows[r]!];
    const pv = rows[r]![c]!;
    rows[r] = rows[r]!.map((v) => div(v, pv));
    for (let k = 0; k < rows.length; k++) {
      if (k === r || rows[k]![c]![0] === 0n) continue;
      const f = rows[k]![c]!;
      rows[k] = rows[k]!.map((v, j) => sub(v, mul(f, rows[r]![j]!)));
    }
    pivots.push(c);
    r++;
  }
  const free = Array.from({ length: cols }, (_, c) => c).filter((c) => !pivots.includes(c));
  if (free.length === 0) throw err('no solution', 'Lässt sich nicht ausgleichen', 'Cannot be balanced');
  if (free.length > 1) throw err('ambiguous', 'Mehrdeutig: mehrere unabhängige Reaktionen', 'Ambiguous: several independent reactions');

  const f = free[0]!;
  const x: Frac[] = Array.from({ length: cols }, () => frac(0n));
  x[f] = frac(1n);
  pivots.forEach((c, k) => (x[c] = frac(-rows[k]![f]![0], rows[k]![f]![1])));
  // auf ganze Zahlen bringen und kürzen
  const lcm = x.reduce((acc, v) => (acc * v[1]) / gcd(acc, v[1]), 1n);
  let ints = x.map((v) => (v[0] * lcm) / v[1]);
  const g = ints.reduce((acc, v) => gcd(acc, v), 0n);
  ints = ints.map((v) => v / g);
  if (ints.every((v) => v <= 0n)) ints = ints.map((v) => -v);
  if (ints.some((v) => v <= 0n)) throw err('not positive', 'Keine Lösung mit positiven Koeffizienten (Teilchen auf der falschen Seite?)', 'No solution with positive coefficients (species on the wrong side?)');

  const withCoef = (t: Term, k: number): Term => ({ coefficient: Number(ints[k]), formula: t.formula });
  return {
    reactants: eq.reactants.map((t, k) => withCoef(t, k)),
    products: eq.products.map((t, k) => withCoef(t, nR + k)),
    arrow: eq.arrow,
  };
}

/** Gleichung als Unicode-Text, z. B. „2 H₂ + O₂ → 2 H₂O“. */
export function equationText(eq: Equation, options: { state?: boolean } = {}): string {
  const side = (terms: Term[]) => terms.map((t) => (t.coefficient === 1 ? '' : `${t.coefficient} `) + formulaText(t.formula, options)).join(' + ');
  return `${side(eq.reactants)} ${eq.arrow} ${side(eq.products)}`;
}
