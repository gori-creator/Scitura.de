/** Vorlagen: kleine Bilder zum Malen, 16 × 16-Motive in zwei Farben und Bilder mit 16 Stufen. */
import { seededRandom } from '../../../sim-core';

/* ---------------- Kleine Bilder (7 × 7, vier Farben) ---------------- */
export const SMALL = 7;
/** 0 weiß, 1 schwarz, 2 lila, 3 gelb. */
export const PAINTINGS = {
  herz: '0220220222222222222222222222022222000222000002000',
  haus: '0003000003330003333300222220021212002221200222120',
  flagge: '1111111111111122222222222222222222233333333333333',
  pfeil: '0001000001110001111101111111001110000111000011100',
  schach: '1010101010101010101010101010101010101010101010101',
  leer: '0'.repeat(49),
} as const;
export type Painting = keyof typeof PAINTINGS;
export const PAINTING_KEYS = Object.keys(PAINTINGS) as Painting[];
export const COLORS = 4;
/** Bild aus dem Link; passt die Länge nicht, gilt die Vorlage. */
export function readPicture(raw: string, base: Painting): number[] {
  const own = [...raw].filter((c) => c >= '0' && c < String(COLORS));
  return (own.length === SMALL * SMALL ? own : [...PAINTINGS[base]]).map(Number);
}
export const writePicture = (data: readonly number[], base: Painting): string => (data.join('') === PAINTINGS[base] ? '' : data.join(''));

/* ---------------- 16 × 16 in zwei Farben ---------------- */
export const SIDE = 16;
const plot = (f: (x: number, y: number) => number): number[] => Array.from({ length: SIDE * SIDE }, (_, i) => f(i % SIDE, Math.floor(i / SIDE)));
const rnd = seededRandom(7);
const noise = Array.from({ length: SIDE * SIDE }, () => rnd());
const house = (x: number, y: number): boolean => {
  const mid = Math.abs(x - 7.5);
  if (y < 8) return y > 0 && mid < y;
  if (y > 14 || mid > 5) return false;
  // Tür und Fenster bleiben hell
  return !(x > 8 && x < 12 && y > 9) && !(x > 3 && x < 7 && y > 9 && y < 13);
};
export const MOTIFS = {
  leer: plot(() => 0),
  haus: plot((x, y) => Number(house(x, y))),
  kreis: plot((x, y) => Number(Math.hypot(x - 7.5, y - 7.5) < 6.2)),
  rahmen: plot((x, y) => Number(Math.min(x, y, 15 - x, 15 - y) < 2)),
  quer: plot((_, y) => Math.floor(y / 2) % 2),
  laengs: plot((x) => Math.floor(x / 2) % 2),
  schach: plot((x, y) => (Math.floor(x / 2) + Math.floor(y / 2)) % 2),
  rausch: noise.map((z) => Number(z < 0.5)),
} as const;
export type Motif = keyof typeof MOTIFS;
export const MOTIF_KEYS = Object.keys(MOTIFS) as Motif[];

/* ---------------- 16 × 16 mit 16 Stufen ---------------- */
const level = (z: number): number => Math.max(0, Math.min(15, Math.round(z)));
const ball = (x: number, y: number): number => {
  const r = Math.hypot(x - 7.5, y - 7.5) / 7;
  if (r > 1) return 1;
  // Licht von links oben
  return level(15 - 9 * Math.hypot(x - 5, y - 5) * 0.16);
};
export const SHADES = {
  abend: plot((x, y) => (Math.hypot(x - 10.5, y - 9) < 4 && y < 10 ? 15 : y < 10 ? level(3 + y * 1.1) : x > 8 && x < 13 && y % 2 ? 11 : 2)),
  kugel: plot(ball),
  foto: plot((x, y) => {
    const z = noise[y * SIDE + x]! * 2.4 - 1.2;
    const hill = 9 + 2.4 * Math.sin(x / 3);
    return level((y < hill ? 12.5 - y * 0.35 : 5.4 - (y - hill) * 0.5) + z);
  }),
} as const;
export type Shade = keyof typeof SHADES;
export const SHADE_KEYS = Object.keys(SHADES) as Shade[];
