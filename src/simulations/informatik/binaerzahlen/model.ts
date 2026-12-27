/**
 * Binärzahlen und Stellenwertsysteme: Rechenlogik ohne Zeichnen.
 *
 * Alles, was die Ansichten anzeigen, wird hier einmal berechnet und in den
 * Tests geprüft (docs/agenten/QUALITAET-INFORMATIK.md, Abschnitt 2.1): die
 * Bit-Lampen, die Schritte beim Umrechnen (Restverfahren, Horner-Schema,
 * Stellenwertsumme, Vierergruppen), die Hex-Ansicht, der Basenvergleich und
 * der Aufgaben-Generator mit der Antwortprüfung.
 *
 * Schreibweise: Vierergruppen, höchstwertiges Bit links, Basis tiefgestellt,
 * Hex-Ziffern groß; `0b`/`0x` nur in den Code-Ansichten.
 */
import { formatNumber, seededRandom } from '../../../sim-core';
import {
  DIGITS,
  StepRecorder,
  digitValue,
  divisionSteps,
  formatBits,
  fromBase,
  groupDigits,
  hornerSteps,
  nibbles,
  padDigits,
  placeTerms,
  toBase,
  txt,
  withBase,
  type DivisionStep,
  type HornerStep,
  type PlaceTerm,
  type Step,
  type Txt,
} from '../../../sim-core/info';

export type Lang = 'de' | 'en';

/* ------------------------------------------------------------------ */
/* Kleine Hilfen                                                       */
/* ------------------------------------------------------------------ */

/** Größte Zahl, die die Simulation darstellt (16 Bit ohne Vorzeichen). */
export const MAX_NUMBER = 65535;

/** Dezimalzahl in der Schreibweise der Sprache (ab fünf Stellen mit schmalem Leerzeichen). */
export function dn(value: number, lang: Lang): string {
  return formatNumber(value, lang, { decimals: 0 });
}

/** Baut einen zweisprachigen Satz aus einer Funktion der Sprache. */
export function bi(build: (lang: Lang) => string): Txt {
  return txt(build('de'), build('en'));
}

const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Hochgestellte Zahl („5“ → „⁵“), für Potenzen wie 2⁵. */
export function sup(n: number): string {
  return String(n)
    .split('')
    .map((c) => SUPERSCRIPT[Number(c)] ?? c)
    .join('');
}

/** Potenz als Text: `power(2, 5)` → „2⁵“. */
export function power(base: number, exp: number): string {
  return `${base}${sup(exp)}`;
}

/** Name des Stellenwertsystems. */
export function baseName(base: number, lang: Lang): string {
  if (base === 2) return lang === 'de' ? 'Dualsystem (Binärsystem)' : 'binary system';
  if (base === 8) return lang === 'de' ? 'Oktalsystem' : 'octal system';
  if (base === 10) return lang === 'de' ? 'Dezimalsystem' : 'decimal system';
  if (base === 16) return lang === 'de' ? 'Hexadezimalsystem' : 'hexadecimal system';
  return lang === 'de' ? `System zur Basis ${base}` : `base-${base} system`;
}

/** Kurzer Name für Überschriften („binär“, „dezimal“, „hexadezimal“). */
export function baseShort(base: number, lang: Lang): string {
  if (base === 2) return lang === 'de' ? 'binär' : 'binary';
  if (base === 8) return lang === 'de' ? 'oktal' : 'octal';
  if (base === 10) return lang === 'de' ? 'dezimal' : 'decimal';
  if (base === 16) return lang === 'de' ? 'hexadezimal' : 'hexadecimal';
  return lang === 'de' ? `Basis ${base}` : `base ${base}`;
}

/** Ziffern in Basis `base`; Binärzahlen werden auf volle Vierergruppen aufgefüllt und gruppiert. */
export function shownDigits(value: number, base: number): string {
  const digits = toBase(value, base);
  if (base !== 2) return digits;
  return formatBits(value, Math.ceil(digits.length / 4) * 4);
}

/** Zahl mit tiefgestellter Basis in der Anzeigeform (Binär in Vierergruppen). */
export function shownWithBase(value: number, base: number): string {
  return withBase(shownDigits(value, base), base);
}

/** Ziffern aus einer Eingabe ohne Trenner (Leerzeichen, Unterstriche) in Großbuchstaben. */
export function cleanDigits(input: string): string {
  return input.replace(/[\s_]/g, '').toUpperCase();
}

/* ------------------------------------------------------------------ */
/* Bit-Lampen                                                          */
/* ------------------------------------------------------------------ */

export const WIDTHS = [4, 8, 16] as const;
export type Width = (typeof WIDTHS)[number];

/** Bitbreite aus einem Parameterwert („4“, „8“, „16“); alles andere wird 8. */
export function toWidth(value: number | string): Width {
  const w = Number(value);
  return w === 4 || w === 16 ? w : 8;
}

/** Größte Zahl ohne Vorzeichen mit `width` Bit (8 → 255). */
export function maxValue(width: number): number {
  return 2 ** width - 1;
}

/** Begrenzt eine Zahl auf den Wertebereich der Bitbreite (ganzzahlig, nicht negativ). */
export function clampToWidth(n: number, width: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(maxValue(width), Math.max(0, Math.trunc(n)));
}

/** Stellenwerte von links nach rechts (8 → 128, 64, …, 1). */
export function placeValues(width: number): number[] {
  return Array.from({ length: width }, (_, i) => 2 ** (width - 1 - i));
}

/** Bit an Position `index` (0 = ganz links, höchstwertig). */
export function bitAt(n: number, width: number, index: number): number {
  return Math.floor(n / 2 ** (width - 1 - index)) % 2;
}

/** Schaltet das Bit an Position `index` um (0 = ganz links). */
export function toggleBit(n: number, width: number, index: number): number {
  const place = 2 ** (width - 1 - index);
  return bitAt(n, width, index) ? n - place : n + place;
}

/** Stellenwerte der leuchtenden Lampen, größte zuerst. */
export function litPlaces(n: number, width: number): number[] {
  return placeValues(width).filter((_, i) => bitAt(n, width, i) === 1);
}

/** Rechnung zur Zahl: „32 + 8 + 4 + 1 = 45“ (ohne Zahlenformatierung der Summe, die setzt die Anzeige). */
export function sumTerms(n: number, width: number, lang: Lang): { terms: string; total: string } {
  const lit = litPlaces(n, width);
  return {
    terms: lit.length === 0 ? '0' : lit.map((v) => dn(v, lang)).join(' + '),
    total: dn(n, lang),
  };
}

export type BitOpKind = 'inc' | 'dec' | 'shl' | 'shr' | 'clear';

export interface BitOp {
  value: number;
  /** Überlauf (Zahl passt nicht mehr), Unterlauf (unter 0) oder ein herausfallendes Bit. */
  problem: null | 'overflow' | 'underflow' | 'lostBit';
}

/** Wendet eine Aktion auf die Lampen an; Überlauf und Unterlauf werden gemeldet, nie still abgeschnitten. */
export function applyOp(kind: BitOpKind, n: number, width: number): BitOp {
  const max = maxValue(width);
  switch (kind) {
    case 'inc':
      return n >= max ? { value: 0, problem: 'overflow' } : { value: n + 1, problem: null };
    case 'dec':
      return n <= 0 ? { value: max, problem: 'underflow' } : { value: n - 1, problem: null };
    case 'shl': {
      const lost = n * 2 > max;
      return { value: lost ? (n * 2) % (max + 1) : n * 2, problem: lost ? 'overflow' : null };
    }
    case 'shr':
      return { value: Math.floor(n / 2), problem: n % 2 === 1 ? 'lostBit' : null };
    case 'clear':
      return { value: 0, problem: null };
  }
}

/** Erklärsatz zu einem Überlauf bzw. Unterlauf; `null`, wenn alles glatt ging. */
export function opNote(kind: BitOpKind, before: number, op: BitOp, width: number): Txt | null {
  if (!op.problem) return null;
  const max = maxValue(width);
  if (kind === 'inc') {
    return bi((l) =>
      l === 'de'
        ? `Überlauf: ${dn(max, l)} + 1 passt nicht in ${width} Bit. Der Übertrag geht verloren, es bleibt 0.`
        : `Overflow: ${dn(max, l)} + 1 does not fit in ${width} bits. The carry is lost, 0 remains.`,
    );
  }
  if (kind === 'dec') {
    return bi((l) =>
      l === 'de'
        ? `Unterlauf: 0 − 1 gibt es ohne Vorzeichen nicht. Die Lampen springen auf ${dn(max, l)}.`
        : `Underflow: 0 − 1 does not exist without a sign. The lamps jump to ${dn(max, l)}.`,
    );
  }
  if (kind === 'shl') {
    return bi((l) =>
      l === 'de'
        ? `Überlauf: Das linke Bit fällt heraus. ${dn(before, l)} · 2 = ${dn(before * 2, l)} passt nicht in ${width} Bit, es bleibt ${dn(op.value, l)}.`
        : `Overflow: the left bit falls out. ${dn(before, l)} · 2 = ${dn(before * 2, l)} does not fit in ${width} bits, ${dn(op.value, l)} remains.`,
    );
  }
  return bi((l) =>
    l === 'de'
      ? `Das rechte Bit fällt heraus: ${dn(before, l)} : 2 = ${dn(op.value, l)} Rest 1. Die Zahl wird abgerundet.`
      : `The right bit falls out: ${dn(before, l)} : 2 = ${dn(op.value, l)} remainder 1. The number is rounded down.`,
  );
}

/** Satz für Bildschirmleser beim Umschalten einer Lampe. */
export function toggleSentence(n: number, width: number, index: number, lang: Lang): string {
  const place = 2 ** (width - 1 - index);
  const on = bitAt(n, width, index) === 1;
  return lang === 'de'
    ? `Lampe mit Stellenwert ${dn(place, lang)} ist ${on ? 'an' : 'aus'}. Die Zahl ist ${dn(n, lang)}.`
    : `Lamp with place value ${dn(place, lang)} is ${on ? 'on' : 'off'}. The number is ${dn(n, lang)}.`;
}

/* ------------------------------------------------------------------ */
/* Hexadezimal: Vierergruppen                                          */
/* ------------------------------------------------------------------ */

export interface NibbleInfo {
  /** 0 = linke Vierergruppe (höchstwertig). */
  index: number;
  /** Die vier Bits, höchstwertiges zuerst. */
  bits: number[];
  bitString: string;
  value: number;
  /** Hex-Ziffer (groß). */
  hex: string;
  /** Stellenwerte der gesetzten Bits (8, 4, 2, 1). */
  terms: number[];
}

/** Vierergruppen einer Zahl bei fester Breite (4 → 1, 8 → 2, 16 → 4 Gruppen). */
export function nibbleInfos(n: number, width: number): NibbleInfo[] {
  return nibbles(n, width).map((nb, index) => {
    const bits = nb.bits.split('').map(Number);
    return {
      index,
      bits,
      bitString: nb.bits,
      value: nb.value,
      hex: nb.hex,
      terms: [8, 4, 2, 1].filter((_, i) => bits[i] === 1),
    };
  });
}

/** Setzt eine Vierergruppe (0 = links) auf den Wert 0–15. */
export function setNibble(n: number, width: number, index: number, value: number): number {
  const groups = Math.ceil(width / 4);
  const shift = 16 ** (groups - 1 - index);
  const current = Math.floor(n / shift) % 16;
  return n - current * shift + (((value % 16) + 16) % 16) * shift;
}

/** Zählt eine Vierergruppe um `delta` weiter (nur diese Gruppe, kein Übertrag in die Nachbargruppe). */
export function bumpNibble(n: number, width: number, index: number, delta = 1): number {
  const groups = Math.ceil(width / 4);
  const current = Math.floor(n / 16 ** (groups - 1 - index)) % 16;
  return setNibble(n, width, index, current + delta);
}

/** Alle 16 Hex-Ziffern mit Bits und Wert (Merktabelle). */
export function hexTable(): { hex: string; bits: string; value: number }[] {
  return Array.from({ length: 16 }, (_, v) => ({ hex: DIGITS[v]!, bits: padDigits(toBase(v, 2), 4), value: v }));
}

/** Sprechweise einer Hex-Ziffer für Erklärungen: „B hat den Wert 11“. */
export function hexDigitNote(hex: string, lang: Lang): string {
  const v = digitValue(hex);
  return lang === 'de' ? `„${hex}“ ist eine Ziffer mit dem Wert ${v}` : `“${hex}” is a digit with the value ${v}`;
}

/** Code-Ansicht: dieselbe Zahl als Literal in drei Schreibweisen (hier dürfen `0b` und `0x` stehen). */
export function codeSnippet(n: number, width: number, lang: Lang): string[] {
  const bits = groupDigits(padDigits(toBase(n, 2), width), 4, '_');
  const hex = padDigits(toBase(n, 16), width / 4);
  const c = lang === 'de' ? ['binär', 'hexadezimal', 'dezimal'] : ['binary', 'hexadecimal', 'decimal'];
  return [`a = 0b${bits}   # ${c[0]}`, `b = 0x${hex}   # ${c[1]}`, `c = ${n}   # ${c[2]}`, 'print(a == b and b == c)   # True'];
}

/* ------------------------------------------------------------------ */
/* Basenvergleich                                                      */
/* ------------------------------------------------------------------ */

export interface BaseRow {
  base: number;
  /** Ziffern (Binär in Vierergruppen). */
  shown: string;
  /** Anzahl der Stellen ohne führende Nullen. */
  count: number;
}

export const BASES = Array.from({ length: 15 }, (_, i) => i + 2);

/** Dieselbe Zahl in den Basen 2 bis 16. */
export function baseRows(n: number): BaseRow[] {
  return BASES.map((base) => ({ base, shown: shownDigits(n, base), count: toBase(n, base).length }));
}

/** Stellenwert-Tabelle von `n` in Basis `base`, höchste Stelle zuerst. */
export function placeTable(n: number, base: number): PlaceTerm[] {
  return placeTerms(toBase(n, base), base)!;
}

/** Ist die Darstellung „10“? Dann ist die Zahl gleich der Basis und nicht „zehn“. */
export function isTenTrap(n: number, base: number): boolean {
  return n === base;
}

/** So spricht man die Ziffern aus: „eins null“ statt „zehn“. */
export function digitsSpoken(digits: string, lang: Lang): string {
  const de = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'A', 'B', 'C', 'D', 'E', 'F'];
  const en = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'A', 'B', 'C', 'D', 'E', 'F'];
  const words = lang === 'de' ? de : en;
  return digits
    .replace(/\s/g, '')
    .split('')
    .map((c) => words[digitValue(c)] ?? c)
    .join(' – ');
}

/* ------------------------------------------------------------------ */
/* Umrechnen Schritt für Schritt                                       */
/* ------------------------------------------------------------------ */

/** Zahlensysteme im Umrechner. */
export type ConvBase = 2 | 10 | 16;
export const CONV_BASES: readonly ConvBase[] = [2, 10, 16];

export type Method = 'stellen' | 'horner';

export function toConvBase(value: number | string): ConvBase {
  const b = Number(value);
  return b === 2 || b === 16 ? b : 10;
}

export function toMethod(value: string): Method {
  return value === 'horner' ? 'horner' : 'stellen';
}

export type InputProblem =
  | { code: 'empty' }
  | { code: 'digit'; ch: string; base: number }
  | { code: 'range' };

/** Prüft eine Eingabe in Basis `base`; liefert den Wert oder den Fehler. */
export function parseInput(text: string, base: number): { ok: true; value: number; digits: string } | { ok: false; problem: InputProblem } {
  let s = cleanDigits(text);
  if ((base === 2 && s.startsWith('0B')) || (base === 16 && s.startsWith('0X'))) s = s.slice(2);
  if (s === '') return { ok: false, problem: { code: 'empty' } };
  for (const ch of s) {
    const d = digitValue(ch);
    if (d < 0 || d >= base) return { ok: false, problem: { code: 'digit', ch, base } };
  }
  const value = fromBase(s, base);
  if (value === null || value > MAX_NUMBER) return { ok: false, problem: { code: 'range' } };
  return { ok: true, value, digits: s };
}

/** Erlaubte Ziffern als Text („0 und 1“, „0 bis 9“, „0 bis 9 und A bis F“). */
export function allowedDigits(base: number, lang: Lang): string {
  if (base === 2) return lang === 'de' ? '0 und 1' : '0 and 1';
  if (base <= 10) return lang === 'de' ? `0 bis ${base - 1}` : `0 to ${base - 1}`;
  const last = DIGITS[base - 1]!;
  return lang === 'de' ? `0 bis 9 und A bis ${last}` : `0 to 9 and A to ${last}`;
}

/** Meldung zu einer ungültigen Eingabe in ganzen Sätzen. */
export function problemText(problem: InputProblem, lang: Lang): string {
  switch (problem.code) {
    case 'empty':
      return lang === 'de' ? 'Gib eine Zahl ein, zum Beispiel 45.' : 'Enter a number, for example 45.';
    case 'digit':
      return lang === 'de'
        ? `Die Ziffer „${problem.ch}“ gibt es im ${baseName(problem.base, lang)} nicht. Erlaubt sind ${allowedDigits(problem.base, lang)}.`
        : `The digit “${problem.ch}” does not exist in the ${baseName(problem.base, lang)}. Allowed: ${allowedDigits(problem.base, lang)}.`;
    case 'range':
      return lang === 'de'
        ? `Die Zahl ist zu groß. Hier gehen Zahlen bis ${dn(MAX_NUMBER, lang)} (16 Bit).`
        : `The number is too large. Numbers up to ${dn(MAX_NUMBER, lang)} (16 bits) are allowed.`;
  }
}

/** Zustand eines Schritts: wie viele Zeilen der Tabelle sichtbar sind und ob das Ergebnis steht. */
export interface ConvState {
  shown: number;
  done: boolean;
}

export interface NibbleRow {
  /** Eingabegruppe (vier Bits oder eine Hex-Ziffer). */
  from: string;
  /** Ausgabe (Hex-Ziffer oder vier Bits). */
  to: string;
  value: number;
  /** Stellenwerte der gesetzten Bits (8, 4, 2, 1). */
  terms: number[];
}

export type Plan =
  | { kind: 'divide'; value: number; base: number; rows: DivisionStep[] }
  | { kind: 'horner'; base: number; rows: HornerStep[] }
  | { kind: 'sum'; base: number; rows: PlaceTerm[]; running: number[] }
  | { kind: 'nibbles'; dir: 'toHex' | 'toBin'; rows: NibbleRow[] }
  | { kind: 'same' };

export type PlanKind = Plan['kind'];

export interface Conversion {
  from: ConvBase;
  to: ConvBase;
  /** Eingabe als Ziffernfolge (normalisiert, Hex groß). */
  input: string;
  value: number;
  /** Ergebnis ohne Gruppierung. */
  result: string;
  /** Ergebnis in der Anzeigeform (Binär in Vierergruppen). */
  resultShown: string;
  plan: Plan;
  steps: Step<ConvState>[];
}

/** Zeilen des Codes, die je Schritt hervorgehoben werden (1-basiert). */
export interface CodeLines {
  start: number;
  row: number;
  end: number;
}

const CODE_LINES: Record<PlanKind, CodeLines> = {
  divide: { start: 1, row: 6, end: 8 },
  horner: { start: 1, row: 4, end: 5 },
  sum: { start: 1, row: 7, end: 9 },
  nibbles: { start: 1, row: 2, end: 3 },
  same: { start: 0, row: 0, end: 0 },
};

const CODE_LINES_TO_BIN: CodeLines = { start: 1, row: 5, end: 5 };

export function codeLinesFor(plan: Plan): CodeLines {
  if (plan.kind === 'nibbles' && plan.dir === 'toBin') return CODE_LINES_TO_BIN;
  return CODE_LINES[plan.kind];
}

/** Code der Lehrsprache (Python-nah) zum Verfahren. */
export function codeFor(plan: Plan, lang: Lang): string[] {
  const c = (de: string, en: string) => (lang === 'de' ? de : en);
  switch (plan.kind) {
    case 'divide':
      return [
        'def to_digits(n, b):',
        '    if n == 0:',
        '        return [0]',
        '    d = []',
        '    while n > 0:',
        '        d.append(n % b)',
        '        n = n // b',
        `    return d   # ${c('rückwärts lesen', 'read backwards')}`,
      ];
    case 'horner':
      return ['def from_digits(d, b):', '    value = 0', '    for x in d:', '        value = value * b + x', '    return value'];
    case 'sum':
      return [
        'def place_sum(d, b):',
        '    total = 0',
        '    place = 1',
        '    for i in range(len(d) - 1):',
        '        place = place * b',
        '    for x in d:',
        '        total = total + x * place',
        '        place = place // b',
        '    return total',
      ];
    case 'nibbles':
      if (plan.dir === 'toHex') {
        return ['def nibble_to_hex(b3, b2, b1, b0):', '    v = 8*b3 + 4*b2 + 2*b1 + b0', '    return HEX[v]  # 0 … 9, A … F'];
      }
      return ['def hex_to_nibble(v):', '    b3 = v // 8 % 2', '    b2 = v // 4 % 2', '    b1 = v // 2 % 2', '    return [b3, b2, b1, v % 2]'];
    case 'same':
      return [];
  }
}

/** Überschrift des Verfahrens. */
export function methodTitle(plan: Plan, lang: Lang): string {
  switch (plan.kind) {
    case 'divide':
      return lang === 'de' ? 'Restverfahren (fortgesetzte Division)' : 'Repeated division (remainders)';
    case 'horner':
      return lang === 'de' ? 'Horner-Schema' : 'Horner’s method';
    case 'sum':
      return lang === 'de' ? 'Stellenwertsumme' : 'Sum of place values';
    case 'nibbles':
      return lang === 'de' ? 'Vierergruppen (Nibbles)' : 'Groups of four bits (nibbles)';
    case 'same':
      return lang === 'de' ? 'Nichts umzurechnen' : 'Nothing to convert';
  }
}

/** Ziffern mit Rest-Hinweis („Rest 11 (Ziffer B)“). */
function remainderWord(r: number, digit: string, lang: Lang): string {
  if (r < 10) return lang === 'de' ? `Rest ${r}` : `remainder ${r}`;
  return lang === 'de' ? `Rest ${r} (Ziffer ${digit})` : `remainder ${r} (digit ${digit})`;
}

function digitNote(value: number, digit: string, lang: Lang): string {
  if (value < 10) return String(value);
  return lang === 'de' ? `${value} (Ziffer ${digit})` : `${value} (digit ${digit})`;
}

/**
 * Baut die vollständige Umrechnung samt Schritten. Liefert `null`, wenn die
 * Eingabe ungültig ist (die Anzeige nennt dann den Grund über `parseInput`).
 */
export function buildConversion(input: string, from: ConvBase, to: ConvBase, method: Method): Conversion | null {
  const parsed = parseInput(input, from);
  if (!parsed.ok) return null;
  const { value } = parsed;
  const digits = parsed.digits;
  const result = toBase(value, to);
  const resultShown = shownDigits(value, to);
  const base = (conv: Omit<Conversion, 'from' | 'to' | 'input' | 'value' | 'result' | 'resultShown'>): Conversion => ({
    from,
    to,
    input: digits,
    value,
    result,
    resultShown,
    ...conv,
  });
  const inShown = shownDigits(value, from);
  const rec = new StepRecorder<ConvState>(['steps']);
  const task = (l: Lang) => `${withBase(inShown, from)} → ${baseName(to, l)}`;

  if (from === to) {
    rec.emit(
      { shown: 0, done: true },
      0,
      bi((l) =>
        l === 'de'
          ? `Von und Nach sind gleich: ${withBase(inShown, from)} ist schon im ${baseName(to, l)}. Wähle ein anderes Zielsystem.`
          : `From and to are the same: ${withBase(inShown, from)} is already in the ${baseName(to, l)}. Choose a different target system.`,
      ),
    );
    return base({ plan: { kind: 'same' }, steps: rec.steps });
  }

  // Direkter Weg zwischen Binär und Hexadezimal: je vier Bits eine Hex-Ziffer
  if ((from === 2 && to === 16) || (from === 16 && to === 2)) {
    const toHex = from === 2;
    const rows: NibbleRow[] = [];
    if (toHex) {
      const padded = padDigits(digits, Math.ceil(digits.length / 4) * 4);
      for (let i = 0; i < padded.length; i += 4) {
        const bits = padded.slice(i, i + 4);
        const v = parseInt(bits, 2);
        rows.push({ from: bits, to: DIGITS[v]!, value: v, terms: [8, 4, 2, 1].filter((_, k) => bits[k] === '1') });
      }
    } else {
      for (const ch of digits) {
        const v = digitValue(ch);
        const bits = padDigits(toBase(v, 2), 4);
        rows.push({ from: ch, to: bits, value: v, terms: [8, 4, 2, 1].filter((_, k) => bits[k] === '1') });
      }
    }
    const plan: Plan = { kind: 'nibbles', dir: toHex ? 'toHex' : 'toBin', rows };
    const lines = codeLinesFor(plan);
    rec.emit(
      { shown: 0, done: false },
      lines.start,
      bi((l) =>
        l === 'de'
          ? `Aufgabe: ${task(l)}. Vier Bits (eine Vierergruppe) entsprechen genau einer Hex-Ziffer, ein Umweg über das Dezimalsystem ist nicht nötig.`
          : `Task: ${task(l)}. Four bits (one nibble) correspond to exactly one hex digit, so no detour via decimal is needed.`,
      ),
    );
    rows.forEach((row, i) => {
      rec.count('steps');
      const sum = row.terms.length ? row.terms.join(' + ') : '0';
      rec.emit(
        { shown: i + 1, done: false },
        lines.row,
        bi((l) => {
          if (toHex) {
            const letter = row.value >= 10 ? (l === 'de' ? `, geschrieben als ${row.to}` : `, written as ${row.to}`) : '';
            return l === 'de'
              ? `Gruppe ${i + 1}: ${row.from} = ${sum} = ${row.value}${letter}.`
              : `Group ${i + 1}: ${row.from} = ${sum} = ${row.value}${letter}.`;
          }
          return l === 'de'
            ? `Ziffer ${row.from} hat den Wert ${row.value} = ${sum} und wird zu ${row.to}.`
            : `Digit ${row.from} has the value ${row.value} = ${sum} and becomes ${row.to}.`;
        }),
      );
    });
    rec.emit(
      { shown: rows.length, done: true },
      lines.end,
      bi((l) =>
        l === 'de'
          ? `Fertig: ${withBase(inShown, from)} = ${withBase(resultShown, to)} (= ${dn(value, l)}₁₀).`
          : `Done: ${withBase(inShown, from)} = ${withBase(resultShown, to)} (= ${dn(value, l)}₁₀).`,
      ),
    );
    return base({ plan, steps: rec.steps });
  }

  // Dezimal → Binär oder Hexadezimal: Restverfahren
  if (from === 10) {
    const rows = divisionSteps(value, to);
    const plan: Plan = { kind: 'divide', value, base: to, rows };
    const lines = codeLinesFor(plan);
    rec.emit(
      { shown: 0, done: false },
      lines.start,
      bi((l) =>
        l === 'de'
          ? `Aufgabe: ${dn(value, l)}₁₀ soll ins ${baseName(to, l)} umgerechnet werden. Wir teilen fortlaufend durch ${to} und merken uns jeden Rest.`
          : `Task: convert ${dn(value, l)}₁₀ to the ${baseName(to, l)}. We divide repeatedly by ${to} and note every remainder.`,
      ),
    );
    rows.forEach((row, i) => {
      rec.count('steps');
      rec.emit(
        { shown: i + 1, done: false },
        value === 0 ? 3 : lines.row,
        bi((l) => {
          const stop = row.quotient === 0 ? (l === 'de' ? ' Der Quotient ist 0: Das war die letzte Division.' : ' The quotient is 0: that was the last division.') : '';
          return `${dn(row.dividend, l)} : ${row.base} = ${dn(row.quotient, l)} ${remainderWord(row.remainder, row.digit, l)}.${stop}`;
        }),
      );
    });
    const padded = to === 2 && resultShown.replace(/\s/g, '').length !== result.length;
    rec.emit(
      { shown: rows.length, done: true },
      value === 0 ? 3 : lines.end,
      bi((l) => {
        const pad = padded ? (l === 'de' ? ' Die Vierergruppe ist mit führenden Nullen aufgefüllt, das ändert den Wert nicht.' : ' The group of four is padded with leading zeros, which does not change the value.') : '';
        return l === 'de'
          ? `Die Reste von unten nach oben gelesen ergeben ${withBase(resultShown, to)}. Also ${dn(value, l)}₁₀ = ${withBase(resultShown, to)}.${pad}`
          : `Reading the remainders from bottom to top gives ${withBase(resultShown, to)}. So ${dn(value, l)}₁₀ = ${withBase(resultShown, to)}.${pad}`;
      }),
    );
    return base({ plan, steps: rec.steps });
  }

  // Binär oder Hexadezimal → Dezimal: Horner-Schema oder Stellenwertsumme
  if (method === 'horner') {
    const rows = hornerSteps(digits, from)!;
    const plan: Plan = { kind: 'horner', base: from, rows };
    const lines = codeLinesFor(plan);
    rec.emit(
      { shown: 0, done: false },
      lines.start,
      bi((l) =>
        l === 'de'
          ? `Aufgabe: ${withBase(inShown, from)} ins Dezimalsystem umrechnen. Horner-Schema: Zwischenwert mal ${from} plus nächste Ziffer, von links nach rechts.`
          : `Task: convert ${withBase(inShown, from)} to decimal. Horner’s method: intermediate value times ${from} plus the next digit, left to right.`,
      ),
    );
    rows.forEach((row, i) => {
      rec.count('steps');
      rec.emit(
        { shown: i + 1, done: false },
        lines.row,
        bi((l) => `${dn(row.before, l)} · ${row.base} + ${digitNote(row.digitValue, row.digit, l)} = ${dn(row.after, l)}.`),
      );
    });
    rec.emit(
      { shown: rows.length, done: true },
      lines.end,
      bi((l) => (l === 'de' ? `Ergebnis: ${withBase(inShown, from)} = ${dn(value, l)}₁₀.` : `Result: ${withBase(inShown, from)} = ${dn(value, l)}₁₀.`)),
    );
    return base({ plan, steps: rec.steps });
  }

  const rows = placeTerms(digits, from)!;
  const running: number[] = [];
  rows.reduce((acc, r) => {
    running.push(acc + r.value);
    return acc + r.value;
  }, 0);
  const plan: Plan = { kind: 'sum', base: from, rows, running };
  const lines = codeLinesFor(plan);
  rec.emit(
    { shown: 0, done: false },
    lines.start,
    bi((l) =>
      l === 'de'
        ? `Aufgabe: ${withBase(inShown, from)} ins Dezimalsystem umrechnen. Jede Ziffer wird mit ihrem Stellenwert (Potenz von ${from}) multipliziert, dann wird addiert.`
        : `Task: convert ${withBase(inShown, from)} to decimal. Multiply every digit by its place value (power of ${from}), then add.`,
    ),
  );
  rows.forEach((row, i) => {
    rec.count('steps');
    rec.emit(
      { shown: i + 1, done: false },
      lines.row,
      bi((l) =>
        l === 'de'
          ? `${digitNote(row.digitValue, row.digit, l)} · ${power(from, row.power)} = ${row.digitValue} · ${dn(row.placeValue, l)} = ${dn(row.value, l)}. Summe bisher: ${dn(running[i]!, l)}.`
          : `${digitNote(row.digitValue, row.digit, l)} · ${power(from, row.power)} = ${row.digitValue} · ${dn(row.placeValue, l)} = ${dn(row.value, l)}. Sum so far: ${dn(running[i]!, l)}.`,
      ),
    );
  });
  rec.emit(
    { shown: rows.length, done: true },
    lines.end,
    bi((l) =>
      l === 'de'
        ? `Ergebnis: ${rows.map((r) => dn(r.value, l)).join(' + ')} = ${dn(value, l)}, also ${withBase(inShown, from)} = ${dn(value, l)}₁₀.`
        : `Result: ${rows.map((r) => dn(r.value, l)).join(' + ')} = ${dn(value, l)}, so ${withBase(inShown, from)} = ${dn(value, l)}₁₀.`,
    ),
  );
  return base({ plan, steps: rec.steps });
}

/** Zwischenwert (Horner) bzw. Teilsumme nach `shown` Zeilen, sonst `null`. */
export function runningValue(plan: Plan, shown: number): number | null {
  if (shown <= 0) return plan.kind === 'horner' || plan.kind === 'sum' ? 0 : null;
  if (plan.kind === 'horner') return plan.rows[Math.min(shown, plan.rows.length) - 1]!.after;
  if (plan.kind === 'sum') return plan.running[Math.min(shown, plan.rows.length) - 1]!;
  return null;
}

/** Ziffern der Reste, die nach `shown` Divisionen schon feststehen (in der Reihenfolge der Rechnung). */
export function remaindersSoFar(plan: Plan, shown: number): string[] {
  if (plan.kind !== 'divide') return [];
  return plan.rows.slice(0, shown).map((r) => r.digit);
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export type Level = 1 | 2;

export interface Task {
  /** Aufgabenart (stabile Kennung, auch für Tests). */
  type: string;
  level: Level;
  text: Txt;
  /** Basis, in der die Antwort erwartet wird. */
  base: number;
  /** Erwarteter Wert. */
  answer: number;
  /** Hinweis zum Antwortformat. */
  format: Txt;
  /** Lampenreihe zum Ablesen (Bits, höchstwertiges zuerst). */
  lamps?: number[];
  /** Rechenweg. */
  solution: Txt;
  /** Richtige Antwort in der Anzeigeform („0010 1101₂“). */
  shown: string;
}

type TaskBuilder = (rnd: () => number) => Omit<Task, 'type' | 'level' | 'shown'>;

function ri(rnd: () => number, lo: number, hi: number): number {
  return lo + Math.floor(rnd() * (hi - lo + 1));
}

const FORMAT_DEC: Txt = txt('Antwort als Dezimalzahl.', 'Answer as a decimal number.');
const FORMAT_BIN: Txt = txt('Antwort als Dualzahl aus 0 und 1; Leerzeichen sind erlaubt.', 'Answer as a binary number made of 0 and 1; spaces are allowed.');
const FORMAT_HEX: Txt = txt('Antwort mit den Ziffern 0 bis 9 und A bis F.', 'Answer with the digits 0 to 9 and A to F.');

/** Rechenweg zum Restverfahren als Text („45 : 2 = 22 Rest 1, …“). */
function divideWay(value: number, base: number, lang: Lang): string {
  const rows = divisionSteps(value, base);
  const parts = rows.map((r) => `${dn(r.dividend, lang)} : ${base} = ${dn(r.quotient, lang)} ${remainderWord(r.remainder, r.digit, lang)}`);
  const tail =
    lang === 'de'
      ? `Reste von unten nach oben gelesen: ${shownWithBase(value, base)}.`
      : `Remainders read from bottom to top: ${shownWithBase(value, base)}.`;
  return `${parts.join('; ')}. ${tail}`;
}

/** Rechenweg zur Stellenwertsumme („1 · 16 + 0 · 8 + … = 22“). */
function sumWay(digits: string, base: number, lang: Lang): string {
  const terms = placeTerms(digits, base)!;
  const total = terms.reduce((a, t) => a + t.value, 0);
  const lead = lang === 'de' ? 'Stellenwerte' : 'Place values';
  return `${lead}: ${terms.map((t) => `${t.digitValue} · ${dn(t.placeValue, lang)}`).join(' + ')} = ${dn(total, lang)}.`;
}

/** Bitbreite in vollen Vierergruppen für die Anzeige. */
function groupedBits(value: number, width: number): string {
  return formatBits(value, width);
}

const LEVEL1: { id: string; make: TaskBuilder }[] = [
  {
    id: 'bin2dec',
    make(rnd) {
      const v = ri(rnd, 5, 31);
      const bits = toBase(v, 2);
      return {
        text: bi((l) => (l === 'de' ? `Wandle die Dualzahl ${withBase(bits, 2)} in eine Dezimalzahl um.` : `Convert the binary number ${withBase(bits, 2)} to a decimal number.`)),
        base: 10,
        answer: v,
        format: FORMAT_DEC,
        solution: bi((l) => sumWay(bits, 2, l)),
      };
    },
  },
  {
    id: 'dec2bin',
    make(rnd) {
      const v = ri(rnd, 6, 31);
      return {
        text: bi((l) => (l === 'de' ? `Schreibe die Dezimalzahl ${v} als Dualzahl (Binärzahl).` : `Write the decimal number ${v} as a binary number.`)),
        base: 2,
        answer: v,
        format: FORMAT_BIN,
        solution: bi((l) => divideWay(v, 2, l)),
      };
    },
  },
  {
    id: 'lamps',
    make(rnd) {
      const v = ri(rnd, 9, 127);
      return {
        text: bi((l) =>
          l === 'de'
            ? 'Die acht Lampen zeigen eine Zahl im Dualsystem. Leuchtende Lampen sind 1, dunkle 0. Welche Dezimalzahl ist das?'
            : 'The eight lamps show a number in the binary system. Lit lamps are 1, dark ones 0. Which decimal number is it?',
        ),
        base: 10,
        answer: v,
        format: FORMAT_DEC,
        lamps: Array.from({ length: 8 }, (_, i) => Math.floor(v / 2 ** (7 - i)) % 2),
        solution: bi((l) => {
          const lit = placeValues(8).filter((_, i) => Math.floor(v / 2 ** (7 - i)) % 2 === 1);
          return l === 'de' ? `Leuchtende Stellenwerte addieren: ${lit.join(' + ')} = ${v}.` : `Add the place values of the lit lamps: ${lit.join(' + ')} = ${v}.`;
        }),
      };
    },
  },
  {
    id: 'count',
    make(rnd) {
      const k = ri(rnd, 2, 6);
      const v = 2 ** k;
      return {
        text: bi((l) =>
          l === 'de' ? `Wie viele verschiedene Zahlen kann man mit ${k} Bit darstellen (die 0 mitgezählt)?` : `How many different numbers can be represented with ${k} bits (counting 0)?`,
        ),
        base: 10,
        answer: v,
        format: FORMAT_DEC,
        solution: bi((l) =>
          l === 'de'
            ? `Jedes Bit verdoppelt die Möglichkeiten: ${Array(k).fill('2').join(' · ')} = ${power(2, k)} = ${v}.`
            : `Every bit doubles the possibilities: ${Array(k).fill('2').join(' · ')} = ${power(2, k)} = ${v}.`,
        ),
      };
    },
  },
  {
    id: 'maxval',
    make(rnd) {
      const k = ri(rnd, 3, 8);
      const v = 2 ** k - 1;
      return {
        text: bi((l) =>
          l === 'de' ? `Welche ist die größte Zahl (dezimal), die man mit ${k} Bit darstellen kann?` : `What is the largest number (decimal) that can be represented with ${k} bits?`,
        ),
        base: 10,
        answer: v,
        format: FORMAT_DEC,
        solution: bi((l) =>
          l === 'de'
            ? `Alle ${k} Lampen leuchten: ${'1'.repeat(k)}₂ = ${power(2, k)} − 1 = ${v}.`
            : `All ${k} lamps are lit: ${'1'.repeat(k)}₂ = ${power(2, k)} − 1 = ${v}.`,
        ),
      };
    },
  },
  {
    id: 'hexdigit',
    make(rnd) {
      const d = ri(rnd, 10, 15);
      const ch = DIGITS[d]!;
      return {
        text: bi((l) =>
          l === 'de' ? `Welchen Wert hat die Hexadezimalziffer ${ch}? Gib ihn als Dezimalzahl an.` : `What is the value of the hexadecimal digit ${ch}? Give it as a decimal number.`,
        ),
        base: 10,
        answer: d,
        format: FORMAT_DEC,
        solution: bi((l) =>
          l === 'de'
            ? `Im Hexadezimalsystem gibt es 16 Ziffern: 0 bis 9 und dann A = 10, B = 11, C = 12, D = 13, E = 14, F = 15. ${ch} ist also eine Ziffer mit dem Wert ${d}.`
            : `The hexadecimal system has 16 digits: 0 to 9, then A = 10, B = 11, C = 12, D = 13, E = 14, F = 15. So ${ch} is a digit with the value ${d}.`,
        ),
      };
    },
  },
  {
    id: 'nibble2hex',
    make(rnd) {
      const v = ri(rnd, 5, 15);
      const bits = padDigits(toBase(v, 2), 4);
      return {
        text: bi((l) =>
          l === 'de' ? `Schreibe die Vierergruppe ${withBase(bits, 2)} als eine Hexadezimalziffer.` : `Write the group of four bits ${withBase(bits, 2)} as one hexadecimal digit.`,
        ),
        base: 16,
        answer: v,
        format: FORMAT_HEX,
        solution: bi((l) => {
          const terms = [8, 4, 2, 1].filter((_, i) => bits[i] === '1');
          return l === 'de'
            ? `${bits}₂ = ${terms.join(' + ')} = ${v}. Als Hex-Ziffer: ${DIGITS[v]}.`
            : `${bits}₂ = ${terms.join(' + ')} = ${v}. As a hex digit: ${DIGITS[v]}.`;
        }),
      };
    },
  },
  {
    id: 'next',
    make(rnd) {
      const v = 2 * ri(rnd, 1, 14) + 1;
      const bits = toBase(v, 2);
      return {
        text: bi((l) => (l === 'de' ? `Zähle weiter: Welche Dualzahl folgt auf ${withBase(bits, 2)}?` : `Count on: which binary number follows ${withBase(bits, 2)}?`)),
        base: 2,
        answer: v + 1,
        format: FORMAT_BIN,
        solution: bi((l) =>
          l === 'de'
            ? `${bits}₂ = ${v}, der Nachfolger ist ${v + 1} = ${toBase(v + 1, 2)}₂. Von rechts werden die Einsen zu Nullen (Übertrag), die erste Null davor wird zur 1.`
            : `${bits}₂ = ${v}, the successor is ${v + 1} = ${toBase(v + 1, 2)}₂. From the right, the ones turn into zeros (carry) and the first zero before them becomes 1.`,
        ),
      };
    },
  },
];

const LEVEL2: { id: string; make: TaskBuilder }[] = [
  {
    id: 'dec2bin8',
    make(rnd) {
      const v = ri(rnd, 65, 255);
      return {
        text: bi((l) =>
          l === 'de' ? `Schreibe ${v} als 8-Bit-Zahl im Dualsystem.` : `Write ${v} as an 8-bit number in the binary system.`,
        ),
        base: 2,
        answer: v,
        format: FORMAT_BIN,
        solution: bi((l) => divideWay(v, 2, l)),
      };
    },
  },
  {
    id: 'bin2dec8',
    make(rnd) {
      const v = ri(rnd, 100, 255);
      const bits = groupedBits(v, 8);
      return {
        text: bi((l) => (l === 'de' ? `Wandle ${withBase(bits, 2)} in eine Dezimalzahl um.` : `Convert ${withBase(bits, 2)} to a decimal number.`)),
        base: 10,
        answer: v,
        format: FORMAT_DEC,
        solution: bi((l) => sumWay(toBase(v, 2), 2, l)),
      };
    },
  },
  {
    id: 'dec2hex',
    make(rnd) {
      const v = ri(rnd, 32, 4095);
      return {
        text: bi((l) => (l === 'de' ? `Schreibe die Dezimalzahl ${dn(v, l)} im Hexadezimalsystem.` : `Write the decimal number ${dn(v, l)} in the hexadecimal system.`)),
        base: 16,
        answer: v,
        format: FORMAT_HEX,
        solution: bi((l) => divideWay(v, 16, l)),
      };
    },
  },
  {
    id: 'hex2dec',
    make(rnd) {
      const v = ri(rnd, 16, 4095);
      const hex = toBase(v, 16);
      return {
        text: bi((l) => (l === 'de' ? `Wandle ${withBase(hex, 16)} in eine Dezimalzahl um.` : `Convert ${withBase(hex, 16)} to a decimal number.`)),
        base: 10,
        answer: v,
        format: FORMAT_DEC,
        solution: bi((l) => sumWay(hex, 16, l)),
      };
    },
  },
  {
    id: 'bin2hex',
    make(rnd) {
      const v = ri(rnd, 16, 255);
      const bits = groupedBits(v, 8);
      return {
        text: bi((l) =>
          l === 'de' ? `Schreibe ${withBase(bits, 2)} im Hexadezimalsystem. Tipp: Vierergruppen.` : `Write ${withBase(bits, 2)} in the hexadecimal system. Hint: groups of four.`,
        ),
        base: 16,
        answer: v,
        format: FORMAT_HEX,
        solution: bi((l) => {
          const parts = nibbles(v, 8).map((nb) => `${nb.bits}₂ = ${nb.value} → ${nb.hex}`);
          return `${parts.join('; ')}. ${l === 'de' ? 'Also' : 'So'} ${bits}₂ = ${toBase(v, 16)}₁₆.`;
        }),
      };
    },
  },
  {
    id: 'hex2bin',
    make(rnd) {
      const v = ri(rnd, 16, 255);
      const hex = toBase(v, 16);
      return {
        text: bi((l) =>
          l === 'de' ? `Schreibe ${withBase(hex, 16)} als Dualzahl. Jede Hex-Ziffer sind vier Bit.` : `Write ${withBase(hex, 16)} as a binary number. Every hex digit is four bits.`,
        ),
        base: 2,
        answer: v,
        format: FORMAT_BIN,
        solution: bi((l) => {
          const parts = nibbles(v, 8).map((nb) => `${nb.hex} = ${nb.value} = ${nb.bits}₂`);
          return `${parts.join('; ')}. ${l === 'de' ? 'Also' : 'So'} ${hex}₁₆ = ${groupedBits(v, 8)}₂.`;
        }),
      };
    },
  },
  {
    id: 'dec2baseb',
    make(rnd) {
      const b = ri(rnd, 3, 9);
      const v = ri(rnd, 10, 80);
      return {
        text: bi((l) => (l === 'de' ? `Schreibe ${v} im System zur Basis ${b}.` : `Write ${v} in the base-${b} system.`)),
        base: b,
        answer: v,
        format: txt(`Antwort mit den Ziffern 0 bis ${b - 1}.`, `Answer with the digits 0 to ${b - 1}.`),
        solution: bi((l) => divideWay(v, b, l)),
      };
    },
  },
  {
    id: 'baseb2dec',
    make(rnd) {
      const b = ri(rnd, 3, 9);
      const v = ri(rnd, 10, 80);
      const digits = toBase(v, b);
      return {
        text: bi((l) => (l === 'de' ? `Wandle ${withBase(digits, b)} in eine Dezimalzahl um.` : `Convert ${withBase(digits, b)} to a decimal number.`)),
        base: 10,
        answer: v,
        format: FORMAT_DEC,
        solution: bi((l) => sumWay(digits, b, l)),
      };
    },
  },
  {
    id: 'bitsneeded',
    make(rnd) {
      const n = ri(rnd, 20, 1000);
      const k = toBase(n, 2).length;
      return {
        text: bi((l) =>
          l === 'de'
            ? `Wie viele Bit braucht man mindestens, um die Zahl ${dn(n, l)} (ohne Vorzeichen) darzustellen?`
            : `How many bits do you need at least to represent the number ${dn(n, l)} (unsigned)?`,
        ),
        base: 10,
        answer: k,
        format: FORMAT_DEC,
        solution: bi((l) =>
          l === 'de'
            ? `${power(2, k - 1)} = ${dn(2 ** (k - 1), l)} ≤ ${dn(n, l)} < ${dn(2 ** k, l)} = ${power(2, k)}. Mit ${k - 1} Bit reicht es nicht, mit ${k} Bit schon.`
            : `${power(2, k - 1)} = ${dn(2 ** (k - 1), l)} ≤ ${dn(n, l)} < ${dn(2 ** k, l)} = ${power(2, k)}. ${k - 1} bits are not enough, ${k} bits are.`,
        ),
      };
    },
  },
  {
    id: 'placevalue',
    make(rnd) {
      const k = ri(rnd, 3, 12);
      const v = 2 ** k;
      return {
        text: bi((l) =>
          l === 'de'
            ? `Welche Dezimalzahl entsteht, wenn in einer Dualzahl nur das Bit an Stelle ${k} gesetzt ist? Stelle 0 ist das Bit ganz rechts.`
            : `Which decimal number results if only the bit at position ${k} of a binary number is set? Position 0 is the bit on the far right.`,
        ),
        base: 10,
        answer: v,
        format: FORMAT_DEC,
        solution: bi((l) =>
          l === 'de'
            ? `Die Stelle k hat den Stellenwert ${power(2, k)} = ${dn(v, l)}. Gezählt wird von rechts: Das rechte Bit hat den kleinsten Stellenwert 1.`
            : `Position k has the place value ${power(2, k)} = ${dn(v, l)}. Counting starts on the right: the right bit has the smallest place value 1.`,
        ),
      };
    },
  },
  {
    id: 'maxhex',
    make(rnd) {
      const k = ri(rnd, 2, 4);
      const v = 16 ** k - 1;
      return {
        text: bi((l) =>
          l === 'de'
            ? `Welche ist die größte Zahl (dezimal), die man mit ${k} Hexadezimalziffern schreiben kann?`
            : `What is the largest number (decimal) that can be written with ${k} hexadecimal digits?`,
        ),
        base: 10,
        answer: v,
        format: FORMAT_DEC,
        solution: bi((l) =>
          l === 'de'
            ? `Größte Zahl: ${'F'.repeat(k)}₁₆ = ${power(16, k)} − 1 = ${dn(v, l)}. (Jede Hex-Ziffer sind vier Bit, also ${4 * k} Bit lauter Einsen.)`
            : `Largest number: ${'F'.repeat(k)}₁₆ = ${power(16, k)} − 1 = ${dn(v, l)}. (Every hex digit is four bits, so ${4 * k} bits of ones.)`,
        ),
      };
    },
  },
  {
    id: 'shift',
    make(rnd) {
      const v = ri(rnd, 5, 60);
      const bits = groupedBits(v, 8);
      return {
        text: bi((l) =>
          l === 'de'
            ? `Alle Bits von ${withBase(bits, 2)} rücken eine Stelle nach links, rechts kommt eine 0 nach. Welche Dezimalzahl entsteht? (8 Bit, es geht nichts verloren.)`
            : `All bits of ${withBase(bits, 2)} move one place to the left and a 0 comes in on the right. Which decimal number results? (8 bits, nothing is lost.)`,
        ),
        base: 10,
        answer: v * 2,
        format: FORMAT_DEC,
        solution: bi((l) =>
          l === 'de'
            ? `Jedes Bit hat nach dem Schieben den doppelten Stellenwert: ${v} · 2 = ${v * 2} (${groupedBits(v * 2, 8)}₂).`
            : `After shifting, every bit has twice the place value: ${v} · 2 = ${v * 2} (${groupedBits(v * 2, 8)}₂).`,
        ),
      };
    },
  },
];

/** Aufgabenarten je Niveau (stabile Reihenfolge, Teil der geteilten Links). */
export const TASK_TYPES: Record<Level, string[]> = {
  1: LEVEL1.map((t) => t.id),
  2: LEVEL2.map((t) => t.id),
};

export function toLevel(value: number | string): Level {
  return Number(value) === 2 ? 2 : 1;
}

/**
 * Aufgabe Nr. `n` auf Niveau `level`. Rein und deterministisch: gleiche
 * Nummer, gleiche Aufgabe (feste Seeds), damit geteilte Links stabil bleiben.
 */
export function makeTask(level: Level, n: number): Task {
  const list = level === 2 ? LEVEL2 : LEVEL1;
  const index = (Math.max(1, Math.trunc(n)) - 1) % list.length;
  const entry = list[index]!;
  const rnd = seededRandom(level * 1_000_003 + Math.max(1, Math.trunc(n)) * 7919 + 12345);
  const t = entry.make(rnd);
  return { ...t, type: entry.id, level, shown: shownWithBase(t.answer, t.base) };
}

/** Wie viele Aufgabenarten es auf dem Niveau gibt (danach wiederholen sich die Arten mit neuen Zahlen). */
export function taskTypeCount(level: Level): number {
  return (level === 2 ? LEVEL2 : LEVEL1).length;
}

export type Verdict =
  | { status: 'correct'; value: number }
  | { status: 'wrong'; value: number; hint: Txt | null }
  | { status: 'invalid'; reason: Txt };

const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉';

/** Tiefgestellte Zahl am Ende der Eingabe lesen („1011₂“ → 2); `null`, wenn keine da ist. */
function trailingSubscript(s: string): { rest: string; base: number } | null {
  let end = s.length;
  let digits = '';
  while (end > 0 && SUBSCRIPT_DIGITS.includes(s[end - 1]!)) {
    digits = String(SUBSCRIPT_DIGITS.indexOf(s[end - 1]!)) + digits;
    end--;
  }
  return digits === '' ? null : { rest: s.slice(0, end), base: Number(digits) };
}

/**
 * Prüft eine Antwort. Leerzeichen, Groß- und Kleinschreibung, Unterstriche, die
 * Präfixe `0b`/`0x` und eine tiefgestellte Basis werden toleriert; Dezimalzahlen
 * dürfen Tausendertrenner haben. Falsche Ziffern liefern eine Erklärung.
 */
export function checkAnswer(task: Task, input: string): Verdict {
  let s = input.trim().replace(/\u2212/g, '-');
  const sub = trailingSubscript(s);
  if (sub) {
    if (sub.base !== task.base) {
      return {
        status: 'invalid',
        reason: bi((l) =>
          l === 'de'
            ? `Du hast die Basis ${sub.base} angegeben, gefragt ist aber das ${baseName(task.base, l)} (Basis ${task.base}).`
            : `You wrote base ${sub.base}, but the answer should be in the ${baseName(task.base, l)} (base ${task.base}).`,
        ),
      };
    }
    s = sub.rest;
  }
  if (s.replace(/[\s_]/g, '') === '') {
    return { status: 'invalid', reason: bi((l) => (l === 'de' ? 'Bitte gib eine Antwort ein.' : 'Please enter an answer.')) };
  }
  if (task.base === 10 && /^\d{1,3}([.,\u00a0\u202f ]\d{3})+$/.test(s)) s = s.replace(/[.,\u00a0\u202f ]/g, '');
  const clean = cleanDigits(s);
  let body = clean;
  if ((task.base === 2 && body.startsWith('0B')) || (task.base === 16 && body.startsWith('0X'))) body = body.slice(2);
  for (const ch of body) {
    const d = digitValue(ch);
    if (d < 0 || d >= task.base) {
      return {
        status: 'invalid',
        reason: bi((l) =>
          l === 'de'
            ? `Das Zeichen „${ch}“ passt nicht: Im ${baseName(task.base, l)} gibt es nur die Ziffern ${allowedDigits(task.base, l)}.`
            : `The character “${ch}” does not fit: the ${baseName(task.base, l)} only has the digits ${allowedDigits(task.base, l)}.`,
        ),
      };
    }
  }
  const value = fromBase(body, task.base);
  if (value === null) {
    return { status: 'invalid', reason: bi((l) => (l === 'de' ? 'Die Zahl ist zu groß für diese Aufgabe.' : 'The number is too large for this task.')) };
  }
  if (value === task.answer) return { status: 'correct', value };
  return { status: 'wrong', value, hint: wrongHint(task, body, value) };
}

/** Erkennt typische Fehler und nennt sie. */
function wrongHint(task: Task, body: string, value: number): Txt | null {
  const expected = toBase(task.answer, task.base);
  const typed = body.replace(/^0+(?=.)/, '');
  const reversed = [...expected]
    .reverse()
    .join('')
    .replace(/^0+(?=.)/, '');
  if (task.base !== 10 && typed === reversed && reversed !== expected) {
    return bi((l) =>
      l === 'de'
        ? 'Die Ziffern sind richtig, aber in umgekehrter Reihenfolge: Beim Restverfahren liest man die Reste von unten nach oben.'
        : 'The digits are right but in reverse order: with repeated division you read the remainders from bottom to top.',
    );
  }
  if (task.base === 10 && value === task.answer + 1) {
    return bi((l) => (l === 'de' ? 'Fast: Dein Ergebnis ist genau um 1 zu groß. Rechne noch einmal nach.' : 'Almost: your result is exactly 1 too large. Check it again.'));
  }
  if (task.base === 10 && value === task.answer - 1) {
    return bi((l) => (l === 'de' ? 'Fast: Dein Ergebnis ist genau um 1 zu klein.' : 'Almost: your result is exactly 1 too small.') + (task.type === 'count' ? (l === 'de' ? ' Ist die 0 mitgezählt?' : ' Did you count 0?') : l === 'de' ? ' Rechne noch einmal nach.' : ' Check it again.'));
  }
  return null;
}

/** Stellt eine Ziffernfolge in Basis `base` dar, die in den Aufgaben als Antwort gilt (für Tests und Anzeige). */
export function answerDigits(task: Task): string {
  return toBase(task.answer, task.base);
}
