/**
 * Kleiner QR-Code (Version 1, 21 × 21 Felder) mit Reed-Solomon-Codewörtern.
 * Er wird selbst gebaut, damit die Simulation weiß, welches Feld zu welchem
 * Codewort gehört und was ein Fleck beschädigt.
 */
export const SIZE = 21;
export type Level = 'L' | 'M' | 'Q' | 'H';
export const LEVELS: readonly Level[] = ['L', 'M', 'Q', 'H'];
export const WORDS_TOTAL = 26;
/** Codewörter mit Text; der Rest dient der Fehlerkorrektur. */
export const DATA_WORDS: Record<Level, number> = { L: 19, M: 16, Q: 13, H: 9 };
/** So viele falsche Codewörter lassen sich laut Norm bei Version 1 korrigieren. */
export const REPAIR: Record<Level, number> = { L: 2, M: 4, Q: 6, H: 8 };
const LEVEL_BITS: Record<Level, number> = { L: 1, M: 0, Q: 3, H: 2 };
export const MAX_TEXT = 7;

/* ---------------- Rechnen mit Bytes in GF(256) ---------------- */
const EXP: number[] = [];
const LOG: number[] = [];
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x;
  LOG[x] = i;
  x <<= 1;
  if (x & 256) x ^= 0x11d;
}
const mul = (a: number, b: number): number => (a && b ? EXP[(LOG[a]! + LOG[b]!) % 255]! : 0);
/** Korrektur-Codewörter: Rest der Division durch das Generatorpolynom. */
export function correction(data: readonly number[], count: number): number[] {
  let gen = [1];
  for (let i = 0; i < count; i++) {
    const next = Array<number>(gen.length + 1).fill(0);
    gen.forEach((c, k) => {
      next[k]! ^= c;
      next[k + 1]! ^= mul(c, EXP[i]!);
    });
    gen = next;
  }
  const rest = [...data, ...Array<number>(count).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const f = rest[i]!;
    if (f) gen.forEach((c, k) => (rest[i + k]! ^= mul(c, f)));
  }
  return rest.slice(data.length);
}

/** Nur druckbare ASCII-Zeichen, höchstens sieben. */
export const cleanText = (raw: string): string =>
  [...raw]
    .filter((c) => c >= ' ' && c <= '~')
    .slice(0, MAX_TEXT)
    .join('');
/** Alle 26 Codewörter: Art, Länge, Text, Füllung und Korrektur. */
export function codewords(text: string, level: Level): number[] {
  const n = DATA_WORDS[level];
  let bits = `0100${text.length.toString(2).padStart(8, '0')}`;
  for (const c of text) bits += c.charCodeAt(0).toString(2).padStart(8, '0');
  bits += '0'.repeat(Math.min(4, n * 8 - bits.length));
  bits = bits.padEnd(Math.ceil(bits.length / 8) * 8, '0');
  const data = (bits.match(/.{8}/g) ?? []).map((b) => parseInt(b, 2));
  for (let i = 0; data.length < n; i++) data.push(i % 2 ? 0x11 : 0xec);
  return [...data, ...correction(data, WORDS_TOTAL - n)];
}

/* ---------------- Felder ---------------- */
const inFinder = (r: number, c: number): boolean => (r < 7 && c < 7) || (r < 7 && c > 13) || (r > 13 && c < 7);
/** Feste Felder: Suchmuster mit Rand, Takt, Formatangabe und das dunkle Feld. */
const isFixed = (r: number, c: number): boolean => (r < 9 && c < 9) || (r < 9 && c > 12) || (r > 12 && c < 9) || r === 6 || c === 6;
export type Area = 'finder' | 'fixed' | 'data' | 'repair';
export interface QrCode {
  /** Dunkle Felder zeilenweise. */
  dark: boolean[];
  /** Nummer des Codeworts je Feld oder −1. */
  word: number[];
  level: Level;
}
function formatBits(level: Level, mask: number): number {
  const data = (LEVEL_BITS[level] << 3) | mask;
  let rest = data << 10;
  for (let i = 14; i >= 10; i--) if ((rest >> i) & 1) rest ^= 0x537 << (i - 10);
  return ((data << 10) | rest) ^ 0x5412;
}
export function buildQr(text: string, level: Level): QrCode {
  const dark = Array<boolean>(SIZE * SIZE).fill(false);
  const word = Array<number>(SIZE * SIZE).fill(-1);
  const at = (r: number, c: number) => r * SIZE + c;
  // Drei Suchmuster: dunkler Rahmen, heller Ring, dunkler Kern
  for (const [r0, c0] of [
    [0, 0],
    [0, 14],
    [14, 0],
  ] as const)
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 7; c++) {
        const ring = Math.min(r, c, 6 - r, 6 - c);
        dark[at(r0 + r, c0 + c)] = ring !== 1;
      }
  // Takt: abwechselnd dunkel und hell
  for (let i = 8; i < 13; i++) dark[at(6, i)] = dark[at(i, 6)] = i % 2 === 0;
  // Formatangabe, zweimal; dazu ein immer dunkles Feld
  const f = formatBits(level, 0);
  for (let i = 0; i < 15; i++) {
    const on = ((f >> i) & 1) === 1;
    dark[at(i < 6 ? i : i < 8 ? i + 1 : SIZE - 15 + i, 8)] = on;
    dark[at(8, i < 8 ? SIZE - 1 - i : i < 9 ? 15 - i : 14 - i)] = on;
  }
  dark[at(SIZE - 8, 8)] = true;
  // Daten im Zickzack von rechts unten, je zwei Spalten breit
  const words = codewords(text, level);
  let k = 0;
  let up = true;
  for (let right = SIZE - 1; right > 0; right -= 2) {
    if (right === 6) right--;
    for (let i = 0; i < SIZE; i++) {
      const r = up ? SIZE - 1 - i : i;
      for (const c of [right, right - 1]) {
        if (isFixed(r, c)) continue;
        const w = k >> 3;
        const bit = ((words[w]! >> (7 - (k & 7))) & 1) === 1;
        // Maske 0: jedes zweite Feld wird umgekehrt
        dark[at(r, c)] = bit !== ((r + c) % 2 === 0);
        word[at(r, c)] = w;
        k++;
      }
    }
    up = !up;
  }
  return { dark, word, level };
}
export function areaOf(code: QrCode, i: number): Area {
  const w = code.word[i]!;
  if (w >= 0) return w < DATA_WORDS[code.level] ? 'data' : 'repair';
  return inFinder(Math.floor(i / SIZE), i % SIZE) ? 'finder' : 'fixed';
}

/* ---------------- Flecken ---------------- */
export const PATCH = 3;
export const PATCHES = SIZE / PATCH;
/** Felder unter dem Fleck `n` (3 × 3 Felder, 7 × 7 Plätze). */
export function patchCells(n: number): number[] {
  const r0 = Math.floor(n / PATCHES) * PATCH;
  const c0 = (n % PATCHES) * PATCH;
  return Array.from({ length: PATCH * PATCH }, (_, i) => (r0 + Math.floor(i / PATCH)) * SIZE + c0 + (i % PATCH));
}
/** Flecken im Link: für jeden Platz ein Zeichen (A–Z, a–w). */
const KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvw';
export const readPatches = (raw: string): number[] => [...new Set([...raw].map((c) => KEYS.indexOf(c)).filter((n) => n >= 0))].sort((a, b) => a - b);
export const writePatches = (list: readonly number[]): string => list.map((n) => KEYS[n]).join('');
export interface Damage {
  /** Nummern der falschen Codewörter. */
  words: number[];
  /** Ein Suchmuster ist verändert. */
  finder: boolean;
  limit: number;
  readable: boolean;
}
/** Ein Fleck macht Felder dunkel; nur vorher helle Felder sind danach falsch. */
export function damage(code: QrCode, patches: readonly number[]): Damage {
  const words = new Set<number>();
  let finder = false;
  for (const i of patches.flatMap(patchCells)) {
    if (code.dark[i]) continue;
    if (code.word[i]! >= 0) words.add(code.word[i]!);
    else if (areaOf(code, i) === 'finder') finder = true;
  }
  const limit = REPAIR[code.level];
  return { words: [...words].sort((a, b) => a - b), finder, limit, readable: !finder && words.size <= limit };
}
