/**
 * Rechenlogik der Pixelgrafik (reine Funktionen, ohne Zeichenfläche testbar).
 *
 * - Schwarz-Weiß-Gitter als Bits, Text im Format PBM (`P1`, 1 = schwarz)
 * - Graustufen mit n Bit (2ⁿ Stufen), Quantisierung, Text im Format PGM (`P2`)
 * - RGB-Farben, Hexadezimalcode, Helligkeit, nächstliegende Grundfarbe
 * - Speicherbedarf unkomprimierter Bilder (ohne Dateikopf)
 * - Rasterung eines Bildes: Mittelwert je Block, dann Farbtiefe
 * - gezeichnete Szene als Ersatz für die Fotos (Funktion der Koordinaten)
 */
import { formatBits, formatHex, toBase } from '../../../sim-core/info';

/* ======================================================================
 * Schwarz-Weiß-Gitter
 * ==================================================================== */

/** Gitter aus Bits; `bits[y][x]` ist 1 (schwarz) oder 0 (weiß). */
export interface BitGrid {
  w: number;
  h: number;
  bits: number[][];
}

export const GRID_MIN = 4;
export const GRID_MAX = 16;

export function clampSize(n: number, lo = GRID_MIN, hi = GRID_MAX): number {
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, Math.round(n)));
}

export function emptyGrid(w: number, h: number): BitGrid {
  return { w, h, bits: Array.from({ length: h }, () => Array<number>(w).fill(0)) };
}

/** Hexadezimalzeichen je Zeile (4 Bit je Zeichen, links beginnend). */
export function hexPerRow(w: number): number {
  return Math.ceil(w / 4);
}

/**
 * Gitter für den Link: je Zeile `hexPerRow(w)` Hexadezimalzeichen,
 * Zeilen hintereinander. Bits rechts außerhalb der Breite sind 0.
 */
export function encodeGrid(g: BitGrid): string {
  const n = hexPerRow(g.w);
  let out = '';
  for (const row of g.bits) {
    for (let k = 0; k < n; k++) {
      let v = 0;
      for (let b = 0; b < 4; b++) v = v * 2 + (row[k * 4 + b] ?? 0);
      out += v.toString(16);
    }
  }
  return out;
}

/** Gitter aus dem Link; fehlende oder falsche Zeichen gelten als 0. */
export function decodeGrid(s: string, w: number, h: number): BitGrid {
  const g = emptyGrid(w, h);
  const n = hexPerRow(w);
  const clean = s.toLowerCase();
  for (let y = 0; y < h; y++) {
    for (let k = 0; k < n; k++) {
      const v = parseInt(clean[y * n + k] ?? '0', 16);
      const val = Number.isNaN(v) ? 0 : v;
      for (let b = 0; b < 4; b++) {
        const x = k * 4 + b;
        if (x < w) g.bits[y]![x] = (val >> (3 - b)) & 1;
      }
    }
  }
  return g;
}

/** Gitter aus Zeilen wie „01100110“ (andere Zeichen als 1 gelten als 0). */
export function gridFromRows(rows: readonly string[]): BitGrid {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const g = emptyGrid(w, h);
  rows.forEach((r, y) => {
    for (let x = 0; x < w; x++) g.bits[y]![x] = r[x] === '1' ? 1 : 0;
  });
  return g;
}

/** Gitter in neue Größe übernehmen (oben links bleibt, Rest weiß). */
export function resizeGrid(g: BitGrid, w: number, h: number): BitGrid {
  const out = emptyGrid(w, h);
  for (let y = 0; y < Math.min(h, g.h); y++) for (let x = 0; x < Math.min(w, g.w); x++) out.bits[y]![x] = g.bits[y]![x]!;
  return out;
}

export function setPixel(g: BitGrid, x: number, y: number, v: number): BitGrid {
  if (x < 0 || y < 0 || x >= g.w || y >= g.h) return g;
  const bits = g.bits.map((row) => row.slice());
  bits[y]![x] = v ? 1 : 0;
  return { w: g.w, h: g.h, bits };
}

export function invertGrid(g: BitGrid): BitGrid {
  return { w: g.w, h: g.h, bits: g.bits.map((row) => row.map((b) => 1 - b)) };
}

/** Bitfolge einer Zeile, z. B. „01100110“. */
export function rowBits(g: BitGrid, y: number): string {
  return (g.bits[y] ?? []).join('');
}

export function countOnes(g: BitGrid): number {
  return g.bits.reduce((a, row) => a + row.reduce((b, v) => b + v, 0), 0);
}

/** Text im Format PBM (ASCII, „P1“): Kopf, dann je Zeile die Bits mit Leerzeichen. */
export function pbmText(g: BitGrid): string {
  return ['P1', `${g.w} ${g.h}`, ...g.bits.map((row) => row.join(' '))].join('\n');
}

export interface BitParse {
  bits: number[] | null;
  /** Erstes falsches Zeichen (Position ab 1) oder 0. */
  badPos: number;
  badChar: string;
  /** Zahl der gelesenen Bits. */
  count: number;
}

/** Bitzeile aus einer Eingabe lesen: nur 0 und 1, Leerzeichen erlaubt. */
export function parseBitRow(input: string, width: number): BitParse {
  const bits: number[] = [];
  let pos = 0;
  for (const ch of input) {
    pos++;
    if (ch === ' ' || ch === '\t') continue;
    if (ch === '0' || ch === '1') bits.push(ch === '1' ? 1 : 0);
    else return { bits: null, badPos: pos, badChar: ch, count: bits.length };
  }
  if (bits.length !== width) return { bits: null, badPos: 0, badChar: '', count: bits.length };
  return { bits, badPos: 0, badChar: '', count: bits.length };
}

/**
 * Lauflängen einer Zeile, beginnend mit Weiß (wie bei Fax und vielen
 * Formaten): „00111000“ → [2, 3, 3]. Nur als Ausblick auf Kompression.
 */
export function runLengths(row: readonly number[]): number[] {
  const out: number[] = [];
  let cur = 0;
  let n = 0;
  for (const b of row) {
    if (b === cur) n++;
    else {
      out.push(n);
      cur = b;
      n = 1;
    }
  }
  out.push(n);
  return out;
}

/* ======================================================================
 * Graustufen
 * ==================================================================== */

export const GRAY_DEPTHS = [1, 2, 4, 8] as const;
export type GrayDepth = (typeof GRAY_DEPTHS)[number];

export function levels(bits: number): number {
  return 2 ** bits;
}

/** Stufe eines Grauwerts v ∈ [0, 255] bei n Bit: k = ⌊v · L / 256⌋. */
export function grayLevel(v: number, bits: number): number {
  const L = levels(bits);
  const c = Math.max(0, Math.min(255, Math.round(v)));
  return Math.min(L - 1, Math.floor((c * L) / 256));
}

/** Grauwert (0–255) einer Stufe k bei n Bit: round(k · 255 / (L − 1)). */
export function levelGray(k: number, bits: number): number {
  const L = levels(bits);
  if (L <= 1) return 0;
  return Math.round((Math.max(0, Math.min(L - 1, k)) * 255) / (L - 1));
}

/** Grauwert auf die Farbtiefe runden (Stufe bestimmen, zurück in 0–255). */
export function quantizeGray(v: number, bits: number): number {
  return levelGray(grayLevel(v, bits), bits);
}

/** Gitter aus Grauwerten 0–255 (0 = schwarz, 255 = weiß, wie in PGM). */
export interface GrayGrid {
  w: number;
  h: number;
  values: number[][];
}

export function emptyGray(w: number, h: number, v = 255): GrayGrid {
  return { w, h, values: Array.from({ length: h }, () => Array<number>(w).fill(v)) };
}

/** Link-Form: zwei Hexadezimalzeichen je Pixel, Zeile für Zeile. */
export function encodeGray(g: GrayGrid): string {
  return g.values.map((row) => row.map((v) => formatHex(Math.max(0, Math.min(255, Math.round(v))), 2).toLowerCase()).join('')).join('');
}

export function decodeGray(s: string, w: number, h: number): GrayGrid {
  const g = emptyGray(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 2;
      const v = parseInt(s.slice(i, i + 2), 16);
      g.values[y]![x] = s.length >= i + 2 && !Number.isNaN(v) ? v : 255;
    }
  return g;
}

export function setGray(g: GrayGrid, x: number, y: number, v: number): GrayGrid {
  if (x < 0 || y < 0 || x >= g.w || y >= g.h) return g;
  const values = g.values.map((row) => row.slice());
  values[y]![x] = Math.max(0, Math.min(255, Math.round(v)));
  return { w: g.w, h: g.h, values };
}

/** Text im Format PGM (ASCII, „P2“) mit den Stufen bei n Bit. */
export function pgmText(g: GrayGrid, bits: number): string {
  const max = levels(bits) - 1;
  return ['P2', `${g.w} ${g.h}`, String(max), ...g.values.map((row) => row.map((v) => grayLevel(v, bits)).join(' '))].join('\n');
}

/** Zahl verschiedener Stufen im Gitter bei n Bit. */
export function usedLevels(g: GrayGrid, bits: number): number {
  const s = new Set<number>();
  for (const row of g.values) for (const v of row) s.add(grayLevel(v, bits));
  return s.size;
}

/* ======================================================================
 * RGB
 * ==================================================================== */

export interface RGB {
  r: number;
  g: number;
  b: number;
}

const byte = (v: number) => Math.max(0, Math.min(255, Math.round(Number.isFinite(v) ? v : 0)));

export function rgb(r: number, g: number, b: number): RGB {
  return { r: byte(r), g: byte(g), b: byte(b) };
}

/** `#RRGGBB` in Großbuchstaben. */
export function toHex(c: RGB): string {
  return `#${formatHex(byte(c.r), 2)}${formatHex(byte(c.g), 2)}${formatHex(byte(c.b), 2)}`;
}

/** Hexcode lesen: `#RRGGBB`, `RRGGBB`, `#RGB` oder `RGB`; sonst `null`. */
export function parseHex(input: string): RGB | null {
  let s = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(s)) s = s.replace(/./g, (c) => c + c);
  if (!/^[0-9a-fA-F]{6}$/.test(s)) return null;
  return { r: parseInt(s.slice(0, 2), 16), g: parseInt(s.slice(2, 4), 16), b: parseInt(s.slice(4, 6), 16) };
}

/** Kanal binär (8 Stellen, Gruppen zu 4) und hexadezimal. */
export function channelForms(v: number): { dec: number; bin: string; hex: string } {
  const c = byte(v);
  return { dec: c, bin: formatBits(c, 8, 4), hex: formatHex(c, 2) };
}

/** Helligkeit Y = 0,299 R + 0,587 G + 0,114 B (vereinfachte Gewichtung). */
export function luminance(c: RGB): number {
  return 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
}

/** Kanal auf n Bit runden (Stufe, zurück in 0–255). */
export function quantizeChannel(v: number, bits: number): number {
  if (bits >= 8) return byte(v);
  return levelGray(grayLevel(v, bits), bits);
}

export function quantizeRGB(c: RGB, bitsPerChannel: number): RGB {
  return { r: quantizeChannel(c.r, bitsPerChannel), g: quantizeChannel(c.g, bitsPerChannel), b: quantizeChannel(c.b, bitsPerChannel) };
}

export interface NamedColor {
  id: string;
  de: string;
  en: string;
  c: RGB;
}

/** Grundfarben für den Hinweis „nächstliegend“. */
export const NAMED_COLORS: readonly NamedColor[] = [
  { id: 'schwarz', de: 'Schwarz', en: 'black', c: rgb(0, 0, 0) },
  { id: 'weiss', de: 'Weiß', en: 'white', c: rgb(255, 255, 255) },
  { id: 'grau', de: 'Grau', en: 'grey', c: rgb(128, 128, 128) },
  { id: 'rot', de: 'Rot', en: 'red', c: rgb(255, 0, 0) },
  { id: 'gruen', de: 'Grün', en: 'green', c: rgb(0, 255, 0) },
  { id: 'blau', de: 'Blau', en: 'blue', c: rgb(0, 0, 255) },
  { id: 'gelb', de: 'Gelb', en: 'yellow', c: rgb(255, 255, 0) },
  { id: 'cyan', de: 'Cyan (Türkis)', en: 'cyan', c: rgb(0, 255, 255) },
  { id: 'magenta', de: 'Magenta', en: 'magenta', c: rgb(255, 0, 255) },
  { id: 'orange', de: 'Orange', en: 'orange', c: rgb(255, 128, 0) },
  { id: 'violett', de: 'Violett', en: 'violet', c: rgb(128, 0, 255) },
  { id: 'braun', de: 'Braun', en: 'brown', c: rgb(128, 64, 0) },
  { id: 'rosa', de: 'Rosa', en: 'pink', c: rgb(255, 160, 200) },
  { id: 'dunkelrot', de: 'Dunkelrot', en: 'dark red', c: rgb(128, 0, 0) },
  { id: 'dunkelgruen', de: 'Dunkelgrün', en: 'dark green', c: rgb(0, 128, 0) },
  { id: 'dunkelblau', de: 'Dunkelblau', en: 'dark blue', c: rgb(0, 0, 128) },
  { id: 'hellgrau', de: 'Hellgrau', en: 'light grey', c: rgb(192, 192, 192) },
  { id: 'dunkelgrau', de: 'Dunkelgrau', en: 'dark grey', c: rgb(64, 64, 64) },
];

export function colorDistance(a: RGB, b: RGB): number {
  return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
}

/** Buntheit (Abstand zwischen stärkstem und schwächstem Kanal) und Farbton in Grad. */
function chromaHue(c: RGB): { chroma: number; hue: number } {
  const max = Math.max(c.r, c.g, c.b);
  const chroma = max - Math.min(c.r, c.g, c.b);
  if (!chroma) return { chroma, hue: 0 };
  const h = max === c.r ? (c.g - c.b) / chroma : max === c.g ? 2 + (c.b - c.r) / chroma : 4 + (c.r - c.g) / chroma;
  return { chroma, hue: (h * 60 + 360) % 360 };
}

/**
 * Nächstliegende Grundfarbe (nur als Hilfe). Der reine RGB-Abstand nennt ein
 * gedecktes Blau wie #336699 „Grau“. Deshalb kommen Schwarz, Weiß und Grau nur
 * bei fast gleichen Kanälen infrage, sonst Farben mit ähnlichem Farbton.
 */
export function nearestColor(c: RGB): NamedColor {
  const own = chromaHue(c);
  let best = NAMED_COLORS[0]!;
  let d = Infinity;
  for (const n of NAMED_COLORS) {
    const other = chromaHue(n.c);
    if (own.chroma < 40 !== (other.chroma === 0)) continue;
    const turn = Math.abs(own.hue - other.hue);
    if (own.chroma >= 40 && Math.min(turn, 360 - turn) > 31) continue;
    const e = colorDistance(c, n.c);
    if (e < d) {
      d = e;
      best = n;
    }
  }
  return best;
}

/** Text für eine Farbe in der Bildschirmlesehilfe. */
export function describeColor(c: RGB, lang: 'de' | 'en'): string {
  const n = nearestColor(c);
  return lang === 'de' ? `Rot ${c.r}, Grün ${c.g}, Blau ${c.b} (${toHex(c)}), etwa ${n.de}` : `red ${c.r}, green ${c.g}, blue ${c.b} (${toHex(c)}), about ${n.en}`;
}

/* ======================================================================
 * Farbtiefe und Speicher
 * ==================================================================== */

/** Farbtiefen der Ansicht „Auflösung“: 1, 2, 4, 8 Bit grau; 3, 6, 12, 24 Bit farbig. */
export const DEPTHS = [1, 2, 4, 8, 3, 6, 12, 24] as const;
export type Depth = (typeof DEPTHS)[number];

export function isColorDepth(d: number): boolean {
  return d === 3 || d === 6 || d === 12 || d === 24;
}

/** Zahl der darstellbaren Farben bzw. Graustufen: 2^Tiefe. */
export function colorCount(depth: number): number {
  return 2 ** depth;
}

/** Nötige Bit je Pixel für k Farben: ⌈log₂ k⌉ (mindestens 1). */
export function bitsForColors(k: number): number {
  if (k <= 2) return 1;
  let b = 0;
  while (2 ** b < k) b++;
  return b;
}

export interface Storage {
  pixels: number;
  bits: number;
  bytes: number;
}

/** Speicher eines unkomprimierten Bildes ohne Dateikopf. */
export function storage(w: number, h: number, depth: number): Storage {
  const pixels = w * h;
  const bits = pixels * depth;
  return { pixels, bits, bytes: bits / 8 };
}

export type ByteUnit = 'Byte' | 'kB' | 'MB' | 'GB';

/** Passende Einheit mit Zehnerpotenzen (1 kB = 1000 Byte). */
export function bestUnit(bytes: number): { value: number; unit: ByteUnit } {
  if (bytes < 1000) return { value: bytes, unit: 'Byte' };
  if (bytes < 1e6) return { value: bytes / 1e3, unit: 'kB' };
  if (bytes < 1e9) return { value: bytes / 1e6, unit: 'MB' };
  return { value: bytes / 1e9, unit: 'GB' };
}

/** Dasselbe mit Zweierpotenzen (KiB, MiB, GiB). */
export function binaryUnit(bytes: number): { value: number; unit: 'Byte' | 'KiB' | 'MiB' | 'GiB' } {
  if (bytes < 1024) return { value: bytes, unit: 'Byte' };
  if (bytes < 1024 ** 2) return { value: bytes / 1024, unit: 'KiB' };
  if (bytes < 1024 ** 3) return { value: bytes / 1024 ** 2, unit: 'MiB' };
  return { value: bytes / 1024 ** 3, unit: 'GiB' };
}

/** Feste Bildformate für die Rechnung. */
export interface Format {
  id: string;
  w: number;
  h: number;
  de: string;
  en: string;
}

export const FORMATS: readonly Format[] = [
  { id: 'vga', w: 640, h: 480, de: 'VGA 640 × 480', en: 'VGA 640 × 480' },
  { id: 'hd', w: 1280, h: 720, de: 'HD 1280 × 720', en: 'HD 1280 × 720' },
  { id: 'fhd', w: 1920, h: 1080, de: 'Full HD 1920 × 1080', en: 'Full HD 1920 × 1080' },
  { id: 'uhd', w: 3840, h: 2160, de: '4K 3840 × 2160', en: '4K 3840 × 2160' },
  { id: 'mp12', w: 4000, h: 3000, de: 'Handykamera 4000 × 3000 (12 MP)', en: 'phone camera 4000 × 3000 (12 MP)' },
];

export function formatById(id: string): Format | null {
  return FORMATS.find((f) => f.id === id) ?? null;
}

/** Megapixel (Millionen Pixel). */
export function megapixels(w: number, h: number): number {
  return (w * h) / 1e6;
}

/* ======================================================================
 * Gezeichnete Szene und Rasterung
 * ==================================================================== */

/** Pixeldaten wie `ImageData`: RGBA, Zeile für Zeile. */
export interface Pixels {
  w: number;
  h: number;
  data: Uint8ClampedArray;
}

/** Breite und Höhe der Quelle, aus der gerastert wird (4 : 3). */
export const SOURCE_W = 256;
export const SOURCE_H = 192;

/** Breiten der Ansicht „Auflösung“ (Höhe = 3/4 der Breite). */
export const WIDTHS = [4, 8, 16, 32, 64, 128, 256] as const;

export function heightFor(w: number): number {
  return Math.round((w * 3) / 4);
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixRGB = (a: RGB, b: RGB, t: number): RGB => ({ r: mix(a.r, b.r, t), g: mix(a.g, b.g, t), b: mix(a.b, b.b, t) });

/**
 * Farbe der gezeichneten Szene an der Stelle (u, v) ∈ [0, 1]² (v nach unten):
 * Himmel mit Verlauf, Sonne, grüner Hügel, Haus mit rotem Dach, Tür und
 * Fenster, Baum mit Stamm und runder Krone.
 */
export function sceneColor(u: number, v: number): RGB {
  // Sonne
  if (Math.hypot(u - 0.82, v - 0.2) < 0.085) return rgb(255, 214, 64);
  // Baum: Krone und Stamm
  if (Math.hypot(u - 0.2, v - 0.47) < 0.12) return rgb(46, 139, 58);
  if (u > 0.185 && u < 0.215 && v >= 0.55 && v < 0.78) return rgb(120, 78, 40);
  // Haus
  const hx0 = 0.44;
  const hx1 = 0.72;
  if (u >= hx0 && u <= hx1 && v >= 0.5 && v <= 0.8) {
    if (u > 0.55 && u < 0.61 && v > 0.63) return rgb(110, 60, 30); // Tür
    if (u > 0.47 && u < 0.53 && v > 0.56 && v < 0.64) return rgb(150, 210, 255); // Fenster
    if (u > 0.64 && u < 0.7 && v > 0.56 && v < 0.64) return rgb(150, 210, 255);
    return rgb(240, 228, 200);
  }
  // Dach (Dreieck über dem Haus)
  const roofTop = 0.32;
  if (v >= roofTop && v < 0.5) {
    const t = (v - roofTop) / (0.5 - roofTop);
    const half = ((hx1 - hx0) / 2 + 0.03) * t;
    const mid = (hx0 + hx1) / 2;
    if (u >= mid - half && u <= mid + half) return rgb(196, 52, 44);
  }
  // Hügel (Wiese)
  const hill = 0.72 - 0.08 * Math.sin(u * Math.PI);
  if (v > hill) return mixRGB(rgb(110, 190, 80), rgb(60, 140, 50), Math.min(1, (v - hill) / 0.3));
  // Himmel: oben kräftiger, unten heller
  return mixRGB(rgb(70, 140, 225), rgb(190, 225, 250), Math.min(1, v / 0.7));
}

/** Szene als Pixeldaten (je Pixel 2 × 2 Abtastpunkte gemittelt). */
export function sceneImage(w = SOURCE_W, h = SOURCE_H): Pixels {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (const [dx, dy] of [
        [0.25, 0.25],
        [0.75, 0.25],
        [0.25, 0.75],
        [0.75, 0.75],
      ] as const) {
        const c = sceneColor((x + dx) / w, (y + dy) / h);
        r += c.r;
        g += c.g;
        b += c.b;
      }
      const i = (y * w + x) * 4;
      data[i] = r / 4;
      data[i + 1] = g / 4;
      data[i + 2] = b / 4;
      data[i + 3] = 255;
    }
  return { w, h, data };
}

/** Farbe eines Pixels der Quelle. */
export function pixelAt(p: Pixels, x: number, y: number): RGB {
  const i = (Math.max(0, Math.min(p.h - 1, y)) * p.w + Math.max(0, Math.min(p.w - 1, x))) * 4;
  return { r: p.data[i]!, g: p.data[i + 1]!, b: p.data[i + 2]! };
}

/**
 * Verkleinern: Quelle in tw × th Blöcke teilen, je Block der Mittelwert.
 * Die Blockgrenzen werden gerundet, so dass jedes Quellpixel genau einem
 * Block angehört.
 */
export function downsample(p: Pixels, tw: number, th: number): RGB[][] {
  const out: RGB[][] = [];
  for (let by = 0; by < th; by++) {
    const y0 = Math.floor((by * p.h) / th);
    const y1 = Math.max(y0 + 1, Math.floor(((by + 1) * p.h) / th));
    const row: RGB[] = [];
    for (let bx = 0; bx < tw; bx++) {
      const x0 = Math.floor((bx * p.w) / tw);
      const x1 = Math.max(x0 + 1, Math.floor(((bx + 1) * p.w) / tw));
      let r = 0;
      let g = 0;
      let b = 0;
      let n = 0;
      for (let y = y0; y < y1; y++)
        for (let x = x0; x < x1; x++) {
          const i = (y * p.w + x) * 4;
          r += p.data[i]!;
          g += p.data[i + 1]!;
          b += p.data[i + 2]!;
          n++;
        }
      row.push({ r: r / n, g: g / n, b: b / n });
    }
    out.push(row);
  }
  return out;
}

/**
 * Farbe auf eine Farbtiefe bringen: 1 Bit = Schwarz-Weiß (Schwelle
 * Helligkeit ≥ 128 → weiß), 2/4/8 Bit = Graustufen aus der Helligkeit,
 * 3/6/12/24 Bit = Farbe mit Tiefe/3 Bit je Kanal.
 */
export function applyDepth(c: RGB, depth: number): RGB {
  if (isColorDepth(depth)) return quantizeRGB(c, depth / 3);
  const y = quantizeGray(luminance(c), depth);
  return { r: y, g: y, b: y };
}

export interface Raster {
  w: number;
  h: number;
  depth: number;
  pixels: RGB[][];
  /** Zahl verschiedener Farben, die tatsächlich vorkommen. */
  used: number;
}

/** Bild rastern: verkleinern, dann Farbtiefe anwenden. */
export function rasterize(p: Pixels, w: number, depth: number): Raster {
  const h = heightFor(w);
  const pixels = downsample(p, w, h).map((row) => row.map((c) => applyDepth(c, depth)));
  const set = new Set<number>();
  for (const row of pixels) for (const c of row) set.add((c.r << 16) | (c.g << 8) | c.b);
  return { w, h, depth, pixels, used: set.size };
}

/** RGBA-Daten eines Rasters (für `putImageData`). */
export function rasterData(r: Raster): Uint8ClampedArray {
  const data = new Uint8ClampedArray(r.w * r.h * 4);
  r.pixels.forEach((row, y) =>
    row.forEach((c, x) => {
      const i = (y * r.w + x) * 4;
      data[i] = c.r;
      data[i + 1] = c.g;
      data[i + 2] = c.b;
      data[i + 3] = 255;
    }),
  );
  return data;
}

/* ======================================================================
 * Kleine Hilfen für Texte
 * ==================================================================== */

/** Zahl in Basis b mit fester Breite. */
export function digits(n: number, base: number, width: number): string {
  return toBase(n, base).padStart(width, '0');
}

/** Hochzahl als Unicode-Zeichen, z. B. 24 → ²⁴. */
export function superscript(n: number): string {
  return String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
}
