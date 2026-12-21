/**
 * Vorlagen: Schwarz-Weiß-Bilder (Bitmuster) und Graustufenbilder.
 * Alle Muster sind selbst entworfen; 1 = schwarz.
 */
import { emptyGray, gridFromRows, type BitGrid, type GrayGrid } from './model';

export interface BitPattern {
  id: string;
  title: { de: string; en: string };
  /** Kurzer Satz, worauf es ankommt. */
  idea: { de: string; en: string };
  rows: readonly string[];
}

export const BIT_PATTERNS: readonly BitPattern[] = [
  {
    id: 'smiley',
    title: { de: 'Smiley 8 × 8', en: 'Smiley 8 × 8' },
    idea: { de: '64 Pixel, je Pixel ein Bit: 64 Bit = 8 Byte.', en: '64 pixels, one bit each: 64 bits = 8 bytes.' },
    rows: ['00111100', '01000010', '10100101', '10000001', '10100101', '10011001', '01000010', '00111100'],
  },
  {
    id: 'herz',
    title: { de: 'Herz 8 × 8', en: 'Heart 8 × 8' },
    idea: { de: 'Jede Zeile ist eine Folge aus 8 Bits; das Bild entsteht Zeile für Zeile von oben.', en: 'Each row is a sequence of 8 bits; the picture is built row by row from the top.' },
    rows: ['00000000', '01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000'],
  },
  {
    id: 'buchstabe',
    title: { de: 'Buchstabe A 5 × 7', en: 'Letter A 5 × 7' },
    idea: { de: 'So zeigten frühe Anzeigen Buchstaben: 5 Spalten, 7 Zeilen, 35 Bit.', en: 'This is how early displays showed letters: 5 columns, 7 rows, 35 bits.' },
    rows: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  },
  {
    id: 'pfeil',
    title: { de: 'Pfeil 8 × 8', en: 'Arrow 8 × 8' },
    idea: { de: 'Erst die Bitfolgen lesen, dann zeichnen: Welche Form entsteht?', en: 'Read the bit sequences first, then draw: which shape appears?' },
    rows: ['00011000', '00111100', '01111110', '11111111', '00011000', '00011000', '00011000', '00011000'],
  },
  {
    id: 'haus',
    title: { de: 'Haus 8 × 8', en: 'House 8 × 8' },
    idea: { de: 'Dach, Wand, Tür: Waagerechte Linien sind Zeilen voller Einsen.', en: 'Roof, wall, door: horizontal lines are rows full of ones.' },
    rows: ['00011000', '00111100', '01111110', '11111111', '10000001', '10011001', '10011001', '11111111'],
  },
  {
    id: 'schach',
    title: { de: 'Schachbrett 8 × 8', en: 'Chessboard 8 × 8' },
    idea: { de: 'Abwechselnd 0 und 1: das Muster mit den meisten Wechseln in jeder Zeile.', en: 'Alternating 0 and 1: the pattern with the most changes in every row.' },
    rows: ['10101010', '01010101', '10101010', '01010101', '10101010', '01010101', '10101010', '01010101'],
  },
  {
    id: 'invader',
    title: { de: 'Spielfigur 11 × 8', en: 'Game sprite 11 × 8' },
    idea: { de: 'Frühe Videospiele: Figuren aus wenigen Pixeln, oft nur 1 Bit je Pixel.', en: 'Early video games: sprites made of few pixels, often only 1 bit per pixel.' },
    rows: ['00100000100', '00010001000', '00111111100', '01101110110', '11111111111', '10111111101', '10100000101', '00011011000'],
  },
  {
    id: 'leer',
    title: { de: 'Leeres Gitter 8 × 8', en: 'Empty grid 8 × 8' },
    idea: { de: 'Selbst malen: Tippen oder ziehen setzt Pixel; die Bitfolgen ändern sich mit.', en: 'Draw yourself: tap or drag to set pixels; the bit sequences change along.' },
    rows: ['00000000', '00000000', '00000000', '00000000', '00000000', '00000000', '00000000', '00000000'],
  },
];

export function bitPattern(id: string): BitPattern {
  return BIT_PATTERNS.find((p) => p.id === id) ?? BIT_PATTERNS[0]!;
}

export function patternGrid(id: string): BitGrid {
  return gridFromRows(bitPattern(id).rows);
}

export interface GrayPattern {
  id: string;
  title: { de: string; en: string };
  idea: { de: string; en: string };
  w: number;
  h: number;
  make: (x: number, y: number, w: number, h: number) => number;
}

export const GRAY_PATTERNS: readonly GrayPattern[] = [
  {
    id: 'verlauf',
    title: { de: 'Verlauf von Schwarz nach Weiß', en: 'Gradient from black to white' },
    idea: { de: 'Acht Spalten von 0 bis 255: Mit 1 Bit bleiben zwei Stufen, mit 8 Bit alle.', en: 'Eight columns from 0 to 255: with 1 bit two levels remain, with 8 bits all of them.' },
    w: 8,
    h: 4,
    make: (x, _y, w) => Math.round((x * 255) / (w - 1)),
  },
  {
    id: 'kugel',
    title: { de: 'Kugel mit Schatten', en: 'Sphere with shading' },
    idea: { de: 'Licht von links oben: Die Helligkeit nimmt zum Rand hin ab.', en: 'Light from the upper left: brightness falls off towards the edge.' },
    w: 10,
    h: 10,
    make: (x, y, w, h) => {
      const cx = (w - 1) / 2;
      const cy = (h - 1) / 2;
      const rad = Math.min(w, h) / 2 - 0.1;
      const d = Math.hypot(x - cx, y - cy);
      if (d > rad) return 255;
      const lx = (x - cx + rad * 0.4) / rad;
      const ly = (y - cy + rad * 0.4) / rad;
      return Math.max(0, Math.min(230, Math.round(230 - 125 * Math.hypot(lx, ly))));
    },
  },
  {
    id: 'mond',
    title: { de: 'Mondsichel', en: 'Crescent moon' },
    idea: { de: 'Wenige Grauwerte reichen für eine klare Form; feine Übergänge brauchen mehr Bit.', en: 'A few grey values are enough for a clear shape; smooth transitions need more bits.' },
    w: 10,
    h: 10,
    make: (x, y) => {
      const a = Math.hypot(x - 4.5, y - 4.5);
      const b = Math.hypot(x - 6.2, y - 3.6);
      if (a < 4.2 && b >= 3.6) return 200 - Math.round(a * 12);
      return 30 + Math.round(y * 6);
    },
  },
  {
    id: 'zahlen',
    title: { de: 'Graustufen nach Zahlen', en: 'Grey levels by numbers' },
    idea: { de: 'Jede Zahl ist ein Grauwert von 0 (schwarz) bis 255 (weiß), wie im Format PGM.', en: 'Each number is a grey value from 0 (black) to 255 (white), as in the PGM format.' },
    w: 6,
    h: 6,
    make: (x, y) => [0, 51, 102, 153, 204, 255][(x + y) % 6]!,
  },
  {
    id: 'leer',
    title: { de: 'Leeres Gitter 8 × 8', en: 'Empty grid 8 × 8' },
    idea: { de: 'Selbst malen: Stufe wählen, dann tippen oder ziehen.', en: 'Draw yourself: choose a level, then tap or drag.' },
    w: 8,
    h: 8,
    make: () => 255,
  },
];

export function grayPattern(id: string): GrayPattern {
  return GRAY_PATTERNS.find((p) => p.id === id) ?? GRAY_PATTERNS[0]!;
}

export function grayPatternGrid(id: string): GrayGrid {
  const p = grayPattern(id);
  const g = emptyGray(p.w, p.h);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) g.values[y]![x] = p.make(x, y, p.w, p.h);
  return g;
}
