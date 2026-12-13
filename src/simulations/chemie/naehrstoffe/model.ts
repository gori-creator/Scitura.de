/**
 * Nährstoffe nachweisen: Lebensmittel mit Nährwerten (Richtwerte je 100 g),
 * Ergebnisse der drei Proben (Stärke mit Iod-Kaliumiodid-Lösung,
 * Fettfleckprobe, Traubenzucker-Teststreifen) und Brennwert.
 * Reine Rechenlogik ohne Zeichnen.
 *
 * Brennwert nach der EU-Lebensmittelinformationsverordnung
 * (Verordnung (EU) Nr. 1169/2011, Anhang XIV): Fett 37 kJ/g (9 kcal/g),
 * Kohlenhydrate 17 kJ/g (4 kcal/g), Eiweiß 17 kJ/g (4 kcal/g).
 * Ballaststoffe (8 kJ/g) und Alkohol bleiben im Modell weg.
 */

export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

/** Form der gezeichneten Ersatzgrafik */
export type FoodShape =
  | 'knolle'
  | 'scheibe'
  | 'nudel'
  | 'flocken'
  | 'apfel'
  | 'banane'
  | 'taefelchen'
  | 'zucker'
  | 'glas'
  | 'baer'
  | 'becher'
  | 'block'
  | 'flasche'
  | 'nuss'
  | 'chips'
  | 'keil'
  | 'tafel'
  | 'gurke';

export const FOODS = [
  'kartoffel',
  'brot',
  'nudeln',
  'haferflocken',
  'apfel',
  'banane',
  'traubenzucker',
  'zucker',
  'honig',
  'gummibaerchen',
  'milch',
  'butter',
  'oel',
  'nuesse',
  'chips',
  'kaese',
  'schokolade',
  'gurke',
  'apfelsaft',
  'wasser',
] as const;
export type FoodId = (typeof FOODS)[number];

export interface Food {
  name: Localized;
  /** kurzer Name für Kacheln und Tabellen */
  short: Localized;
  shape: FoodShape;
  /** Grundfarbe der Ersatzgrafik (Stofffarbe, keine Theme-Farbe) */
  color: string;
  /** zweite Farbe (Schale, Kruste, Deckel …) */
  color2: string;
  /** Richtwerte je 100 g */
  fat: number;
  /** verwertbare Kohlenhydrate */
  carbs: number;
  /** davon Stärke */
  starch: number;
  /** davon Zucker (alle Zuckerarten) */
  sugar: number;
  /** davon Traubenzucker (freie Glucose) */
  glucose: number;
  protein: number;
  water: number;
  /** flüssig: wird für den Teststreifen nicht zerdrückt */
  liquid: boolean;
  /** Welche Zucker stecken drin (für die Erklärung) */
  sugars: Localized;
  /** Bildschlüssel in `images` */
  image: string;
}

export const FOOD: Record<FoodId, Food> = {
  kartoffel: {
    name: L('Kartoffel (roh)', 'potato (raw)'),
    short: L('Kartoffel', 'potato'),
    shape: 'knolle',
    color: '#d9b77a',
    color2: '#a77a3f',
    fat: 0.1,
    carbs: 15.6,
    starch: 14.8,
    sugar: 0.8,
    glucose: 0.2,
    protein: 2,
    water: 78,
    liquid: false,
    sugars: L('fast nur Stärke', 'almost only starch'),
    image: 'kartoffel',
  },
  brot: {
    name: L('Brot', 'bread'),
    short: L('Brot', 'bread'),
    shape: 'scheibe',
    color: '#ead3a2',
    color2: '#9b6332',
    fat: 1.5,
    carbs: 45,
    starch: 42,
    sugar: 3,
    glucose: 0.2,
    protein: 8,
    water: 38,
    liquid: false,
    sugars: L('viel Stärke, etwas Malzzucker', 'a lot of starch, some malt sugar'),
    image: 'brot',
  },
  nudeln: {
    name: L('Nudeln (trocken)', 'pasta (dry)'),
    short: L('Nudeln', 'pasta'),
    shape: 'nudel',
    color: '#ecc96a',
    color2: '#c89a35',
    fat: 1.5,
    carbs: 70,
    starch: 67,
    sugar: 3,
    glucose: 0,
    protein: 12,
    water: 10,
    liquid: false,
    sugars: L('viel Stärke', 'a lot of starch'),
    image: 'nudeln',
  },
  haferflocken: {
    name: L('Haferflocken', 'rolled oats'),
    short: L('Haferflocken', 'oats'),
    shape: 'flocken',
    color: '#e3cf9f',
    color2: '#b99a5e',
    fat: 7,
    carbs: 59,
    starch: 57,
    sugar: 1.2,
    glucose: 0.1,
    protein: 13.5,
    water: 10,
    liquid: false,
    sugars: L('viel Stärke', 'a lot of starch'),
    image: 'haferflocken',
  },
  apfel: {
    name: L('Apfel', 'apple'),
    short: L('Apfel', 'apple'),
    shape: 'apfel',
    color: '#d8443a',
    color2: '#6f9a3a',
    fat: 0.2,
    carbs: 11.4,
    starch: 0,
    sugar: 10.3,
    glucose: 2.3,
    protein: 0.3,
    water: 85,
    liquid: false,
    sugars: L('Fruchtzucker, Traubenzucker, Haushaltszucker', 'fructose, glucose, table sugar'),
    image: 'apfel',
  },
  banane: {
    name: L('Banane (reif)', 'banana (ripe)'),
    short: L('Banane', 'banana'),
    shape: 'banane',
    color: '#f1cf3b',
    color2: '#6b5222',
    fat: 0.2,
    carbs: 20,
    starch: 3,
    sugar: 17,
    glucose: 4.2,
    protein: 1.1,
    water: 74,
    liquid: false,
    sugars: L('Zucker und etwas Stärke', 'sugar and a little starch'),
    image: 'banane',
  },
  traubenzucker: {
    name: L('Traubenzucker', 'glucose tablets'),
    short: L('Traubenzucker', 'glucose'),
    shape: 'taefelchen',
    color: '#f6f4ee',
    color2: '#d2cdbf',
    fat: 0,
    carbs: 91,
    starch: 0,
    sugar: 91,
    glucose: 90,
    protein: 0,
    water: 8,
    liquid: false,
    sugars: L('fast nur Traubenzucker', 'almost only glucose'),
    image: 'traubenzucker',
  },
  zucker: {
    name: L('Haushaltszucker', 'table sugar'),
    short: L('Zucker', 'sugar'),
    shape: 'zucker',
    color: '#fbfaf6',
    color2: '#d9d6cc',
    fat: 0,
    carbs: 100,
    starch: 0,
    sugar: 100,
    glucose: 0,
    protein: 0,
    water: 0,
    liquid: false,
    sugars: L('nur den Doppelzucker Saccharose', 'only the double sugar sucrose'),
    image: 'zucker',
  },
  honig: {
    name: L('Honig', 'honey'),
    short: L('Honig', 'honey'),
    shape: 'glas',
    color: '#e8a52a',
    color2: '#8a5a1c',
    fat: 0,
    carbs: 80,
    starch: 0,
    sugar: 80,
    glucose: 34,
    protein: 0.4,
    water: 18,
    liquid: false,
    sugars: L('Traubenzucker und Fruchtzucker', 'glucose and fructose'),
    image: 'honig',
  },
  gummibaerchen: {
    name: L('Gummibärchen', 'gummy bears'),
    short: L('Gummibärchen', 'gummy bears'),
    shape: 'baer',
    color: '#e2503f',
    color2: '#f2b233',
    fat: 0.1,
    carbs: 77,
    starch: 0,
    sugar: 46,
    glucose: 8,
    protein: 6.9,
    water: 15,
    liquid: false,
    sugars: L('Haushaltszucker und Glucosesirup', 'table sugar and glucose syrup'),
    image: 'gummibaerchen',
  },
  milch: {
    name: L('Milch', 'milk'),
    short: L('Milch', 'milk'),
    shape: 'becher',
    color: '#f7f5ef',
    color2: '#9fb8d6',
    fat: 3.5,
    carbs: 4.8,
    starch: 0,
    sugar: 4.8,
    glucose: 0,
    protein: 3.4,
    water: 87,
    liquid: true,
    sugars: L('Milchzucker', 'milk sugar (lactose)'),
    image: 'milch',
  },
  butter: {
    name: L('Butter', 'butter'),
    short: L('Butter', 'butter'),
    shape: 'block',
    color: '#f5df8a',
    color2: '#d9bd55',
    fat: 82,
    carbs: 0.6,
    starch: 0,
    sugar: 0.6,
    glucose: 0,
    protein: 0.7,
    water: 15,
    liquid: false,
    sugars: L('kaum Zucker', 'hardly any sugar'),
    image: 'butter',
  },
  oel: {
    name: L('Speiseöl', 'cooking oil'),
    short: L('Öl', 'oil'),
    shape: 'flasche',
    color: '#e6c84b',
    color2: '#7d8a3a',
    fat: 100,
    carbs: 0,
    starch: 0,
    sugar: 0,
    glucose: 0,
    protein: 0,
    water: 0,
    liquid: true,
    sugars: L('kein Zucker', 'no sugar'),
    image: 'oel',
  },
  nuesse: {
    name: L('Walnüsse', 'walnuts'),
    short: L('Nüsse', 'nuts'),
    shape: 'nuss',
    color: '#c79a5d',
    color2: '#8a5e2d',
    fat: 65,
    carbs: 7,
    starch: 0.1,
    sugar: 2.6,
    glucose: 0.1,
    protein: 15,
    water: 4,
    liquid: false,
    sugars: L('wenig Zucker', 'little sugar'),
    image: 'nuesse',
  },
  chips: {
    name: L('Kartoffelchips', 'potato crisps'),
    short: L('Chips', 'crisps'),
    shape: 'chips',
    color: '#efc25a',
    color2: '#c98e2c',
    fat: 34,
    carbs: 50,
    starch: 47,
    sugar: 0.5,
    glucose: 0.2,
    protein: 6,
    water: 2,
    liquid: false,
    sugars: L('viel Stärke', 'a lot of starch'),
    image: 'chips',
  },
  kaese: {
    name: L('Käse (Gouda)', 'cheese (Gouda)'),
    short: L('Käse', 'cheese'),
    shape: 'keil',
    color: '#f2cf5c',
    color2: '#d4a93a',
    fat: 29,
    carbs: 0,
    starch: 0,
    sugar: 0,
    glucose: 0,
    protein: 25,
    water: 40,
    liquid: false,
    sugars: L('kein Zucker', 'no sugar'),
    image: 'kaese',
  },
  schokolade: {
    name: L('Vollmilchschokolade', 'milk chocolate'),
    short: L('Schokolade', 'chocolate'),
    shape: 'tafel',
    color: '#7a4a2b',
    color2: '#5a321b',
    fat: 30,
    carbs: 57,
    starch: 0,
    sugar: 55,
    glucose: 0,
    protein: 7,
    water: 1,
    liquid: false,
    sugars: L('Haushaltszucker und Milchzucker', 'table sugar and milk sugar'),
    image: 'schokolade',
  },
  gurke: {
    name: L('Gurke', 'cucumber'),
    short: L('Gurke', 'cucumber'),
    shape: 'gurke',
    color: '#4f8f3a',
    color2: '#cfe3a4',
    fat: 0.2,
    carbs: 1.8,
    starch: 0,
    sugar: 1.8,
    glucose: 0.9,
    protein: 0.6,
    water: 96,
    liquid: false,
    sugars: L('etwas Trauben- und Fruchtzucker', 'some glucose and fructose'),
    image: 'gurke',
  },
  apfelsaft: {
    name: L('Apfelsaft', 'apple juice'),
    short: L('Apfelsaft', 'apple juice'),
    shape: 'becher',
    color: '#e9b84a',
    color2: '#9fb8d6',
    fat: 0.1,
    carbs: 11,
    starch: 0,
    sugar: 10.5,
    glucose: 2.4,
    protein: 0.1,
    water: 88,
    liquid: true,
    sugars: L('Fruchtzucker, Traubenzucker, Haushaltszucker', 'fructose, glucose, table sugar'),
    image: 'apfelsaft',
  },
  wasser: {
    name: L('Wasser (Blindprobe)', 'water (blank)'),
    short: L('Wasser', 'water'),
    shape: 'becher',
    color: '#dcecf7',
    color2: '#9fb8d6',
    fat: 0,
    carbs: 0,
    starch: 0,
    sugar: 0,
    glucose: 0,
    protein: 0,
    water: 100,
    liquid: true,
    sugars: L('nichts', 'nothing'),
    image: 'wasser',
  },
};

/** Auswahl für die Kacheln je Probe (alle Lebensmittel stehen in der Liste) */
export const TILES: Record<'staerke' | 'fett' | 'zucker' | 'detektiv' | 'brennwert', readonly FoodId[]> = {
  staerke: ['kartoffel', 'brot', 'nudeln', 'apfel', 'banane', 'zucker', 'butter', 'wasser'],
  fett: ['butter', 'oel', 'nuesse', 'chips', 'kaese', 'milch', 'apfel', 'wasser'],
  zucker: ['traubenzucker', 'honig', 'apfelsaft', 'apfel', 'zucker', 'milch', 'brot', 'wasser'],
  detektiv: ['chips', 'milch', 'banane', 'schokolade', 'honig', 'haferflocken', 'kaese', 'gurke'],
  brennwert: ['apfel', 'brot', 'nudeln', 'gummibaerchen', 'schokolade', 'nuesse', 'butter', 'oel'],
};

export function isFood(id: string): id is FoodId {
  return (FOODS as readonly string[]).includes(id);
}

export function food(id: string): Food {
  return FOOD[isFood(id) ? id : 'kartoffel'];
}

// ---------------------------------------------------------------- Proben

/** Ergebnis einer Probe: 0 = negativ, 1 = schwach, 2 = deutlich (Traubenzucker auch 3 = viel) */
export type Level = 0 | 1 | 2 | 3;

/** Schwellen (g je 100 g), ab denen die Probe sichtbar anschlägt (Richtwerte) */
export const STARCH_LIMITS = [0.5, 5] as const;
export const FAT_LIMITS = [2, 10] as const;
export const GLUCOSE_LIMITS = [0.25, 1, 5] as const;

export function starchLevel(id: FoodId): Level {
  const s = FOOD[id].starch;
  return s >= STARCH_LIMITS[1] ? 2 : s >= STARCH_LIMITS[0] ? 1 : 0;
}

export function fatLevel(id: FoodId): Level {
  const f = FOOD[id].fat;
  return f >= FAT_LIMITS[1] ? 2 : f >= FAT_LIMITS[0] ? 1 : 0;
}

export function glucoseLevel(id: FoodId): Level {
  const g = FOOD[id].glucose;
  return g >= GLUCOSE_LIMITS[2] ? 3 : g >= GLUCOSE_LIMITS[1] ? 2 : g >= GLUCOSE_LIMITS[0] ? 1 : 0;
}

export type TestKind = 'staerke' | 'fett' | 'zucker';
export const TEST_KINDS: readonly TestKind[] = ['staerke', 'fett', 'zucker'];

export function testLevel(kind: TestKind, id: FoodId): Level {
  return kind === 'staerke' ? starchLevel(id) : kind === 'fett' ? fatLevel(id) : glucoseLevel(id);
}

/** positiv = die Probe zeigt den Nährstoff an (auch schwach) */
export function positive(kind: TestKind, id: FoodId): boolean {
  return testLevel(kind, id) > 0;
}

/** Wörter für die Stufen */
export const LEVEL_WORDS: Record<TestKind, Localized[]> = {
  staerke: [L('bleibt braun', 'stays brown'), L('wird dunkel', 'turns dark'), L('blauschwarz', 'blue-black'), L('blauschwarz', 'blue-black')],
  fett: [L('kein Fleck', 'no spot'), L('schwacher Fleck', 'faint spot'), L('deutlicher Fleck', 'clear spot'), L('deutlicher Fleck', 'clear spot')],
  zucker: [L('bleibt gelb', 'stays yellow'), L('hellgrün', 'light green'), L('grün', 'green'), L('dunkelgrün', 'dark green')],
};

/** Zeichen für die Ergebnistabelle */
export function levelSign(level: Level): string {
  return level === 0 ? '−' : level === 1 ? '(+)' : level === 2 ? '+' : '++';
}

// ---------------------------------------------------------------- Farben (Stofffarben)

/** Farbe der Iod-Kaliumiodid-Lösung und des Stärke-Iod-Komplexes */
export const IODINE = { brown: '#a8641f', light: '#d39a4a', blue: '#1d2147', violet: '#3d2a5c' } as const;

/** Farbskala des Teststreifens: gelb, hellgrün, grün, dunkelgrün */
export const STRIP_COLORS = ['#e9d64c', '#b8d25a', '#6aa84a', '#2f6e44'] as const;

/** Wartezeit des Teststreifens (s) */
export const STRIP_WAIT = 60;
/** Dauer, bis der Iodtropfen seine Endfarbe hat (s) */
export const DROP_T = 6;
/** Trockenzeit des Flecks (min) */
export const DRY_T = 10;

function hex(c: string): [number, number, number] {
  const h = c.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

/** Zwei Farben mischen (t = 0 → a, t = 1 → b) */
export function mix(a: string, b: string, t: number): string {
  const k = Math.max(0, Math.min(1, t));
  const A = hex(a);
  const B = hex(b);
  const c = A.map((v, i) => Math.round(v + (B[i]! - v) * k));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** Fortschritt einer Farbänderung (weich, 0 … 1) */
export function ease(t: number): number {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
}

/** Farbe des Iodtropfens t Sekunden nach dem Auftropfen */
export function dropColor(id: FoodId, t: number): string {
  const lvl = starchLevel(id);
  const target = lvl === 2 ? IODINE.blue : lvl === 1 ? IODINE.violet : IODINE.brown;
  return mix(IODINE.brown, target, ease(t / DROP_T));
}

/** Farbe des Teststreifens t Sekunden nach dem Eintauchen */
export function stripColor(id: FoodId, t: number): string {
  const lvl = glucoseLevel(id);
  return mix(STRIP_COLORS[0], STRIP_COLORS[lvl]!, ease(t / STRIP_WAIT));
}

/**
 * Fleck auf dem Papier nach t Minuten Trocknen: Wasseranteil verschwindet,
 * Fettanteil bleibt (0 … 1 Deckkraft des durchscheinenden Flecks).
 */
export function spot(id: FoodId, t: number): { wet: number; fat: number; total: number } {
  const f = FOOD[id];
  const lvl = fatLevel(id);
  const fat = lvl === 2 ? Math.min(1, 0.55 + f.fat / 200) : lvl === 1 ? 0.28 : 0;
  // Wasser: je wasserreicher, desto größer der nasse Fleck; Halbwertszeit 1,5 min
  const wet0 = Math.min(1, f.water / 90) * (f.liquid || f.water > 60 ? 1 : 0.6);
  const wet = wet0 * Math.pow(0.5, Math.max(0, t) / 1.5);
  return { wet, fat, total: Math.min(1, fat + wet * (1 - fat)) };
}

/** Ist der Fleck nach t Minuten trocken genug, um das Ergebnis abzulesen? */
export function dry(id: FoodId, t: number): boolean {
  return spot(id, t).wet < 0.05;
}

// ---------------------------------------------------------------- Brennwert

export const KJ_PER_G = { fat: 37, carbs: 17, protein: 17 } as const;
export const KCAL_PER_G = { fat: 9, carbs: 4, protein: 4 } as const;
export const KJ_PER_KCAL = 4.184;

export interface Energy {
  fat: number;
  carbs: number;
  protein: number;
  /** Summe in kJ */
  kj: number;
  /** Summe in kcal (Faktoren 9/4/4) */
  kcal: number;
  /** Massen der Nährstoffe in der Portion (g) */
  grams: { fat: number; carbs: number; protein: number };
}

/** Brennwert einer Portion von m Gramm */
export function energy(id: FoodId, m = 100): Energy {
  const f = FOOD[id];
  const k = m / 100;
  const grams = { fat: f.fat * k, carbs: f.carbs * k, protein: f.protein * k };
  const fat = grams.fat * KJ_PER_G.fat;
  const carbs = grams.carbs * KJ_PER_G.carbs;
  const protein = grams.protein * KJ_PER_G.protein;
  const kcal = grams.fat * KCAL_PER_G.fat + grams.carbs * KCAL_PER_G.carbs + grams.protein * KCAL_PER_G.protein;
  return { fat, carbs, protein, kj: fat + carbs + protein, kcal, grams };
}

/** Anteil der Energie aus Fett (0 … 1) */
export function fatShare(id: FoodId): number {
  const e = energy(id);
  return e.kj > 0 ? e.fat / e.kj : 0;
}

/** Wie viele Gramm von b liefern so viel Energie wie m Gramm von a? */
export function sameEnergy(a: FoodId, m: number, b: FoodId): number | null {
  const eb = energy(b).kj;
  if (eb <= 0) return null;
  return (energy(a, m).kj / eb) * 100;
}

/** kJ in kcal (thermochemische Kalorie) */
export function kjToKcal(kj: number): number {
  return kj / KJ_PER_KCAL;
}

/** Die Lebensmittel, nach Brennwert je 100 g absteigend */
export function byEnergy(ids: readonly FoodId[] = FOODS): FoodId[] {
  return [...ids].sort((a, b) => energy(b).kj - energy(a).kj);
}

// ---------------------------------------------------------------- Detektiv

/** Lebensmittel, die als unbekannte Probe vorkommen (alle mit unterscheidbarem Ergebnis) */
export const MYSTERY: readonly FoodId[] = ['kartoffel', 'apfel', 'honig', 'butter', 'chips', 'milch', 'banane', 'kaese', 'traubenzucker', 'nudeln', 'nuesse', 'zucker', 'wasser', 'apfelsaft'];

/** Ergebnis-Schlüssel aller drei Proben, z. B. „2-0-0“ */
export function signature(id: FoodId): string {
  return TEST_KINDS.map((k) => (testLevel(k, id) > 0 ? 1 : 0)).join('-');
}

/** Unbekannte Probe Nummer n */
export function mysteryFood(n: number): FoodId {
  const i = Math.abs(Math.round(n) - 1) % MYSTERY.length;
  return MYSTERY[i]!;
}

/**
 * Vier Lebensmittel zur Auswahl: die richtige Probe und drei andere,
 * von denen sich jedes in mindestens einer Probe unterscheidet.
 */
export function mysteryChoices(n: number): FoodId[] {
  const answer = mysteryFood(n);
  const sig = signature(answer);
  const rand = rng(n * 7 + 3);
  const others = MYSTERY.filter((f) => f !== answer && signature(f) !== sig);
  const pickN: FoodId[] = [];
  const pool = [...others];
  while (pickN.length < 3 && pool.length) {
    const j = Math.floor(rand() * pool.length);
    const f = pool.splice(j, 1)[0]!;
    // keine zwei Auswahlen mit gleichem Ergebnis, damit eindeutig bleibt, was passt
    if (!pickN.some((p) => signature(p) === signature(f))) pickN.push(f);
  }
  const all = [answer, ...pickN];
  // mischen
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return all;
}

// ---------------------------------------------------------------- Zufall

/** Reproduzierbare Zufallszahlen (mulberry32) */
export function rng(seed: number): () => number {
  let a = (Math.floor(seed) >>> 0) + 0x6d2b79f5;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** feste Pseudozufallszahl 0 … 1 zu einer ganzen Zahl */
export function hash(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
