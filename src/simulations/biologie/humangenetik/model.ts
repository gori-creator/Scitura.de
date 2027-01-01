/**
 * Rechnungen „Stammbäume beim Menschen“: vier Erbgänge, Ausschluss im Stammbaum,
 * Kreuzung, Karyogramme, Häufigkeiten (Hardy-Weinberg), Risiko in der Beratung.
 *
 * Ein Genotyp ist die Zahl der Merkmalsallele: 0, 1 oder 2; beim X eines Mannes 0 oder 1.
 */
import { seededRandom } from '../../../sim-core';
import type { PedigreePerson } from '../../../sim-core/bio';

export type Person = PedigreePerson;
export type Sex = Person['sex'];

/** autosomal-dominant, autosomal-rezessiv, X-dominant, X-rezessiv */
export const MODES = ['ad', 'ar', 'xd', 'xr'] as const;
export type Mode = (typeof MODES)[number];
export const isX = (m: Mode): boolean => m[0] === 'x';
export const isDom = (m: Mode): boolean => m[1] === 'd';
export const genosOf = (m: Mode, sex: Sex): readonly number[] => (isX(m) && sex === 'm' ? [0, 1] : [0, 1, 2]);
export const affected = (m: Mode, sex: Sex, n: number): boolean => (isDom(m) ? n >= 1 : n === (isX(m) && sex === 'm' ? 1 : 2));
/** trägt das Allel, zeigt das Merkmal aber nicht */
export const carrier = (m: Mode, sex: Sex, n: number): boolean => n > 0 && !affected(m, sex, n);

/** Schreibweise: Großbuchstabe dominant; X_{A} = X-Chromosom mit dem dominanten Allel */
export function genoText(m: Mode, sex: Sex, n: number): string {
  const [hit, other] = isDom(m) ? ['A', 'a'] : ['a', 'A'];
  if (!isX(m)) return n === 0 ? other + other : n === 1 ? 'Aa' : hit + hit;
  if (sex === 'm') return `X_{${n ? hit : other}}Y`;
  return n === 0 ? `X_{${other}}X_{${other}}` : n === 1 ? 'X_{A}X_{a}' : `X_{${hit}}X_{${hit}}`;
}

/** Wahrscheinlichkeit, dass ein Kind des Geschlechts `sex` n Merkmalsallele bekommt */
export function inherit(m: Mode, mother: number, father: number, sex: Sex): readonly [number, number, number] {
  const a = mother / 2;
  if (isX(m)) {
    if (sex === 'm') return [1 - a, a, 0];
    return father ? [0, 1 - a, a] : [1 - a, a, 0];
  }
  const b = father / 2;
  return [(1 - a) * (1 - b), a * (1 - b) + b * (1 - a), a * b];
}
/** Anteil der Kinder eines Geschlechts mit Merkmal bzw. mit verdecktem Allel */
export function share(m: Mode, mother: number, father: number, sex: Sex, what: (m: Mode, sex: Sex, n: number) => boolean): number {
  return inherit(m, mother, father, sex).reduce((s, p, n) => s + (p > 0 && what(m, sex, n) ? p : 0), 0);
}

/* ---------- Ausschluss im Stammbaum ---------- */
export interface Conflict {
  child: number;
  parents: [number, number];
  kind: 'doppelt-ohne' | 'doppelt-mit' | 'mutter-sohn' | 'vater-tochter-ohne' | 'vater-tochter-mit' | 'sohn-ohne-mutter';
}
/** erste Familie aus Eltern und Kind, die dem Erbgang widerspricht */
export function conflict(ped: readonly Person[], m: Mode): Conflict | null {
  const by = new Map(ped.map((p) => [p.id, p]));
  for (const c of ped) {
    if (!c.parents) continue;
    const pair = c.parents.map((i) => by.get(i)!);
    const mother = pair.find((p) => p.sex === 'f')!;
    const father = pair.find((p) => p.sex === 'm')!;
    const fits = genosOf(m, 'f').some((x) => affected(m, 'f', x) === mother.affected && genosOf(m, 'm').some((y) => affected(m, 'm', y) === father.affected && inherit(m, x, y, c.sex).some((p, n) => p > 0 && affected(m, c.sex, n) === c.affected)));
    if (fits) continue;
    const kind: Conflict['kind'] =
      isDom(m) && !mother.affected && !father.affected
        ? 'doppelt-ohne'
        : !isDom(m) && mother.affected && father.affected
          ? 'doppelt-mit'
          : m === 'xr'
            ? c.sex === 'm'
              ? 'mutter-sohn'
              : 'vater-tochter-ohne'
            : c.sex === 'f'
              ? 'vater-tochter-mit'
              : 'sohn-ohne-mutter';
    return { child: c.id, parents: c.parents, kind };
  }
  return null;
}

export interface Analysis {
  possible: boolean;
  /** mögliche Genotypen je Person */
  genos: Map<number, Set<number>>;
  /** Wahrscheinlichkeit dieses Stammbaums bei Allelhäufigkeit q */
  likelihood: number;
}
/** Prüft alle Belegungen mit Genotypen. Eltern stehen in der Liste vor ihren Kindern. */
export function analyse(ped: readonly Person[], m: Mode, q = 0.01): Analysis {
  const genos = new Map(ped.map((p) => [p.id, new Set<number>()]));
  const now = new Map<number, number>();
  const by = new Map(ped.map((p) => [p.id, p]));
  const visit = (i: number, p0: number): number => {
    if (i === ped.length) {
      for (const [id, n] of now) genos.get(id)!.add(n);
      return p0;
    }
    const p = ped[i]!;
    let sum = 0;
    for (const n of genosOf(m, p.sex)) {
      if (affected(m, p.sex, n) !== p.affected) continue;
      let w: number;
      if (p.parents) {
        const mother = p.parents.find((k) => by.get(k)!.sex === 'f')!;
        const father = p.parents.find((k) => by.get(k)!.sex === 'm')!;
        w = inherit(m, now.get(mother)!, now.get(father)!, p.sex)[n as 0 | 1 | 2];
      } else if (isX(m) && p.sex === 'm') w = n ? q : 1 - q;
      else w = [(1 - q) ** 2, 2 * q * (1 - q), q * q][n]!;
      if (w <= 0) continue;
      now.set(p.id, n);
      sum += visit(i + 1, p0 * w);
      now.delete(p.id);
    }
    return sum;
  };
  const likelihood = visit(0, 1);
  return { possible: likelihood > 0, genos, likelihood };
}
export const possibleModes = (ped: readonly Person[]): Mode[] => MODES.filter((m) => conflict(ped, m) === null);
/** Wie gut passen die Erbgänge bei einem seltenen Merkmal? Summe 1 */
export function plausibility(ped: readonly Person[], q = 0.01): Record<Mode, number> {
  const l = MODES.map((m) => analyse(ped, m, q).likelihood);
  const s = l.reduce((a, b) => a + b, 0) || 1;
  return Object.fromEntries(MODES.map((m, i) => [m, l[i]! / s])) as Record<Mode, number>;
}

/** Aufbau aller Familien: zwölf Personen, drei Generationen; Geschlecht `null` = vom Zufall */
const PLAN: readonly { id: number; sex: Sex | null; gen: number; x: number; parents?: [number, number] }[] = [
  { id: 1, sex: 'm', gen: 0, x: 0.33 },
  { id: 2, sex: 'f', gen: 0, x: 0.51 },
  { id: 3, sex: null, gen: 1, x: 0.07, parents: [1, 2] },
  { id: 4, sex: null, gen: 1, x: 0.24, parents: [1, 2] },
  { id: 5, sex: null, gen: 1, x: 0.41 },
  { id: 6, sex: null, gen: 1, x: 0.69, parents: [1, 2] },
  { id: 7, sex: null, gen: 1, x: 0.87 },
  { id: 8, sex: null, gen: 2, x: 0.24, parents: [4, 5] },
  { id: 9, sex: null, gen: 2, x: 0.41, parents: [4, 5] },
  { id: 10, sex: null, gen: 2, x: 0.62, parents: [6, 7] },
  { id: 11, sex: null, gen: 2, x: 0.78, parents: [6, 7] },
  { id: 12, sex: null, gen: 2, x: 0.94, parents: [6, 7] },
];
function draw(seed: number, m: Mode): Person[] {
  const r = seededRandom(seed);
  const n = new Map<number, number>();
  const sex = new Map<number, Sex>();
  return PLAN.map((p) => {
    const s: Sex = p.sex ?? (p.id === 5 || p.id === 7 ? (sex.get(p.id - 1) === 'm' ? 'f' : 'm') : r() < 0.5 ? 'm' : 'f');
    sex.set(p.id, s);
    let k: number;
    if (p.parents) {
      const mother = p.parents.find((i) => sex.get(i) === 'f')!;
      const father = p.parents.find((i) => sex.get(i) === 'm')!;
      const w = inherit(m, n.get(mother)!, n.get(father)!, s);
      const z = r();
      k = z < w[0] ? 0 : z < w[0] + w[1] ? 1 : 2;
    } else {
      const q = p.gen === 0 ? 0.45 : 0.25;
      k = (r() < q ? 1 : 0) + (r() < q && !(isX(m) && s === 'm') ? 1 : 0);
    }
    n.set(p.id, k);
    return { id: p.id, sex: s, gen: p.gen, x: p.x, affected: affected(m, s, k), ...(p.parents ? { parents: p.parents } : {}) };
  });
}
/** welche Erbgänge am Ende übrig bleiben; wechselt von Familie zu Familie */
export const GOALS = ['ar', 'ad', 'ar,xr', 'ad,xd', 'ad,ar', 'ad,ar,xr'] as const;
export const FAMILIES = 24;
const cache = new Map<number, Person[]>();
/** Familie Nummer `nr`: immer dieselbe, erfunden, mit genau den Erbgängen aus `GOALS` */
export function family(nr: number): Person[] {
  const known = cache.get(nr);
  if (known) return known;
  const goal = GOALS[(nr - 1) % GOALS.length]!;
  const from = goal.split(',').at(-1) as Mode;
  for (let k = 0; ; k++) {
    const ped = draw(nr * 100003 + k * 7, from);
    const hits = ped.filter((p) => p.affected).length;
    if (hits < 3 || hits > 7 || possibleModes(ped).join() !== goal) continue;
    cache.set(nr, ped);
    return ped;
  }
}

/* ---------- Zuordnung im Link: je Erbgang j (möglich), n (ausgeschlossen) oder - ---------- */
export type Verdict = 'j' | 'n';
export const verdict = (s: string, i: number): Verdict | null => (s[i] === 'j' || s[i] === 'n' ? (s[i] as Verdict) : null);
export function withVerdict(s: string, i: number, x: Verdict): string {
  const a = MODES.map((_, k) => verdict(s, k) ?? '-');
  a[i] = a[i] === x ? '-' : x;
  return a.join('').replace(/-+$/, '');
}
export const isRight = (ped: readonly Person[], s: string, i: number): boolean => verdict(s, i) === (conflict(ped, MODES[i]!) ? 'n' : 'j');

/* ---------- Kinder losen ---------- */
export function children(m: Mode, mother: number, father: number, n: number, seed: number): { sex: Sex; n: number }[] {
  const r = seededRandom(seed * 7907 + 11);
  return Array.from({ length: n }, () => {
    const sex: Sex = r() < 0.5 ? 'm' : 'f';
    const w = inherit(m, mother, father, sex);
    const z = r();
    return { sex, n: z < w[0] ? 0 : z < w[0] + w[1] ? 1 : 2 };
  });
}

/* ---------- Chromosomen ---------- */
/** Länge und Lage des Centromers in Millionen Basenpaaren (Referenzgenom GRCh38, gerundet) */
export const CHROMOSOMES: Record<string, readonly [number, number]> = {
  1: [249, 123.4], 2: [242, 93.9], 3: [198, 90.9], 4: [190, 50], 5: [182, 48.8], 6: [171, 59.8], 7: [159, 60.1], 8: [145, 45.2],
  9: [138, 43], 10: [134, 39.8], 11: [135, 53.4], 12: [133, 35.5], 13: [114, 17.7], 14: [107, 17.2], 15: [102, 19], 16: [90, 36.8],
  17: [83, 25.1], 18: [80, 18.5], 19: [59, 26.2], 20: [64, 28.1], 21: [47, 12], 22: [51, 15], X: [156, 61], Y: [57, 10.4],
};
export const NAMES = [...Array.from({ length: 22 }, (_, i) => String(i + 1)), 'X', 'Y'];
export const FINDINGS = ['frau', 'mann', 'trisomie21', 'turner', 'klinefelter', 'triplex'] as const;
export type Finding = (typeof FINDINGS)[number];
/** wie oft jedes Chromosom in einer Körperzelle vorkommt */
export function counts(f: Finding): Record<string, number> {
  const c: Record<string, number> = Object.fromEntries(NAMES.map((n) => [n, 2]));
  c.X = f === 'mann' || f === 'turner' ? 1 : 2;
  c.Y = f === 'mann' || f === 'klinefelter' ? 1 : 0;
  if (f === 'trisomie21') c['21'] = 3;
  if (f === 'triplex') c.X = 3;
  return c;
}
/** Reihenfolge der Karyogramme 1–6 in der Ansicht */
export const SAMPLES: readonly Finding[] = ['mann', 'trisomie21', 'frau', 'klinefelter', 'turner', 'triplex'];
export const total = (f: Finding): number => Object.values(counts(f)).reduce((a, b) => a + b, 0);

/* ---------- Häufigkeiten ---------- */
/** Hardy-Weinberg: Anteil mit 0, 1, 2 Merkmalsallelen; Männer beim X haben nur eines */
export function frequencies(q: number, x: boolean, sex: Sex): readonly [number, number, number] {
  return x && sex === 'm' ? [1 - q, q, 0] : [(1 - q) ** 2, 2 * q * (1 - q), q * q];
}

/* ---------- Beratung ---------- */
export const BEFORE = ['geschwister', 'allgemein', 'traeger'] as const;
export type Before = (typeof BEFORE)[number];
/** Anteil der Überträger in der Bevölkerung (Modell nach Mukoviszidose, 1 von 25) */
export const COMMON = 1 / 25;
export const PRIOR: Record<Before, number> = { geschwister: 2 / 3, allgemein: COMMON, traeger: 1 };
/** Anteil der Überträger, den der Gentest findet (Modellwert) */
export const DETECT = 0.9;
export type Test = 'offen' | 'neg' | 'pos';
/** Wahrscheinlichkeit, Überträger zu sein, nach dem Test (Satz von Bayes) */
export function after(prior: number, test: Test): number {
  if (test === 'offen') return prior;
  if (test === 'pos' || prior === 1) return 1;
  return (prior * (1 - DETECT)) / (prior * (1 - DETECT) + 1 - prior);
}
export const childRisk = (a: number, b: number): number => (a * b) / 4;

/* ---------- Rot-Grün-Sehschwäche ---------- */
export const SIGHTS = ['normal', 'deutan', 'protan'] as const;
export type Sight = (typeof SIGHTS)[number];
/** Farbwerte nach Viénot u. a. (1999), lineares Licht: Spalten R, G, B */
const MATRIX: Record<Exclude<Sight, 'normal'>, readonly (readonly [number, number, number])[]> = {
  deutan: [[0.29275, 0.70725, 0], [0.29275, 0.70725, 0], [-0.02234, 0.02234, 1]],
  protan: [[0.11238, 0.88762, 0], [0.11238, 0.88762, 0], [0.00401, -0.00401, 1]],
};
const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toScreen = (c: number): number => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
export type Rgb = readonly [number, number, number];
/** Farbe (0–255), wie sie mit der Sehschwäche ungefähr erscheint */
export function seen(c: Rgb, s: Sight): Rgb {
  if (s === 'normal') return c;
  const l = c.map((x) => toLinear(x / 255));
  return MATRIX[s].map((row) => Math.round(255 * toScreen(Math.min(1, Math.max(0, row[0] * l[0]! + row[1] * l[1]! + row[2] * l[2]!))))) as unknown as Rgb;
}
/** Rot und Grün, die bei Grünschwäche gleich aussehen; `k` ist die Helligkeit (um 1) */
export function pairColors(k: number): { red: Rgb; green: Rgb } {
  const out = (r: number, g: number, b: number): Rgb => [r, g, b].map((x) => Math.round(255 * toScreen(Math.min(1, x * k)))) as unknown as Rgb;
  const green = [0.2, 0.36, 0.08] as const;
  const y = 0.29275 * green[0] + 0.70725 * green[1];
  const red = 0.68;
  const g = (y - 0.29275 * red) / 0.70725;
  return { green: out(...green), red: out(red, g, green[2] + 0.02234 * (red - g - (green[0] - green[1]))) };
}
/** Ziffern als 5 × 7 Felder */
const DIGITS: Record<string, string> = {
  2: '01110100010000100010001000100011111', 3: '11111000100010000010000011000101110', 5: '11111100001111000001000011000101110', 6: '00110010001000011110100011000101110', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100',
};
export const PLATES = ['6', '3', '8', '5', '2', '9', '26', '35', '58', '92'];
/** liegt (x, y) in −1 … 1 auf der Zahl? */
export function onDigit(text: string, x: number, y: number): boolean {
  const n = text.length;
  const cols = n * 6 - 1;
  const cell = n === 1 ? 0.2 : 0.135;
  const i = Math.floor(x / cell + cols / 2);
  const j = Math.floor(y / cell / 1.05 + 3.5);
  if (i < 0 || i >= cols || j < 0 || j > 6 || i % 6 === 5) return false;
  return DIGITS[text[Math.floor(i / 6)]!]![j * 5 + (i % 6)] === '1';
}
/** Punkte der Farbtafel: dicht gelegt, ohne Überlappung */
export function dots(seed: number): { x: number; y: number; r: number; k: number }[] {
  const r = seededRandom(seed * 6101 + 3);
  const out: { x: number; y: number; r: number; k: number }[] = [];
  const sizes = [0.046, 0.039, 0.032, 0.025, 0.018];
  for (const s of sizes)
    for (let t = 0; t < 1500; t++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * (0.98 - s);
      const p = { x: Math.cos(a) * d, y: Math.sin(a) * d, r: s, k: 0.72 + r() * 0.6 };
      if (out.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > q.r + s + 0.004)) out.push(p);
    }
  return out;
}
