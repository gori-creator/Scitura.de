/** Ansicht „Tippfehler“: Ziffern verändern oder Nachbarn vertauschen und sehen, ob die Prüfziffer es merkt. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { change, digitText, isValid, MODULUS, numberText, singleErrors, sumOf, swap, swapErrors, weight, type Kind, type Tally } from './check';
import { heading, text, type View } from './common';
import { drawDigits } from './digits';
import { badColor, footer, okColor, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export type How = 'aendern' | 'tauschen';
export interface ErrorView {
  kind: Kind;
  right: number[];
  typed: number[];
  how: How;
  sum: number;
  valid: boolean;
  /** Stellen, die falsch sind. */
  wrong: number[];
  hidden: boolean;
}
/** Getippte Nummer aus dem Link; was nicht passt, zählt als richtig getippt. */
export function readTyped(raw: string, right: readonly number[], kind: Kind): number[] {
  const d = [...raw].map((c, i) => (c === 'X' && kind === 'isbn' && i === right.length - 1 ? 10 : /\d/.test(c) ? Number(c) : -1));
  return d.length === right.length && !d.includes(-1) ? d : [...right];
}
export const writeTyped = (typed: readonly number[], right: readonly number[]): string => (numberText(typed) === numberText(right) ? '' : numberText(typed));
export function errorView(kind: Kind, right: number[], raw: string, how: How): Omit<ErrorView, 'hidden'> {
  const typed = readTyped(raw, right, kind);
  return { kind, right, typed, how, sum: sumOf(kind, typed), valid: isValid(kind, typed), wrong: typed.flatMap((d, i) => (d === right[i] ? [] : [i])) };
}
/** Neue getippte Nummer nach dem Antippen der Stelle `i`; `null`, wenn nichts zu tauschen ist. */
export function tapDigit(s: Pick<ErrorView, 'kind' | 'typed' | 'how'>, i: number): number[] | null {
  if (s.how === 'aendern') return change(s.kind, s.typed, i);
  return s.typed[i] === s.typed[i + 1] ? null : swap(s.kind, s.typed, i);
}
/**
 * Ein Fehler, den die Prüfziffer übersieht: vertauschte Nachbarn, wenn es
 * solche gibt, sonst zwei falsche Ziffern, die sich ausgleichen.
 */
export function hiddenError(kind: Kind, right: readonly number[]): number[] {
  for (let i = 0; i + 1 < right.length; i++) {
    const s = right[i] === right[i + 1] ? null : swap(kind, right, i);
    if (s && isValid(kind, s)) return s;
  }
  const one = change(kind, right, 0);
  for (let i = 1; i < right.length; i++)
    for (let d = 0; d < 10; d++) {
      const two = one.map((x, k) => (k === i ? d : x));
      if (d !== right[i] && isValid(kind, two)) return two;
    }
  return one;
}
/** Sind genau zwei Nachbarn vertauscht? Dann ihre Stelle, sonst −1. */
export const swappedAt = (s: Pick<ErrorView, 'right' | 'typed' | 'wrong'>): number => {
  const [a, b] = s.wrong;
  return s.wrong.length === 2 && b === a! + 1 && s.typed[a!] === s.right[b] && s.typed[b] === s.right[a!] ? a! : -1;
};
export function errorMessage(tv: Tv, s: ErrorView): Message {
  const { tr } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const vars = { s: s.sum, m: MODULUS[s.kind], n: s.wrong.length };
  if (!s.wrong.length) return { text: tr(s.how === 'aendern' ? 'fStart' : 'fStartSwap'), tone: 'info' };
  if (!s.valid) return { text: tr('fFound', vars), tone: 'ok' };
  const i = swappedAt(s);
  if (i >= 0) return { text: tr('fMissedSwap', { ...vars, a: digitText(s.right[i]!), b: digitText(s.right[i + 1]!), d: Math.abs(s.right[i]! - s.right[i + 1]!) }), tone: 'no' };
  return { text: tr('fMissed', vars), tone: 'no' };
}
/** Woher die neue Summe kommt: „(6 − 1) · 3 + (1 − 6) · 1 = 10“; leer, wenn nichts oder zu viel falsch ist. */
export function changeLine(s: Pick<ErrorView, 'kind' | 'right' | 'typed' | 'wrong'>): string {
  if (!s.wrong.length || s.wrong.length > 2) return '';
  const diff = (i: number) => (s.typed[i]! - s.right[i]!) * weight(s.kind, i);
  const total = s.wrong.reduce((sum, i) => sum + diff(i), 0);
  return `${s.wrong.map((i) => `(${s.typed[i]} − ${s.right[i]}) · ${weight(s.kind, i)}`).join(' + ')} = ${String(total).replace('-', '−')}`;
}
export function drawError(v: View, r: Rect, s: ErrorView): void {
  const wide = !v.compact;
  const w = r.w - 16;
  const m = MODULUS[s.kind];
  titleRow(v, v.tr('fTitle'), r.w, s.hidden ? '' : v.tr('fCount', { n: s.wrong.length }));
  const bottom = footer(v, r, errorMessage(v, s));
  let y = wide ? 46 : 42;
  heading(v, v.tr('fRight', { n: numberText(s.right) }), 8, y);
  y += 22;
  heading(v, v.tr(s.how === 'aendern' ? 'fTyped' : 'fTypedSwap'), 8, y);
  const cells = s.typed.map((d, i) => {
    const wt = weight(s.kind, i);
    const bad = s.wrong.includes(i);
    const can = tapDigit(s, i) !== null;
    const label = s.how === 'aendern' ? v.tr('fTap', { n: i + 1, d: digitText(d) }) : v.tr('fSwap', { a: digitText(d), b: digitText(s.typed[i + 1] ?? 0) });
    return { big: digitText(d), small: s.hidden ? `·${wt}` : `·${wt} = ${d * wt}`, id: can ? `d-${i}` : '', label, strong: bad, dashed: bad, color: bad ? badColor(v) : undefined };
  });
  y = drawDigits(v, { x: 8, y: y + 8, w, h: 0 }, cells, wide ? 60 : 56) + 24;
  const rest = s.sum % m;
  text(v, s.hidden ? v.tr('fSum', { s: '?' }) : v.tr(rest ? 'fRest' : 'fNoRest', { s: s.sum, m, q: Math.floor(s.sum / m), r: rest }), 8, y, { size: wide ? 15 : 13.5, weight: 700 });
  y += 22;
  const line = s.hidden ? '' : changeLine(s);
  if (line) text(v, v.tr('fChange', { l: line }), 8, y, { size: wide ? 14 : 12.5 });
  y += 26;
  heading(v, v.tr('fAll'), 8, y);
  y += 10;
  const none: Tally = { found: 0, all: 0 };
  for (const [key, t] of [
    ['fSingle', s.hidden ? none : singleErrors(s.kind, s.right)],
    ['fSwaps', s.hidden ? none : swapErrors(s.kind, s.right)],
  ] as const) {
    drawTally(v, { x: 8, y, w, h: wide ? 28 : 40 }, v.tr(key), t, s.hidden);
    y += wide ? 34 : 46;
  }
  if (bottom - y > 60) drawTile(v, { x: 8, y: y + 4, w, h: bottom - y - 4 }, s.kind === 'ean' ? 'bon' : 'regal');
}
/** Balken: so viele der möglichen Fehler werden erkannt. */
function drawTally(v: View, r: Rect, label: string, t: Tally, hidden: boolean): void {
  const g = v.g;
  const wide = !v.compact;
  const x = wide ? r.x + 210 : r.x;
  const w = wide ? r.w - 400 : r.w;
  const y = wide ? r.y + 5 : r.y + 20;
  text(v, label, r.x, wide ? r.y + 19 : r.y + 13, { size: 13, weight: 600 });
  text(v, hidden ? '?' : t.all ? v.tr('fOf', { a: t.found, b: t.all }) : v.tr('fNone'), r.x + r.w, wide ? r.y + 19 : r.y + 13, { size: 13, weight: 700, align: 'right' });
  g.save();
  roundRect(g, x, y, w, 16, 4);
  g.clip();
  g.fillStyle = withAlpha(t.all ? badColor(v) : v.th.text, t.all ? 0.6 : 0.12);
  g.fillRect(x, y, w, 16);
  if (t.all) {
    const part = (w * t.found) / t.all;
    g.fillStyle = okColor(v);
    g.fillRect(x, y, part, 16);
    // Trennstrich, damit die Teile auch ohne Farbe zu unterscheiden sind
    g.fillStyle = v.th.bg;
    if (t.found < t.all) g.fillRect(x + part - 1, y, 3, 16);
  }
  g.restore();
}
