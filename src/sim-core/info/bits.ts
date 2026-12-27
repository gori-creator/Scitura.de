/**
 * Bits und Zahlen: Umrechnen zwischen Stellenwertsystemen mit Rechenweg,
 * Schreibweise nach docs/agenten/QUALITAET-INFORMATIK.md und Bit-Lampen.
 *
 * Schreibweise:
 * - Vierergruppen, höchstwertiges Bit links, führende Nullen bei fester Breite
 *   („0010 1101“); keine Tausendertrennzeichen in Bit- und Hex-Folgen.
 * - Basis als tiefgestellte Zahl („1011₂“, „2F₁₆“, „45₁₀“); `0b`/`0x` nur in
 *   Code-Ansichten. Hex-Ziffern groß.
 *
 * Gerechnet wird mit ganzen Zahlen bis 2^53 − 1 (Number.MAX_SAFE_INTEGER).
 */
import type { Theme } from '../theme';
import { roundRect, withAlpha, textOn } from '../draw';
import { MINUS } from '../format';
import { MONO_FONT } from './style';

export const DIGITS = '0123456789ABCDEF';
export const MIN_BASE = 2;
export const MAX_BASE = 16;

function checkBase(base: number): void {
  if (!Number.isInteger(base) || base < MIN_BASE || base > MAX_BASE) throw new RangeError(`Basis ${base} nicht zwischen 2 und 16`);
}

function checkValue(n: number): void {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError(`${n} ist keine natürliche Zahl im sicheren Bereich`);
}

/** Wert einer Ziffer (0–15) oder −1, wenn das Zeichen keine Ziffer ist. */
export function digitValue(ch: string): number {
  return DIGITS.indexOf(ch.toUpperCase());
}

/** Natürliche Zahl `n` in Basis `base` (ohne Gruppen, Hex-Ziffern groß). */
export function toBase(n: number, base: number): string {
  checkBase(base);
  checkValue(n);
  if (n === 0) return '0';
  let out = '';
  let rest = n;
  while (rest > 0) {
    out = DIGITS[rest % base]! + out;
    rest = Math.floor(rest / base);
  }
  return out;
}

/**
 * Liest eine Ziffernfolge in Basis `base`. Leerzeichen, `_` und ein
 * passendes Präfix (`0b`, `0o`, `0x`) werden übergangen. Gibt `null` zurück,
 * wenn ein Zeichen keine gültige Ziffer ist oder die Zahl zu groß wird.
 */
export function fromBase(input: string, base: number): number | null {
  checkBase(base);
  let s = input.replace(/[\s_]/g, '');
  const prefix = s.slice(0, 2).toLowerCase();
  if ((base === 2 && prefix === '0b') || (base === 8 && prefix === '0o') || (base === 16 && prefix === '0x')) s = s.slice(2);
  if (s === '') return null;
  let value = 0;
  for (const ch of s) {
    const d = digitValue(ch);
    if (d < 0 || d >= base) return null;
    value = value * base + d;
    if (!Number.isSafeInteger(value)) return null;
  }
  return value;
}

/** Ein Schritt im Restverfahren: dividend : base = quotient Rest remainder. */
export interface DivisionStep {
  dividend: number;
  base: number;
  quotient: number;
  remainder: number;
  /** Ziffer des Rests („0“–„F“). */
  digit: string;
}

/**
 * Restverfahren (fortgesetzte Division): von oben nach unten gerechnet,
 * die Reste von unten nach oben gelesen ergeben die Ziffern.
 * Für 0 gibt es genau einen Schritt (0 : b = 0 Rest 0).
 */
export function divisionSteps(n: number, base: number): DivisionStep[] {
  checkBase(base);
  checkValue(n);
  const steps: DivisionStep[] = [];
  let rest = n;
  do {
    const quotient = Math.floor(rest / base);
    const remainder = rest % base;
    steps.push({ dividend: rest, base, quotient, remainder, digit: DIGITS[remainder]! });
    rest = quotient;
  } while (rest > 0);
  return steps;
}

/** Ziffern aus dem Restverfahren: Reste von unten nach oben gelesen. */
export function digitsFromDivision(steps: readonly DivisionStep[]): string {
  return steps
    .map((s) => s.digit)
    .reverse()
    .join('');
}

/** Ein Schritt im Horner-Schema: before · base + digit = after. */
export interface HornerStep {
  before: number;
  base: number;
  digit: string;
  digitValue: number;
  after: number;
}

/**
 * Horner-Schema: Ziffern von links nach rechts, Zwischenwert mal Basis plus
 * nächste Ziffer. Gibt `null` zurück bei ungültigen Ziffern.
 */
export function hornerSteps(digits: string, base: number): HornerStep[] | null {
  checkBase(base);
  const s = digits.replace(/[\s_]/g, '');
  if (s === '') return null;
  const steps: HornerStep[] = [];
  let acc = 0;
  for (const ch of s) {
    const d = digitValue(ch);
    if (d < 0 || d >= base) return null;
    const after = acc * base + d;
    if (!Number.isSafeInteger(after)) return null;
    steps.push({ before: acc, base, digit: ch.toUpperCase(), digitValue: d, after });
    acc = after;
  }
  return steps;
}

/** Ein Summand der Stellenwert-Summe: digit · base^power = value. */
export interface PlaceTerm {
  digit: string;
  digitValue: number;
  power: number;
  placeValue: number;
  value: number;
}

/** Stellenwerte einer Ziffernfolge, höchste Stelle zuerst. */
export function placeTerms(digits: string, base: number): PlaceTerm[] | null {
  checkBase(base);
  const s = digits.replace(/[\s_]/g, '');
  if (s === '') return null;
  const terms: PlaceTerm[] = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    const d = digitValue(ch);
    if (d < 0 || d >= base) return null;
    const power = s.length - 1 - i;
    const placeValue = base ** power;
    terms.push({ digit: ch.toUpperCase(), digitValue: d, power, placeValue, value: d * placeValue });
  }
  return terms;
}

/** Füllt links mit Nullen auf `width` Stellen auf (kürzt nie). */
export function padDigits(digits: string, width: number): string {
  return digits.length >= width ? digits : '0'.repeat(width - digits.length) + digits;
}

/** Teilt eine Ziffernfolge von rechts in Gruppen („101101“ → „10 1101“). */
export function groupDigits(digits: string, size = 4, sep = ' '): string {
  if (size <= 0 || digits.length <= size) return digits;
  const parts: string[] = [];
  for (let end = digits.length; end > 0; end -= size) parts.unshift(digits.slice(Math.max(0, end - size), end));
  return parts.join(sep);
}

/**
 * Binärdarstellung in Vierergruppen. Mit `width` werden führende Nullen
 * ergänzt (`formatBits(45, 8)` → „0010 1101“).
 */
export function formatBits(n: number, width = 0, group = 4): string {
  return groupDigits(padDigits(toBase(n, 2), width), group);
}

/** Hexadezimal, Ziffern groß, optional mit fester Breite. */
export function formatHex(n: number, width = 0): string {
  return padDigits(toBase(n, 16), width);
}

const SUBSCRIPT = '₀₁₂₃₄₅₆₇₈₉';

/** Zahl als tiefgestellte Ziffern („16“ → „₁₆“). */
export function subscriptNumber(n: number): string {
  return String(n)
    .split('')
    .map((c) => SUBSCRIPT[Number(c)] ?? c)
    .join('');
}

/** Ziffern mit tiefgestellter Basis („1011“, 2 → „1011₂“). */
export function withBase(digits: string, base: number): string {
  return `${digits}${subscriptNumber(base)}`;
}

/** Schreibweise in Code-Ansichten: `0b1011`, `0x2F`, `0o17`, sonst Dezimal. */
export function codeLiteral(n: number, base: number): string {
  if (base === 2) return `0b${toBase(n, 2)}`;
  if (base === 8) return `0o${toBase(n, 8)}`;
  if (base === 16) return `0x${toBase(n, 16)}`;
  return toBase(n, 10);
}

/** Einzelne Bits, höchstwertiges zuerst, mit fester Breite. */
export function bitsOf(n: number, width: number): number[] {
  return padDigits(toBase(n, 2), width)
    .slice(-width)
    .split('')
    .map((c) => (c === '1' ? 1 : 0));
}

/** Zahl aus Bits (höchstwertiges zuerst). */
export function valueOfBits(bits: readonly number[]): number {
  return bits.reduce((acc, b) => acc * 2 + (b ? 1 : 0), 0);
}

/** Nibbles (Vierergruppen) einer Zahl mit fester Bitbreite, höchstes zuerst. */
export function nibbles(n: number, width: number): { bits: string; value: number; hex: string }[] {
  const w = Math.ceil(width / 4) * 4;
  const s = padDigits(toBase(n, 2), w);
  const out: { bits: string; value: number; hex: string }[] = [];
  for (let i = 0; i < s.length; i += 4) {
    const bits = s.slice(i, i + 4);
    const value = parseInt(bits, 2);
    out.push({ bits, value, hex: DIGITS[value]! });
  }
  return out;
}

/** Wertebereich im Zweierkomplement mit `bits` Bits (8 → −128..127). */
export function twosRange(bits: number): { min: number; max: number } {
  return { min: -(2 ** (bits - 1)), max: 2 ** (bits - 1) - 1 };
}

/** Wertebereich ohne Vorzeichen (8 → 0..255). */
export function unsignedRange(bits: number): { min: number; max: number } {
  return { min: 0, max: 2 ** bits - 1 };
}

/**
 * Bitmuster einer ganzen Zahl im Zweierkomplement. Liegt die Zahl außerhalb
 * des Bereichs, wird modulo 2^bits gerechnet und `overflow` gesetzt.
 */
export function toTwos(value: number, bits: number): { pattern: number; overflow: boolean } {
  const { min, max } = twosRange(bits);
  const mod = 2 ** bits;
  const pattern = ((value % mod) + mod) % mod;
  return { pattern, overflow: value < min || value > max };
}

/** Liest ein Bitmuster als Zahl im Zweierkomplement. */
export function fromTwos(pattern: number, bits: number): number {
  const mod = 2 ** bits;
  const p = ((pattern % mod) + mod) % mod;
  return p >= mod / 2 ? p - mod : p;
}

export interface AddResult {
  /** Ergebnis-Bitmuster (abgeschnitten auf `bits`). */
  pattern: number;
  /** Übertrag aus dem höchsten Bit (ohne Vorzeichen: Überlauf). */
  carry: boolean;
  /** Überlauf im Zweierkomplement (Vorzeichen falsch). */
  overflow: boolean;
  /** Überträge je Stelle, niedrigste zuerst (für den Rechenweg). */
  carries: number[];
}

/** Schriftliche Addition zweier Bitmuster mit fester Breite. */
export function addBits(a: number, b: number, bits: number): AddResult {
  const mod = 2 ** bits;
  const x = ((a % mod) + mod) % mod;
  const y = ((b % mod) + mod) % mod;
  const carries: number[] = [];
  let carry = 0;
  let pattern = 0;
  for (let i = 0; i < bits; i++) {
    const bx = Math.floor(x / 2 ** i) % 2;
    const by = Math.floor(y / 2 ** i) % 2;
    const s = bx + by + carry;
    pattern += (s % 2) * 2 ** i;
    carry = s >= 2 ? 1 : 0;
    carries.push(carry);
  }
  const sx = fromTwos(x, bits);
  const sy = fromTwos(y, bits);
  const overflow = toTwos(sx + sy, bits).overflow;
  return { pattern, carry: carry === 1, overflow, carries };
}

/** Ganze Zahl mit echtem Minuszeichen (für Zweierkomplement-Anzeigen). */
export function signedText(n: number): string {
  return n < 0 ? `${MINUS}${-n}` : String(n);
}

/** Einheiten für Datenmengen: kB = 1000 B, KiB = 1024 B. */
export const BYTE_UNITS = {
  decimal: ['B', 'kB', 'MB', 'GB', 'TB'],
  binary: ['B', 'KiB', 'MiB', 'GiB', 'TiB'],
} as const;

/** Rechnet Bytes in die größte passende Einheit um. */
export function scaleBytes(bytes: number, system: 'decimal' | 'binary'): { value: number; unit: string } {
  const step = system === 'decimal' ? 1000 : 1024;
  const units = BYTE_UNITS[system];
  let value = bytes;
  let i = 0;
  while (Math.abs(value) >= step && i < units.length - 1) {
    value /= step;
    i++;
  }
  return { value, unit: units[i]! };
}

// ---------------------------------------------------------------------------
// Bit-Lampen
// ---------------------------------------------------------------------------

export interface LampRect {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Mittelpunkt und Radius der Lampe. */
  cx: number;
  cy: number;
  r: number;
}

/**
 * Lage von `count` Lampen in einem Rechteck (rein, für Treffer beim Tippen).
 * Nach je vier Lampen ein etwas größerer Abstand (Nibble-Grenze).
 */
export function bitLampLayout(x: number, y: number, w: number, h: number, count: number, nibbleGap = true): LampRect[] {
  if (count <= 0) return [];
  const groups = nibbleGap ? Math.ceil(count / 4) - 1 : 0;
  const gap = Math.min(10, w / count / 6);
  const groupGap = gap * 2;
  const cell = (w - gap * (count - 1) - groupGap * groups) / count;
  const out: LampRect[] = [];
  let cx = x;
  for (let i = 0; i < count; i++) {
    // Nibble-Grenzen von rechts zählen, damit 8, 12, 16 Bits sauber teilen
    const fromRight = count - i;
    if (i > 0 && nibbleGap && fromRight % 4 === 0) cx += groupGap;
    // Platz für die Strahlen (bis r · 1,3 + 6) lassen, damit sich Nachbarn nicht berühren
    const r = Math.max(4, Math.min((cell / 2 + gap / 2 - 6) / 1.3, h * 0.32));
    out.push({ x: cx, y, w: cell, h, cx: cx + cell / 2, cy: y + h * 0.42, r });
    cx += cell + gap;
  }
  return out;
}

export interface BitLampOptions {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Bits, höchstwertiges zuerst. */
  bits: readonly number[];
  /** Beschriftung unter jeder Lampe (z. B. Stellenwerte „128“ … „1“). */
  labels?: readonly string[];
  /** Hervorgehobene Lampe (Fokus, gerade geändert). */
  focus?: number;
  /** Lampen mit Fehler (rot umrandet, Kreuz). */
  errors?: readonly number[];
  /** Farbe der leuchtenden Lampe (Standard: theme.series[3], orange). */
  color?: string;
  font?: string;
  nibbleGap?: boolean;
}

/**
 * Zeichnet Bit-Lampen: An = gefüllter Kreis mit Strahlen und „1“,
 * aus = Ring mit „0“. Nie nur über Farbe unterschieden.
 */
export function drawBitLamps(g: CanvasRenderingContext2D, theme: Theme, o: BitLampOptions): LampRect[] {
  const rects = bitLampLayout(o.x, o.y, o.w, o.h, o.bits.length, o.nibbleGap ?? true);
  const on = o.color ?? theme.series[3]!;
  const font = o.font ?? theme.font;
  g.save();
  rects.forEach((r, i) => {
    const bit = o.bits[i] ? 1 : 0;
    const error = o.errors?.includes(i) ?? false;
    if (o.focus === i) {
      g.strokeStyle = theme.series[0]!;
      g.lineWidth = 2;
      g.setLineDash([4, 3]);
      roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 8);
      g.stroke();
      g.setLineDash([]);
    }
    // Glaskolben: Licht von links oben, leuchtende Lampe mit weichem Schein
    const glass = g.createRadialGradient(r.cx - r.r * 0.35, r.cy - r.r * 0.4, r.r * 0.08, r.cx, r.cy, r.r);
    if (bit) {
      const halo = g.createRadialGradient(r.cx, r.cy, r.r * 0.9, r.cx, r.cy, r.r * 1.5);
      halo.addColorStop(0, withAlpha(on, theme.dark ? 0.45 : 0.32));
      halo.addColorStop(1, withAlpha(on, 0));
      g.fillStyle = halo;
      g.beginPath();
      g.arc(r.cx, r.cy, r.r * 1.5, 0, Math.PI * 2);
      g.fill();
      // Strahlen
      g.strokeStyle = withAlpha(on, 0.7);
      g.lineWidth = 2;
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        g.beginPath();
        g.moveTo(r.cx + Math.cos(a) * (r.r + 3), r.cy + Math.sin(a) * (r.r + 3));
        g.lineTo(r.cx + Math.cos(a) * (r.r + 3 + Math.max(3, r.r * 0.3)), r.cy + Math.sin(a) * (r.r + 3 + Math.max(3, r.r * 0.3)));
        g.stroke();
      }
      g.fillStyle = on;
      g.beginPath();
      g.arc(r.cx, r.cy, r.r, 0, Math.PI * 2);
      g.fill();
      glass.addColorStop(0, 'rgba(255,255,255,0.5)');
      glass.addColorStop(0.35, 'rgba(255,255,255,0.1)');
      glass.addColorStop(0.75, 'rgba(255,255,255,0)');
      glass.addColorStop(1, 'rgba(0,0,0,0.14)');
    } else {
      g.fillStyle = theme.bg;
      g.beginPath();
      g.arc(r.cx, r.cy, r.r, 0, Math.PI * 2);
      g.fill();
      glass.addColorStop(0, withAlpha(theme.text, 0.01));
      glass.addColorStop(0.6, withAlpha(theme.text, 0.05));
      glass.addColorStop(1, withAlpha(theme.text, theme.dark ? 0.2 : 0.17));
    }
    g.fillStyle = glass;
    g.beginPath();
    g.arc(r.cx, r.cy, r.r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = error ? theme.series[1]! : bit ? on : theme.muted;
    g.lineWidth = error ? 3 : 2;
    g.beginPath();
    g.arc(r.cx, r.cy, r.r, 0, Math.PI * 2);
    g.stroke();
    // Ziffer in der Lampe
    const size = Math.max(12, Math.min(22, r.r * 0.95));
    g.font = `700 ${size}px ${MONO_FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = bit ? textOn(on, theme) : theme.text;
    g.fillText(String(bit), r.cx, r.cy + 1);
    if (error) {
      g.fillStyle = theme.series[1]!;
      g.font = `700 ${Math.max(12, size * 0.7)}px ${font}`;
      g.fillText('✗', r.cx + r.r * 0.9, r.cy - r.r * 0.9);
    }
    const label = o.labels?.[i];
    if (label) {
      const ls = Math.max(11, Math.min(15, r.w * 0.3));
      g.font = `${ls}px ${MONO_FONT}`;
      g.fillStyle = theme.muted;
      g.textBaseline = 'top';
      g.fillText(label, r.cx, r.cy + r.r + Math.max(6, r.r * 0.45));
    }
  });
  g.restore();
  return rects;
}
