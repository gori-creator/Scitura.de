/**
 * Rechenlogik zu „Trainieren und Testen“: erfundene Datensätze (reproduzierbar),
 * Aufteilung in Trainings- und Testdaten, zwei einfache Lernverfahren,
 * Konfusionsmatrix und Kennzahlen, seltene Klasse, Verzerrung und Lernkurve.
 * Ohne Zeichnen, alles in ganzen Zahlen bzw. reinen Funktionen.
 */
import { seededRandom } from '../../../sim-core';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

/** Klasse: 0 ist die erste (A), 1 die zweite (B). */
export type Cls = 0 | 1;

export interface Item {
  id: number;
  cls: Cls;
  x: number;
  y: number;
  /** Untergruppe (nur bei Verzerrung). */
  group: string;
}

export interface Axis {
  name: Txt;
  unit: Txt;
  min: number;
  max: number;
  step: number;
}

export interface Features {
  ax: Axis;
  ay: Axis;
}

/* ------------------------------------------------------------------ */
/* Zufall                                                              */
/* ------------------------------------------------------------------ */

/** Normalverteilte Zahl (Box-Muller) aus einem gleichverteilten Zufall. */
export function gauss(rand: () => number, mean: number, sd: number): number {
  const u = 1 - rand();
  const v = rand();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const clampInt = (v: number, a: Axis): number => Math.min(a.max, Math.max(a.min, Math.round(v)));

export function shuffled<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/* ------------------------------------------------------------------ */
/* Datensätze für Training und Test                                    */
/* ------------------------------------------------------------------ */

export type SetId = 'obst' | 'teile' | 'tiere';
export const SET_IDS: readonly SetId[] = ['obst', 'teile', 'tiere'];

export interface Spread {
  mx: number;
  sx: number;
  my: number;
  sy: number;
}

export interface Dataset {
  id: SetId;
  label: Txt;
  /** Namen der beiden Klassen in der Einzahl. */
  names: readonly [Txt, Txt];
  plural: readonly [Txt, Txt];
  features: Features;
  spread: readonly [Spread, Spread];
  seed: number;
}

export const PER_CLASS = 20;

export const DATASETS: Record<SetId, Dataset> = {
  obst: {
    id: 'obst',
    label: txt('Äpfel und Birnen', 'Apples and pears'),
    names: [txt('Apfel', 'apple'), txt('Birne', 'pear')],
    plural: [txt('Äpfel', 'apples'), txt('Birnen', 'pears')],
    features: {
      ax: { name: txt('Gewicht', 'Weight'), unit: txt('g', 'g'), min: 80, max: 280, step: 1 },
      ay: { name: txt('Höhe', 'Height'), unit: txt('mm', 'mm'), min: 50, max: 140, step: 1 },
    },
    spread: [
      { mx: 170, sx: 30, my: 74, sy: 9 },
      { mx: 188, sx: 32, my: 96, sy: 11 },
    ],
    seed: 41,
  },
  teile: {
    id: 'teile',
    label: txt('Schrauben und Muttern', 'Screws and nuts'),
    names: [txt('Schraube', 'screw'), txt('Mutter', 'nut')],
    plural: [txt('Schrauben', 'screws'), txt('Muttern', 'nuts')],
    features: {
      ax: { name: txt('Länge', 'Length'), unit: txt('mm', 'mm'), min: 0, max: 60, step: 1 },
      ay: { name: txt('Gewicht', 'Weight'), unit: txt('g', 'g'), min: 0, max: 24, step: 1 },
    },
    spread: [
      { mx: 30, sx: 9, my: 11, sy: 4 },
      { mx: 14, sx: 4, my: 7, sy: 3 },
    ],
    seed: 7,
  },
  tiere: {
    id: 'tiere',
    label: txt('Katzen und Hunde', 'Cats and dogs'),
    names: [txt('Katze', 'cat'), txt('Hund', 'dog')],
    plural: [txt('Katzen', 'cats'), txt('Hunde', 'dogs')],
    features: {
      ax: { name: txt('Schulterhöhe', 'Shoulder height'), unit: txt('cm', 'cm'), min: 10, max: 80, step: 1 },
      ay: { name: txt('Gewicht', 'Weight'), unit: txt('kg', 'kg'), min: 0, max: 45, step: 1 },
    },
    spread: [
      { mx: 27, sx: 4, my: 5, sy: 1.5 },
      { mx: 44, sx: 14, my: 19, sy: 9 },
    ],
    seed: 23,
  },
};

/** Ein Punkt aus der Verteilung, auf ganze Zahlen im Achsenbereich gerundet. */
export function draw(rand: () => number, f: Features, s: Spread): { x: number; y: number } {
  return { x: clampInt(gauss(rand, s.mx, s.sx), f.ax), y: clampInt(gauss(rand, s.my, s.sy), f.ay) };
}

const cache = new Map<SetId, Item[]>();

/** Alle 40 Beispiele eines Datensatzes (fest, immer gleich). */
export function itemsOf(set: SetId): Item[] {
  let items = cache.get(set);
  if (!items) {
    const d = DATASETS[set];
    const rand = seededRandom(d.seed);
    items = [];
    const seen = new Set<string>();
    for (let i = 0; i < 2 * PER_CLASS; i++) {
      const cls = (i % 2) as Cls;
      let p = draw(rand, d.features, d.spread[cls]);
      // Keine zwei gleichen Messwertpaare: Sonst wäre Auswendiglernen nicht eindeutig
      while (seen.has(`${p.x},${p.y}`)) p = draw(rand, d.features, d.spread[cls]);
      seen.add(`${p.x},${p.y}`);
      items.push({ id: i + 1, cls, x: p.x, y: p.y, group: String(cls) });
    }
    cache.set(set, items);
  }
  return items;
}

export interface Split {
  train: Item[];
  test: Item[];
}

/**
 * Aufteilung je Klasse (gleiche Anteile in beiden Teilen). `percent` ist der
 * Anteil des Trainings; jede Klasse behält mindestens ein Beispiel in jedem Teil.
 */
export function split(items: readonly Item[], percent: number, seed: number): Split {
  const rand = seededRandom(seed * 977 + 13);
  const train: Item[] = [];
  const test: Item[] = [];
  for (const cls of [0, 1] as const) {
    const list = shuffled(
      items.filter((i) => i.cls === cls),
      rand,
    );
    const n = list.length;
    if (n === 0) continue;
    const k = n === 1 ? 1 : Math.min(n - 1, Math.max(1, Math.round((n * percent) / 100)));
    train.push(...list.slice(0, k));
    test.push(...list.slice(k));
  }
  const byId = (a: Item, b: Item) => a.id - b.id;
  return { train: train.sort(byId), test: test.sort(byId) };
}

/* ------------------------------------------------------------------ */
/* Lernverfahren                                                       */
/* ------------------------------------------------------------------ */

export type Learner = 'mittel' | 'merken';

export interface Point {
  x: number;
  y: number;
}

/** Mittelpunkt einer Klasse; `null`, wenn sie im Training fehlt. */
export function centroid(items: readonly Item[], cls: Cls): Point | null {
  let n = 0;
  let sx = 0;
  let sy = 0;
  for (const i of items)
    if (i.cls === cls) {
      n++;
      sx += i.x;
      sy += i.y;
    }
  return n ? { x: sx / n, y: sy / n } : null;
}

/** Abstand in Anteilen der Achsenlängen. */
export function distance(a: Point, b: Point, f: Features): number {
  return Math.hypot((a.x - b.x) / (f.ax.max - f.ax.min), (a.y - b.y) / (f.ay.max - f.ay.min));
}

export interface Model {
  learner: Learner;
  means: [Point | null, Point | null];
  memory: Map<string, Cls>;
  /** Häufigste Klasse im Training (Gleichstand: A). */
  majority: Cls;
  features: Features;
}

export function train(items: readonly Item[], learner: Learner, features: Features): Model {
  const memory = new Map<string, Cls>();
  for (const i of items) memory.set(`${i.x},${i.y}`, i.cls);
  const b = items.filter((i) => i.cls === 1).length;
  return { learner, means: [centroid(items, 0), centroid(items, 1)], memory, majority: b > items.length - b ? 1 : 0, features };
}

export function classify(m: Model, p: Point): Cls {
  if (m.learner === 'merken') return m.memory.get(`${p.x},${p.y}`) ?? m.majority;
  const [a, b] = m.means;
  if (!a) return b ? 1 : 0;
  if (!b) return 0;
  return distance(p, a, m.features) <= distance(p, b, m.features) ? 0 : 1;
}

/** Der Auswendiglerner kennt dieses Beispiel. */
export const knows = (m: Model, p: Point): boolean => m.memory.has(`${p.x},${p.y}`);

export interface Score {
  right: number;
  total: number;
}

export function score(m: Model, items: readonly Item[]): Score {
  return { right: items.filter((i) => classify(m, i) === i.cls).length, total: items.length };
}

/** Anteil in Prozent; `null`, wenn der Nenner 0 ist („nicht berechenbar“). */
export function percent(part: number, whole: number): number | null {
  return whole === 0 ? null : (100 * part) / whole;
}

/**
 * Trenngerade der beiden Mittelpunkte (Mittelsenkrechte im Maß der
 * Achsenlängen) als zwei Punkte in Messwerten; `null`, wenn sie nicht existiert.
 */
export function boundary(m: Model): [Point, Point] | null {
  const [a, b] = m.means;
  if (m.learner !== 'mittel' || !a || !b) return null;
  const { ax, ay } = m.features;
  const w = ax.max - ax.min;
  const h = ay.max - ay.min;
  const au = a.x / w;
  const av = a.y / h;
  const bu = b.x / w;
  const bv = b.y / h;
  const du = bu - au;
  const dv = bv - av;
  if (du === 0 && dv === 0) return null;
  const mu = (au + bu) / 2;
  const mv = (av + bv) / 2;
  // Richtung senkrecht zur Verbindung
  const len = Math.hypot(du, dv);
  const tu = -dv / len;
  const tv = du / len;
  const far = 10;
  return [
    { x: (mu - far * tu) * w, y: (mv - far * tv) * h },
    { x: (mu + far * tu) * w, y: (mv + far * tv) * h },
  ];
}

/* ------------------------------------------------------------------ */
/* Konfusionsmatrix und Kennzahlen                                     */
/* ------------------------------------------------------------------ */

export interface Matrix {
  tp: number;
  fp: number;
  fn: number;
  tn: number;
}

/** Zählt aus Paaren (wirklich positiv?, als positiv eingeordnet?). */
export function matrixOf(pairs: readonly { real: boolean; said: boolean }[]): Matrix {
  const m: Matrix = { tp: 0, fp: 0, fn: 0, tn: 0 };
  for (const p of pairs) {
    if (p.real && p.said) m.tp++;
    else if (!p.real && p.said) m.fp++;
    else if (p.real && !p.said) m.fn++;
    else m.tn++;
  }
  return m;
}

export interface Metrics {
  accuracy: number | null;
  recall: number | null;
  precision: number | null;
}

export function metrics(m: Matrix): Metrics {
  const n = m.tp + m.fp + m.fn + m.tn;
  return { accuracy: percent(m.tp + m.tn, n), recall: percent(m.tp, m.tp + m.fn), precision: percent(m.tp, m.tp + m.fp) };
}

/** Prozentwert mit höchstens einer Nachkommastelle. */
export function round1(v: number): number {
  return Math.round(v * 10 + 1e-9) / 10;
}

export function percentText(v: number | null, lang: 'de' | 'en'): string {
  if (v === null) return lang === 'de' ? 'nicht berechenbar' : 'not defined';
  const s = String(round1(v));
  return lang === 'de' ? `${s.replace('.', ',')} %` : `${s} %`;
}

/* ------------------------------------------------------------------ */
/* Ansicht „Fehlerarten“: Schwellenwert auf einem Merkmal              */
/* ------------------------------------------------------------------ */

export type CaseId = 'spam' | 'rauch';
export const CASE_IDS: readonly CaseId[] = ['spam', 'rauch'];

export interface Scored {
  value: number;
  positive: boolean;
}

export interface ThresholdCase {
  id: CaseId;
  label: Txt;
  feature: Txt;
  /** Was „positiv“ bedeutet und was die beiden Fehler sind. */
  positive: Txt;
  negative: Txt;
  said: readonly [Txt, Txt];
  falseNeg: Txt;
  falsePos: Txt;
  nPos: number;
  nNeg: number;
  pos: { mean: number; sd: number };
  neg: { mean: number; sd: number };
  /** Typische Kosten der beiden Fehler (verpasst, Fehlalarm). */
  costs: { fn: number; fp: number };
  seed: number;
}

export const CASES: Record<CaseId, ThresholdCase> = {
  spam: {
    id: 'spam',
    label: txt('Spamfilter', 'Spam filter'),
    feature: txt('Verdachtspunkte', 'Suspicion points'),
    positive: txt('Spam', 'spam'),
    negative: txt('echte Post', 'real mail'),
    said: [txt('Spamordner', 'spam folder'), txt('Posteingang', 'inbox')],
    falseNeg: txt('Spam landet im Posteingang', 'spam lands in the inbox'),
    falsePos: txt('echte Post verschwindet im Spamordner', 'real mail disappears in the spam folder'),
    nPos: 20,
    nNeg: 30,
    pos: { mean: 66, sd: 16 },
    neg: { mean: 32, sd: 15 },
    costs: { fn: 1, fp: 8 },
    seed: 3,
  },
  rauch: {
    id: 'rauch',
    label: txt('Rauchmelder', 'Smoke detector'),
    feature: txt('Rauchwert', 'Smoke level'),
    positive: txt('Brand', 'fire'),
    negative: txt('kein Brand', 'no fire'),
    said: [txt('Alarm', 'alarm'), txt('ruhig', 'quiet')],
    falseNeg: txt('ein Brand bleibt unbemerkt', 'a fire stays unnoticed'),
    falsePos: txt('Fehlalarm, zum Beispiel beim Kochen', 'false alarm, for example while cooking'),
    nPos: 15,
    nNeg: 35,
    pos: { mean: 68, sd: 15 },
    neg: { mean: 27, sd: 16 },
    costs: { fn: 20, fp: 1 },
    seed: 12,
  },
};

const caseCache = new Map<CaseId, Scored[]>();
export function caseItems(id: CaseId): Scored[] {
  let list = caseCache.get(id);
  if (!list) {
    const c = CASES[id];
    const rand = seededRandom(c.seed * 131 + 5);
    const one = (s: { mean: number; sd: number }) => Math.min(100, Math.max(0, Math.round(gauss(rand, s.mean, s.sd))));
    list = [...Array.from({ length: c.nPos }, () => ({ value: one(c.pos), positive: true })), ...Array.from({ length: c.nNeg }, () => ({ value: one(c.neg), positive: false }))];
    caseCache.set(id, list);
  }
  return list;
}

export const MAX_T = 101;
export const matrixAt = (items: readonly Scored[], t: number): Matrix => matrixOf(items.map((i) => ({ real: i.positive, said: i.value >= t })));

export const costOf = (m: Matrix, kfn: number, kfp: number): number => m.fn * kfn + m.fp * kfp;

/** Schwellenwerte mit dem kleinsten Schaden: erster und letzter Wert. */
export function bestThreshold(items: readonly Scored[], kfn: number, kfp: number): { cost: number; lo: number; hi: number } {
  let cost = Number.POSITIVE_INFINITY;
  let lo = 0;
  let hi = 0;
  for (let t = 0; t <= MAX_T; t++) {
    const c = costOf(matrixAt(items, t), kfn, kfp);
    if (c < cost) {
      cost = c;
      lo = t;
      hi = t;
    } else if (c === cost && t === hi + 1) hi = t;
  }
  return { cost, lo, hi };
}

/* ------------------------------------------------------------------ */
/* Ansicht „seltene Klasse“: 100 Teile                                 */
/* ------------------------------------------------------------------ */

export type RareRule = 'immer' | 'pruef' | 'alles';
export const RARE_RULES: readonly RareRule[] = ['immer', 'pruef', 'alles'];
export const PARTS = 100;

export interface Part {
  nr: number;
  defect: boolean;
  /** Abweichung im Prüfgerät, 0 bis 100. */
  value: number;
}

/** 100 Teile mit genau `defects` defekten an festen, gemischten Plätzen. */
export function partsOf(defects: number): Part[] {
  const d = Math.min(PARTS, Math.max(0, Math.round(defects)));
  const places = shuffled(
    Array.from({ length: PARTS }, (_, i) => i),
    seededRandom(1234),
  );
  const bad = new Set(places.slice(0, d));
  const rand = seededRandom(99);
  return Array.from({ length: PARTS }, (_, i) => {
    const a = gauss(rand, 22, 11);
    const b = gauss(rand, 62, 13);
    return { nr: i + 1, defect: bad.has(i), value: Math.min(100, Math.max(0, Math.round(bad.has(i) ? b : a))) };
  });
}

export function says(rule: RareRule, part: Part, t: number): boolean {
  return rule === 'alles' ? true : rule === 'pruef' ? part.value >= t : false;
}

export function rareMatrix(parts: readonly Part[], rule: RareRule, t: number): Matrix {
  return matrixOf(parts.map((p) => ({ real: p.defect, said: says(rule, p, t) })));
}

/* ------------------------------------------------------------------ */
/* Ansicht „Verzerrung“                                                */
/* ------------------------------------------------------------------ */

export type BiasId = 'obst' | 'tiere' | 'licht';
export const BIAS_IDS: readonly BiasId[] = ['obst', 'tiere', 'licht'];

export interface BiasGroup {
  id: string;
  cls: Cls;
  label: Txt;
  spread: Spread;
  /** Wie viele Beispiele im Ausgangs-Training liegen. */
  base: number;
}

export interface BiasCase {
  id: BiasId;
  label: Txt;
  names: readonly [Txt, Txt];
  plural: readonly [Txt, Txt];
  features: Features;
  groups: readonly BiasGroup[];
  /** Was im Ausgangs-Training fehlt, in Worten. */
  gap: Txt;
  /** Schaltflächentext für das Ergänzen. */
  add: Txt;
  seed: number;
}

export const MAX_ADD = 12;
export const TEST_PER_GROUP = 10;

export const BIAS: Record<BiasId, BiasCase> = {
  obst: {
    id: 'obst',
    label: txt('Äpfel nur grün fotografiert', 'Only green apples photographed'),
    names: [txt('Apfel', 'apple'), txt('Birne', 'pear')],
    plural: [txt('Äpfel', 'apples'), txt('Birnen', 'pears')],
    features: {
      ax: { name: txt('Farbwinkel', 'Hue angle'), unit: txt('°', '°'), min: 0, max: 130, step: 1 },
      ay: { name: txt('Höhe : Breite', 'Height : width'), unit: txt('%', '%'), min: 70, max: 160, step: 1 },
    },
    groups: [
      { id: 'gruen', cls: 0, label: txt('grüne Äpfel', 'green apples'), spread: { mx: 98, sx: 8, my: 98, sy: 7 }, base: 12 },
      { id: 'rot', cls: 0, label: txt('rote Äpfel', 'red apples'), spread: { mx: 12, sx: 7, my: 98, sy: 7 }, base: 0 },
      { id: 'birne', cls: 1, label: txt('Birnen', 'pears'), spread: { mx: 62, sx: 8, my: 137, sy: 6 }, base: 12 },
    ],
    gap: txt('Im Training gibt es keinen roten Apfel.', 'The training data contain no red apple.'),
    add: txt('rote Äpfel ergänzt', 'red apples added'),
    seed: 5,
  },
  tiere: {
    id: 'tiere',
    label: txt('Nur große Hunde im Training', 'Only large dogs in training'),
    names: [txt('Katze', 'cat'), txt('Hund', 'dog')],
    plural: [txt('Katzen', 'cats'), txt('Hunde', 'dogs')],
    features: DATASETS.tiere.features,
    groups: [
      { id: 'katze', cls: 0, label: txt('Katzen', 'cats'), spread: { mx: 26, sx: 3, my: 5, sy: 1.2 }, base: 12 },
      { id: 'gross', cls: 1, label: txt('große Hunde', 'large dogs'), spread: { mx: 60, sx: 5, my: 30, sy: 3.5 }, base: 12 },
      { id: 'klein', cls: 1, label: txt('kleine Hunde', 'small dogs'), spread: { mx: 42, sx: 2.5, my: 12, sy: 1.5 }, base: 0 },
    ],
    gap: txt('Im Training gibt es keinen kleinen Hund.', 'The training data contain no small dog.'),
    add: txt('kleine Hunde ergänzt', 'small dogs added'),
    seed: 8,
  },
  licht: {
    id: 'licht',
    label: txt('Schrauben bei Tag, Muttern bei Nacht', 'Screws by day, nuts by night'),
    names: [txt('Schraube', 'screw'), txt('Mutter', 'nut')],
    plural: [txt('Schrauben', 'screws'), txt('Muttern', 'nuts')],
    features: {
      ax: { name: txt('Helligkeit des Fotos', 'Brightness of the photo'), unit: txt('%', '%'), min: 0, max: 100, step: 1 },
      ay: { name: txt('Länge : Breite', 'Length : width'), unit: txt('%', '%'), min: 90, max: 230, step: 1 },
    },
    groups: [
      { id: 'schraubeTag', cls: 0, label: txt('Schrauben bei Tag', 'screws by day'), spread: { mx: 80, sx: 6, my: 170, sy: 12 }, base: 12 },
      { id: 'schraubeNacht', cls: 0, label: txt('Schrauben bei Nacht', 'screws by night'), spread: { mx: 26, sx: 6, my: 170, sy: 12 }, base: 0 },
      { id: 'mutterTag', cls: 1, label: txt('Muttern bei Tag', 'nuts by day'), spread: { mx: 80, sx: 6, my: 112, sy: 7 }, base: 0 },
      { id: 'mutterNacht', cls: 1, label: txt('Muttern bei Nacht', 'nuts by night'), spread: { mx: 26, sx: 6, my: 112, sy: 7 }, base: 12 },
    ],
    gap: txt('Schrauben kamen nur bei Tag vor, Muttern nur bei Nacht.', 'Screws only appeared by day, nuts only by night.'),
    add: txt('fehlende Fotos ergänzt', 'missing photos added'),
    seed: 21,
  },
};

const biasCache = new Map<string, Item[]>();

/** Beispiele einer Gruppe; `test` wählt eine eigene, getrennte Folge. */
function groupItems(c: BiasCase, g: BiasGroup, count: number, test: boolean, firstId: number): Item[] {
  const key = `${c.id}/${g.id}/${test ? 't' : 'l'}`;
  let pool = biasCache.get(key);
  if (!pool) {
    const gi = c.groups.indexOf(g);
    const rand = seededRandom(c.seed * 1009 + gi * 97 + (test ? 5003 : 11));
    // Testbeispiele kommen nie mit gleichen Messwerten im Training vor
    const used = new Set(test ? groupItems(c, g, 30, false, 0).map((p) => `${p.x},${p.y}`) : []);
    const list: Item[] = [];
    while (list.length < 30) {
      const p = draw(rand, c.features, g.spread);
      if (!used.has(`${p.x},${p.y}`)) list.push({ id: list.length, cls: g.cls, group: g.id, ...p });
    }
    pool = list;
    biasCache.set(key, pool);
  }
  return pool.slice(0, count).map((p, i) => ({ ...p, id: firstId + i }));
}

/** Trainingsdaten: Ausgangsbestand plus `added` Beispiele je fehlender Gruppe. */
export function biasTrain(id: BiasId, added: number): Item[] {
  const c = BIAS[id];
  const add = Math.min(MAX_ADD, Math.max(0, Math.round(added)));
  let next = 1;
  return c.groups.flatMap((g) => {
    const n = g.base > 0 ? g.base : add;
    const list = groupItems(c, g, n, false, next);
    next += n;
    return list;
  });
}

/** Testdaten: aus jeder Gruppe gleich viele, nie im Training. */
export function biasTest(id: BiasId): Item[] {
  const c = BIAS[id];
  return c.groups.flatMap((g, i) => groupItems(c, g, TEST_PER_GROUP, true, i * TEST_PER_GROUP + 1));
}

export interface GroupScore {
  group: BiasGroup;
  right: number;
  total: number;
  /** Anzahl im Training. */
  trained: number;
}

export function biasReport(id: BiasId, added: number) {
  const c = BIAS[id];
  const training = biasTrain(id, added);
  const test = biasTest(id);
  const model = train(training, 'mittel', c.features);
  const groups: GroupScore[] = c.groups.map((group) => {
    const list = test.filter((t) => t.group === group.id);
    const s = score(model, list);
    return { group, right: s.right, total: s.total, trained: training.filter((t) => t.group === group.id).length };
  });
  const overall = score(model, test);
  const known = test.filter((t) => c.groups.find((g) => g.id === t.group)!.base > 0);
  return { model, training, test, groups, overall, known: score(model, known), worst: Math.min(...groups.map((g) => g.right / g.total)) };
}

/* ------------------------------------------------------------------ */
/* Ansicht „Datenmenge“                                                */
/* ------------------------------------------------------------------ */

export const CURVE_SIZES: readonly number[] = [2, 4, 6, 10, 16, 26, 40, 64, 100];
export type DataFit = 'passend' | 'einseitig';
/** Verfahren der Lernkurve: Mittelpunkte oder „antworte wie das ähnlichste Beispiel“. */
export type CurveMethod = 'mittel' | 'nachbar';

export interface CurveConfig {
  method: CurveMethod;
  /** Anteil falscher Beschriftungen in Prozent. */
  noise: number;
  fit: DataFit;
  /** Zahl der gemittelten Durchläufe. */
  runs: number;
}

export const AMOUNT_SPREAD: readonly [Spread, Spread] = [
  { mx: 165, sx: 28, my: 76, sy: 8 },
  { mx: 196, sx: 30, my: 94, sy: 10 },
];
export const AMOUNT_FEATURES: Features = DATASETS.obst.features;
/** Bei „einseitig“ kommen nur Früchte bis zu dieser Höhe (mm) ins Training, je Klasse. */
export const ONE_SIDED_MAX: readonly [number, number] = [70, 90];
export const TEST_SIZE = 400;

let testCache: Item[] | null = null;
export function amountTest(): Item[] {
  if (!testCache) {
    const rand = seededRandom(20260);
    testCache = Array.from({ length: TEST_SIZE }, (_, i) => {
      const cls = (i % 2) as Cls;
      return { id: i + 1, cls, group: String(cls), ...draw(rand, AMOUNT_FEATURES, AMOUNT_SPREAD[cls]) };
    });
  }
  return testCache;
}

export interface Sample {
  items: Item[];
  /** Falsch beschriftete Beispiele (ihre `id`). */
  wrong: Set<number>;
}

/** Trainingsbeispiele eines Durchlaufs; Klassen wechseln ab. */
export function amountSample(n: number, seed: number, cfg: Pick<CurveConfig, 'noise' | 'fit'>): Sample {
  const rand = seededRandom(seed * 7919 + n * 13 + 3);
  const noiseRand = seededRandom(seed * 104729 + n * 31 + 17);
  const items: Item[] = [];
  const wrong = new Set<number>();
  for (let i = 0; i < n; i++) {
    const truth = (i % 2) as Cls;
    let p = draw(rand, AMOUNT_FEATURES, AMOUNT_SPREAD[truth]);
    if (cfg.fit === 'einseitig') while (p.y > ONE_SIDED_MAX[truth]) p = draw(rand, AMOUNT_FEATURES, AMOUNT_SPREAD[truth]);
    let cls: Cls = truth;
    if (noiseRand() * 100 < cfg.noise) {
      cls = (1 - truth) as Cls;
      wrong.add(i + 1);
    }
    items.push({ id: i + 1, cls, group: String(truth), ...p });
  }
  return { items, wrong };
}

/** Klasse eines Punktes nach dem gewählten Verfahren der Lernkurve. */
export function curveClassifier(items: readonly Item[], method: CurveMethod): (p: Point) => Cls {
  if (method === 'mittel') {
    const m = train(items, 'mittel', AMOUNT_FEATURES);
    return (p) => classify(m, p);
  }
  const w = AMOUNT_FEATURES.ax.max - AMOUNT_FEATURES.ax.min;
  const h = AMOUNT_FEATURES.ay.max - AMOUNT_FEATURES.ay.min;
  return (p) => {
    let best = Number.POSITIVE_INFINITY;
    let cls: Cls = 0;
    for (const i of items) {
      const du = (i.x - p.x) / w;
      const dv = (i.y - p.y) / h;
      const d = du * du + dv * dv;
      if (d < best) {
        best = d;
        cls = i.cls;
      }
    }
    return cls;
  };
}

/** Fehlerquote auf den Testdaten in Prozent für ein Training. */
export function testError(items: readonly Item[], method: CurveMethod = 'mittel'): number {
  const f = curveClassifier(items, method);
  const test = amountTest();
  let wrong = 0;
  for (const t of test) if (f(t) !== t.cls) wrong++;
  return (100 * wrong) / test.length;
}

const curveCache = new Map<string, number[]>();

/** Mittlerer Testfehler je Größe aus `CURVE_SIZES`. */
export function learningCurve(cfg: CurveConfig): number[] {
  const key = `${cfg.method}/${cfg.noise}/${cfg.fit}/${cfg.runs}`;
  let c = curveCache.get(key);
  if (!c) {
    c = CURVE_SIZES.map((n) => {
      let sum = 0;
      for (let s = 1; s <= cfg.runs; s++) sum += testError(amountSample(n, s, cfg).items, cfg.method);
      return sum / cfg.runs;
    });
    if (curveCache.size > 200) curveCache.clear();
    curveCache.set(key, c);
  }
  return c;
}

/* ------------------------------------------------------------------ */
/* Werte aus Links absichern                                           */
/* ------------------------------------------------------------------ */

const inList = <T extends string>(list: readonly T[], v: unknown, fallback: T): T => (list.includes(v as T) ? (v as T) : fallback);
const intIn = (v: unknown, min: number, max: number, fallback: number): number => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};

export const readSet = (v: unknown): SetId => inList(SET_IDS, v, 'obst');
export const readLearner = (v: unknown): Learner => inList(['mittel', 'merken'] as const, v, 'mittel');
export const readCase = (v: unknown): CaseId => inList(CASE_IDS, v, 'spam');
export const readRule = (v: unknown): RareRule => inList(RARE_RULES, v, 'immer');
export const readBias = (v: unknown): BiasId => inList(BIAS_IDS, v, 'obst');
export const readMethod = (v: unknown): CurveMethod => inList(['mittel', 'nachbar'] as const, v, 'mittel');
export const readFit = (v: unknown): DataFit => inList(['passend', 'einseitig'] as const, v, 'passend');
export const readInt = intIn;
