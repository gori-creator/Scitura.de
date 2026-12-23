/** Ansicht „Prüfziffer“: Nummer mit Gewichten, Summe und die fehlende letzte Ziffer. */
import { withAlpha, type Rect } from '../../../sim-core';
import { checkDigit, complete, digitText, MODULUS, numberText, sumOf, valuesAt, weight, type Kind } from './check';
import { chip, heading, text, type View } from './common';
import { drawDigits } from './digits';
import { badColor, footer, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface DigitView {
  kind: Kind;
  body: number[];
  sum: number;
  check: number;
  /** Angetippte Prüfziffer oder −1. */
  guess: number;
  solved: boolean;
  hidden: boolean;
}
export function digitView(kind: Kind, body: number[], guess: number): Omit<DigitView, 'hidden'> {
  const check = checkDigit(kind, body);
  return { kind, body, sum: sumOf(kind, body), check, guess, solved: guess === check };
}
/** Nächstes Vielfaches ab der Summe. */
export const target = (s: Pick<DigitView, 'sum' | 'check'>): number => s.sum + s.check;
export function digitMessage(tv: Tv, s: DigitView): Message {
  const { tr } = tv;
  const m = MODULUS[s.kind];
  if (s.hidden) return { text: s.guess < 0 ? tr('hiddenMsg') : tr('zPicked', { d: digitText(s.guess) }), tone: 'info' };
  const vars = { s: s.sum, m, d: digitText(s.guess), t: s.sum + s.guess };
  if (s.guess < 0) return { text: tr('zStart', vars), tone: 'info' };
  if (!s.solved) return { text: tr('zNo', vars), tone: 'no' };
  return { text: tr(s.check === 0 ? 'zZero' : s.check === 10 ? 'zX' : 'zOk', vars), tone: 'ok' };
}
export function drawDigit(v: View, r: Rect, s: DigitView): void {
  const wide = !v.compact;
  const m = MODULUS[s.kind];
  const w = r.w - 16;
  titleRow(v, v.tr(s.kind === 'ean' ? 'zTitleEan' : 'zTitleIsbn'), r.w, v.tr('zMulti', { m }));
  const bottom = footer(v, r, digitMessage(v, s));
  const cells = s.body.map((d, i) => {
    const wt = weight(s.kind, i);
    return { big: String(d), small: s.hidden ? `·${wt}` : `·${wt} = ${d * wt}`, id: `d-${i}`, label: v.tr('zTap', { n: i + 1, d }) };
  });
  const last = s.hidden ? s.guess : s.solved ? s.check : -1;
  const y0 = wide ? 36 : 34;
  let y = drawDigits(v, { x: 8, y: y0, w, h: 0 }, [...cells, { big: last < 0 ? '?' : digitText(last), small: '·1', id: '', label: '', color: warmColor(v), strong: true }], wide ? 60 : 56);
  y += 22;
  text(v, v.tr('zSum', { s: s.hidden ? '?' : s.sum }), 8, y, { size: wide ? 15 : 14, weight: 700 });
  if (s.solved && !s.hidden) text(v, modLine(s), r.w - 8, y, { size: wide ? 14 : 11, align: 'right', color: v.th.muted });
  y += 12;
  drawStrip(v, { x: 8, y, w, h: 44 }, s);
  y += 68;
  heading(v, v.tr('zAsk'), 8, y);
  y += 8;
  const keys = valuesAt(s.kind, s.body.length);
  const per = wide ? keys : Math.ceil(keys / 2);
  const kw = Math.min(66, (w - 6 * (per - 1)) / per);
  for (let k = 0; k < keys; k++) {
    const q: Rect = { x: 8 + (k % per) * (kw + 6), y: y + Math.floor(k / per) * 52, w: kw, h: 46 };
    const picked = k === s.guess;
    chip(v, q, digitText(k), { active: picked, size: 16, accent: picked && !s.hidden ? (s.solved ? okColor(v) : badColor(v)) : undefined, mark: picked && !s.hidden ? (s.solved ? 'ok' : 'no') : null });
    v.hit(`k-${k}`, q, v.tr('zKey', { d: digitText(k) }));
  }
  y += Math.ceil(keys / per) * 52 + 4;
  if (bottom - y > 60) drawTile(v, { x: 8, y, w, h: bottom - y }, s.kind === 'ean' ? 'scanner' : 'buch');
}
/** Zahlenstreifen vom Vielfachen davor bis zum nächsten Vielfachen. */
function drawStrip(v: View, r: Rect, s: DigitView): void {
  const g = v.g;
  const m = MODULUS[s.kind];
  const from = Math.floor(s.sum / m) * m;
  const step = (r.w - 36) / m;
  const at = (n: number) => r.x + 18 + (n - from) * step;
  const y = r.y + 24;
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.5);
  g.fillRect(at(from), y - 1, m * step, 2);
  for (let i = 0; i <= m; i++) {
    const end = i % m === 0;
    g.fillStyle = end ? okColor(v) : withAlpha(v.th.text, 0.5);
    g.fillRect(at(from + i) - (end ? 1.5 : 0.75), y - (end ? 9 : 5), end ? 3 : 1.5, end ? 18 : 10);
    text(v, s.hidden ? '?' : String(from + i), at(from + i), y + 23, { size: 12, weight: end ? 700 : 400, align: 'center', color: end ? okColor(v) : v.th.muted });
  }
  if (!s.hidden) {
    if (s.solved && s.check > 0) {
      // Bogen von der Summe zum Vielfachen
      g.strokeStyle = warmColor(v);
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(at(s.sum), y - 6);
      g.quadraticCurveTo(at(s.sum + s.check / 2), y - 24, at(target(s)), y - 10);
      g.stroke();
    }
    g.fillStyle = warmColor(v);
    g.beginPath();
    g.arc(at(s.sum), y, 7, 0, 2 * Math.PI);
    g.fill();
  }
  g.restore();
}
/** Dieselbe Rechnung mit Rest: „89 mod 10 = 9, 10 − 9 = 1“. */
export function modLine(s: Pick<DigitView, 'sum' | 'check' | 'kind'>): string {
  const m = MODULUS[s.kind];
  const rest = s.sum % m;
  return `${s.sum} mod ${m} = ${rest}${rest ? `, ${m} − ${rest} = ${m - rest}` : ''}`;
}
/** Rechnung als Zeile: „89 + 1 = 90 = 9 · 10“. */
export const sumLine = (s: Pick<DigitView, 'sum' | 'check' | 'kind'>): string => `${s.sum} + ${s.check} = ${target(s)} = ${target(s) / MODULUS[s.kind]} · ${MODULUS[s.kind]}`;
export const fullNumber = (s: Pick<DigitView, 'kind' | 'body'>): string => numberText(complete(s.kind, s.body));
