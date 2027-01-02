/**
 * Rechenlogik „Stammbäume beim Menschen“ (ohne Zeichnen).
 *
 * Erbgänge werden durch vollständiges Einsetzen aller Genotypen geprüft. Neumutationen sind
 * ausgeschlossen, jeder Träger zeigt das Merkmal wie vom Erbgang vorgegeben.
 * Allele: „A“ dominant, „a“ rezessiv. Bei X-chromosomalen Erbgängen hat ein Mann (XY) nur ein Allel.
 */
import { seededRandom } from '../../../sim-core';

export type Mode = 'ad' | 'ar' | 'xd' | 'xr';
export const MODES: readonly Mode[] = ['ad', 'ar', 'xd', 'xr'];
export const isX = (m: Mode): boolean => m[0] === 'x';
export const isDom = (m: Mode): boolean => m[1] === 'd';

export interface Person {
  id: number;
  sex: 'm' | 'f';
  aff: boolean;
  /** Generation ab 0 */
  gen: number;
  /** Lage waagrecht, 0 … 1 */
  x: number;
  parents?: readonly [number, number];
}

export type Pedigree = readonly Person[];

/* ---------------- Genotypen einsetzen ---------------- */

/** Alle Genotypen, die eine Person bei diesem Erbgang überhaupt haben kann (ohne Merkmal) */
const universe = (p: Person, mode: Mode): string[] => (isX(mode) && p.sex === 'm' ? ['A', 'a'] : ['AA', 'Aa', 'aa']);

export const shows = (g: string, mode: Mode): boolean => (isDom(mode) ? g.includes('A') : !g.includes('A'));

const join = (a: string, b: string): string => (a === 'A' ? a + b : b + a);

/** Alle Genotypen, die ein Kind von diesen Eltern bekommen kann */
export function childGenotypes(father: string, mother: string, sex: 'm' | 'f', mode: Mode): string[] {
  const out = new Set<string>();
  for (const m of mother) {
    if (isX(mode) && sex === 'm') out.add(m);
    else for (const f of father) out.add(join(f, m));
  }
  return [...out];
}

export interface SolveOptions {
  /** Merkmal selten: Wer einheiratet und es nicht hat, trägt das Allel nicht */
  rare?: boolean;
  /** nur das Merkmal dieser Personen zählt (für die Suche nach der Widerspruchsstelle) */
  known?: ReadonlySet<number>;
}

/** eingeheiratet: ohne Eltern im Stammbaum, nicht in der ersten Generation */
export const marriedIn = (p: Person): boolean => !p.parents && p.gen > 0;

/** Mögliche Genotypen je Person, `null`: Der Erbgang passt nicht. */
export function solve(ped: Pedigree, mode: Mode, o: SolveOptions = {}): Map<number, Set<string>> | null {
  const byId = new Map(ped.map((p) => [p.id, p]));
  const options = (p: Person): string[] => {
    let list = universe(p, mode);
    if (!o.known || o.known.has(p.id)) {
      list = list.filter((g) => shows(g, mode) === p.aff);
      if (o.rare && marriedIn(p) && !p.aff) list = list.filter((g) => !g.includes(isDom(mode) ? 'A' : 'a'));
    }
    return list;
  };
  // Eltern vor Kindern
  const order = [...ped].sort((a, b) => a.gen - b.gen);
  const chosen = new Map<number, string>();
  const seen = new Map<number, Set<string>>(ped.map((p) => [p.id, new Set<string>()]));
  let found = false;
  const visit = (i: number): void => {
    if (i === order.length) {
      found = true;
      for (const [id, g] of chosen) seen.get(id)!.add(g);
      return;
    }
    const p = order[i]!;
    let list = options(p);
    if (p.parents) {
      const [x, y] = p.parents;
      const fa = byId.get(x)!.sex === 'm' ? x : y;
      const mo = fa === x ? y : x;
      const kids = childGenotypes(chosen.get(fa)!, chosen.get(mo)!, p.sex, mode);
      list = list.filter((g) => kids.includes(g));
    }
    for (const g of list) {
      chosen.set(p.id, g);
      visit(i + 1);
      chosen.delete(p.id);
    }
  };
  visit(0);
  return found ? seen : null;
}

export const possibleModes = (ped: Pedigree, rare = false): Mode[] => MODES.filter((m) => solve(ped, m, { rare }) !== null);

/** Kleinste Gruppe von Personen, deren Merkmale sich bei diesem Erbgang widersprechen (leer: passt) */
export function conflict(ped: Pedigree, mode: Mode, rare = false): number[] {
  if (solve(ped, mode, { rare })) return [];
  const known = new Set(ped.map((p) => p.id));
  for (const p of [...ped].reverse()) {
    known.delete(p.id);
    if (solve(ped, mode, { rare, known })) known.add(p.id);
  }
  return [...known].sort((a, b) => a - b);
}

export type Why =
  /** dominant: Kind mit Merkmal, beide Eltern ohne */
  | { key: 'domNeu'; child: number; parents: readonly [number, number] }
  /** rezessiv: beide Eltern mit Merkmal, Kind ohne */
  | { key: 'rezFrei'; child: number; parents: readonly [number, number] }
  /** X-rezessiv: Tochter mit, Vater ohne Merkmal */
  | { key: 'xrTochter'; child: number; parent: number }
  /** X-rezessiv: Mutter mit, Sohn ohne Merkmal */
  | { key: 'xrSohn'; child: number; parent: number }
  /** X-dominant: Vater mit, Tochter ohne Merkmal */
  | { key: 'xdTochter'; child: number; parent: number }
  /** X-dominant: Sohn mit, Mutter ohne Merkmal */
  | { key: 'xdSohn'; child: number; parent: number }
  /** selten: Eingeheiratete tragen das Allel nicht, das Kind hat das Merkmal */
  | { key: 'selten'; child: number; parent: number }
  | { key: 'kette'; persons: number[] };

/** Begründung zur Widerspruchsstelle */
export function explain(ped: Pedigree, mode: Mode, rare = false): { persons: number[]; why: Why } | null {
  const persons = conflict(ped, mode, rare);
  if (!persons.length) return null;
  const set = new Set(persons);
  const by = new Map(ped.map((p) => [p.id, p]));
  const kids = ped.filter((p) => p.parents && set.has(p.id));
  for (const c of kids) {
    const [x, y] = c.parents!;
    const fa = by.get(x)!.sex === 'm' ? by.get(x)! : by.get(y)!;
    const mo = fa.id === x ? by.get(y)! : by.get(x)!;
    const inSet = (p: Person) => set.has(p.id);
    const both = inSet(fa) && inSet(mo);
    if (isX(mode) && !isDom(mode)) {
      if (c.sex === 'f' && c.aff && inSet(fa) && !fa.aff) return { persons, why: { key: 'xrTochter', child: c.id, parent: fa.id } };
      if (c.sex === 'm' && !c.aff && inSet(mo) && mo.aff) return { persons, why: { key: 'xrSohn', child: c.id, parent: mo.id } };
    }
    if (isX(mode) && isDom(mode)) {
      if (c.sex === 'f' && !c.aff && inSet(fa) && fa.aff) return { persons, why: { key: 'xdTochter', child: c.id, parent: fa.id } };
      if (c.sex === 'm' && c.aff && inSet(mo) && !mo.aff) return { persons, why: { key: 'xdSohn', child: c.id, parent: mo.id } };
    }
    if (both && isDom(mode) && c.aff && !fa.aff && !mo.aff) return { persons, why: { key: 'domNeu', child: c.id, parents: c.parents! } };
    if (both && !isDom(mode) && !c.aff && fa.aff && mo.aff) return { persons, why: { key: 'rezFrei', child: c.id, parents: c.parents! } };
    if (rare && !isDom(mode) && c.aff) {
      const p = [fa, mo].find((q) => inSet(q) && marriedIn(q) && !q.aff);
      if (p) return { persons, why: { key: 'selten', child: c.id, parent: p.id } };
    }
  }
  return { persons, why: { key: 'kette', persons } };
}

/* ---------------- Stammbäume ---------------- */

const P = (id: number, sex: 'm' | 'f', aff: number, gen: number, x: number, parents?: readonly [number, number]): Person => ({ id, sex, aff: aff === 1, gen, x, parents });

/**
 * Familie über drei Generationen: 1 × 2 haben die Kinder 3 und 4; 4 heiratet 5;
 * 4 × 5 haben die Kinder 6, 7 (und 8). `sex` nennt 3, 4, 6, 7, (8), `aff` die Merkmalsträger.
 */
export function family(sex: string, aff: readonly number[]): Pedigree {
  const s = sex.split('') as ('m' | 'f')[];
  const a = (id: number) => (aff.includes(id) ? 1 : 0);
  const three = s.length > 4;
  return [
    P(1, 'm', a(1), 0, 0.27),
    P(2, 'f', a(2), 0, 0.53),
    P(3, s[0]!, a(3), 1, 0.13, [1, 2]),
    P(4, s[1]!, a(4), 1, 0.5, [1, 2]),
    P(5, s[1] === 'm' ? 'f' : 'm', a(5), 1, 0.84),
    P(6, s[2]!, a(6), 2, three ? 0.42 : 0.52, [4, 5]),
    P(7, s[3]!, a(7), 2, three ? 0.67 : 0.82, [4, 5]),
    ...(three ? [P(8, s[4]!, a(8), 2, 0.9, [4, 5] as const)] : []),
  ];
}

/** Vater, Mutter, ein Kind */
export function trio(child: 'm' | 'f', aff: readonly number[]): Pedigree {
  const a = (id: number) => (aff.includes(id) ? 1 : 0);
  return [P(1, 'm', a(1), 0, 0.3), P(2, 'f', a(2), 0, 0.7), P(3, child, a(3), 1, 0.5, [1, 2])];
}

export const mirror = (ped: Pedigree): Pedigree => ped.map((p) => ({ ...p, x: 1 - p.x }));

/** Ansicht „Stammbaum lesen“: erfundene Familien zu echten Merkmalen */
export const FAMILIES: readonly { ped: Pedigree; mode: Mode; trait: string }[] = [
  { trait: 'muko', mode: 'ar', ped: family('fmmfm', [3, 7]) },
  { trait: 'kurz', mode: 'ad', ped: family('mffmf', [2, 4, 6, 8]) },
  { trait: 'rotgruen', mode: 'xr', ped: family('ffmmf', [1, 6]) },
  { trait: 'albino', mode: 'ar', ped: family('mmffm', [3, 6]) },
  { trait: 'haemo', mode: 'xr', ped: family('mfmfm', [3, 8]) },
  { trait: 'rachitis', mode: 'xd', ped: family('mfmff', [1, 4, 6, 8]) },
];

/** Ansicht „Erbgang finden“ */
export const CASES: readonly Pedigree[] = [
  family('fmmfm', [3]),
  family('fmfmf', [1, 3, 4, 5, 7, 8]),
  family('ffmmf', [1, 6]),
  family('mffmf', [2, 4, 6]),
  trio('m', [2, 3]),
  family('mfmf', [3]),
];

/** Stammbäume mit genau einer Lösung, für die Aufgaben (bei `rare` mit dem Zusatz „selten“) */
export const PUZZLES: readonly { ped: Pedigree; mode: Mode; rare: boolean }[] = [
  ...[
    family('fmmfm', [3]),
    family('fmmfm', [3, 7]),
    family('mmffm', [3, 6]),
    mirror(family('ffmfm', [3, 6])),
    mirror(family('fmfmm', [3, 6])),
  ].map((ped) => ({ ped, mode: 'ar' as Mode, rare: false })),
  ...[
    family('fmfmf', [1, 3, 4, 5, 7, 8]),
    family('fmfmm', [2, 4, 5, 7]),
    mirror(family('ffmfm', [1, 2, 4, 5, 7])),
    mirror(family('fmfmf', [1, 4, 5, 8])),
  ].map((ped) => ({ ped, mode: 'ad' as Mode, rare: false })),
  ...[
    family('ffmmf', [1, 6]),
    family('mfmfm', [3, 6]),
    mirror(family('ffmfm', [1, 6])),
    mirror(family('mfmmf', [3, 6, 7])),
  ].map((ped) => ({ ped, mode: 'xr' as Mode, rare: true })),
];

/* ---------------- Kinder auslosen (autosomal-rezessiv) ---------------- */

export type Geno = 'AA' | 'Aa' | 'aa';
export const GENOS: readonly Geno[] = ['AA', 'Aa', 'aa'];
export const KIDS = 4;

/** Felder des Kombinationsquadrats: Spalten = Keimzellen des Vaters, Zeilen = der Mutter */
export function square(father: Geno, mother: Geno): string[][] {
  return [...mother].map((m) => [...father].map((f) => join(f, m)));
}

/** Wahrscheinlichkeit je Kind, das Merkmal zu haben (rezessiv) */
export const pAffected = (father: Geno, mother: Geno): number => square(father, mother).flat().filter((g) => g === 'aa').length / 4;

export function binomial(n: number, k: number, p: number): number {
  let c = 1;
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
  return c * p ** k * (1 - p) ** (n - k);
}

/** `n` Familien mit vier Kindern auslosen; die ersten bleiben bei größerem `n` gleich */
export function drawFamilies(father: Geno, mother: Geno, n: number, seed: number): boolean[][] {
  const r = seededRandom(seed * 104729 + 31);
  return Array.from({ length: n }, () => Array.from({ length: KIDS }, () => {
    const f = father[r() < 0.5 ? 0 : 1]!;
    const m = mother[r() < 0.5 ? 0 : 1]!;
    return f === 'a' && m === 'a';
  }));
}

export function distribution(families: readonly boolean[][]): number[] {
  const out = [0, 0, 0, 0, 0];
  for (const f of families) out[f.filter(Boolean).length]!++;
  return out;
}

/** Anteil der Familien mit betroffenem 1. Kind, in denen auch das 2. Kind betroffen ist (`null`: keine) */
export function afterAffected(families: readonly boolean[][]): { hits: number; of: number } {
  const first = families.filter((f) => f[0]);
  return { hits: first.filter((f) => f[1]).length, of: first.length };
}

/* ---------------- X-Chromosom ---------------- */

export type XFather = 'A' | 'a';
export interface XChild {
  sex: 'm' | 'f';
  /** Allele auf den X-Chromosomen, beim Sohn eines */
  geno: string;
  /** Nummer des X der Mutter (0 oder 1) */
  mx: number;
  aff: boolean;
  carrier: boolean;
}

/** Vier gleich wahrscheinliche Kinder (rezessiv auf dem X): zwei Töchter, zwei Söhne */
export function xChildren(father: XFather, mother: Geno): XChild[] {
  const out: XChild[] = [];
  for (const sex of ['f', 'm'] as const)
    for (const mx of [0, 1]) {
      const m = mother[mx]!;
      const geno = sex === 'f' ? join(father, m) : m;
      const aff = !geno.includes('A');
      out.push({ sex, mx, geno, aff, carrier: sex === 'f' && geno === 'Aa' });
    }
  return out;
}

/* ---------------- Karyogramm ---------------- */

export const CASES_K = ['xx', 'xy', 'xx21', 'xy21', 'x', 'xxy'] as const;
export type Fall = (typeof CASES_K)[number];

export const KARYOTYPE: Record<Fall, string> = { xx: '46,XX', xy: '46,XY', xx21: '47,XX,+21', xy21: '47,XY,+21', x: '45,X', xxy: '47,XXY' };
const SEX: Record<Fall, string> = { xx: 'XX', xy: 'XY', xx21: 'XX', xy21: 'XY', x: 'X', xxy: 'XXY' };

/** Chromosomenpaar: 1 … 22, 'X', 'Y' */
export type Chr = number | 'X' | 'Y';

export function chromosomes(fall: Fall): Chr[] {
  const out: Chr[] = [];
  for (let i = 1; i <= 22; i++) {
    out.push(i, i);
    if (i === 21 && (fall === 'xx21' || fall === 'xy21')) out.push(21);
  }
  for (const s of SEX[fall]) out.push(s as 'X' | 'Y');
  return out;
}

/** Stelle mit abweichender Anzahl: 21, 'G' (Geschlechtschromosomen) oder keine */
export function deviation(fall: Fall): 21 | 'G' | null {
  if (fall === 'xx21' || fall === 'xy21') return 21;
  return fall === 'x' || fall === 'xxy' ? 'G' : null;
}

/** Länge (Millionen Basenpaare, gerundet) und Lage des Zentromers (Anteil des kurzen Arms), für die Zeichnung */
export function shape(c: Chr): { len: number; cen: number } {
  const table: [number, number][] = [
    [249, 0.49], [242, 0.39], [198, 0.46], [190, 0.27], [182, 0.27], [171, 0.35], [159, 0.38], [145, 0.31], [138, 0.36], [134, 0.3], [135, 0.4],
    [133, 0.27], [114, 0.17], [107, 0.17], [102, 0.19], [90, 0.41], [83, 0.31], [80, 0.23], [59, 0.42], [64, 0.43], [47, 0.28], [51, 0.3],
  ];
  const [len, cen] = c === 'X' ? [156, 0.39] : c === 'Y' ? [57, 0.22] : table[c - 1]!;
  return { len, cen };
}

/** Reihen des geordneten Karyogramms */
export const ROWS: readonly (readonly Chr[])[] = [
  [1, 2, 3, 4, 5],
  [6, 7, 8, 9, 10, 11, 12],
  [13, 14, 15, 16, 17, 18],
  [19, 20, 21, 22, 'X', 'Y'],
];

/* ---------------- Alter und Trisomie 21 ---------------- */

/** Nachgeschlagene Stützwerte: Alter der Mutter, „1 von …“ Geburten (siehe Steckbrief) */
export const ANCHORS: readonly (readonly [number, number])[] = [
  [20, 1500],
  [35, 360],
  [40, 100],
  [45, 30],
];

/** Modellkurve durch die Stützwerte (monoton, im Logarithmus geglättet): Häufigkeit je 1000 Geburten */
export function per1000(age: number): number {
  const a = Math.max(20, Math.min(45, age));
  const xs = ANCHORS.map((p) => p[0]);
  const ys = ANCHORS.map((p) => Math.log(1000 / p[1]));
  const d = xs.slice(1).map((x, i) => (ys[i + 1]! - ys[i]!) / (x - xs[i]!));
  const slope = xs.map((_, i) => {
    if (i === 0) return d[0]!;
    if (i === xs.length - 1) return d[d.length - 1]!;
    return (2 * d[i - 1]! * d[i]!) / (d[i - 1]! + d[i]!);
  });
  let i = 0;
  while (i < xs.length - 2 && a > xs[i + 1]!) i++;
  const h = xs[i + 1]! - xs[i]!;
  const t = (a - xs[i]!) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  return Math.exp((2 * t3 - 3 * t2 + 1) * ys[i]! + (t3 - 2 * t2 + t) * h * slope[i]! + (-2 * t3 + 3 * t2) * ys[i + 1]! + (t3 - t2) * h * slope[i + 1]!);
}
