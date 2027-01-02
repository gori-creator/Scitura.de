/** Modelle „Allergien“: Reaktion an der Mastzelle, Pollenkalender, Hauttest, Notfall. Ohne Zeichnen. */

/* ---------- Mastzelle ---------- */
export const B_MAX = 5;
/** Antikörperpaare, die im Bild Platz haben */
export const PAIRS = 4;
export const GRANULES = 10;
export const RECEPTORS = 6;
/** Andockstellen, die der Blocker im Modell besetzt */
export const BLOCKED = 5;

/** Reaktion im Modell, ohne Einheit: R = b·e / (1 + b·e). Kein Maß für echte Beschwerden. */
export function reaction(b: number, e: number): number {
  const x = Math.max(0, b) * Math.max(0, e);
  return x / (1 + x);
}
/** gezeichnete IgE-Antikörper bei der Beladung `e` (0 bis 1) */
export const antibodies = (e: number): number => Math.round(Math.max(0, Math.min(1, e)) * PAIRS * 2);
/** Paare, die ein Allergen verbindet: nur volle Paare können verbunden werden */
export function linked(b: number, e: number): number {
  const full = Math.floor(antibodies(e) / 2);
  const r = reaction(b, e);
  return r > 0 ? Math.max(Math.min(1, full), Math.round(r * full)) : 0;
}
export const releasedGranules = (b: number, e: number): number => (linked(b, e) ? Math.max(1, Math.round(reaction(b, e) * GRANULES)) : 0);
/** Wirkung an der Zielzelle: Der Blocker besetzt Andockstellen, die Freisetzung bleibt gleich. */
export const effect = (b: number, e: number, block: boolean): number => reaction(b, e) * (block ? (RECEPTORS - BLOCKED) / RECEPTORS : 1);

/* ---------- Kontakte ---------- */
export const CONTACT_STEPS = 4;
/** Mastzelle mit IgE beladen? Beim ersten Kontakt erst am Ende. */
export const loaded = (k: number, s: number): boolean => k > 1 || s >= 3;
/** Beschwerden: nie beim ersten Kontakt */
export const symptoms = (k: number, s: number): boolean => k > 1 && s >= 3;

/* ---------- Pollenkalender (Richtwerte, je nach Wetter und Ort) ---------- */
export const PLANTS = ['hasel', 'birke', 'graeser', 'beifuss'] as const;
export type Plant = (typeof PLANTS)[number];
/** Abschnitt in Monaten ab 1. Januar (0 = 1. Januar, 12 = 31. Dezember); `main`: Hauptzeit */
export interface Span {
  from: number;
  to: number;
  main: boolean;
}
export const SEASONS: Record<Plant, readonly Span[]> = {
  hasel: [
    { from: 11, to: 12, main: false },
    { from: 0, to: 1, main: false },
    { from: 1, to: 3, main: true },
  ],
  birke: [{ from: 3, to: 5, main: true }],
  graeser: [{ from: 4, to: 7, main: true }],
  beifuss: [{ from: 6.7, to: 9, main: true }],
};
/** Flug im Monat `m` (1 bis 12): 0 keiner, 1 möglich bzw. nur ein Teil des Monats, 2 Hauptzeit */
export function level(plant: Plant, m: number): 0 | 1 | 2 {
  let best: 0 | 1 | 2 = 0;
  for (const s of SEASONS[plant]) {
    const cover = Math.min(s.to, m) - Math.max(s.from, m - 1);
    if (cover <= 0) continue;
    const l = s.main && cover > 0.5 ? 2 : 1;
    if (l > best) best = l;
  }
  return best;
}
export const flying = (m: number): Plant[] => PLANTS.filter((p) => level(p, m) > 0);
/** gezeichnete Körner einer Pflanze in der Luft; bei Regen weniger (Modell) */
export function grains(plant: Plant, m: number, rain: boolean): number {
  const n = [0, 6, 16][level(plant, m)]!;
  return rain ? Math.ceil(n / 4) : n;
}

/** Beschwerdetagebuch: Monate mit Beschwerden und der passende Auslöser */
export const DIARIES: readonly { months: readonly number[]; plant: Plant }[] = [
  { months: [6, 7], plant: 'graeser' },
  { months: [4, 5], plant: 'birke' },
  { months: [2, 3], plant: 'hasel' },
  { months: [8, 9], plant: 'beifuss' },
];
/** In wie vielen Monaten des Tagebuchs fliegt die Pflanze (Hauptzeit)? */
export const match = (plant: Plant, months: readonly number[]): number => months.filter((m) => level(plant, m) === 2).length;

/* ---------- Hauttest ---------- */
export const FIELDS = ['salz', 'histamin', 'birke', 'graeser', 'milbe', 'katze', 'erdnuss', 'nuss'] as const;
export type Field = (typeof FIELDS)[number];
export type Verdict = 'a' | 'n' | 'x';
export interface Person {
  positive: readonly Field[];
  verdict: Verdict;
}
/** vier erfundene Fälle */
export const PERSONS: readonly Person[] = [
  { positive: ['histamin', 'birke'], verdict: 'a' },
  { positive: ['histamin', 'graeser'], verdict: 'n' },
  { positive: ['histamin', 'milbe'], verdict: 'a' },
  { positive: [], verdict: 'x' },
];
export const person = (n: number): Person => PERSONS[Math.max(0, Math.min(PERSONS.length - 1, Math.round(n) - 1))]!;
export const ALL_DROPS = '1'.repeat(FIELDS.length);
export const dropped = (d: string, i: number): boolean => d[i] === '1';
export function withDrop(d: string, i: number): string {
  return FIELDS.map((_, j) => (j === i || dropped(d, j) ? '1' : '0')).join('');
}
export const complete = (d: string): boolean => FIELDS.every((_, i) => dropped(d, i));

/* ---------- Notfall ---------- */
export const EMERGENCY = 5;
/** Reihenfolge, in der die Karten zum Ordnen ausliegen */
export const SHUFFLED = [3, 1, 5, 2, 4] as const;
/** Anruf (2) und Pen (3) dürfen auch getauscht sein: am besten geschieht beides gleichzeitig */
export const orderRight = (o: string): boolean => o === '12345' || o === '13245';
export const order = (o: string): number[] => [...new Set([...o].map(Number).filter((n) => n >= 1 && n <= EMERGENCY))];
