/**
 * Optische Täuschungen: reine Geometrie ohne Zeichnen. Längen der Figuren sind
 * „Zeichnungs-Millimeter“ (mm in der Vorlage, am Bildschirm je nach Gerät anders
 * groß); Flächen und Körper rechnen in eigenen Einheiten.
 */

export type Pt = readonly [number, number];

export const dist = (a: Pt, b: Pt): number => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const lerpPt = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Flächeninhalt eines Vielecks (Gaußsche Trapezformel). */
export function polygonArea(p: readonly Pt[]): number {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!;
    const b = p[(i + 1) % p.length]!;
    s += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(s) / 2;
}

/* ---------------- Längen ---------------- */

export type LengthFig = 'mueller' | 'ponzo' | 'senkrecht';
/** Länge der festen Vergleichsstrecke in mm. */
export const BASE_MM = 80;

export interface Measure {
  /** Vergleichsstrecke (fest) und eingestellte Strecke in mm */
  ref: number;
  set: number;
  /** Unterschied in mm (positiv: zu lang eingestellt) und in Prozent der Vergleichsstrecke */
  diff: number;
  percent: number;
}

export function measureSet(percent: number, ref = BASE_MM): Measure {
  const set = (ref * percent) / 100;
  return { ref, set, diff: set - ref, percent: percent - 100 };
}

/* ---------------- Größen ---------------- */

export type SizeFig = 'ebbinghaus' | 'delboeuf' | 'jastrow' | 'tische';

/** Mittelpunkte von n Kreisen auf einem Ring mit Radius R um (cx, cy), Start oben. */
export function ringPoints(cx: number, cy: number, R: number, n: number): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)] as Pt;
  });
}

/** Jastrow: Ringstück mit Außenradius 100, Innenradius 70, Öffnung 2·40°, Mitte oben. */
export function jastrowPiece(steps = 24): Pt[] {
  const R = 100;
  const r = 70;
  const half = (40 * Math.PI) / 180;
  const arc = (rad: number, from: number, to: number): Pt[] =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const a = -Math.PI / 2 + from + ((to - from) * i) / steps;
      return [rad * Math.cos(a), rad * Math.sin(a) + 85] as Pt;
    });
  return [...arc(R, -half, half), ...arc(r, half, -half)];
}

/** Zwei Tischplatten nach Shepard: dasselbe Parallelogramm, das zweite um 90° gedreht. */
export function tableTop(): Pt[] {
  return [
    [-22, -60],
    [22, -42],
    [22, 60],
    [-22, 42],
  ];
}

/** Drehen um den Ursprung (Winkel in Grad, im Uhrzeigersinn auf dem Bildschirm). */
export function rotate(p: Pt, deg: number): Pt {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [c * p[0] - s * p[1], s * p[0] + c * p[1]];
}

/** Seitenlängen eines Vielecks (Kongruenzprobe). */
export const sideLengths = (p: readonly Pt[]): number[] => p.map((a, i) => dist(a, p[(i + 1) % p.length]!));

/* ---------------- Parallel oder schief ---------------- */

export type LineFig = 'zoellner' | 'hering' | 'wundt' | 'kaffee' | 'poggendorff';

/** Geraden der Figur im Feld 0…200 × 0…120; bei allen außer Zöllner waagerecht. */
export interface Segment {
  a: Pt;
  b: Pt;
}
export function mainLines(fig: LineFig): Segment[] {
  if (fig === 'zoellner') {
    // sechs parallele Geraden unter 45°
    return Array.from({ length: 6 }, (_, i) => {
      const x = 8 + i * 30;
      return { a: [x, 108] as Pt, b: [x + 96, 12] as Pt };
    });
  }
  if (fig === 'kaffee') return Array.from({ length: 7 }, (_, i) => ({ a: [4, 12 + i * 16] as Pt, b: [196, 12 + i * 16] as Pt }));
  if (fig === 'poggendorff') return [];
  return [
    { a: [6, 38], b: [194, 38] },
    { a: [6, 82], b: [194, 82] },
  ];
}

/** Abstand eines Punkts von der Geraden durch a und b. */
export function pointLineDistance(p: Pt, a: Pt, b: Pt): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return Math.abs(dx * (a[1] - p[1]) - dy * (a[0] - p[0])) / Math.hypot(dx, dy);
}

/** Punkt auf der Strecke bei Anteil t (0…1). */
export const onSegment = (s: Segment, t: number): Pt => lerpPt(s.a, s.b, t);

/**
 * Abstand zwischen zwei Geraden, gemessen senkrecht zur ersten an der Stelle t.
 * Bei parallelen Geraden hängt er nicht von t ab.
 */
export function gapAt(first: Segment, second: Segment, t: number): number {
  return pointLineDistance(onSegment(first, t), second.a, second.b);
}

/** Richtungswinkel einer Strecke in Grad. */
export const direction = (s: Segment): number => (Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]) * 180) / Math.PI;

/** Kurze schräge Striche entlang einer Strecke (Zöllner). */
export function hatches(s: Segment, count: number, len: number, angleDeg: number, flip: boolean): Segment[] {
  const dir = (direction(s) * Math.PI) / 180;
  const ang = dir + ((flip ? -1 : 1) * angleDeg * Math.PI) / 180;
  return Array.from({ length: count }, (_, i) => {
    const m = onSegment(s, (i + 1) / (count + 1));
    const dx = (Math.cos(ang) * len) / 2;
    const dy = (Math.sin(ang) * len) / 2;
    return { a: [m[0] - dx, m[1] - dy] as Pt, b: [m[0] + dx, m[1] + dy] as Pt };
  });
}

/** Poggendorff: Strich links vom Balken, rechts beginnt er an der richtigen Höhe. */
export const PG = { slope: 0.5, x0: 20, y0: 110, left: 75, right: 125, end: 180 };
export const pgY = (x: number): number => PG.y0 - PG.slope * (x - PG.x0);

/* ---------------- Unmögliche Figuren ---------------- */

export type V3 = readonly [number, number, number];

/** Würfelmitten der drei Balken (x, dann y, dann z); n Schritte je Balken. */
export function penroseCubes(n: number): V3[] {
  const out: V3[] = [];
  for (let i = 0; i <= n; i++) out.push([i, 0, 0]);
  for (let i = 1; i <= n; i++) out.push([n, i, 0]);
  for (let i = 1; i <= n; i++) out.push([n, n, i]);
  return out;
}

/** Die Sonderrichtung: Blick entlang der Raumdiagonale (1, 1, 1). */
export const MAGIC = { yaw: 45, pitch: (Math.atan(1 / Math.SQRT2) * 180) / Math.PI };

/**
 * Senkrechte Parallelprojektion. Der Blick kommt aus der Richtung mit Azimut
 * `yaw` und Höhenwinkel `pitch`. Ergebnis: rechts, unten, Tiefe (größer = näher).
 */
export function project(p: V3, yaw: number, pitch: number): V3 {
  const a = (yaw * Math.PI) / 180;
  const e = (pitch * Math.PI) / 180;
  const [x, y, z] = p;
  const right = x * Math.sin(a) - y * Math.cos(a);
  const away = x * Math.cos(a) + y * Math.sin(a);
  const down = away * Math.sin(e) - z * Math.cos(e);
  const depth = away * Math.cos(e) + z * Math.sin(e);
  return [right, down, depth];
}

/** Abstand der Endwürfel im Raum und im Bild (in Kantenlängen). */
export function endGap(n: number, yaw: number, pitch: number): { space: number; picture: number } {
  const a = project([0, 0, 0], yaw, pitch);
  const b = project([n, n, n], yaw, pitch);
  return { space: n * Math.sqrt(3), picture: Math.hypot(b[0] - a[0], b[1] - a[1]) };
}

export const isMagicView = (yaw: number, pitch: number): boolean => Math.abs(yaw - MAGIC.yaw) < 0.6 && Math.abs(pitch - MAGIC.pitch) < 0.6;

/* ---------------- Legespiele: Tangram ---------------- */

export type TangramFig = 'quadrat' | 'dreieck' | 'parallel';

export interface Piece {
  id: 'G1' | 'G2' | 'M' | 'K1' | 'Q' | 'K2' | 'P';
  de: string;
  en: string;
  /** Anteil an der Gesamtfläche als Nenner: 4 bedeutet ein Viertel */
  part: number;
  points: Pt[];
}

/** Die sieben Teile im Quadrat mit Seite 4 (y nach oben). */
const SQUARE: Piece[] = [
  { id: 'G1', de: 'großes Dreieck', en: 'large triangle', part: 4, points: [[0, 0], [2, 2], [0, 4]] },
  { id: 'G2', de: 'großes Dreieck', en: 'large triangle', part: 4, points: [[0, 4], [4, 4], [2, 2]] },
  { id: 'M', de: 'mittleres Dreieck', en: 'medium triangle', part: 8, points: [[2, 0], [4, 0], [4, 2]] },
  { id: 'K1', de: 'kleines Dreieck', en: 'small triangle', part: 16, points: [[4, 2], [4, 4], [3, 3]] },
  { id: 'Q', de: 'Quadrat', en: 'square', part: 8, points: [[3, 3], [2, 2], [3, 1], [4, 2]] },
  { id: 'K2', de: 'kleines Dreieck', en: 'small triangle', part: 16, points: [[1, 1], [3, 1], [2, 2]] },
  { id: 'P', de: 'Parallelogramm', en: 'parallelogram', part: 8, points: [[0, 0], [2, 0], [3, 1], [1, 1]] },
];

/** Die fünf Teile aus der unteren Quadrathälfte (ohne die großen Dreiecke). */
const REST_IDS = ['M', 'K1', 'Q', 'K2', 'P'];

const LARGE: Record<'G1' | 'G2', Pt[]> = {
  G1: [
    [0, 0],
    [4, 0],
    [2, 2],
  ],
  G2: [
    [4, 0],
    [4, 4],
    [2, 2],
  ],
};

/** Teile zur Figur: Die großen Dreiecke werden umgelegt, der Rest als Block gedreht. */
export function tangram(fig: TangramFig): Piece[] {
  if (fig === 'quadrat') return SQUARE;
  const turn = fig === 'dreieck' ? (p: Pt): Pt => [4 + p[1], 4 - p[0]] : (p: Pt): Pt => [8 - p[0], 4 - p[1]];
  return SQUARE.map((piece) => ({ ...piece, points: REST_IDS.includes(piece.id) ? piece.points.map(turn) : LARGE[piece.id as 'G1' | 'G2'] }));
}

export interface Rigid {
  /** Drehwinkel in Grad und Schwerpunkte vorher, nachher */
  angle: number;
  from: Pt;
  to: Pt;
}

export function centroid(p: readonly Pt[]): Pt {
  return [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
}

/** Drehung und Verschiebung, die das Vieleck `from` deckungsgleich auf `to` legen; null wenn nicht möglich. */
export function rigidMotion(from: readonly Pt[], to: readonly Pt[]): Rigid | null {
  if (from.length !== to.length) return null;
  const c0 = centroid(from);
  const c1 = centroid(to);
  const n = from.length;
  let best: Rigid | null = null;
  for (let shift = 0; shift < n; shift++) {
    const u: Pt = [from[0]![0] - c0[0], from[0]![1] - c0[1]];
    const w: Pt = [to[shift]![0] - c1[0], to[shift]![1] - c1[1]];
    let angle = ((Math.atan2(w[1], w[0]) - Math.atan2(u[1], u[0])) * 180) / Math.PI;
    angle = ((((angle + 180) % 360) + 360) % 360) - 180;
    const fits = from.every((q) => {
      const r = rotate([q[0] - c0[0], q[1] - c0[1]], angle);
      const target = to.map((t) => dist(t, [r[0] + c1[0], r[1] + c1[1]]));
      return Math.min(...target) < 1e-6;
    });
    if (fits && (!best || Math.abs(angle) < Math.abs(best.angle))) best = { angle, from: c0, to: c1 };
  }
  return best;
}

/** Zwischenstellung einer Bewegung (t von 0 bis 1). */
export function moved(points: readonly Pt[], m: Rigid, t: number): Pt[] {
  const c = lerpPt(m.from, m.to, t);
  return points.map((q) => {
    const r = rotate([q[0] - m.from[0], q[1] - m.from[1]], m.angle * t);
    return [r[0] + c[0], r[1] + c[1]] as Pt;
  });
}

/* ---------------- Legespiele: verschwundenes Quadrat ---------------- */

/** Wählbare Quadratseiten: aufeinanderfolgende Fibonacci-Zahlen. */
export const FIB_SIDES = [3, 5, 8, 13, 21] as const;
export type FibSide = (typeof FIB_SIDES)[number];

export interface Puzzle {
  /** Quadratseite s = a + b (a ≥ b) */
  s: number;
  a: number;
  b: number;
  /** Rechteck: Breite s + a, Höhe a */
  width: number;
  height: number;
  squareArea: number;
  rectArea: number;
  /** Rechteck minus Quadrat: +1 = Spalt, −1 = Überlappung */
  extra: number;
  /** Steigung im Dreieck und im Trapez */
  slopeTri: number;
  slopeTrap: number;
}

export function puzzle(side: number): Puzzle {
  const s = FIB_SIDES.includes(side as FibSide) ? side : 8;
  const fib = [1, 1];
  while (fib[fib.length - 1]! < s) fib.push(fib[fib.length - 1]! + fib[fib.length - 2]!);
  const i = fib.indexOf(s);
  const a = fib[i - 1]!;
  const b = fib[i - 2]!;
  const width = s + a;
  const rectArea = width * a;
  return { s, a, b, width, height: a, squareArea: s * s, rectArea, extra: rectArea - s * s, slopeTri: b / s, slopeTrap: (a - b) / a };
}

export interface Part {
  id: 'D1' | 'D2' | 'T1' | 'T2';
  square: Pt[];
  rect: Pt[];
}

/** Die vier Teile: in der Quadrat- und in der Rechteckslage (y nach oben). */
export function parts(p: Puzzle): Part[] {
  const { s, a, b, width: w, height: h } = p;
  return [
    { id: 'T1', square: [[0, 0], [a, 0], [b, a], [0, a]], rect: [[w, 0], [w, a], [s, b], [s, 0]] },
    { id: 'T2', square: [[a, 0], [s, 0], [s, a], [b, a]], rect: [[a, h - b], [a, h], [0, h], [0, 0]] },
    { id: 'D1', square: [[0, a], [s, s], [0, s]], rect: [[w - s, h - b], [w, h], [w - s, h]] },
    { id: 'D2', square: [[0, a], [s, a], [s, s]], rect: [[0, 0], [s, 0], [s, b]] },
  ];
}

/** Das Viereck zwischen den beiden schrägen Linien (Spalt oder Überlappung). */
export function sliver(p: Puzzle): Pt[] {
  return [
    [0, 0],
    [p.s, p.b],
    [p.width, p.height],
    [p.a, p.height - p.b],
  ];
}

/* ---------------- Kippfiguren ---------------- */

export type KippFig = 'necker' | 'vase' | 'treppe' | 'wuerfel';

/** Kanten des Necker-Würfels in Schrägprojektion (Vorderquadrat 0…1, Tiefe nach rechts oben). */
export function neckerCorners(depth = 0.4): Pt[] {
  const front: Pt[] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  return [...front, ...front.map(([x, y]) => [x + depth, y - depth] as Pt)];
}
export const CUBE_EDGES: readonly (readonly [number, number])[] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

/**
 * Würfelmuster aus Rauten: je Zelle ein Sechseck aus drei Rauten, Zeilen
 * versetzt. Gibt die Mittelpunkte zurück.
 */
export function rhombusCenters(cols: number, rows: number, r = 1): Pt[] {
  const out: Pt[] = [];
  const w = Math.sqrt(3) * r;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) out.push([i * w + (j % 2) * (w / 2), j * 1.5 * r]);
  return out;
}

/** Die drei Rauten eines Sechsecks: oben, links, rechts. */
export function rhombi(c: Pt, r = 1): [Pt[], Pt[], Pt[]] {
  const at = (deg: number): Pt => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] + r * Math.sin((deg * Math.PI) / 180)];
  return [
    [c, at(-150), at(-90), at(-30)],
    [c, at(-150), at(150), at(90)],
    [c, at(90), at(30), at(-30)],
  ];
}
