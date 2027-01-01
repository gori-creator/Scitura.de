/** Rechenmodelle: Auslese über Generationen, Alter der Haustiere, Leistung, Hühnerhaltung. */
export const GOALS = ['kurz', 'klein', 'gross'] as const;
export type Goal = (typeof GOALS)[number];
export interface Dog {
  /** Beinlänge und Körpergröße, 1 = Mittelwert am Anfang */
  leg: number;
  size: number;
  /** Fellfarbe 0 dunkel, 1 braun, 2 hell; meist vom Elternteil, manchmal taucht eine andere Farbe auf */
  coat: number;
}
export const LITTER = 6;
export const MAX_GEN = 12;
const SD = { leg: 0.07, size: 0.07 } as const;
const LIMIT = { leg: [0.4, 1.3], size: [0.5, 1.5] } as const;

/** fester Zufall 0 bis 1 aus einer Zeichenkette, damit geteilte Links dasselbe zeigen */
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const gauss = (s: string): number => Math.sqrt(-2 * Math.log(hash(`${s}u`) + 1e-9)) * Math.cos(2 * Math.PI * hash(`${s}v`));
const clamp = (x: number, [a, b]: readonly [number, number]): number => Math.max(a, Math.min(b, x));

/** Ein Wurf: Mittelwert der Eltern plus zufällige Abweichung; ohne Eltern die Ausgangstiere */
function litter(seed: string, parents: readonly [Dog, Dog] | null): Dog[] {
  return Array.from({ length: LITTER }, (_, i) => {
    const s = `${seed}/${i}`;
    const mean = (k: 'leg' | 'size'): number => (parents ? (parents[0][k] + parents[1][k]) / 2 : 1);
    return {
      leg: clamp(mean('leg') + SD.leg * gauss(`${s}l`), LIMIT.leg),
      size: clamp(mean('size') + SD.size * gauss(`${s}s`), LIMIT.size),
      coat: !parents ? i % 3 : hash(`${s}d`) < 0.3 ? Math.floor(hash(`${s}e`) * 3) : parents[hash(`${s}c`) < 0.5 ? 0 : 1].coat,
    };
  });
}
/** nur gültige Paare zweier verschiedener Tiere (Ziffern 1 bis 6) */
export function cleanPairs(p: string): string {
  let out = '';
  for (let i = 0; i + 1 < p.length && out.length < MAX_GEN * 2; i += 2) {
    const [a, b] = [Number(p[i]), Number(p[i + 1])];
    if (!(a >= 1 && a <= LITTER && b >= 1 && b <= LITTER) || a === b) break;
    out += `${a}${b}`;
  }
  return out;
}
/** alle Generationen; `pairs` enthält je Schritt die Nummern der beiden Eltern */
export function lineage(pairs: string, line = 'a'): Dog[][] {
  const p = cleanPairs(pairs);
  const out = [litter(line, null)];
  for (let i = 0; i < p.length; i += 2) {
    const g = out[out.length - 1]!;
    out.push(litter(`${line}${p.slice(0, i + 2)}`, [g[Number(p[i]) - 1]!, g[Number(p[i + 1]) - 1]!]));
  }
  return out;
}
export const trait = (goal: Goal, d: Dog): number => (goal === 'kurz' ? d.leg : d.size);
export const mean = (goal: Goal, g: readonly Dog[]): number => g.reduce((s, d) => s + trait(goal, d), 0) / g.length;
/** die zwei Tiere, die dem Zuchtziel am nächsten sind */
export function bestPair(goal: Goal, g: readonly Dog[]): string {
  const k = goal === 'gross' ? -1 : 1;
  const order = g.map((d, i) => [k * trait(goal, d), i + 1] as const).sort((a, b) => a[0] - b[0]);
  return `${order[0]![1]}${order[1]![1]}`;
}
/** Vergleich ohne Auslese: Mittel vieler Linien mit zufälligen Eltern */
export const noSelection: readonly number[] = ((): number[] => {
  const n = 60;
  const sum = Array.from({ length: MAX_GEN + 1 }, () => 0);
  for (let l = 0; l < n; l++) {
    let p = '';
    for (let i = 0; i < MAX_GEN; i++) {
      const a = 1 + Math.floor(hash(`z${l}.${i}`) * LITTER);
      p += `${a}${(a % LITTER) + 1}`;
    }
    lineage(p, `z${l}`).forEach((g, i) => (sum[i]! += mean('kurz', g) / n));
  }
  return sum;
})();

export const PETS = ['hund', 'rind', 'schwein', 'ziege', 'katze', 'pferd'] as const;
export type Pet = (typeof PETS)[number];
export const WILD: Record<Pet, string> = { hund: 'wolf', rind: 'auerochse', schwein: 'wildschwein', ziege: 'bezoarziege', katze: 'falbkatze', pferd: 'wildpferd' };
/** vor so vielen Jahren: [sicher schon Haustier, früheste Angabe]; Quellen im Steckbrief */
export const SINCE: Record<Pet, readonly [number, number]> = {
  hund: [15000, 23000],
  ziege: [10000, 11000],
  rind: [8000, 10500],
  schwein: [8000, 10500],
  katze: [4000, 9500],
  pferd: [5500, 6000],
};
export const T_MAX = 25000;
export const FARMING = 10500;
export const status = (p: Pet, ago: number): 'ja' | 'vielleicht' | 'nein' => (ago <= SINCE[p][0] ? 'ja' : ago <= SINCE[p][1] ? 'vielleicht' : 'nein');

/** Milch je Kuh und Jahr in kg: zwei belegte Werte, dazwischen gerade Linie */
export const MILK = { from: 1950, to: 2023, a: 2480, b: 8780 } as const;
export const milk = (year: number): number => MILK.a + ((MILK.b - MILK.a) * (year - MILK.from)) / (MILK.to - MILK.from);
/** Eier im Jahr: Wildhuhn in drei Gelegen, Legehenne an 300 von 365 Tagen */
export const EGGS = { wild: 20, henne: 300 } as const;
const CLUTCH = [
  [70, 7],
  [130, 7],
  [190, 6],
] as const;
export const laysWild = (day: number): boolean => CLUTCH.some(([d, n]) => day >= d && day < d + n * 2 && (day - d) % 2 === 0);
export const laysHen = (day: number): boolean => Math.floor((day * EGGS.henne) / 365) > Math.floor(((day - 1) * EGGS.henne) / 365);
export const eggs = (f: (d: number) => boolean, day: number): number => {
  let n = 0;
  for (let d = 1; d <= day; d++) if (f(d)) n++;
  return n;
};

export const HOUSING = ['boden', 'frei', 'bio'] as const;
export type Housing = (typeof HOUSING)[number];
/** höchstens so viele Hennen je m² Stall, Auslauf je Henne in m², Ziffer auf dem Ei */
export const RULES: Record<Housing, { perM2: number; run: number; code: number }> = {
  boden: { perM2: 9, run: 0, code: 2 },
  frei: { perM2: 9, run: 4, code: 1 },
  bio: { perM2: 6, run: 4, code: 0 },
};
/** Blatt DIN A4 in cm² */
export const A4 = 21 * 29.7;
export const areaPerHen = (h: Housing): number => 10000 / RULES[h].perM2;
