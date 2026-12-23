/** Zeichen und Bytes: ASCII, Latin-1, UTF-8, UTF-16 und UTF-32. Rein rechnerisch, ohne Anzeige. */
export type Encoding = 'ascii' | 'latin1' | 'utf8' | 'utf16' | 'utf32';
/** Ersatzzeichen für Bytes, die nicht passen. */
export const REPLACEMENT = 0xfffd;
/** Text in Codepunkte zerlegen (ein Emoji aus einem Codepunkt zählt einmal). */
export const points = (s: string): number[] => Array.from(s, (c) => c.codePointAt(0)!);
export const charOf = (cp: number): string => String.fromCodePoint(cp);
/** `n` als Bits, mindestens `width` Stellen. */
export const bits = (n: number, width = 8): string => n.toString(2).padStart(width, '0');
export const hex = (n: number, width = 2): string => n.toString(16).toUpperCase().padStart(width, '0');
/** Schreibweise `U+00E4`. */
export const unicodeName = (cp: number): string => `U+${hex(cp, 4)}`;

/** Bytes eines Codepunkts in UTF-8. */
export function utf8(cp: number): number[] {
  if (cp < 0x80) return [cp];
  const tail = (shift: number) => 0x80 | ((cp >> shift) & 0x3f);
  if (cp < 0x800) return [0xc0 | (cp >> 6), tail(0)];
  if (cp < 0x10000) return [0xe0 | (cp >> 12), tail(6), tail(0)];
  return [0xf0 | (cp >> 18), tail(12), tail(6), tail(0)];
}
/** Bytes in UTF-16, höherwertiges Byte zuerst; über U+FFFF als Ersatzpaar. */
export function utf16(cp: number): number[] {
  const two = (u: number) => [u >> 8, u & 0xff];
  if (cp < 0x10000) return two(cp);
  const x = cp - 0x10000;
  return [...two(0xd800 | (x >> 10)), ...two(0xdc00 | (x & 0x3ff))];
}
/** Bytes eines Zeichens; `null`, wenn die Tabelle es nicht kennt. */
export function encodePoint(cp: number, enc: Encoding): number[] | null {
  if (enc === 'ascii') return cp < 128 ? [cp] : null;
  if (enc === 'latin1') return cp < 256 ? [cp] : null;
  if (enc === 'utf8') return utf8(cp);
  if (enc === 'utf16') return utf16(cp);
  return [0, cp >> 16, (cp >> 8) & 0xff, cp & 0xff];
}
/** Bytes je Zeichen; Unbekanntes wird zum Fragezeichen. */
export const encodeText = (s: string, enc: Encoding): number[][] => points(s).map((cp) => encodePoint(cp, enc) ?? [63]);

export interface Piece {
  cp: number;
  /** Erstes Byte und Anzahl der Bytes. */
  from: number;
  length: number;
}
/** Bytes als UTF-8 lesen; Fehler ergeben je Bruchstück ein Ersatzzeichen (wie im Browser). */
export function readUtf8(bytes: readonly number[]): Piece[] {
  const out: Piece[] = [];
  let i = 0;
  while (i < bytes.length) {
    const b = bytes[i]!;
    const from = i++;
    if (b < 0x80) {
      out.push({ cp: b, from, length: 1 });
      continue;
    }
    const more = b >= 0xc2 && b <= 0xdf ? 1 : b >= 0xe0 && b <= 0xef ? 2 : b >= 0xf0 && b <= 0xf4 ? 3 : 0;
    let cp = more === 1 ? b & 0x1f : more === 2 ? b & 0x0f : b & 0x07;
    // Zu lange Formen, Ersatzpaare und Werte über U+10FFFF scheitern schon am zweiten Byte
    let low = b === 0xe0 ? 0xa0 : b === 0xf0 ? 0x90 : 0x80;
    let high = b === 0xed ? 0x9f : b === 0xf4 ? 0x8f : 0xbf;
    let got = 0;
    while (got < more && i < bytes.length && bytes[i]! >= low && bytes[i]! <= high) {
      cp = (cp << 6) | (bytes[i++]! & 0x3f);
      got++;
      low = 0x80;
      high = 0xbf;
    }
    out.push({ cp: more > 0 && got === more ? cp : REPLACEMENT, from, length: i - from });
  }
  return out;
}
export const readBytes = (bytes: readonly number[], enc: 'latin1' | 'utf8'): Piece[] => (enc === 'utf8' ? readUtf8(bytes) : bytes.map((b, i) => ({ cp: b, from: i, length: 1 })));

/** Ein UTF-8-Byte in Kennung und Nutzbits teilen. */
export function splitByte(b: number, index: number, count: number): { mark: string; data: string } {
  const s = bits(b);
  const n = count === 1 ? 1 : index === 0 ? count + 1 : 2;
  return { mark: s.slice(0, n), data: s.slice(n) };
}
/** Größter Codepunkt mit 1, 2, 3 und 4 Byte in UTF-8. */
export const UTF8_LIMITS = [0x7f, 0x7ff, 0xffff, 0x10ffff] as const;
export const utf8Length = (cp: number): number => UTF8_LIMITS.findIndex((m) => cp <= m) + 1;
/** Gesamtzahl der Bytes; `null`, wenn ein Zeichen fehlt. */
export function sizeOf(s: string, enc: Encoding): number | null {
  let n = 0;
  for (const cp of points(s)) {
    const b = encodePoint(cp, enc);
    if (!b) return null;
    n += b.length;
  }
  return n;
}

const CONTROL = 'NUL SOH STX ETX EOT ENQ ACK BEL BS TAB LF VT FF CR SO SI DLE DC1 DC2 DC3 DC4 NAK SYN ETB CAN EM SUB ESC FS GS RS US'.split(' ');
/**
 * Steuerzeichen stehen im Textfeld und im Link als Bildzeichen (U+2400 ff.),
 * weil der Kern echte Steuerzeichen aus Texten entfernt.
 */
export const toField = (cp: number): number => (cp < 32 ? 0x2400 + cp : cp === 127 ? 0x2421 : cp);
export const fromField = (cp: number): number => (cp >= 0x2400 && cp < 0x2420 ? cp - 0x2400 : cp === 0x2421 ? 127 : cp);
/** Sichtbare Form: Leerzeichen als `␣`, Steuerzeichen als Kürzel oder `□`. */
export function visible(cp: number): string {
  if (cp === 32 || cp === 160) return '␣';
  if (cp < 32) return CONTROL[cp]!;
  if (cp === 127) return 'DEL';
  if (cp < 160 && cp > 127) return '□';
  // Verbinder und Auswahlzeichen haben keine eigene Form
  if (cp === 0x200d) return 'ZWJ';
  if (cp === 0xfe0f) return 'VS';
  // Akzente zum Kombinieren brauchen einen Träger
  if (cp >= 0x300 && cp < 0x370) return `◌${charOf(cp)}`;
  return charOf(cp);
}
export type Kind = 'control' | 'space' | 'digit' | 'upper' | 'lower' | 'sign';
export function kindOf(cp: number): Kind {
  if (cp < 32 || cp === 127) return 'control';
  if (cp === 32) return 'space';
  const c = charOf(cp);
  if (/[0-9]/.test(c)) return 'digit';
  if (/[A-Z]/.test(c)) return 'upper';
  return /[a-z]/.test(c) ? 'lower' : 'sign';
}
/** Zeichen an Stelle `at` ersetzen. */
export const replaceAt = (s: string, at: number, cp: number): string =>
  Array.from(s)
    .map((c, i) => (i === at ? charOf(cp) : c))
    .join('');
