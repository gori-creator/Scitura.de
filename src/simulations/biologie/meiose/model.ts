/**
 * Meiose: Zeitleiste, Zählwerte, Lage der Chromosomen und Zellen, Crossing-over,
 * Verteilung der homologen Chromosomen und Fehlverteilung. Ohne Zeichnen (testbar).
 *
 * Modellzelle: 2n = 4 (ein langes und ein kurzes Chromosomenpaar). Alle Maße in
 * Einheiten des Radius der Ausgangszelle, Ursprung in ihrer Mitte.
 */

export type Origin = 'p' | 'm';
export type Pair = 'lang' | 'kurz';
/** 'sp': vier Spermienzellen, 'ei': eine Eizelle und Polkörperchen */
export type Kind = 'sp' | 'ei';
export type Side = -1 | 1;

export type PhaseId = 'inter' | 'pro1' | 'meta1' | 'ana1' | 'telo1' | 'pro2' | 'meta2' | 'ana2' | 'telo2' | 'done';

export interface Segment {
  id: PhaseId;
  from: number;
  to: number;
  /** Dauer beim Abspielen (s) */
  play: number;
  /** Zeitpunkt, zu dem die Phase gezeigt wird (Sprungziel) */
  at: number;
}

export const SEGMENTS: readonly Segment[] = [
  { id: 'inter', from: 0, to: 8, play: 3, at: 2 },
  { id: 'pro1', from: 8, to: 26, play: 8, at: 22 },
  { id: 'meta1', from: 26, to: 36, play: 4, at: 33 },
  { id: 'ana1', from: 36, to: 48, play: 5, at: 43 },
  { id: 'telo1', from: 48, to: 58, play: 4, at: 55 },
  { id: 'pro2', from: 58, to: 66, play: 3, at: 62 },
  { id: 'meta2', from: 66, to: 72, play: 3, at: 70 },
  { id: 'ana2', from: 72, to: 82, play: 4, at: 78 },
  { id: 'telo2', from: 82, to: 92, play: 4, at: 88 },
  { id: 'done', from: 92, to: 100, play: 4, at: 100 },
];

/** Zeitpunkt, ab dem die Farbstücke getauscht sind (Prophase I) */
export const T_CROSS = 20;
/** Trennung der homologen Chromosomen, Ende der ersten Teilung */
export const T_SPLIT1 = 36;
export const T_DIV1 = 54;
/** Trennung der Schwesterchromatiden, Ende der zweiten Teilung */
export const T_SPLIT2 = 72;
export const T_DIV2 = 90;

export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
export function smooth(t: number, a: number, b: number): number {
  const u = clamp01((t - a) / (b - a));
  return u * u * (3 - 2 * u);
}
export const lerp = (a: number, b: number, u: number): number => a + (b - a) * u;

export function segmentAt(t: number): Segment {
  return SEGMENTS.find((s) => t < s.to) ?? SEGMENTS[SEGMENTS.length - 1]!;
}
export const phaseAt = (t: number): PhaseId => segmentAt(t).id;

/** Zeit beim Abspielen: `t` um `dt` Sekunden weiterschieben */
export function advance(t: number, dt: number): number {
  const s = segmentAt(t);
  return Math.min(100, t + (dt * (s.to - s.from)) / s.play);
}

export interface Counts {
  /** Chromosomen und Chromatiden je Zelle */
  chromosomes: number;
  chromatids: number;
  cells: number;
}

/**
 * Zählwerte je Zelle. `diploid` ist 2n (Modellzelle 4, Mensch 46). Die DNA ist
 * schon vor der Meiose verdoppelt; ein Chromatid zählt erst nach der Trennung
 * in der Anaphase II als eigenes Chromosom.
 */
export function counts(t: number, diploid = 4): Counts {
  const n = diploid / 2;
  if (t >= T_DIV2) return { chromosomes: n, chromatids: n, cells: 4 };
  if (t >= T_SPLIT2) return { chromosomes: diploid, chromatids: diploid, cells: 2 };
  if (t >= T_DIV1) return { chromosomes: n, chromatids: diploid, cells: 2 };
  return { chromosomes: diploid, chromatids: 2 * diploid, cells: 1 };
}

/** Zählwerte der Mitose im gleichen Takt (eine Teilung, fertig mit der ersten Teilung der Meiose) */
export function mitosisCounts(t: number, diploid = 4): Counts {
  if (t >= T_DIV1) return { chromosomes: diploid, chromatids: diploid, cells: 2 };
  if (t >= T_SPLIT1) return { chromosomes: 2 * diploid, chromatids: 2 * diploid, cells: 1 };
  return { chromosomes: diploid, chromatids: 2 * diploid, cells: 1 };
}

/* ------------------------------------------------------------------ */
/* Erbmaterial: Chromatiden als Farbstücke                             */
/* ------------------------------------------------------------------ */

/** Farbstück eines Chromatids: von der vorigen Grenze bis `to` (0 = oben, 1 = unten) */
export interface Piece {
  to: number;
  origin: Origin;
}

export interface Chromatid {
  pair: Pair;
  /** Herkunft des Centromers (bestimmt, zu welchem homologen Chromosom es gehört) */
  origin: Origin;
  sister: 0 | 1;
  pieces: Piece[];
}

export const PAIRS: readonly Pair[] = ['lang', 'kurz'];
export const LENGTH: Record<Pair, number> = { lang: 0.56, kurz: 0.34 };
export const CENTROMERE = 0.42;
/** Lage des Chiasmas (0 oben, 1 unten), unterhalb des Centromers */
export const CHIASMA: Record<Pair, number> = { lang: 0.7, kurz: 0.68 };

export const other = (o: Origin): Origin => (o === 'p' ? 'm' : 'p');

/**
 * Stückliste eines Chromatids nach einem Crossing-over an der Stelle `at`:
 * Getauscht wird das vom Centromer abgewandte Ende.
 */
export function crossed(origin: Origin, at: number, centromere = CENTROMERE): Piece[] {
  const o = other(origin);
  return at >= centromere
    ? [{ to: at, origin }, { to: 1, origin: o }]
    : [{ to: at, origin: o }, { to: 1, origin }];
}

/** Herkunft an der Stelle `x` eines Chromatids */
export function originAt(pieces: readonly Piece[], x: number): Origin {
  return (pieces.find((p) => x <= p.to) ?? pieces[pieces.length - 1]!).origin;
}

/** Länge je Herkunft (Anteil des Chromatids), für die Erhaltung des Erbmaterials */
export function share(pieces: readonly Piece[], origin: Origin): number {
  let from = 0;
  let sum = 0;
  for (const p of pieces) {
    if (p.origin === origin) sum += p.to - from;
    from = p.to;
  }
  return sum;
}

/** Seite, auf die das väterliche Chromosom eines Paars in der Meiose I wandert */
export type Sides = Record<Pair, Side>;
/** Seiten in der Ansicht „Ablauf“: die beiden Paare liegen verschieden herum */
export const SIDES: Sides = { lang: -1, kurz: 1 };
export const sideOf = (pair: Pair, origin: Origin, sides: Sides = SIDES): Side => (origin === 'p' ? sides[pair] : (-sides[pair] as Side));
/** Schwesterchromatid, das dem homologen Partner zugewandt ist (nur dieses tauscht Stücke) */
export const innerSister = (side: Side): 0 | 1 => (side === -1 ? 1 : 0);
/** Keimzelle (0 bis 3) eines Chromatids: Seite aus Meiose I, Schwester aus Meiose II */
export const gameteIndex = (side: Side, sister: 0 | 1): number => (side === -1 ? 0 : 2) + sister;

/** Die acht Chromatiden der Modellzelle zum Zeitpunkt `t`. */
export function chromatids(t: number, co: boolean, sides: Sides = SIDES): Chromatid[] {
  const out: Chromatid[] = [];
  for (const pair of PAIRS) {
    for (const origin of ['p', 'm'] as const) {
      for (const sister of [0, 1] as const) {
        const swap = co && t >= T_CROSS && sister === innerSister(sideOf(pair, origin, sides));
        out.push({ pair, origin, sister, pieces: swap ? crossed(origin, CHIASMA[pair]) : [{ to: 1, origin }] });
      }
    }
  }
  return out;
}

/** Die vier Keimzellen am Ende der Meiose mit ihren Chromatiden */
export function gametes(co: boolean, sides: Sides = SIDES): Chromatid[][] {
  const out: Chromatid[][] = [[], [], [], []];
  for (const c of chromatids(100, co, sides)) out[gameteIndex(sideOf(c.pair, c.origin, sides), c.sister)]!.push(c);
  return out;
}

/* ------------------------------------------------------------------ */
/* Chromosomen: Lage                                                   */
/* ------------------------------------------------------------------ */

export interface Pose {
  pair: Pair;
  origin: Origin;
  /** ein Chromatid (nach der Anaphase II) oder beide Schwestern */
  chromatids: Chromatid[];
  x: number;
  y: number;
  angle: number;
  len: number;
  thick: number;
  /** Biegung für `drawChromosome` */
  pull: number;
  alpha: number;
}

/** Lage im Kern zu Beginn */
const START: Record<string, { x: number; y: number; a: number }> = {
  'lang-p': { x: -0.3, y: -0.2, a: -0.7 },
  'lang-m': { x: 0.3, y: 0.22, a: -0.35 },
  'kurz-p': { x: -0.22, y: 0.34, a: 1.2 },
  'kurz-m': { x: 0.26, y: -0.3, a: 0.6 },
};
const PAIR_Y: Record<Pair, number> = { lang: -0.24, kurz: 0.36 };
/** Abstand der Homologen in der Metaphase I */
const PAIR_X = 0.14;
/** Lage der Chromosomen nebeneinander (quer) in der Meiose II */
const ROW_X: Record<Pair, number> = { lang: -0.22, kurz: 0.35 };

interface II {
  /** Zellmitte nach der Meiose I */
  cx: number;
  /** Äquatorplatte der Meiose II */
  plate: number;
  /** Ziel der oberen und unteren Chromatiden */
  end: [number, number];
  scale: number;
}

/** Orte der Meiose II je Seite */
export function second(side: Side, kind: Kind): II {
  if (kind === 'sp') return { cx: side * 0.86, plate: 0, end: [-0.64, 0.64], scale: 1 };
  if (side === -1) return { cx: -0.26, plate: -0.6, end: [-1.15, -0.12], scale: 1 };
  return { cx: 1.12, plate: 0, end: [-0.27, 0.27], scale: 0.48 };
}

/** Plätze der Chromosomen in der Meiose I */
function plate(kind: Kind): { x: number; scale: number; y: number } {
  return kind === 'sp' ? { x: 0, scale: 1, y: 1 } : { x: 0.58, scale: 0.85, y: 0.9 };
}

/** Sichtbarkeit der verdichteten Chromosomen */
export const condensed = (t: number): number => smooth(t, 8, 14);

/**
 * Alle Chromosomen bzw. Chromatiden zum Zeitpunkt `t`: erst 4 Chromosomen aus
 * je zwei Chromatiden, ab der Anaphase II 8 einzelne Chromatiden.
 */
export function chromosomePoses(t: number, co: boolean, kind: Kind = 'sp', sides: Sides = SIDES): Pose[] {
  const all = chromatids(t, co, sides);
  const out: Pose[] = [];
  const pl = plate(kind);
  const alpha = condensed(t);
  for (const pair of PAIRS) {
    for (const origin of ['p', 'm'] as const) {
      const side = sideOf(pair, origin, sides);
      const both = all.filter((c) => c.pair === pair && c.origin === origin);
      const st = START[`${pair}-${origin}`]!;
      const two = second(side, kind);
      const bx = pl.x + side * PAIR_X * pl.scale;
      const by = PAIR_Y[pair] * pl.y;
      // Meiose I: Paarung (Prophase), Einordnen, Trennen
      const meet = smooth(t, 13, 19);
      const line = smooth(t, 23, 30);
      const e1 = smooth(t, T_SPLIT1, 47);
      const pairSpot = { x: side * 0.135 + (pair === 'lang' ? -0.24 : 0.26), y: pair === 'lang' ? -0.18 : 0.28 };
      let x = lerp(lerp(st.x, pairSpot.x, meet), bx, line);
      let y = lerp(lerp(st.y, pairSpot.y, meet), by, line);
      let angle = st.a * (1 - meet);
      let scale = lerp(1, pl.scale, line);
      // Ziel nach der ersten Teilung
      const ex = kind === 'sp' ? two.cx : side === -1 ? 0 : two.cx;
      const ey = kind === 'ei' && side === 1 ? PAIR_Y[pair] * 0.5 : by * 1.12;
      x = lerp(x, ex, e1);
      y = lerp(y, ey, e1);
      if (kind === 'ei' && side === 1) scale = lerp(scale, two.scale, e1);
      // Meiose II: quer in die neue Äquatorplatte
      const turn = smooth(t, 56, 68);
      x = lerp(x, two.cx + ROW_X[pair] * two.scale, turn);
      y = lerp(y, two.plate, turn);
      angle = lerp(angle, Math.PI / 2, turn);
      scale = lerp(scale, two.scale, turn);
      const thick = lerp(0.32, 1, smooth(t, 8, 17));
      const len = lerp(1.25, 1, smooth(t, 8, 17));
      if (t < T_SPLIT2) {
        const pull = -side * smooth(t, T_SPLIT1, 39) * (1 - smooth(t, 45, 52));
        out.push({ pair, origin, chromatids: both, x, y, angle, len: len * scale, thick: thick * scale, pull, alpha });
        continue;
      }
      const e2 = smooth(t, T_SPLIT2, 82);
      for (const c of both) {
        const k = c.sister;
        const dir = k === 0 ? -1 : 1;
        const late = smooth(t, 82, 90);
        const fit = kind === 'ei' && side === -1 && k === 0 ? lerp(1, 0.5, e2) : 1;
        const tx = two.cx + ROW_X[pair] * two.scale * fit;
        // im zweiten Polkörperchen: mittig, bis es sich ganz abgelöst hat
        const lag = kind === 'ei' && side === -1 && k === 0 ? 0.21 * (1 - smooth(t, T_DIV2, 95)) : 0;
        const s = scale * fit * lerp(1, 0.9, late);
        // zu Beginn liegen die Schwestern nebeneinander wie im Chromosom
        out.push({
          pair,
          origin,
          chromatids: [c],
          x: lerp(x, tx, e2),
          y: lerp(y + dir * 0.045 * scale, two.end[k] + lag, e2),
          angle,
          len: s,
          thick: s,
          pull: -dir * smooth(t, T_SPLIT2, 75) * (1 - smooth(t, 80, 87)),
          alpha,
        });
      }
    }
  }
  return out;
}

/**
 * Mitose im gleichen Takt: dieselben vier Chromosomen ordnen sich einzeln
 * untereinander an, die Schwesterchromatiden trennen sich.
 */
export function mitosisPoses(t: number): Pose[] {
  const all = chromatids(0, false);
  const out: Pose[] = [];
  const rows: [Pair, Origin, number][] = [
    ['lang', 'p', -0.6],
    ['kurz', 'm', -0.15],
    ['lang', 'm', 0.28],
    ['kurz', 'p', 0.68],
  ];
  const alpha = condensed(t);
  for (const [pair, origin, row] of rows) {
    const st = START[`${pair}-${origin}`]!;
    const both = all.filter((c) => c.pair === pair && c.origin === origin);
    const line = smooth(t, 18, 30);
    const x = lerp(st.x, 0, line);
    const y = lerp(st.y, row, line);
    const angle = st.a * (1 - line);
    const thick = lerp(0.32, 1, smooth(t, 8, 17));
    const len = lerp(1.25, 1, smooth(t, 8, 17));
    if (t < T_SPLIT1) {
      out.push({ pair, origin, chromatids: both, x, y, angle, len, thick, pull: 0, alpha });
      continue;
    }
    const e = smooth(t, T_SPLIT1, 47);
    for (const c of both) {
      const dir = c.sister === 0 ? -1 : 1;
      out.push({
        pair,
        origin,
        chromatids: [c],
        x: lerp(dir * 0.045, dir * (0.86 + (row < 0.1 ? (pair === 'lang' ? -0.16 : 0.16) : pair === 'lang' ? -0.08 : 0.2)), e),
        y: y * lerp(1, 0.7, e),
        angle: 0,
        len,
        thick,
        pull: -dir * smooth(t, T_SPLIT1, 39) * (1 - smooth(t, 45, 52)),
        alpha,
      });
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Zellumrisse                                                         */
/* ------------------------------------------------------------------ */

export interface Ellipse {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

/**
 * Eine Zelle in der Teilung: zwei Hälften mit Mitten `a` und `b` entlang der
 * Achse, dazwischen bei `split` die Einschnürung (`neck` 1 = keine, 0 = getrennt).
 */
export interface Pinch {
  axis: 'x' | 'y';
  a: Ellipse;
  b: Ellipse;
  split: number;
  neck: number;
}

export interface Body {
  /** 'ei': große Zelle, 'pk': Polkörperchen */
  role: 'zelle' | 'ei' | 'pk';
  shape: Ellipse | Pinch;
}

export const isPinch = (s: Ellipse | Pinch): s is Pinch => 'neck' in s;

interface Target {
  along: number;
  cross: number;
  /** Lage entlang der Achse nach dem Auseinanderrücken */
  end: number;
  role: Body['role'];
}

/** Unter diesem Verhältnis der Breiten gilt eine Hälfte als Knospe (Polkörperchen) */
export const BUD = 0.6;

/** Teilung von `p` entlang `axis` in zwei Zellen (`a` in negativer Richtung). */
export function divide(p: Ellipse, role: Body['role'], axis: 'x' | 'y', a: Target, b: Target, k: number, neckU: number, sep: number): Body[] {
  if (k <= 0 && neckU <= 0) return [{ role, shape: p }];
  const x = axis === 'x';
  const c = x ? p.x : p.y;
  const cross = x ? p.y : p.x;
  const A = x ? p.rx : p.ry;
  const B = x ? p.ry : p.rx;
  const s = c + a.along - b.along;
  const make = (t: Target, dir: -1 | 1): Ellipse => {
    // Ein Polkörperchen wächst klein aus dem Rand heraus, statt aus der halben Zelle zu schrumpfen.
    const bud = t.cross < BUD * B && t.role === 'pk' && role === 'ei';
    const pos = lerp(lerp(bud ? c + dir * (A - t.along) : c, s + dir * t.along, k), t.end, sep);
    const along = bud ? t.along : lerp(A, t.along, k);
    const half = bud ? t.cross : lerp(B, t.cross, k);
    return x ? { x: pos, y: cross, rx: along, ry: half } : { x: cross, y: pos, rx: half, ry: along };
  };
  const ea = make(a, -1);
  const eb = make(b, 1);
  if (neckU >= 1) {
    return [
      { role: a.role, shape: ea },
      { role: b.role, shape: eb },
    ];
  }
  return [{ role, shape: { axis, a: ea, b: eb, split: lerp(c, s, k), neck: 1 - neckU } }];
}

/** Alle Zellen der Meiose zum Zeitpunkt `t` */
export function cellsAt(t: number, kind: Kind): Body[] {
  const egg = kind === 'ei';
  const r = egg ? 1.12 : 1;
  const start: Ellipse = { x: 0, y: 0, rx: r, ry: r };
  const one: [Target, Target] = egg
    ? [
        { along: 1.04, cross: 1.06, end: -0.26, role: 'ei' },
        { along: 0.27, cross: 0.34, end: 1.12, role: 'pk' },
      ]
    : [
        { along: 0.78, cross: 0.86, end: -0.86, role: 'zelle' },
        { along: 0.78, cross: 0.86, end: 0.86, role: 'zelle' },
      ];
  const first = divide(start, egg ? 'ei' : 'zelle', 'x', one[0], one[1], smooth(t, T_SPLIT1, T_DIV1 - 2), smooth(t, 44, T_DIV1), smooth(t, T_DIV1, 60));
  if (t < T_SPLIT2) return first;
  const k = smooth(t, T_SPLIT2, T_DIV2 - 2);
  const neck = smooth(t, 80, T_DIV2);
  const sep = smooth(t, T_DIV2, 95);
  return first.flatMap((body, i) => {
    const p = body.shape as Ellipse;
    let a: Target;
    let b: Target;
    if (!egg) {
      a = { along: 0.56, cross: 0.72, end: -0.65, role: 'zelle' };
      b = { ...a, end: 0.65 };
    } else if (i === 0) {
      a = { along: 0.25, cross: 0.31, end: -1.17, role: 'pk' };
      b = { along: 0.94, cross: 1.02, end: 0.2, role: 'ei' };
    } else {
      a = { along: 0.23, cross: 0.29, end: -0.27, role: 'pk' };
      b = { ...a, end: 0.27 };
    }
    // das zweite Polkörperchen wölbt sich mit den ankommenden Chromatiden vor
    const parts = divide(p, body.role, 'y', a, b, egg && i === 0 ? smooth(t, T_SPLIT2, 80) : k, neck, sep);
    // Spermienzellen: aus der runden Zelle wird ein kleiner Kopf
    const m = egg ? 0 : smooth(t, 92, 99);
    if (m <= 0) return parts;
    return parts.map((part) => {
      const e = part.shape as Ellipse;
      return { role: part.role, shape: { ...e, rx: lerp(e.rx, 0.6, m), ry: lerp(e.ry, 0.43, m) } };
    });
  });
}

/** Zellen der Mitose im gleichen Takt */
export function mitosisBodies(t: number): Body[] {
  const d: Target = { along: 0.82, cross: 0.92, end: -0.88, role: 'zelle' };
  return divide({ x: 0, y: 0, rx: 1, ry: 1 }, 'zelle', 'x', d, { ...d, end: 0.88 }, smooth(t, T_SPLIT1, T_DIV1 - 2), smooth(t, 44, T_DIV1), smooth(t, T_DIV1, 60));
}

/** Umschließendes Rechteck aller Zellen (halbe Breite und Höhe um den Ursprung) */
export function extent(bodies: readonly Body[]): { w: number; h: number } {
  let w = 0;
  let h = 0;
  for (const body of bodies) {
    const list = isPinch(body.shape) ? [body.shape.a, body.shape.b] : [body.shape];
    for (const e of list) {
      w = Math.max(w, Math.abs(e.x) + e.rx);
      h = Math.max(h, Math.abs(e.y) + e.ry);
    }
  }
  return { w, h };
}

/* ------------------------------------------------------------------ */
/* Neu gemischt: Verteilung der Homologen                              */
/* ------------------------------------------------------------------ */

/** Zahl der verschiedenen Keimzellen ohne Crossing-over bei n Chromosomenpaaren */
export const combinations = (n: number): number => 2 ** n;
export const MAX_PAIRS = 4;

/** Herkunft je Paar in der linken und rechten Tochterzelle; Bit i von `o` dreht Paar i um. */
export function split(n: number, o: number): [Origin[], Origin[]] {
  const left = Array.from({ length: n }, (_, i): Origin => ((o >> i) & 1 ? 'm' : 'p'));
  return [left, left.map(other)];
}

/** Nummer einer Keimzelle (0 bis 2ⁿ − 1) */
export const code = (cell: readonly Origin[]): number => cell.reduce((s, c, i) => s + (c === 'm' ? 1 << i : 0), 0);

/* ------------------------------------------------------------------ */
/* Crossing-over mit zwei Genen                                        */
/* ------------------------------------------------------------------ */

/** Genorte auf dem langen Chromosom (0 oben, 1 unten) */
export const LOCUS_A = 0.14;
export const LOCUS_B = 0.86;

export interface GameteAlleles {
  pieces: Piece[];
  /** z. B. „Ab“ */
  alleles: string;
  isNew: boolean;
  origin: Origin;
}

/** Die vier Chromatiden eines Paars nach einem Crossing-over an der Stelle `at` (0 bis 1). */
export function recombine(at: number): GameteAlleles[] {
  const list: { origin: Origin; pieces: Piece[] }[] = [
    { origin: 'p', pieces: [{ to: 1, origin: 'p' }] },
    { origin: 'p', pieces: crossed('p', at) },
    { origin: 'm', pieces: crossed('m', at) },
    { origin: 'm', pieces: [{ to: 1, origin: 'm' }] },
  ];
  return list.map(({ origin, pieces }) => {
    const alleles = (originAt(pieces, LOCUS_A) === 'p' ? 'A' : 'a') + (originAt(pieces, LOCUS_B) === 'p' ? 'B' : 'b');
    return { origin, pieces, alleles, isNew: alleles !== 'AB' && alleles !== 'ab' };
  });
}

/* ------------------------------------------------------------------ */
/* Fehlverteilung                                                      */
/* ------------------------------------------------------------------ */

export type Fault = 'm1' | 'm2';
/** Ein Chromosom bzw. Chromatid: Paar und Herkunft */
export type Unit = [Pair, Origin];

export interface FaultResult {
  /** Chromosomen der beiden Zellen nach Meiose I (je aus zwei Chromatiden) */
  first: [Unit[], Unit[]];
  /** Chromosomen der vier Keimzellen */
  gametes: Unit[][];
}

/** Verteilung mit einem Fehler beim kurzen Chromosom (Paar in Meiose I, Chromatiden in Meiose II). */
export function fault(where: Fault): FaultResult {
  const left: Unit[] = [['lang', 'p'], ['kurz', 'm']];
  const right: Unit[] = [['lang', 'm'], ['kurz', 'p']];
  if (where === 'm1') {
    // beide homologen kurzen Chromosomen wandern in dieselbe Zelle
    const a: Unit[] = [['lang', 'p'], ['kurz', 'm'], ['kurz', 'p']];
    const b: Unit[] = [['lang', 'm']];
    return { first: [a, b], gametes: [a, a, b, b] };
  }
  // in der linken Zelle wandern beide Schwesterchromatiden zum selben Pol
  return { first: [left, right], gametes: [[...left, ['kurz', 'm']], [['lang', 'p']], right, right] };
}

/** Zahl der Chromosomen nach der Befruchtung mit einer normalen Keimzelle (n = 2) */
export const zygoteCount = (gamete: readonly Unit[], n = 2): number => gamete.length + n;
