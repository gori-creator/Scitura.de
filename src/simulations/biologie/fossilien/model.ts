/** Modell „Fossilien“: Entstehung, Schichtenvergleich, Lebensspannen, Übergangsformen, Rudimente, Rechnungen. */

/* ---------- Entstehung ---------- */
export const PLACES = ['1', '2', '3', '4'] as const;
/** 1 an Land, 2 im Fluss, 3 im Meer, 4 in Harz */
export type Place = (typeof PLACES)[number];
/** So rasch (in %) muss bedeckt werden, damit etwas bleibt. Modellwerte, nur die Reihenfolge ist sinnvoll. */
export const NEEDED: Record<Place, number> = { '1': 70, '2': 50, '3': 35, '4': 60 };
export const preserved = (p: Place, tempo: number): boolean => tempo >= NEEDED[p];
/** Anfang der Schritte auf der Zeitachse 0 bis 100: Tod, Bedeckung, Versteinerung, Hebung, Freilegung */
export const STAGE_AT = [0, 15, 40, 70, 88] as const;
export const stageOf = (t: number): number => STAGE_AT.reduce<number>((s, a, i) => (t >= a ? i : s), 0);

/* ---------- Schichten ---------- */
export type Index = 'trilobit' | 'graptolith' | 'ammonit' | 'belemnit' | 'nummulit' | 'mammut';
/** Gesamtfolge von unten (alt) nach oben (jung); null: Schicht ohne Leitfossil */
export const SEQUENCE: readonly (Index | null)[] = ['trilobit', 'graptolith', null, 'ammonit', 'belemnit', 'nummulit', 'mammut'];
export const SITES = ['1', '2', '3', '4'] as const;
export type Site = (typeof SITES)[number];
/** Bohrkerne: Nummern der Gesamtfolge von unten nach oben; Fundort 4 hat Lücken */
export const CORES: Record<Site, readonly number[]> = { '1': [0, 1, 2, 3, 4], '2': [1, 2, 3, 4, 5], '3': [2, 3, 4, 5, 6], '4': [0, 1, 3, 5, 6] };
/** liegende Falte: Die Bohrung trifft dieselben Schichten zweimal, spiegelbildlich */
export const FOLDED: readonly number[] = [4, 3, 1, 3, 4];
export const coreOf = (site: Site, folded: boolean): readonly number[] => (folded ? FOLDED : CORES[site]);
export const MAX_SHIFT = 3;

export interface Match {
  /** Höhen (Zeile 0 = unterste Schicht des linken Kerns), auf denen dasselbe Leitfossil liegt */
  rows: number[];
  /** Leitfossil-Arten, die in beiden Kernen vorkommen */
  common: Index[];
  /** davon auf gleicher Höhe */
  hit: number;
}
/** Vergleich: rechter Kern um `shift` Schichten nach oben geschoben */
export function match(left: readonly number[], right: readonly number[], shift: number): Match {
  const names = (c: readonly number[]) => c.map((i) => SEQUENCE[i]!);
  const a = names(left);
  const b = names(right);
  const common = [...new Set(a.filter((x): x is Index => x !== null && b.includes(x)))];
  const rows: number[] = [];
  a.forEach((x, row) => {
    if (x !== null && b[row - shift] === x) rows.push(row);
  });
  return { rows, common, hit: new Set(rows.map((r) => a[r])).size };
}

/* ---------- Lebensspannen ---------- */
export const FINDS = ['trilobit', 'ammonit', 'farn', 'saurier', 'archaeo', 'quasten'] as const;
export type Find = (typeof FINDS)[number];
/** von – bis in Millionen Jahren vor heute (gerundete Richtwerte; 0 = lebt heute noch) */
export const SPAN: Record<Find, readonly [number, number]> = {
  trilobit: [521, 252],
  ammonit: [409, 66],
  farn: [385, 0],
  saurier: [233, 66],
  archaeo: [151, 148],
  quasten: [410, 0],
};
/** gemeinsamer Zeitraum aller Funde, [älteste, jüngste] Grenze; null: keiner */
export function overlap(finds: readonly Find[]): [number, number] | null {
  if (!finds.length) return null;
  const from = Math.min(...finds.map((f) => SPAN[f][0]));
  const to = Math.max(...finds.map((f) => SPAN[f][1]));
  return from > to ? [from, to] : null;
}
export const PERIODS: readonly (readonly [number, string, string])[] = [
  [539, 'Kambrium', 'Cambrian'],
  [485, 'Ordovizium', 'Ordovician'],
  [444, 'Silur', 'Silurian'],
  [419, 'Devon', 'Devonian'],
  [359, 'Karbon', 'Carboniferous'],
  [299, 'Perm', 'Permian'],
  [252, 'Trias', 'Triassic'],
  [201, 'Jura', 'Jurassic'],
  [145, 'Kreide', 'Cretaceous'],
  [66, 'Erdneuzeit', 'Cenozoic'],
];
export const AXIS_FROM = 550;

/* ---------- Übergangsformen ---------- */
export const ANIMALS = ['tikt', 'arch'] as const;
export type Animal = (typeof ANIMALS)[number];
/** 'a': ältere Gruppe (Fische bzw. Saurier), 'b': jüngere Gruppe (Landwirbeltiere bzw. heutige Vögel) */
export type Side = 'a' | 'b';
export const FEATURES: Record<Animal, readonly Side[]> = {
  tikt: ['a', 'a', 'a', 'b', 'b', 'b'],
  arch: ['a', 'a', 'a', 'b', 'b'],
};
/** Zuordnungen als Text, je Merkmal ein Zeichen: a, b oder - */
export function readChoices(z: string, a: Animal): (Side | null)[] {
  return FEATURES[a].map((_, i) => (z[i] === 'a' || z[i] === 'b' ? (z[i] as Side) : null));
}
export function writeChoice(z: string, a: Animal, i: number, side: Side): string {
  const list = readChoices(z, a);
  list[i] = side;
  return list.map((s) => s ?? '-').join('');
}
export const rightCount = (z: string, a: Animal): number => readChoices(z, a).filter((s, i) => s === FEATURES[a][i]).length;

/* ---------- Rudimente ---------- */
export const ORGANS = ['wal', 'steiss', 'strauss'] as const;
export type Organ = (typeof ORGANS)[number];

/* ---------- Rechnungen ---------- */
/** Ablagerungszeit in Jahren: Dicke in m, Rate in mm je Jahr */
export const depositYears = (metres: number, mmPerYear: number): number => (metres * 1000) / mmPerYear;
/** erwartete Zahl der Funde; Anteile in Prozent */
export const expectedFinds = (animals: number, covered: number, kept: number, found: number): number => (animals * covered * kept * found) / 1e6;
