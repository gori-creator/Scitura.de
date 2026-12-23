/**
 * Rechenlogik zu „XOR und One-Time-Pad“ (ohne Zeichnen). Zeichen sind
 * ASCII-Bytes, Schlüssel stammen aus `seededRandom` und sind damit
 * reproduzierbarer **Lern-Zufall** – für echte Geheimnisse ungeeignet.
 */
import { seededRandom } from '../../../sim-core';

export type Lang = 'de' | 'en';
export type Txt = { de: string; en: string };
export const txt = (de: string, en: string): Txt => ({ de, en });

/* ------------------------------------------------------------------ */
/* Bytes und Bits                                                      */
/* ------------------------------------------------------------------ */

/** XOR zweier Bits. */
export const xorBit = (a: number, b: number): number => (a !== b ? 1 : 0);

/** Byteweise XOR; das zweite Feld muss mindestens so lang sein. */
export function xorBytes(a: readonly number[], b: readonly number[]): number[] {
  return a.map((x, i) => (x ^ (b[i] ?? 0)) & 255);
}

/** 8 Bit, höchstwertiges links. */
export function byteBits(n: number): number[] {
  return Array.from({ length: 8 }, (_, i) => (n >> (7 - i)) & 1);
}

export const bitsToByte = (bits: readonly number[]): number => bits.reduce((s, b) => s * 2 + (b ? 1 : 0), 0);

/** „0100 0001“ */
export const bitText = (n: number): string => {
  const s = byteBits(n).join('');
  return `${s.slice(0, 4)} ${s.slice(4)}`;
};

export const hex = (n: number): string => n.toString(16).toUpperCase().padStart(2, '0');

/** Liest 8 Bit aus einem Link (Leerzeichen erlaubt); Ungültiges ergibt `fallback`. */
export function parseByte(input: string, fallback: number): number {
  const s = String(input).replace(/\s/g, '');
  return /^[01]{1,8}$/.test(s) ? parseInt(s, 2) : fallback;
}

/** Ein Zeichen für die Anzeige; Steuerzeichen und Werte ab 127 als Punkt. */
export const printable = (n: number): boolean => n >= 32 && n <= 126;
export const charOf = (n: number): string => (n === 32 ? '␣' : printable(n) ? String.fromCharCode(n) : '·');

const UMLAUTS: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', Ä: 'Ae', Ö: 'Oe', Ü: 'Ue', ß: 'ss', '–': '-', '—': '-', '„': '"', '“': '"', '”': '"', '’': "'", '€': 'EUR' };

/** Macht aus einer Eingabe druckbare ASCII-Zeichen (Umlaute ersetzt) mit höchstens `max` Zeichen. */
export function toAscii(input: string, max: number): string {
  let out = '';
  for (const c of String(input)) {
    const r = UMLAUTS[c] ?? c;
    for (const d of r) {
      const n = d.charCodeAt(0);
      if (printable(n)) out += d;
    }
    if (out.length >= max) break;
  }
  return out.slice(0, max);
}

export const bytesOf = (s: string): number[] => Array.from(s, (c) => c.charCodeAt(0) & 255);
export const textOf = (bytes: readonly number[]): string => bytes.map((n) => charOf(n)).join('');

/* ------------------------------------------------------------------ */
/* Schlüssel                                                           */
/* ------------------------------------------------------------------ */

export const clampSeed = (s: number): number => Math.min(999, Math.max(1, Math.round(Number.isFinite(s) ? s : 1)));

/** `n` Schlüsselbytes zum Startwert `seed` (Lern-Zufall). */
export function keyBytes(n: number, seed: number, stream = 0): number[] {
  const rand = seededRandom(clampSeed(seed) * 7919 + stream * 104_729 + 17);
  rand();
  rand();
  return Array.from({ length: n }, () => Math.floor(rand() * 256));
}

/** Schlüssel, der aus `cipher` den Klartext `plain` macht. */
export const keyFor = (cipher: readonly number[], plain: readonly number[]): number[] => xorBytes(plain, cipher);

/** Kippt Bit `index` (1 = linkes Bit des ersten Zeichens, 0 = keines). */
export function flipBit(bytes: readonly number[], index: number): number[] {
  const out = [...bytes];
  const i = Math.round(index) - 1;
  if (!(i >= 0 && i < out.length * 8)) return out;
  out[Math.floor(i / 8)]! ^= 1 << (7 - (i % 8));
  return out;
}

export interface Padded {
  text: string;
  plain: number[];
  key: number[];
  cipher: number[];
  /** Geheimtext, wie er ankommt (ggf. mit gekipptem Bit). */
  received: number[];
  /** Vom Empfänger entschlüsselt. */
  decrypted: number[];
  /** Gekipptes Bit 1 … 8n oder 0. */
  flipped: number;
}

export function pad(text: string, seed: number, flip = 0): Padded {
  const plain = bytesOf(text);
  const key = keyBytes(plain.length, seed);
  const cipher = xorBytes(plain, key);
  const flipped = flip >= 1 && flip <= plain.length * 8 ? Math.round(flip) : 0;
  const received = flipBit(cipher, flipped);
  return { text, plain, key, cipher, received, decrypted: xorBytes(received, key), flipped };
}

/* ------------------------------------------------------------------ */
/* „Jede Nachricht passt“                                              */
/* ------------------------------------------------------------------ */

/** Alle Beispielnachrichten haben genau diese Länge. */
export const CAND_LENGTH = 10;

export const CANDIDATES: Record<Lang, readonly string[]> = {
  de: ['KOMM HEUTE', 'KOMM NICHT', 'BLEIB WEG!', 'ALLES GUT!', 'PIZZA UM 8', 'NEIN DANKE'],
  en: ['COME TODAY', 'DO NOT GO!', 'STAY AWAY!', 'ALL IS OK!', 'PIZZA AT 8', 'NO THANKS!'],
};

/** Geheimtext zur „wirklichen“ Nachricht (die erste Beispielnachricht) mit dem Schlüssel zum Startwert. */
export function secretCipher(lang: Lang, seed: number): number[] {
  return xorBytes(bytesOf(CANDIDATES[lang][0]!), keyBytes(CAND_LENGTH, seed));
}

/** Anzahl der Schlüssel (= passenden Klartexte) für n Zeichen: 2^(8n). */
export const keyCount = (n: number): bigint => 1n << BigInt(8 * n);

/** Große Zahl mit schmalen Abständen je drei Ziffern. */
export function grouped(n: bigint): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
}

/* ------------------------------------------------------------------ */
/* Bilder (Pixelraster)                                                */
/* ------------------------------------------------------------------ */

export const PIC_W = 32;
export const PIC_H = 24;

export type MotifId = 'herz' | 'haus' | 'smiley' | 'stern' | 'fisch' | 'schluessel';
export const MOTIFS: readonly MotifId[] = ['herz', 'haus', 'smiley', 'stern', 'fisch', 'schluessel'];

const inRect = (x: number, y: number, x0: number, y0: number, x1: number, y1: number) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
const ring = (dx: number, dy: number, r0: number, r1: number) => {
  const d = Math.hypot(dx, dy);
  return d >= r0 && d <= r1;
};

/** Ist Punkt (x, y) im Stern mit 5 Spitzen um (16, 13)? */
function inStar(x: number, y: number): boolean {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 12.5 : 5.2;
    return [16 + r * Math.cos(a), 13 + r * Math.sin(a)] as const;
  });
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i]!;
    const [xj, yj] = pts[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const TESTS: Record<MotifId, (x: number, y: number) => boolean> = {
  herz: (x, y) => {
    const u = (x - 16) / 11;
    const v = (11 - y) / 10;
    return (u * u + v * v - 1) ** 3 - u * u * v * v * v <= 0;
  },
  haus: (x, y) =>
    (y >= 3 && y <= 11 && Math.abs(x - 16) <= (y - 2) * 1.5) ||
    (inRect(x, y, 7, 11, 25, 22) && !inRect(x, y, 14, 15, 18, 22) && !inRect(x, y, 9, 14, 11, 17) && !inRect(x, y, 21, 14, 23, 17)),
  smiley: (x, y) =>
    ring(x - 16, y - 12, 9.6, 11.6) ||
    inRect(x, y, 11.5, 7.5, 13.5, 10.5) ||
    inRect(x, y, 18.5, 7.5, 20.5, 10.5) ||
    (ring(x - 16, y - 11, 5.2, 7) && y >= 14),
  stern: (x, y) => inStar(x, y),
  fisch: (x, y) => {
    const body = ((x - 13) / 10) ** 2 + ((y - 12) / 7) ** 2 <= 1;
    const tail = x >= 22 && x <= 29 && Math.abs(y - 12) <= (x - 21) * 1.1;
    const eye = Math.hypot(x - 8, y - 10) <= 1.4;
    return (body || tail) && !eye;
  },
  schluessel: (x, y) => ring(x - 8, y - 12, 3, 7) || inRect(x, y, 14, 11, 29, 13) || inRect(x, y, 22, 14, 24, 18) || inRect(x, y, 27, 14, 29, 17),
};

/** Flächen, die als Umriss gezeichnet werden: So bleiben zwei übereinandergelegte Motive erkennbar. */
const OUTLINED: readonly MotifId[] = ['herz', 'haus', 'stern', 'fisch'];

/** Motiv als Zeilen von oben nach unten (0 = hell, 1 = dunkel). */
export function motif(id: MotifId): number[] {
  const f = TESTS[id];
  const inside = (x: number, y: number) => x >= 0 && x < PIC_W && y >= 0 && y < PIC_H && f(x, y);
  const edge = (x: number, y: number) =>
    [
      [-2, 0],
      [2, 0],
      [0, -2],
      [0, 2],
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ].some(([dx, dy]) => !inside(x + dx!, y + dy!));
  const out: number[] = [];
  for (let y = 0; y < PIC_H; y++) for (let x = 0; x < PIC_W; x++) out.push(inside(x, y) && (!OUTLINED.includes(id) || edge(x, y)) ? 1 : 0);
  return out;
}

/** Zufallsbild: jedes Pixel mit Wahrscheinlichkeit ½ dunkel. */
export function noise(seed: number, stream: number): number[] {
  return keyBytes(PIC_W * PIC_H, seed, stream).map((b) => b & 1);
}

export const xorPixels = (a: readonly number[], b: readonly number[]): number[] => a.map((x, i) => xorBit(x, b[i] ?? 0));

export interface PicturePair {
  p1: number[];
  p2: number[];
  k1: number[];
  k2: number[];
  c1: number[];
  c2: number[];
  /** c1 ⊕ c2: bei gleichem Schlüssel gleich p1 ⊕ p2. */
  mix: number[];
}

export function pictures(m1: MotifId, m2: MotifId, seed: number, sameKey: boolean): PicturePair {
  const p1 = motif(m1);
  const p2 = motif(m2);
  const k1 = noise(seed, 1);
  const k2 = sameKey ? k1 : noise(seed, 2);
  const c1 = xorPixels(p1, k1);
  const c2 = xorPixels(p2, k2);
  return { p1, p2, k1, k2, c1, c2, mix: xorPixels(c1, c2) };
}

/** Anteil gleicher Pixel zweier Bilder. */
export const agreement = (a: readonly number[], b: readonly number[]): number => a.filter((x, i) => x === b[i]).length / a.length;

/* ------------------------------------------------------------------ */
/* Zweimal derselbe Schlüssel: Crib-Dragging                           */
/* ------------------------------------------------------------------ */

export const CRIB_TEXT_MAX = 14;

/** Die beiden Klartexte einer Übung (Großbuchstaben und Leerzeichen). */
export function cribTexts(t1: string, t2: string, lang: Lang): [string, string] {
  const clean = (s: string, fb: string) => {
    const c = toAscii(s, 40)
      .toUpperCase()
      .replace(/[^A-Z ]/g, '')
      .slice(0, CRIB_TEXT_MAX);
    return c.trim() ? c : fb;
  };
  return [clean(t1, SAMPLE_PAIR[lang][0]), clean(t2, SAMPLE_PAIR[lang][1])];
}

export const SAMPLE_PAIR: Record<Lang, readonly [string, string]> = {
  de: ['DER HUND BELLT', 'ICH KOMME BALD'],
  en: ['THE DOG BARKS', 'WE MEET AT SIX'],
};
export const SAMPLE_CRIB: Record<Lang, string> = { de: 'DER ', en: 'THE ' };

export interface Reuse {
  p1: number[];
  p2: number[];
  c1: number[];
  c2: number[];
  /** c1 ⊕ c2 = p1 ⊕ p2 über die gemeinsame Länge. */
  x: number[];
}

/** Beide Texte mit demselben Schlüssel verschlüsselt. */
export function reuse(t1: string, t2: string, seed: number): Reuse {
  const n = Math.min(t1.length, t2.length);
  const key = keyBytes(n, seed);
  const p1 = bytesOf(t1.slice(0, n));
  const p2 = bytesOf(t2.slice(0, n));
  const c1 = xorBytes(p1, key);
  const c2 = xorBytes(p2, key);
  return { p1, p2, c1, c2, x: xorBytes(c1, c2) };
}

export const cleanCrib = (s: string, lang: Lang): string => {
  const c = toAscii(s, 40)
    .toUpperCase()
    .replace(/[^A-Z ]/g, '')
    .slice(0, 8);
  return c ? c : SAMPLE_CRIB[lang];
};

/** Höchste Stelle (ab 1), an der das Wort noch ganz passt; mindestens 1. */
export const lastPos = (x: readonly number[], crib: string): number => Math.max(1, x.length - crib.length + 1);

export const clampPos = (p: number, x: readonly number[], crib: string): number => Math.min(lastPos(x, crib), Math.max(1, Math.round(Number.isFinite(p) ? p : 1)));

/** Bruchstück des anderen Textes, wenn `crib` an Stelle `pos` (ab 1) steht. */
export function cribAt(x: readonly number[], crib: string, pos: number): number[] {
  const c = bytesOf(crib);
  return c.slice(0, Math.max(0, x.length - (pos - 1))).map((b, i) => b ^ x[pos - 1 + i]!);
}

/** Sieht das Bruchstück wie Text aus (nur Großbuchstaben und Leerzeichen)? */
export const looksLikeText = (bytes: readonly number[]): boolean => bytes.length > 0 && bytes.every((n) => n === 32 || (n >= 65 && n <= 90));

/** Alle Stellen (ab 1), an denen das Wort lesbare Zeichen ergibt. */
export function readablePositions(x: readonly number[], crib: string): number[] {
  const out: number[] = [];
  for (let p = 1; p + crib.length - 1 <= x.length; p++) if (looksLikeText(cribAt(x, crib, p))) out.push(p);
  return out;
}
