/** Daten und Rechnungen „Insekten“: Ordnungen, Entwicklung, Rüssellängen, Diffusion, Facettenauge, Bienenstaat. */

export const ANIMALS = ['honigbiene', 'marienkaefer', 'tagpfauenauge', 'stubenfliege', 'heuschrecke', 'libelle', 'spinne', 'hummel', 'maikaefer', 'stechmuecke', 'ameise', 'wespe'] as const;
export type Animal = (typeof ANIMALS)[number];

/** h: Hautflügler, k: Käfer, s: Schmetterlinge, z: Zweiflügler, g: Heuschrecken, l: Libellen, n: kein Insekt */
export const ORDERS = ['h', 'k', 's', 'z', 'g', 'l', 'n'] as const;
export type Order = (typeof ORDERS)[number];

export const ORDER_OF: Record<Animal, Order> = {
  honigbiene: 'h',
  marienkaefer: 'k',
  tagpfauenauge: 's',
  stubenfliege: 'z',
  heuschrecke: 'g',
  libelle: 'l',
  spinne: 'n',
  hummel: 'h',
  maikaefer: 'k',
  stechmuecke: 'z',
  ameise: 'h',
  wespe: 'h',
};

/** Zuordnungen stehen als Zeichenkette im Link, ein Zeichen je Tier, „-“ = offen */
export function answer(s: string, i: number): Order | null {
  const c = s[i] as Order | undefined;
  return c && ORDERS.includes(c) ? c : null;
}
export function withAnswer(s: string, i: number, o: Order): string {
  const a = ANIMALS.map((_, j) => answer(s, j) ?? '-');
  a[i] = o;
  return a.join('').replace(/-+$/, '');
}
/** nächstes Tier, für das `open` gilt; sonst das aktuelle */
function next(i: number, open: (j: number) => boolean): number {
  for (let k = 1; k <= ANIMALS.length; k++) {
    const j = (i + k) % ANIMALS.length;
    if (open(j)) return j;
  }
  return i;
}
export const nextOpen = (s: string, i: number): number => next(i, (j) => answer(s, j) !== ORDER_OF[ANIMALS[j]!]);
export const nextEmpty = (s: string, i: number): number => next(i, (j) => answer(s, j) === null);

/* ---------- Körperbau ---------- */
export const PARTS = ['kopf', 'brust', 'hinterleib', 'beine', 'fluegel', 'fuehler'] as const;
export type Part = (typeof PARTS)[number];
/** an welchem Körperabschnitt das Teil sitzt */
export const SITS: Record<Part, 'kopf' | 'brust' | 'hinterleib'> = { kopf: 'kopf', brust: 'brust', hinterleib: 'hinterleib', beine: 'brust', fluegel: 'brust', fuehler: 'kopf' };

/* ---------- Verwandlung ---------- */
export type Species = 'falter' | 'schrecke';
export const DAYS = 60;
export type StageKey = 'ei' | 'larve' | 'puppe' | 'adult';
/** Beginn der Abschnitte in Tagen (Richtwerte für warme Sommertage); Falter ab der Eiablage, Heuschrecke ab dem Schlüpfen */
export const STAGES: Record<Species, readonly { key: StageKey; from: number }[]> = {
  falter: [
    { key: 'ei', from: 0 },
    { key: 'larve', from: 8 },
    { key: 'puppe', from: 28 },
    { key: 'adult', from: 42 },
  ],
  schrecke: [
    { key: 'larve', from: 0 },
    { key: 'adult', from: 48 },
  ],
};
/** Tage der Häutungen; die letzte ergibt Puppe oder erwachsenes Tier */
export const MOULTS: Record<Species, readonly number[]> = { falter: [12, 16, 20, 24, 28], schrecke: [12, 24, 36, 48] };
export function stage(s: Species, day: number): StageKey {
  let k: StageKey = STAGES[s][0]!.key;
  for (const x of STAGES[s]) if (day >= x.from) k = x.key;
  return k;
}
/** Zahl der Häutungen bis zum Tag */
export const moults = (s: Species, day: number): number => MOULTS[s].filter((m) => day >= m).length;
/**
 * Körperlänge in mm (Modell). Zwischen zwei Häutungen dehnt sich nur die weiche
 * Haut, der große Schritt kommt mit der Häutung; ausgewachsene Insekten wachsen nicht mehr.
 */
export function bodyLength(s: Species, day: number): number {
  if (s === 'falter') {
    const st = stage(s, day);
    if (st === 'ei') return 1;
    if (st === 'puppe') return 24;
    if (st === 'adult') return 26;
    const size = [2, 5, 11, 21, 34, 42];
    const at = [8, ...MOULTS.falter];
    const i = at.findIndex((d, j) => day >= d && day < at[j + 1]!);
    const q = (day - at[i]!) / (at[i + 1]! - at[i]!);
    return size[i]! + (size[i + 1]! - size[i]!) * 0.75 * q;
  }
  const size = [3, 5.5, 9, 13, 18];
  const at = [0, ...MOULTS.schrecke];
  const i = Math.min(4, moults(s, day));
  if (i === 4) return 18;
  const q = (day - at[i]!) / (at[i + 1]! - at[i]!);
  return size[i]! + (size[i + 1]! - size[i]!) * 0.25 * q;
}

/* ---------- Fliegen ---------- */
export const FLYERS = ['tagpfauenauge', 'stubenfliege', 'honigbiene', 'stechmuecke'] as const;
export type Flyer = (typeof FLYERS)[number];
/** Flügelschläge in einer Sekunde (Richtwerte) */
export const BEATS: Record<Flyer, number> = { tagpfauenauge: 10, stubenfliege: 200, honigbiene: 230, stechmuecke: 400 };
/** Flügelstellung von −1 (unten) bis 1 (oben) und Anspannung beider Muskelgruppen zur Phase q (0 bis 1) */
export function stroke(q: number): { wing: number; upright: number; lengthwise: number } {
  const w = -Math.cos(q * Math.PI * 2);
  const up = q % 1 < 0.5;
  return { wing: w, upright: up ? 1 : 0, lengthwise: up ? 0 : 1 };
}

/* ---------- Mundwerkzeuge ---------- */
export const EATERS = ['heuschrecke', 'honigbiene', 'tagpfauenauge', 'stechmuecke', 'stubenfliege'] as const;
export type Eater = (typeof EATERS)[number];
/** Rüssellänge in mm (Richtwerte) */
export const TONGUES = [
  { k: 'stubenfliege', mm: 2 },
  { k: 'honigbiene', mm: 6.5 },
  { k: 'hummel', mm: 8.5 },
  { k: 'tagpfauenauge', mm: 16 },
] as const;
export const DEPTH_MAX = 20;
/** kommt der Rüssel bis zum Nektar? */
export const reaches = (mm: number, depth: number): boolean => mm >= depth;

/* ---------- Innenbau ---------- */
export const SYSTEMS = ['tracheen', 'kreislauf', 'nerven', 'darm'] as const;
export type System = (typeof SYSTEMS)[number];

/* ---------- Sauerstoff auf dem Weg ---------- */
/** Diffusionskoeffizient von Sauerstoff in mm²/s, gerundet: Luft 0,2 cm²/s, Wasser 2·10⁻⁵ cm²/s */
export const D_AIR = 20;
export const D_WATER = 0.002;
/** mittlere Zeit in s für den Weg x in mm: t = x² / (2 D) */
export const diffusionTime = (x: number, d: number): number => (x * x) / (2 * d);
export const WAY_MAX = 20;

/* ---------- Facettenauge ---------- */
export const EYES = ['honigbiene', 'stubenfliege', 'libelle'] as const;
export type Eye = (typeof EYES)[number];
/** Winkel zwischen zwei Facetten in Grad (Richtwerte, schärfste Stelle) und Facetten je Auge */
export const EYE: Record<Eye, { angle: number; facets: number }> = {
  honigbiene: { angle: 1.5, facets: 5500 },
  stubenfliege: { angle: 2.5, facets: 3500 },
  libelle: { angle: 0.5, facets: 28000 },
};
/** Größe der Blüte in cm */
export const FLOWER = 10;
/** Sehwinkel in Grad */
export const viewAngle = (distance: number): number => (2 * Math.atan(FLOWER / 2 / distance) * 180) / Math.PI;
/** Bildpunkte quer über die Blüte */
export const pixels = (eye: Eye, distance: number): number => Math.max(1, Math.round(viewAngle(distance) / EYE[eye].angle));

/* ---------- Bienenstaat ---------- */
export const AGE_MAX = 40;
export const JOBS = [
  { k: 'putzen', from: 1, to: 3 },
  { k: 'fuettern', from: 4, to: 11 },
  { k: 'bauen', from: 12, to: 17 },
  { k: 'wachen', from: 18, to: 21 },
  { k: 'sammeln', from: 22, to: 40 },
] as const;
export type Job = (typeof JOBS)[number]['k'];
export const job = (age: number): Job => JOBS.find((j) => age >= j.from && age <= j.to)!.k;
export const CASTES = ['arbeiterin', 'koenigin', 'drohn'] as const;
export type Caste = (typeof CASTES)[number];
/** Tage vom Ei bis zum Schlüpfen */
export const GROW: Record<Caste, readonly [number, number, number]> = { koenigin: [3, 5, 8], arbeiterin: [3, 6, 12], drohn: [3, 7, 14] };
export const growDays = (c: Caste): number => GROW[c][0] + GROW[c][1] + GROW[c][2];
