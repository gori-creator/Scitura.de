/**
 * Rechenlogik „Kristalle“ (Klasse 5–7): Löslichkeit von Kochsalz, Alaun und
 * Zucker in 100 g Wasser, Kristalle durch Verdunsten oder Abkühlen, Größe
 * und Anzahl der Kristalle, Gitter-Wachstum im Teilchenbild, Formen.
 *
 * Löslichkeit in g je 100 g Wasser: gerundete Tabellenwerte (Alaun als
 * wasserfreies Kaliumaluminiumsulfat gerechnet, Zucker = Saccharose),
 * zwischen den Stützstellen linear. Prüfwerte im Steckbrief
 * `docs/chemie/steckbriefe/kristalle.md`.
 */

export interface Localized {
  de: string;
  en: string;
}

const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Stoffe                                                              */
/* ------------------------------------------------------------------ */

export type SubstanceId = 'salz' | 'alaun' | 'zucker';
export const SUBSTANCES: SubstanceId[] = ['salz', 'alaun', 'zucker'];

export type Shape = 'wuerfel' | 'oktaeder' | 'saeule' | 'sechseck';

export interface Substance {
  name: Localized;
  short: Localized;
  /** Bildschlüssel des Kristalls (Ansicht „Formen“) */
  image: string;
  shape: Shape;
  /** Löslichkeit: Stützstellen [°C, g je 100 g Wasser] */
  sol: [number, number][];
  /** Menge, die zum Verdunsten anfangs gelöst ist (g in 100 g Wasser bei 20 °C) */
  evapStart: number;
  /** Löffelgröße in der Ansicht „Lösen“ (g) */
  spoon: number;
  /** Farbton des Kristalls (Theme-Farbe wird damit gemischt) */
  tint: 'weiss' | 'klar' | 'bernstein';
  /** Dichte (g/cm³) */
  density: number;
  where: Localized;
  /** kurze Erklärung zur Form */
  formText: Localized;
}

export const SUBSTANCE: Record<SubstanceId, Substance> = {
  salz: {
    name: L('Kochsalz', 'Table salt'),
    short: L('Salz', 'Salt'),
    image: 'salzkristall',
    shape: 'wuerfel',
    sol: [
      [0, 35.7],
      [20, 35.9],
      [40, 36.4],
      [60, 37.1],
      [80, 38.0],
      [100, 39.2],
    ],
    evapStart: 30,
    spoon: 5,
    tint: 'weiss',
    density: 2.16,
    where: L('Küche, Salzwiesen am Meer', 'Kitchen, salt marshes by the sea'),
    formText: L(
      'Kochsalzkristalle sind kleine Würfel. Unter der Lupe sieht man die geraden Kanten und rechten Winkel.',
      'Table salt crystals are small cubes. Under a magnifier you can see the straight edges and right angles.',
    ),
  },
  alaun: {
    name: L('Alaun', 'Alum'),
    short: L('Alaun', 'Alum'),
    image: 'alaunkristall',
    shape: 'oktaeder',
    sol: [
      [0, 3.0],
      [20, 5.9],
      [40, 11.7],
      [60, 24.8],
      [80, 71.0],
    ],
    evapStart: 5,
    spoon: 5,
    tint: 'klar',
    density: 1.75,
    where: L('Apotheke, Labor (früher zum Blutstillen nach dem Rasieren)', 'Pharmacy, lab (once used to stop bleeding after shaving)'),
    formText: L(
      'Alaunkristalle sind Achtflächner: zwei Pyramiden, Boden an Boden. Sie werden klar wie Glas.',
      'Alum crystals are octahedra: two pyramids joined at the base. They grow clear like glass.',
    ),
  },
  zucker: {
    name: L('Zucker', 'Sugar'),
    short: L('Zucker', 'Sugar'),
    image: 'kandis',
    shape: 'saeule',
    sol: [
      [0, 179],
      [20, 204],
      [40, 238],
      [60, 287],
      [80, 362],
      [100, 487],
    ],
    evapStart: 180,
    spoon: 25,
    tint: 'bernstein',
    density: 1.59,
    where: L('Küche, Kandis für den Tee', 'Kitchen, rock candy for tea'),
    formText: L(
      'Zuckerkristalle sind schiefe Säulen. Große Zuckerkristalle kennt man als Kandis.',
      'Sugar crystals are slanted columns. Large sugar crystals are known as rock candy.',
    ),
  },
};

export const isSubstance = (x: unknown): x is SubstanceId => typeof x === 'string' && x in SUBSTANCE;

/** Löslichkeit in g je 100 g Wasser bei T °C (linear zwischen den Stützstellen, außerhalb festgehalten) */
export function solubility(id: SubstanceId, T: number): number {
  const s = SUBSTANCE[id].sol;
  if (T <= s[0]![0]) return s[0]![1];
  for (let i = 1; i < s.length; i++) {
    const [t1, v1] = s[i]!;
    const [t0, v0] = s[i - 1]!;
    if (T === t1) return v1;
    if (T < t1) return v0 + ((v1 - v0) * (T - t0)) / (t1 - t0);
  }
  return s[s.length - 1]![1];
}

/** höchste Temperatur mit Tabellenwert */
export const maxTemp = (id: SubstanceId): number => SUBSTANCE[id].sol[SUBSTANCE[id].sol.length - 1]![0];

/** gelöst bleibende Menge (g) in w g Wasser bei T °C */
export const dissolvedMax = (id: SubstanceId, T: number, w = 100): number => (solubility(id, T) * w) / 100;

/** Beim Abkühlen von t1 auf t2 auskristallisierte Menge (g, 100 g Wasser, gesättigt bei t1) */
export function coolYield(id: SubstanceId, t1: number, t2: number, w = 100): number {
  return Math.max(0, dissolvedMax(id, t1, w) - dissolvedMax(id, t2, w));
}

/** m g gelöst in 100 g Wasser: ab welcher Wassermenge (g) beginnen Kristalle (bei T °C)? */
export function waterAtStart(id: SubstanceId, m: number, T = 20): number {
  return (m / solubility(id, T)) * 100;
}

/** m g Stoff, w g Wasser übrig: Kristalle (g) */
export function evapYield(id: SubstanceId, m: number, w: number, T = 20): number {
  return Math.max(0, m - dissolvedMax(id, T, w));
}

/* ------------------------------------------------------------------ */
/* Ansicht „Wachsen“                                                   */
/* ------------------------------------------------------------------ */

export type Method = 'verdunsten' | 'abkuehlen';
export const isMethod = (x: unknown): x is Method => x === 'verdunsten' || x === 'abkuehlen';
export type Speed = 'langsam' | 'schnell';

/** Dauer eines Laufs (s) */
export const RUN_T = 6;
/** Abkühlen: von … auf … °C */
export const HOT = 60;
export const COLD = 20;
/** Verdunsten: Wasser am Ende (g, von 100 g) */
export const WATER_END = 20;

export interface GrowState {
  /** Fortschritt 0…1 */
  f: number;
  /** Temperatur (°C) */
  temp: number;
  /** Wasser (g) */
  water: number;
  /** gelöst (g) */
  dissolved: number;
  /** Kristalle (g) */
  crystals: number;
  /** anfangs gelöst (g) */
  start: number;
}

/** Zustand des Versuchs zum Zeitpunkt t (0…RUN_T) */
export function growAt(id: SubstanceId, method: Method, t: number): GrowState {
  const f = ease(t / RUN_T);
  if (method === 'abkuehlen') {
    const temp = HOT - (HOT - COLD) * f;
    const start = dissolvedMax(id, HOT);
    const dissolved = dissolvedMax(id, temp);
    return { f, temp, water: 100, dissolved, crystals: Math.max(0, start - dissolved), start };
  }
  const water = 100 - (100 - WATER_END) * f;
  const start = SUBSTANCE[id].evapStart;
  const crystals = evapYield(id, start, water);
  return { f, temp: COLD, water, dissolved: start - crystals, crystals, start };
}

/** Anteil, der am Ende wieder Kristall ist */
export function yieldShare(id: SubstanceId, method: Method): number {
  const e = growAt(id, method, RUN_T);
  return e.start > 0 ? e.crystals / e.start : 0;
}

export type Amount = 'meist' | 'teil' | 'kaum';
export const AMOUNTS: Amount[] = ['meist', 'teil', 'kaum'];
export const AMOUNT_NAME: Record<Amount, Localized> = {
  meist: L('das meiste', 'most of it'),
  teil: L('ein Teil', 'some of it'),
  kaum: L('fast nichts', 'hardly any'),
};
export const isAmount = (x: unknown): x is Amount => typeof x === 'string' && x in AMOUNT_NAME;

/** Einordnung des Anteils: ab der Hälfte „das meiste“, unter 10 % „fast nichts“ */
export function amountOf(share: number): Amount {
  return share >= 0.5 ? 'meist' : share >= 0.1 ? 'teil' : 'kaum';
}

export const growAmount = (id: SubstanceId, method: Method): Amount => amountOf(yieldShare(id, method));

/** Anzahl der Kristalle: langsam wenige große, schnell viele kleine */
export const crystalCount = (speed: Speed): number => (speed === 'langsam' ? 3 : 14);

/**
 * Kantenlängen der Kristalle (relativ, größter = 1 bei voller Menge des
 * größten Versuchs): gleiche Gesamtmasse, auf n Kristalle verteilt; der erste
 * (Impfkristall am Faden) bekommt beim langsamen Wachsen den größten Anteil.
 */
export function crystalSizes(mass: number, n: number, ref: number): number[] {
  if (mass <= 0 || n <= 0) return new Array<number>(Math.max(0, n)).fill(0);
  const w: number[] = [];
  for (let i = 0; i < n; i++) w.push(i === 0 ? (n <= 3 ? 2 : 1.4) : 0.6 + 0.8 * hash(i * 7 + n));
  const sum = w.reduce((a, b) => a + b, 0);
  // Kante ~ Kubikwurzel der Masse
  return w.map((wi) => Math.cbrt(((mass * wi) / sum) / Math.max(1e-6, ref)));
}

/** Kristall-Masse (g) eines Würfels mit Kante a (cm) */
export const cubeMass = (a: number, density = SUBSTANCE.salz.density): number => a * a * a * density;

/* ------------------------------------------------------------------ */
/* Ansicht „Lösen“                                                     */
/* ------------------------------------------------------------------ */

export const TEMPS = [20, 40, 60, 80] as const;
export type TempChoice = '20' | '40' | '60' | '80';
export const isTemp = (x: unknown): x is TempChoice => x === '20' || x === '40' || x === '60' || x === '80';
export const SPOONS_MAX = 20;

export interface DissolveState {
  added: number;
  dissolved: number;
  /** Bodensatz (g) */
  rest: number;
  saturated: boolean;
  /** Löffel, die sich ganz lösen */
  fullSpoons: number;
}

export function dissolveState(id: SubstanceId, T: number, spoons: number): DissolveState {
  const added = Math.max(0, spoons) * SUBSTANCE[id].spoon;
  const max = dissolvedMax(id, T);
  const dissolved = Math.min(added, max);
  const rest = Math.max(0, added - max);
  return { added, dissolved, rest, saturated: rest > 1e-9, fullSpoons: Math.floor(max / SUBSTANCE[id].spoon + 1e-9) };
}

export type LoesGuess = 'immer' | 'grenze' | 'fest';
export const LOES_RIGHT: LoesGuess = 'grenze';

/* ------------------------------------------------------------------ */
/* Ansicht „Teilchenbild“                                              */
/* ------------------------------------------------------------------ */

/** Schichten des Gitters (Kern + Schichten) */
export const LAYERS = 4;

/**
 * Gitterplätze in der Reihenfolge, in der sie besetzt werden (Schicht für
 * Schicht von innen nach außen). Kochsalz: Quadrat, Alaun: Raute,
 * Zucker: Rechteck (doppelt so hoch wie breit).
 */
export function latticeCells(id: SubstanceId, layers = LAYERS): { i: number; j: number; layer: number }[] {
  const cells: { i: number; j: number; layer: number }[] = [];
  const seen = new Set<string>();
  const add = (i: number, j: number, layer: number) => {
    const k = `${i},${j}`;
    if (seen.has(k)) return;
    seen.add(k);
    cells.push({ i, j, layer });
  };
  for (let L = 0; L <= layers; L++) {
    const ring: { i: number; j: number }[] = [];
    if (id === 'alaun') {
      // Raute |i| + |j| ≤ L
      for (let i = -L; i <= L; i++) for (let j = -L; j <= L; j++) if (Math.abs(i) + Math.abs(j) <= L) ring.push({ i, j });
    } else if (id === 'zucker') {
      // Rechteck: Breite 2L+2, Höhe 4L+2 (Säule)
      for (let i = -L; i <= L + 1; i++) for (let j = -2 * L; j <= 2 * L + 1; j++) ring.push({ i, j });
    } else {
      // Quadrat 2L+2
      for (let i = -L; i <= L + 1; i++) for (let j = -L; j <= L + 1; j++) ring.push({ i, j });
    }
    // innerhalb der Schicht im Kreis herum (sieht beim Wachsen natürlicher aus)
    ring.sort((a, b) => Math.atan2(a.j - 0.5, a.i - 0.5) - Math.atan2(b.j - 0.5, b.i - 0.5));
    for (const c of ring) add(c.i, c.j, L);
  }
  return cells;
}

/** besetzte Plätze bei Fortschritt f (mindestens der Kern) */
export function cellsAt(id: SubstanceId, f: number, layers = LAYERS): number {
  const all = latticeCells(id, layers);
  const core = all.filter((c) => c.layer === 0).length;
  return Math.round(core + (all.length - core) * Math.max(0, Math.min(1, f)));
}

/** Schicht, die gerade wächst (0 = Kern) */
export function layerAt(id: SubstanceId, f: number, layers = LAYERS): number {
  const all = latticeCells(id, layers);
  const n = cellsAt(id, f, layers);
  return all[Math.max(0, n - 1)]!.layer;
}

/** freie Teilchen in der Lösung: werden weniger, wenn der Kristall wächst */
export const FREE_START = 26;
export const freeAt = (f: number): number => Math.round(FREE_START * (1 - 0.6 * Math.max(0, Math.min(1, f))));

export type TeilGuess = 'groesser' | 'mehr' | 'weg';
export const TEIL_RIGHT: TeilGuess = 'mehr';

/* ------------------------------------------------------------------ */
/* Ansicht „Formen“                                                    */
/* ------------------------------------------------------------------ */

export type FormItem = 'salz' | 'alaun' | 'zucker' | 'schnee';
export const FORM_ITEMS: FormItem[] = ['salz', 'alaun', 'zucker', 'schnee'];
/** Reihenfolge der Form-Knöpfe (gemischt, damit nicht einfach „gerade durch“) */
export const SHAPES: Shape[] = ['saeule', 'wuerfel', 'sechseck', 'oktaeder'];
export const SHAPE_NAME: Record<Shape, Localized> = {
  wuerfel: L('Würfel', 'Cube'),
  oktaeder: L('Achtflächner', 'Octahedron'),
  saeule: L('Säule', 'Column'),
  sechseck: L('Sechseck-Stern', 'Six-pointed star'),
};
export const FORM_NAME: Record<FormItem, Localized> = {
  salz: L('Kochsalz', 'Table salt'),
  alaun: L('Alaun', 'Alum'),
  zucker: L('Kandiszucker', 'Rock candy'),
  schnee: L('Schneeflocke', 'Snowflake'),
};
export const FORM_SHAPE: Record<FormItem, Shape> = { salz: 'wuerfel', alaun: 'oktaeder', zucker: 'saeule', schnee: 'sechseck' };
export const FORM_TEXT: Record<FormItem, Localized> = {
  salz: SUBSTANCE.salz.formText,
  alaun: SUBSTANCE.alaun.formText,
  zucker: SUBSTANCE.zucker.formText,
  schnee: L(
    'Schneeflocken sind Eiskristalle. Sie wachsen in der Wolke zu sechsstrahligen Sternen – keine gleicht genau der anderen, aber alle haben sechs Arme.',
    'Snowflakes are ice crystals. They grow in the cloud into six-armed stars – no two are exactly alike, but all have six arms.',
  ),
};

/** Zuordnung als Text: je Kristall eine Ziffer 0 (offen) oder 1…4 (Index in SHAPES + 1) */
export const FORM_START = '0000';

export function parseForms(s: unknown): (Shape | null)[] {
  const t = typeof s === 'string' ? s : '';
  return FORM_ITEMS.map((_, i) => {
    const d = Number(t.charAt(i));
    return Number.isInteger(d) && d >= 1 && d <= SHAPES.length ? SHAPES[d - 1]! : null;
  });
}

export function formsText(a: (Shape | null)[]): string {
  return FORM_ITEMS.map((_, i) => {
    const s = a[i];
    return s ? String(SHAPES.indexOf(s) + 1) : '0';
  }).join('');
}

export function formScore(a: (Shape | null)[]): { right: number; given: number } {
  let right = 0;
  let given = 0;
  FORM_ITEMS.forEach((it, i) => {
    if (a[i]) {
      given++;
      if (a[i] === FORM_SHAPE[it]) right++;
    }
  });
  return { right, given };
}

/* ------------------------------------------------------------------ */
/* Hilfen                                                              */
/* ------------------------------------------------------------------ */

export function rng(seed: number): () => number {
  let s = (Math.abs(Math.round(seed)) * 2654435761) % 4294967296 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** feste Pseudo-Zufallszahl 0…1 */
export function hash(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function ease(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

export function clamp(x: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, x));
}
