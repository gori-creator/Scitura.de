/**
 * Rechenmodell: Pixelbilder erzeugen, Nachrichten in den letzten Bits der
 * Farbwerte verstecken und auslesen, Bitebenen, Caesar für den Vergleich.
 */
import { seededRandom } from '../../../sim-core';

export const IMG_W = 48;
export const IMG_H = 32;
export const PIXELS = IMG_W * IMG_H;
/** Zahl der Farbwerte: je Pixel Rot, Grün, Blau. */
export const VALUES = PIXELS * 3;
/** Höchstens so viele der letzten Bits werden je Farbwert ersetzt. */
export const MAX_K = 6;
export const MAX_TEXT = 40;

/** Farbwerte hintereinander: R, G, B des ersten Pixels, dann des zweiten … */
export type Pixels = readonly number[];
export type ImageId = 'strand' | 'wiese' | 'himmel';
export const IMAGE_IDS: readonly ImageId[] = ['strand', 'wiese', 'himmel'];

type Rgb = readonly [number, number, number];
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [0, 1, 2].map((i) => a[i]! + (b[i]! - a[i]!) * t) as unknown as Rgb;
const near = (x: number, y: number, cx: number, cy: number, r: number): boolean => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;

/** Farbe des Bilds ohne Rauschen. */
function colorAt(id: ImageId, x: number, y: number): Rgb {
  if (id === 'himmel') return mix([84, 148, 222], [196, 222, 244], y / (IMG_H - 1));
  if (id === 'strand') {
    if (near(x, y, 35, 9, 5)) return [252, 214, 96];
    if (y < 16) return mix([248, 150, 96], [252, 206, 150], y / 16);
    if (y < 24) return (x + y * 3) % 11 < 3 && y % 2 ? [120, 170, 196] : mix([58, 120, 164], [70, 150, 178], (y - 16) / 8);
    if (near(x, y * 1.7, 12, 46, 5)) return [206, 74, 66];
    return [226, 196, 140];
  }
  // Wiese: Himmel, Berg, Gras, Blumen, Baum
  if (near(x, y, 37, 12, 7)) return [52, 120, 62];
  if (x >= 36 && x <= 38 && y >= 18 && y < 26) return [112, 78, 50];
  if (y < 18) {
    if (y > 17 - Math.max(0, 11 - Math.abs(x - 15) * 0.8)) return y < 11 ? [232, 236, 240] : [122, 130, 146];
    return mix([110, 172, 230], [190, 220, 244], y / 18);
  }
  if ((x * 7 + y * 13) % 29 === 0) return [236, 92, 120];
  if ((x * 5 + y * 11) % 31 === 0) return [246, 220, 92];
  return mix([110, 176, 78], [66, 132, 58], (y - 18) / 14);
}
/** Stärke des natürlichen Rauschens; der glatte Himmel hat keines. */
const NOISE: Record<ImageId, number> = { strand: 10, wiese: 16, himmel: 0 };
const cache = new Map<ImageId, Pixels>();
export function picture(id: ImageId): Pixels {
  const known = cache.get(id);
  if (known) return known;
  const rand = seededRandom(IMAGE_IDS.indexOf(id) * 977 + 5);
  const out: number[] = [];
  for (let y = 0; y < IMG_H; y++)
    for (let x = 0; x < IMG_W; x++)
      for (const c of colorAt(id, x, y)) {
        const n = NOISE[id] ? (rand() - 0.5) * NOISE[id] : 0;
        out.push(Math.min(255, Math.max(0, Math.round(c + n))));
      }
  cache.set(id, out);
  return out;
}

/* ---------------- Zeichen und Bits ---------------- */
/** Nur Zeichen mit einem Code von 32 bis 255 passen in acht Bits; andere werden zu „?“. */
export function cleanText(raw: unknown): string {
  return [...(typeof raw === 'string' ? raw : '')]
    .map((c) => {
      const code = c.codePointAt(0)!;
      return code >= 32 && code <= 255 ? c : '?';
    })
    .join('')
    .slice(0, MAX_TEXT);
}
/** Dualzahl mit fester Stellenzahl. */
export const bits = (n: number, places = 8): string => n.toString(2).padStart(places, '0');
export const charBits = (c: string): string => bits(c.charCodeAt(0) & 255);
/** Alle Bits der Nachricht mit dem Endezeichen aus acht Nullen. */
export const messageBits = (s: string): string => [...s].map(charBits).join('') + '00000000';
/** Zeichen einschließlich Endezeichen, die mit k Bits je Farbwert passen. */
export const capacity = (values: number, k: number): number => Math.floor((values * k) / 8);
/** Pixel, die eine Nachricht aus n Zeichen (ohne Endezeichen) mit k Bits braucht. */
export const pixelsFor = (n: number, k: number): number => Math.ceil(((n + 1) * 8) / (3 * k));
/** Ersetzt die letzten Bits eines Farbwerts durch `low`. */
export function setLow(value: number, low: string): number {
  const k = low.length;
  return k ? value - (value % 2 ** k) + parseInt(low, 2) : value;
}
/** Versteckt Bits der Reihe nach; am Ende bleiben fehlende Bits des letzten Werts unverändert. */
export function embed(pixels: Pixels, message: string, k: number): number[] {
  const out = [...pixels];
  for (let i = 0; i * k < message.length && i < out.length; i++) {
    const part = message.slice(i * k, i * k + k);
    out[i] = setLow(out[i]!, part + bits(out[i]!).slice(8 - k + part.length));
  }
  return out;
}
/** Die letzten k Bits aller Farbwerte hintereinander. */
export const lowBits = (pixels: Pixels, k: number, count = pixels.length): string =>
  pixels
    .slice(0, count)
    .map((p) => bits(p).slice(8 - k))
    .join('');
/** Liest Zeichen bis zum Endezeichen; `null`, wenn keins kommt. */
export function decode(stream: string): string | null {
  let out = '';
  for (let i = 0; i + 8 <= stream.length; i += 8) {
    const code = parseInt(stream.slice(i, i + 8), 2);
    if (code === 0) return out;
    out += String.fromCharCode(code);
  }
  return null;
}
export const extract = (pixels: Pixels, k: number): string | null => decode(lowBits(pixels, k));

export interface Diff {
  /** Farbwerte, die Bits tragen; davon geändert; größte Änderung. */
  used: number;
  changed: number;
  max: number;
}
export function difference(a: Pixels, b: Pixels, used: number): Diff {
  let changed = 0;
  let max = 0;
  for (let i = 0; i < used; i++) {
    const d = Math.abs(a[i]! - b[i]!);
    if (d) changed++;
    max = Math.max(max, d);
  }
  return { used, changed, max };
}

/* ---------------- Bitebenen ---------------- */
/** Bit Nr. `plane` (1 = letztes, 8 = erstes) des Grünwerts je Pixel. */
export const bitPlane = (pixels: Pixels, plane: number): number[] => Array.from({ length: pixels.length / 3 }, (_, i) => Math.floor(pixels[i * 3 + 1]! / 2 ** (plane - 1)) % 2);
/** Nachbarn (rechts und unten) mit gleichem Bit, in den ersten `rows` Zeilen: 1 = glatt, um 0,5 = Rauschen. */
export function smoothness(plane: readonly number[], rows = IMG_H): number {
  let same = 0;
  let all = 0;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < IMG_W; x++) {
      const at = plane[y * IMG_W + x];
      if (x + 1 < IMG_W) {
        all++;
        if (plane[y * IMG_W + x + 1] === at) same++;
      }
      if (y + 1 < rows) {
        all++;
        if (plane[(y + 1) * IMG_W + x] === at) same++;
      }
    }
  return all ? same / all : 1;
}

/* ---------------- Vergleich ---------------- */
/** Vereinfachtes neues Komprimieren: alle Farbwerte auf Vielfache von 4 runden. */
export const compress = (pixels: Pixels): number[] => pixels.map((p) => Math.min(252, Math.round(p / 4) * 4));
/** Caesar um `shift`; andere Zeichen bleiben. */
export function caesar(s: string, shift: number): string {
  return s.replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + shift + 26) % 26) + 65));
}
export type Way = 'offen' | 'krypt' | 'steg' | 'beides';
export const WAYS: readonly Way[] = ['offen', 'krypt', 'steg', 'beides'];
export type Event = 'blick' | 'sucht' | 'komprimiert';
export const EVENTS: readonly Event[] = ['blick', 'sucht', 'komprimiert'];
export const SHIFT = 3;
export interface Outcome {
  /** Was eine fremde Person in der Hand hat (`null`: ihr fällt nichts auf). */
  seen: string | null;
  /** Fällt auf, dass es ein Geheimnis gibt? Ist es lesbar? */
  noticed: boolean;
  readable: boolean;
  /** Was die Empfängerin oder der Empfänger am Ende liest (`null`: nichts Brauchbares). */
  received: string | null;
}
/** Rechnet den Weg einer Nachricht wirklich durch: verschlüsseln, verstecken, stören, lesen. */
export function outcome(message: string, way: Way, event: Event, cover: Pixels): Outcome {
  const secret = way === 'krypt' || way === 'beides';
  const hidden = way === 'steg' || way === 'beides';
  const sent = secret ? caesar(message, SHIFT) : message;
  let found: string | null = sent;
  if (hidden) {
    const img = embed(cover, messageBits(sent), 1);
    found = extract(event === 'komprimiert' ? compress(img) : img, 1);
    if (found !== sent) found = null;
  }
  const seen = hidden && event !== 'sucht' ? null : found;
  return { seen, noticed: seen !== null, readable: seen === message, received: found === null ? null : secret ? caesar(found, -SHIFT) : found };
}

/* ---------------- Botschaft im Text ---------------- */
/** n-ter Buchstabe jeder Zeile (nur Buchstaben zählen); 5 steht für den letzten. */
export const LAST = 5;
export function letterAt(line: string, n: number): { char: string; index: number } | null {
  const at = [...line].map((c, i) => ({ char: c, index: i })).filter((q) => /[A-Za-zÄÖÜäöüß]/.test(q.char));
  return (n >= LAST ? at[at.length - 1] : at[n - 1]) ?? null;
}
export const readLines = (lines: readonly string[], n: number): string => lines.map((l) => (letterAt(l, n)?.char ?? '?').toUpperCase()).join('');
