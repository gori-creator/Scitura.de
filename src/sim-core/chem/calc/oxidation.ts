/**
 * Oxidationszahlen und Redoxgleichungen.
 *
 * - `oxidationByRules`: Oxidationszahlen eines Teilchens nach den Schulregeln
 *   (Element 0, Fluor −I, Alkali-/Erdalkalimetalle, Wasserstoff, Sauerstoff,
 *   Halogene, Summe = Ladung) mit allen Rechenschritten. Widerspricht eine
 *   Regel der Summe (H₂O₂, OF₂, KO₂), fällt die schwächste Regel weg und das
 *   Element folgt aus der Summe. Kommt ein Bruch heraus (Fe₃O₄), ist es ein
 *   Mittelwert.
 * - `oxidationFromStructure`: je Atom aus einer Lewis-Struktur (`Molecule`):
 *   Bindungselektronen gehen an den elektronegativeren Partner, bei gleicher
 *   Elektronegativität je zur Hälfte; Oxidationszahl = Valenzelektronen −
 *   zugeordnete Elektronen.
 * - `halfEquation`, `redoxEquation`: Teil- und Gesamtgleichung nach der
 *   Halbreaktionsmethode mit Zwischenschritten (sauer: H⁺/H₂O, alkalisch:
 *   OH⁻/H₂O, Schmelze: O²⁻, ohne Medium: nur Atome und Elektronen).
 */
import { elementBySymbol, valenceElectrons } from '../elements';
import { parseFormula, type Equation, type Formula, type Term } from '../formula';
import { lonePairs, type Molecule } from '../draw/molecule';

/* ------------------------------------------------------------------ */
/* Brüche                                                              */
/* ------------------------------------------------------------------ */

/** Gekürzter Bruch mit positivem Nenner (Oxidationszahlen sind meist ganz). */
export interface OxFraction {
  num: number;
  den: number;
}

const igcd = (a: number, b: number): number => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};
const ilcm = (a: number, b: number): number => (a && b ? Math.abs(a * b) / igcd(a, b) : 0);

/** Bruch num/den, gekürzt. */
export function oxFraction(num: number, den = 1): OxFraction {
  if (den === 0) throw new Error('Nenner 0');
  if (den < 0) [num, den] = [-num, -den];
  const g = igcd(num, den) || 1;
  return { num: num / g, den: den / g };
}

/** Zahlenwert eines Bruchs. */
export const oxValue = (f: OxFraction): number => f.num / f.den;

/** Ist der Bruch ganzzahlig? */
export const isWhole = (f: OxFraction): boolean => f.den === 1;

const ROMAN: [number, string][] = [
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

/** Römische Zahl für 1 … 39 (Oxidationszahlen reichen bis VIII). */
export function romanNumeral(n: number): string {
  let rest = Math.abs(Math.round(n));
  let out = '';
  for (const [v, s] of ROMAN)
    while (rest >= v) {
      out += s;
      rest -= v;
    }
  return out;
}

/**
 * Oxidationszahl als Text: römisch „+IV“, „−II“, „0“ oder arabisch „+4“, „−2“;
 * Brüche immer arabisch („+8/3“). Minus als „−“.
 */
export function oxidationText(value: OxFraction | number, style: 'roman' | 'arabic' = 'roman'): string {
  const f = typeof value === 'number' ? oxFraction(value) : value;
  if (f.num === 0) return '0';
  const sign = f.num > 0 ? '+' : '−';
  if (f.den !== 1) return `${sign}${Math.abs(f.num)}/${f.den}`;
  return sign + (style === 'roman' ? romanNumeral(f.num) : String(Math.abs(f.num)));
}

/* ------------------------------------------------------------------ */
/* Regeln                                                              */
/* ------------------------------------------------------------------ */

export type OxRule =
  /** Elementares Teilchen ohne Ladung: 0 */
  | 'element'
  /** Einatomiges Ion: Ladung */
  | 'ion'
  /** Fluor: −I */
  | 'fluorine'
  /** Alkalimetall: +I */
  | 'alkali'
  /** Erdalkalimetall: +II */
  | 'alkaline-earth'
  /** Aluminium: +III */
  | 'aluminium'
  /** Wasserstoff: +I */
  | 'hydrogen'
  /** Wasserstoff in Metallhydriden: −I */
  | 'hydride'
  /** Sauerstoff: −II */
  | 'oxygen'
  /** Chlor, Brom, Iod ohne Sauerstoff/Fluor: −I */
  | 'halogen'
  /** Rest aus der Summe */
  | 'sum';

export interface OxStep {
  rule: OxRule;
  element: string;
  /** Zahl der Atome dieses Elements im Teilchen */
  count: number;
  value: OxFraction;
}

export interface OxConflict {
  /** Element, dessen Regel der Summe widersprach */
  element: string;
  /** Regel, die wegfiel */
  rule: OxRule;
  /** Wert nach der Regel */
  assumed: OxFraction;
  /** Summe, die mit der Regel herauskäme */
  sumWithRule: OxFraction;
}

export interface OxResult {
  formula: Formula;
  /** Oxidationszahl je Element (Mittelwert, falls ein Element verschieden gebunden ist) */
  values: Record<string, OxFraction>;
  /** angewendete Regeln in Reihenfolge, zuletzt der Rest aus der Summe */
  steps: OxStep[];
  /** Regel, die wegen eines Widerspruchs wegfiel (H₂O₂, OF₂, KO₂) */
  conflict?: OxConflict;
  /** true, wenn alle Elemente bestimmt sind */
  ok: boolean;
  /** Elemente, die sich mit den Regeln allein nicht bestimmen lassen */
  unknown: string[];
  /** true, wenn ein Wert ein Bruch ist (nur Mittelwert) */
  average: boolean;
}

/** Rangfolge der Regeln: Welche fällt bei einem Widerspruch zuerst weg? (spätere zuerst) */
const RULE_RANK: OxRule[] = ['fluorine', 'alkali', 'alkaline-earth', 'aluminium', 'hydride', 'hydrogen', 'oxygen', 'halogen'];

const isMetal = (symbol: string): boolean => {
  const c = elementBySymbol(symbol)?.category;
  return c === 'alkali' || c === 'alkaline-earth' || c === 'transition' || c === 'post-transition' || c === 'lanthanide' || c === 'actinide';
};

/** Elemente in der Reihenfolge der Formel. */
function elementOrder(f: Formula): string[] {
  const seen: string[] = [];
  for (const m of f.source.matchAll(/[A-Z][a-z]?/g)) if (f.atoms[m[0]] && !seen.includes(m[0])) seen.push(m[0]);
  for (const el of Object.keys(f.atoms)) if (!seen.includes(el)) seen.push(el);
  return seen;
}

/** Regel, die für ein Element im Teilchen gilt (ohne Summe), oder null. */
function ruleFor(el: string, f: Formula, order: readonly string[]): { rule: OxRule; value: number } | null {
  const others = order.filter((x) => x !== el);
  const cat = elementBySymbol(el)?.category;
  if (el === 'F') return { rule: 'fluorine', value: -1 };
  if (cat === 'alkali') return { rule: 'alkali', value: 1 };
  if (cat === 'alkaline-earth') return { rule: 'alkaline-earth', value: 2 };
  if (el === 'Al') return { rule: 'aluminium', value: 3 };
  if (el === 'H') return others.length > 0 && others.every(isMetal) ? { rule: 'hydride', value: -1 } : { rule: 'hydrogen', value: 1 };
  if (el === 'O') return { rule: 'oxygen', value: -2 };
  if (el === 'Cl' || el === 'Br' || el === 'I') {
    if (f.atoms.O || f.atoms.F) return null;
    // Nur das elektronegativste Halogen bekommt −I (ICl: Cl −I, I aus der Summe)
    const en = (s: string) => elementBySymbol(s)?.electronegativity ?? 0;
    const halogens = order.filter((x) => x === 'Cl' || x === 'Br' || x === 'I');
    const top = halogens.reduce((a, b) => (en(b) > en(a) ? b : a), halogens[0]!);
    return top === el ? { rule: 'halogen', value: -1 } : null;
  }
  return null;
}

/**
 * Oxidationszahlen eines Teilchens nach den Regeln (Formel wie „KMnO4“,
 * „SO4^2-“, „H2O2“, „Fe3O4“).
 */
export function oxidationByRules(input: Formula | string): OxResult {
  const f = typeof input === 'string' ? parseFormula(input) : input;
  const order = elementOrder(f);
  const values: Record<string, OxFraction> = {};
  const steps: OxStep[] = [];
  if (order.length === 0) return { formula: f, values, steps, ok: false, unknown: [], average: false };

  // Ein einziges Element: elementar oder Ion
  if (order.length === 1) {
    const el = order[0]!;
    const n = f.atoms[el]!;
    const value = oxFraction(f.charge, n);
    values[el] = value;
    steps.push({ rule: f.charge === 0 ? 'element' : n === 1 ? 'ion' : 'sum', element: el, count: n, value });
    return { formula: f, values, steps, ok: true, unknown: [], average: !isWhole(value) };
  }

  const fixed = new Map<string, { rule: OxRule; value: number }>();
  for (const el of order) {
    const r = ruleFor(el, f, order);
    if (r) fixed.set(el, r);
  }
  const sumOf = (m: Map<string, { value: number }>) => [...m].reduce((s, [el, r]) => s + r.value * f.atoms[el]!, 0);
  let unknown = order.filter((el) => !fixed.has(el));
  let conflict: OxConflict | undefined;

  // Alle Elemente durch Regeln belegt, aber die Summe stimmt nicht: schwächste Regel weglassen
  if (unknown.length === 0 && sumOf(fixed) !== f.charge) {
    const weakest = [...fixed.entries()].sort((a, b) => RULE_RANK.indexOf(b[1].rule) - RULE_RANK.indexOf(a[1].rule))[0]!;
    conflict = { element: weakest[0], rule: weakest[1].rule, assumed: oxFraction(weakest[1].value), sumWithRule: oxFraction(sumOf(fixed)) };
    fixed.delete(weakest[0]);
    unknown = [weakest[0]];
  }
  // Bei allen Elementen außer einem eine Regel: dieses aus der Summe.
  // Haben alle eine Regel, die Summe aber stimmt, ist nichts zu rechnen.
  for (const el of order) {
    const r = fixed.get(el);
    if (r) steps.push({ rule: r.rule, element: el, count: f.atoms[el]!, value: oxFraction(r.value) });
  }
  for (const [el, r] of fixed) values[el] = oxFraction(r.value);
  if (unknown.length === 1) {
    const el = unknown[0]!;
    const n = f.atoms[el]!;
    const value = oxFraction(f.charge - sumOf(fixed), n);
    values[el] = value;
    steps.push({ rule: 'sum', element: el, count: n, value });
    unknown = [];
  }
  const ok = unknown.length === 0;
  return { formula: f, values, steps, conflict, ok, unknown, average: Object.values(values).some((v) => !isWhole(v)) };
}

/** Oxidationszahl eines Elements in einem Teilchen (nach Regeln); null, wenn nicht bestimmbar. */
export function oxidationNumber(input: Formula | string, element: string): OxFraction | null {
  const r = oxidationByRules(input);
  return r.ok ? (r.values[element] ?? null) : null;
}

/* ------------------------------------------------------------------ */
/* Aus der Strukturformel                                              */
/* ------------------------------------------------------------------ */

export interface AtomOxidation {
  /** Valenzelektronen des neutralen Atoms */
  valence: number;
  /** Elektronen aus freien Elektronenpaaren und Einzelelektronen */
  nonbonding: number;
  /** zugeordnete Bindungselektronen */
  fromBonds: number;
  /** zugeordnete Elektronen insgesamt */
  assigned: number;
  /** Oxidationszahl = valence − assigned */
  value: number;
}

/**
 * Zuordnung eines Bindungselektronenpaars: Welcher Partner bekommt wie viele
 * Elektronen? Ergebnis für Atom a (Atom b bekommt 2·order − Ergebnis).
 */
export function bondElectronsTo(a: string, b: string, order: number): number {
  const ea = elementBySymbol(a)?.electronegativity ?? 0;
  const eb = elementBySymbol(b)?.electronegativity ?? 0;
  if (Math.abs(ea - eb) < 1e-9) return order;
  return ea > eb ? 2 * order : 0;
}

/** Oxidationszahl jedes Atoms einer Lewis-Struktur. */
export function oxidationFromStructure(mol: Molecule): AtomOxidation[] {
  const lp = lonePairs(mol);
  const out = mol.atoms.map((a, i) => {
    const el = elementBySymbol(a.el);
    const valence = el ? (valenceElectrons(el) ?? 0) : 0;
    const nonbonding = 2 * lp[i]! + (a.radical ?? 0);
    return { valence, nonbonding, fromBonds: 0, assigned: 0, value: 0 };
  });
  for (const b of mol.bonds) {
    const ea = mol.atoms[b.a]!.el;
    const eb = mol.atoms[b.b]!.el;
    const toA = bondElectronsTo(ea, eb, b.order);
    out[b.a]!.fromBonds += toA;
    out[b.b]!.fromBonds += 2 * b.order - toA;
  }
  for (const o of out) {
    o.assigned = o.nonbonding + o.fromBonds;
    o.value = o.valence - o.assigned;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Teilgleichungen und Redoxgleichungen                                */
/* ------------------------------------------------------------------ */

export type RedoxMedium = 'acidic' | 'basic' | 'oxide' | 'none';

export type HalfStepKind = 'start' | 'atoms' | 'electrons' | 'charge' | 'oxygen';

export interface HalfStep {
  kind: HalfStepKind;
  eq: Equation;
}

export interface HalfEquation {
  /** 'ox': Oxidationszahl steigt (Elektronen rechts), 'red': sie sinkt */
  kind: 'ox' | 'red';
  /** Element, dessen Oxidationszahl sich ändert */
  element: string;
  from: OxFraction;
  to: OxFraction;
  /** Zahl der übertragenen Elektronen */
  electrons: number;
  steps: HalfStep[];
  eq: Equation;
}

const ELECTRON = (): Formula => parseFormula('e-');
const keyOf = (f: Formula) => (f.electron ? 'e-' : `${f.source}`);

/** Kopie einer Seite mit n weiteren Teilchen `f` (gleiche Teilchen werden zusammengefasst). */
function addTo(side: readonly Term[], f: Formula, n: number): Term[] {
  if (n === 0) return [...side];
  const out = side.map((t) => ({ ...t }));
  const hit = out.find((t) => keyOf(t.formula) === keyOf(f));
  if (hit) hit.coefficient += n;
  else out.push({ coefficient: n, formula: f });
  return out.filter((t) => t.coefficient !== 0);
}

const atomsOn = (side: readonly Term[], el: string) => side.reduce((s, t) => s + (t.formula.atoms[el] ?? 0) * t.coefficient, 0);
const chargeOn = (side: readonly Term[]) => side.reduce((s, t) => s + t.formula.charge * t.coefficient, 0);
const copyEq = (eq: Equation): Equation => ({ reactants: eq.reactants.map((t) => ({ ...t })), products: eq.products.map((t) => ({ ...t })), arrow: eq.arrow });

/** Element, dessen Oxidationszahl sich zwischen den beiden Teilchen ändert (bevorzugt nicht H/O). */
function changingElement(a: OxResult, b: OxResult): string {
  const shared = Object.keys(a.formula.atoms).filter((el) => b.formula.atoms[el]);
  const changed = shared.filter((el) => a.values[el] && b.values[el] && oxValue(a.values[el]) !== oxValue(b.values[el]));
  const pick = changed.find((el) => el !== 'H' && el !== 'O') ?? changed[0];
  if (!pick) throw new Error(`Keine Änderung der Oxidationszahl zwischen ${a.formula.source} und ${b.formula.source}`);
  return pick;
}

/**
 * Teilgleichung „from → to“ nach der Halbreaktionsmethode. Schritte:
 * Ausgangsteilchen, Atome des Redox-Elements, Elektronen, Ladung (H⁺ bzw. OH⁻),
 * Sauerstoff (H₂O). Im Medium 'oxide' (Schmelze) gleicht O²⁻ den Sauerstoff aus,
 * bei 'none' entfallen Ladungs- und Sauerstoffschritt.
 */
export function halfEquation(fromInput: Formula | string, toInput: Formula | string, medium: RedoxMedium): HalfEquation {
  const from = typeof fromInput === 'string' ? parseFormula(fromInput) : fromInput;
  const to = typeof toInput === 'string' ? parseFormula(toInput) : toInput;
  const ra = oxidationByRules(from);
  const rb = oxidationByRules(to);
  const el = changingElement(ra, rb);
  const steps: HalfStep[] = [];
  let eq: Equation = { reactants: [{ coefficient: 1, formula: from }], products: [{ coefficient: 1, formula: to }], arrow: '→' };
  steps.push({ kind: 'start', eq: copyEq(eq) });

  // Atome des Redox-Elements
  const na = from.atoms[el]!;
  const nb = to.atoms[el]!;
  const l = ilcm(na, nb);
  eq.reactants[0]!.coefficient = l / na;
  eq.products[0]!.coefficient = l / nb;
  steps.push({ kind: 'atoms', eq: copyEq(eq) });

  // Elektronen = Änderung der Oxidationszahl-Summe des Elements (auch bei Mittelwerten ganz)
  const sumA = (ra.values[el]!.num * l) / ra.values[el]!.den;
  const sumB = (rb.values[el]!.num * l) / rb.values[el]!.den;
  const delta = Math.round(sumB - sumA);
  const kind: 'ox' | 'red' = delta > 0 ? 'ox' : 'red';
  const electrons = Math.abs(delta);
  if (kind === 'ox') eq = { ...eq, products: addTo(eq.products, ELECTRON(), electrons) };
  else eq = { ...eq, reactants: addTo(eq.reactants, ELECTRON(), electrons) };
  steps.push({ kind: 'electrons', eq: copyEq(eq) });

  if (medium === 'acidic' || medium === 'basic') {
    // Ladung ausgleichen
    const diff = chargeOn(eq.reactants) - chargeOn(eq.products);
    if (diff !== 0) {
      if (medium === 'acidic') {
        const h = parseFormula('H+');
        eq = diff < 0 ? { ...eq, reactants: addTo(eq.reactants, h, -diff) } : { ...eq, products: addTo(eq.products, h, diff) };
      } else {
        const oh = parseFormula('OH-');
        eq = diff > 0 ? { ...eq, reactants: addTo(eq.reactants, oh, diff) } : { ...eq, products: addTo(eq.products, oh, -diff) };
      }
      steps.push({ kind: 'charge', eq: copyEq(eq) });
    }
    // Sauerstoff mit Wasser
    const dO = atomsOn(eq.reactants, 'O') - atomsOn(eq.products, 'O');
    if (dO !== 0) {
      const w = parseFormula('H2O');
      eq = dO > 0 ? { ...eq, products: addTo(eq.products, w, dO) } : { ...eq, reactants: addTo(eq.reactants, w, -dO) };
      steps.push({ kind: 'oxygen', eq: copyEq(eq) });
    }
  } else if (medium === 'oxide') {
    const dO = atomsOn(eq.reactants, 'O') - atomsOn(eq.products, 'O');
    if (dO !== 0) {
      const o = parseFormula('O^2-');
      eq = dO > 0 ? { ...eq, products: addTo(eq.products, o, dO) } : { ...eq, reactants: addTo(eq.reactants, o, -dO) };
      steps.push({ kind: 'oxygen', eq: copyEq(eq) });
    }
  }
  return { kind, element: el, from: ra.values[el]!, to: rb.values[el]!, electrons, steps, eq };
}

export interface RedoxEquation {
  ox: HalfEquation;
  red: HalfEquation;
  /** kleinstes gemeinsames Vielfaches der Elektronenzahlen */
  lcm: number;
  factorOx: number;
  factorRed: number;
  /** beide Teilgleichungen mit Faktor, addiert (Elektronen noch auf beiden Seiten) */
  summed: Equation;
  /** gekürzt: Elektronen, H⁺, OH⁻, H₂O und gleiche Teilchen beidseitig gestrichen, gemeinsamer Teiler gekürzt */
  eq: Equation;
}

function scale(eq: Equation, k: number): Equation {
  return { reactants: eq.reactants.map((t) => ({ ...t, coefficient: t.coefficient * k })), products: eq.products.map((t) => ({ ...t, coefficient: t.coefficient * k })), arrow: eq.arrow };
}

/** Teilchen, die auf beiden Seiten stehen, gegeneinander streichen; gemeinsamen Teiler kürzen. */
export function cancelEquation(eq: Equation): Equation {
  let reactants = eq.reactants.map((t) => ({ ...t }));
  let products = eq.products.map((t) => ({ ...t }));
  for (const r of reactants) {
    const p = products.find((x) => keyOf(x.formula) === keyOf(r.formula));
    if (!p) continue;
    const m = Math.min(r.coefficient, p.coefficient);
    r.coefficient -= m;
    p.coefficient -= m;
  }
  reactants = reactants.filter((t) => t.coefficient > 0);
  products = products.filter((t) => t.coefficient > 0);
  const g = [...reactants, ...products].reduce((a, t) => igcd(a, t.coefficient), 0) || 1;
  return { reactants: reactants.map((t) => ({ ...t, coefficient: t.coefficient / g })), products: products.map((t) => ({ ...t, coefficient: t.coefficient / g })), arrow: eq.arrow };
}

/**
 * Redoxgleichung aus zwei Teilchenpaaren: `ox` = [Reduktionsmittel, oxidierte Form],
 * `red` = [Oxidationsmittel, reduzierte Form].
 */
export function redoxEquation(ox: [Formula | string, Formula | string], red: [Formula | string, Formula | string], medium: RedoxMedium): RedoxEquation {
  const ho = halfEquation(ox[0], ox[1], medium);
  const hr = halfEquation(red[0], red[1], medium);
  if (ho.kind !== 'ox' || hr.kind !== 'red') throw new Error('Paare vertauscht: erst Oxidation, dann Reduktion');
  const lcm = ilcm(ho.electrons, hr.electrons);
  const factorOx = lcm / ho.electrons;
  const factorRed = lcm / hr.electrons;
  const a = scale(ho.eq, factorOx);
  const b = scale(hr.eq, factorRed);
  let reactants: Term[] = a.reactants.map((t) => ({ ...t }));
  for (const t of b.reactants) reactants = addTo(reactants, t.formula, t.coefficient);
  let products: Term[] = a.products.map((t) => ({ ...t }));
  for (const t of b.products) products = addTo(products, t.formula, t.coefficient);
  const summed: Equation = { reactants, products, arrow: '→' };
  return { ox: ho, red: hr, lcm, factorOx, factorRed, summed, eq: cancelEquation(summed) };
}
