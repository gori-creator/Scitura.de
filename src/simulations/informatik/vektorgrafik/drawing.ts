/**
 * Zeichnung aus Objekten mit Attributen: Lesen und Schreiben der Kurzform
 * (steht in geteilten Links), Ändern, Treffer-Prüfung und SVG-Text.
 * Einheiten: 32 × 24, Nullpunkt oben links, y nach unten.
 */
export const WIDTH = 32;
export const HEIGHT = 24;
export const MAX_SHAPES = 10;
/** Halbe Dicke einer Linie. */
export const HALF_LINE = 0.5;

/** Klassen: k Kreis, r Rechteck, d Dreieck (Spitze oben), l Linie. */
export const KINDS = ['k', 'r', 'd', 'l'] as const;
export type Kind = (typeof KINDS)[number];

/** Farben: SVG-Name und Farbwert. Die Namen für die Anzeige stehen in den Texten (`col_<name>`). */
export const COLORS = [
  ['white', '#ffffff'],
  ['yellow', '#ffd21f'],
  ['orange', '#ff9020'],
  ['red', '#d93636'],
  ['green', '#3a9b46'],
  ['blue', '#2f6fd0'],
  ['brown', '#8a5a33'],
  ['gray', '#8d959d'],
  ['black', '#22262b'],
] as const;
export const BACKGROUND = '#e4f1fb';

/**
 * Ein Objekt. Kreis: Mittelpunkt (a, b), Radius c. Rechteck und Dreieck: Ecke
 * oben links (a, b), Breite c, Höhe d. Linie: von (a, b) nach (c, d).
 */
export interface Shape {
  kind: Kind;
  /** Nummer innerhalb der Klasse; bleibt beim Umsortieren gleich. */
  id: number;
  a: number;
  b: number;
  c: number;
  d: number;
  color: number;
}
export type Attr = 'a' | 'b' | 'c' | 'd';

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
/** Erlaubter Bereich eines Attributs. */
export function limits(kind: Kind, attr: Attr): [number, number] {
  if (attr === 'a') return [0, WIDTH];
  if (attr === 'b') return [0, HEIGHT];
  if (kind === 'l') return [0, attr === 'c' ? WIDTH : HEIGHT];
  return attr === 'c' ? [1, kind === 'k' ? 12 : WIDTH] : [1, HEIGHT];
}
/** Attribute, die eine Klasse hat (ohne Farbe). */
export const attrsOf = (kind: Kind): readonly Attr[] => (kind === 'k' ? ['a', 'b', 'c'] : ['a', 'b', 'c', 'd']);

const CODE = 7;
const digit = (s: string | undefined): number => (s && /^[0-9a-z]$/.test(s) ? parseInt(s, 36) : -1);
/** Liest die Kurzform; Unlesbares wird übersprungen, Werte werden begrenzt. */
export function readDrawing(raw: string): Shape[] {
  const out: Shape[] = [];
  for (let i = 0; i + CODE <= raw.length && out.length < MAX_SHAPES; i += CODE) {
    const part = raw.slice(i, i + CODE);
    const kind = part[0] as Kind;
    const n = [...part.slice(1)].map(digit);
    if (!KINDS.includes(kind) || n.some((x) => x < 0) || n[5]! >= COLORS.length) continue;
    if (out.some((s) => s.kind === kind && s.id === n[0])) continue;
    const s: Shape = { kind, id: n[0]!, a: n[1]!, b: n[2]!, c: n[3]!, d: n[4]!, color: n[5]! };
    for (const attr of attrsOf(kind)) s[attr] = clamp(s[attr], ...limits(kind, attr));
    out.push(s);
  }
  return out;
}
/** Schreibt die Kurzform: je Objekt sieben Zeichen. */
export const writeDrawing = (shapes: readonly Shape[]): string => shapes.map((s) => s.kind + [s.id, s.a, s.b, s.c, s.d, s.color].map((n) => n.toString(36)).join('')).join('');

type Row = readonly [Kind, number, number, number, number, number, number];
const make = (rows: readonly Row[]): string => writeDrawing(rows.map(([kind, id, a, b, c, d, color]) => ({ kind, id, a, b, c, d, color })));
/** Vorlagen; spätere Zeilen liegen weiter vorn. */
export const TEMPLATES = {
  haus: make([
    ['r', 1, 0, 18, 32, 6, 4],
    ['k', 1, 27, 5, 3, 0, 1],
    ['r', 2, 7, 10, 14, 10, 2],
    ['d', 1, 5, 4, 18, 6, 3],
    ['r', 3, 9, 14, 4, 6, 6],
    ['r', 4, 16, 12, 3, 4, 5],
  ]),
  boot: make([
    ['k', 1, 28, 4, 2, 0, 1],
    ['r', 1, 0, 17, 32, 7, 5],
    ['l', 1, 14, 2, 14, 16, 6],
    ['d', 1, 15, 3, 9, 11, 0],
    ['d', 2, 6, 6, 7, 8, 1],
    ['r', 2, 5, 15, 20, 4, 3],
  ]),
  mann: make([
    ['r', 1, 0, 20, 32, 4, 7],
    ['l', 1, 12, 15, 6, 10, 6],
    ['l', 2, 20, 15, 26, 10, 6],
    ['k', 1, 16, 17, 5, 0, 0],
    ['k', 2, 16, 10, 3, 0, 0],
    ['r', 2, 14, 2, 4, 5, 8],
    ['r', 3, 12, 6, 8, 1, 8],
    ['k', 3, 16, 15, 1, 0, 3],
    ['k', 4, 16, 19, 1, 0, 3],
  ]),
  ampel: make([
    ['r', 1, 15, 16, 2, 8, 7],
    ['r', 2, 11, 1, 10, 16, 8],
    ['k', 1, 16, 4, 2, 0, 3],
    ['k', 2, 16, 9, 2, 0, 1],
    ['k', 3, 16, 14, 2, 0, 4],
  ]),
} as const;
export type Template = keyof typeof TEMPLATES;

/* ---------------- Ändern ---------------- */
/** Attribut um `by` ändern; bleibt im erlaubten Bereich. */
export function change(s: Shape, attr: Attr, by: number): Shape {
  return { ...s, [attr]: clamp(s[attr] + by, ...limits(s.kind, attr)) };
}
/** Neues Objekt mit der kleinsten freien Nummer seiner Klasse. */
export function fresh(shapes: readonly Shape[], kind: Kind): Shape {
  let id = 1;
  while (shapes.some((s) => s.kind === kind && s.id === id)) id++;
  const at: Record<Kind, Omit<Shape, 'kind' | 'id'>> = {
    k: { a: 16, b: 12, c: 3, d: 0, color: 3 },
    r: { a: 12, b: 9, c: 8, d: 6, color: 5 },
    d: { a: 12, b: 8, c: 8, d: 7, color: 4 },
    l: { a: 10, b: 16, c: 22, d: 8, color: 8 },
  };
  return { kind, id, ...at[kind] };
}
/** Objekt an die letzte Stelle setzen: Es liegt dann ganz vorn. */
export const toFront = (shapes: readonly Shape[], i: number): Shape[] => [...shapes.filter((_, k) => k !== i), ...shapes.filter((_, k) => k === i)];

/* ---------------- Geometrie ---------------- */
/** Liegt der Punkt im Objekt oder auf seinem Rand? */
export function contains(s: Shape, x: number, y: number): boolean {
  const E = 1e-9;
  switch (s.kind) {
    case 'k':
      return Math.hypot(x - s.a, y - s.b) <= s.c + E;
    case 'r':
      return x >= s.a - E && x <= s.a + s.c + E && y >= s.b - E && y <= s.b + s.d + E;
    case 'd': {
      // Auf Höhe y ist das Dreieck um den Anteil t breit
      const t = (y - s.b) / s.d;
      return t >= -E && t <= 1 + E && Math.abs(x - s.a - s.c / 2) <= (t * s.c) / 2 + E;
    }
    default: {
      const [dx, dy] = [s.c - s.a, s.d - s.b];
      const len = dx * dx + dy * dy;
      const t = len ? clamp(((x - s.a) * dx + (y - s.b) * dy) / len, 0, 1) : 0;
      return Math.hypot(x - s.a - t * dx, y - s.b - t * dy) <= HALF_LINE + E;
    }
  }
}
/** Vorderstes Objekt an einer Stelle; −1, wenn dort nur Hintergrund ist. */
export function topAt(shapes: readonly Shape[], x: number, y: number): number {
  for (let i = shapes.length - 1; i >= 0; i--) if (contains(shapes[i]!, x, y)) return i;
  return -1;
}
/** Farbwert an einer Stelle. */
export const colorAt = (shapes: readonly Shape[], x: number, y: number): string => {
  const i = topAt(shapes, x, y);
  return i < 0 ? BACKGROUND : COLORS[shapes[i]!.color]![1];
};
/** Ist ein Objekt ganz von anderen verdeckt? (geprüft auf einem feinen Raster) */
export function isCovered(shapes: readonly Shape[], i: number): boolean {
  for (let y = 0.25; y < HEIGHT; y += 0.5) for (let x = 0.25; x < WIDTH; x += 0.5) if (topAt(shapes, x, y) === i) return false;
  return true;
}

/* ---------------- SVG ---------------- */
/** Eine Zeile SVG je Objekt. */
export function svgLine(s: Shape): string {
  const fill = COLORS[s.color]![0];
  switch (s.kind) {
    case 'k':
      return `<circle cx="${s.a}" cy="${s.b}" r="${s.c}" fill="${fill}"/>`;
    case 'r':
      return `<rect x="${s.a}" y="${s.b}" width="${s.c}" height="${s.d}" fill="${fill}"/>`;
    case 'd':
      return `<polygon points="${s.a},${s.b + s.d} ${s.a + s.c / 2},${s.b} ${s.a + s.c},${s.b + s.d}" fill="${fill}"/>`;
    default:
      return `<line x1="${s.a}" y1="${s.b}" x2="${s.c}" y2="${s.d}" stroke="${fill}"/>`;
  }
}
/** Ganze Datei als Text; ihre Länge ist der Speicherbedarf in Byte. */
export const svgText = (shapes: readonly Shape[]): string => [`<svg viewBox="0 0 ${WIDTH} ${HEIGHT}">`, ...shapes.map(svgLine), '</svg>'].join('\n');
/** Speicherbedarf einer Rastergrafik ohne Kompression, 3 Byte je Pixel. */
export const rasterBytes = (w: number, h: number): number => w * h * 3;
