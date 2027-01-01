/** Ansicht „Kanal“: 100 Blöcke über eine gestörte Leitung, vier Verfahren im Vergleich. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chances, LENGTH, METHODS, receive, send, tally, transmit, type Block, type Method, type Outcome } from './channel';
import { heading, measure, paragraph, text, type View } from './common';
import { flip } from './parity';
import { badColor, footer, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export const BLOCKS = 100;
export interface ChannelView {
  method: Method;
  percent: number;
  blocks: Block[];
  count: Record<Outcome, number>;
  /** Gekippte Bits insgesamt. */
  flips: number;
  hidden: boolean;
}
export function channelView(method: Method, percent: number, seed: number): Omit<ChannelView, 'hidden'> {
  const blocks = transmit(method, percent, seed, BLOCKS);
  return { method, percent, blocks, count: { right: tally(blocks, 'right'), asked: tally(blocks, 'asked'), wrong: tally(blocks, 'wrong') }, flips: blocks.reduce((s, b) => s + b.errors.length, 0) };
}
export function channelMessage(tv: Tv, s: ChannelView): Message {
  const { tr } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const { right, asked, wrong } = s.count;
  const vars = { a: right, b: asked, c: wrong };
  if (right === BLOCKS) return { text: tr('kAll'), tone: 'ok' };
  return { text: tr(asked ? 'kAsked' : 'kWrong', vars), tone: wrong ? 'no' : 'ok' };
}
const SIGN: Record<Outcome, string> = { right: '✓', asked: '?', wrong: '✗' };
const OUTCOMES: readonly Outcome[] = ['right', 'asked', 'wrong'];
const colorOf = (v: View, o: Outcome): string => (o === 'right' ? okColor(v) : o === 'asked' ? warmColor(v) : badColor(v));

export function drawChannel(v: View, r: Rect, s: ChannelView): void {
  const { tr } = v;
  const wide = !v.compact;
  titleRow(v, tr(wide ? 'kTitle' : 'kTitleS'), r.w, tr('kFlips', { n: s.flips, m: LENGTH[s.method] * BLOCKS }));
  const bottom = footer(v, r, channelMessage(v, s));
  const top = 36;
  // Unter dem Feld brauchen Zählung und Beispiel noch Platz über der Meldung
  const cell = wide ? Math.min(30, Math.floor((bottom - 36 - 90) / 10)) : 21;
  const side = 10 * cell;
  drawBlocks(v, 8, top, cell, s);
  const lx = 8 + side + (wide ? 24 : 12);
  if (wide) {
    drawTally(v, 8, top + side + 16, lx - 16, s);
    drawExample(v, 8, top + side + 36, s);
    const w = r.w - lx - 8;
    let y = drawCompare(v, { x: lx, y: top, w, h: 0 }, s) + 8;
    y += paragraph(v, tr('kLegend'), lx, y, w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 8;
    if (bottom - y > 60) drawTile(v, { x: lx, y, w, h: bottom - y }, 'antenne');
    return;
  }
  OUTCOMES.forEach((o, i) => {
    const y = top + 26 + i * 62;
    text(v, s.hidden ? '?' : `${s.count[o]} ${SIGN[o]}`, lx, y, { size: 20, weight: 700, color: s.hidden ? v.th.muted : colorOf(v, o) });
    paragraph(v, tr(`k_${o}`), lx, y + 4, r.w - lx - 6, { size: 12, color: v.th.muted, maxLines: 2 });
  });
  const y = drawCompare(v, { x: 8, y: top + side + 10, w: r.w - 16, h: 0 }, s) + 10;
  if (bottom - y > 40) drawExample(v, 8, y, s);
}
function drawBlocks(v: View, x0: number, y0: number, cell: number, s: ChannelView): void {
  const g = v.g;
  s.blocks.forEach((b, i) => {
    const x = x0 + (i % 10) * cell;
    const y = y0 + Math.floor(i / 10) * cell;
    const col = s.hidden ? v.th.muted : colorOf(v, b.result);
    g.fillStyle = withAlpha(col, b.result === 'right' || s.hidden ? 0.16 : 0.4);
    g.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    text(v, s.hidden ? '·' : SIGN[b.result], x + cell / 2, y + cell / 2 + 1, { size: cell > 25 ? 15 : 12, weight: 700, align: 'center', base: 'middle', color: b.result === 'right' || s.hidden ? col : v.th.text });
  });
}
function drawTally(v: View, x0: number, y: number, w: number, s: ChannelView): void {
  // Spalten so breit wie ihr Text, der Rest als gleicher Abstand dazwischen
  const names = OUTCOMES.map((o) => v.tr(`k_${o}`));
  const widths = names.map((n) => measure(v, n, 11.5));
  const gap = Math.min(24, Math.max(6, (w - widths.reduce((a, b) => a + b, 0)) / (OUTCOMES.length - 1)));
  let x = x0;
  OUTCOMES.forEach((o, i) => {
    text(v, s.hidden ? '?' : `${s.count[o]} ${SIGN[o]}`, x, y, { size: 17, weight: 700, color: s.hidden ? v.th.muted : colorOf(v, o) });
    text(v, names[i]!, x, y + 17, { size: 11.5, color: v.th.muted });
    x += widths[i]! + gap;
  });
}
/** Ein gestörter Block mit seinem Weg: Daten, gesendet, empfangen, gelesen. */
export interface Example {
  n: number;
  data: string;
  sent: string;
  got: string;
  read: string;
  result: Outcome;
}
/** Der erste gestörte Block; lieber einer, bei dem etwas schiefging. */
export function exampleOf(s: Pick<ChannelView, 'blocks' | 'method'>): Example | null {
  const hit = s.blocks.filter((b) => b.errors.length);
  const b = hit.find((x) => x.result !== 'right') ?? hit[0];
  if (!b) return null;
  const sent = send(b.data, s.method);
  const got = flip(sent, b.errors);
  return { n: s.blocks.indexOf(b) + 1, data: b.data.join(''), sent: sent.join(''), got: got.join(''), read: receive(got, s.method)?.join('') ?? '–', result: b.result };
}
function drawExample(v: View, x: number, y: number, s: ChannelView): void {
  const e = s.hidden ? null : exampleOf(s);
  if (!e) return;
  heading(v, v.tr('kExample', { n: e.n, d: e.data }), x, y + 12);
  text(v, v.tr('kSent', { s: e.sent, g: e.got }), x, y + 30, { size: 12.5 });
  text(v, `${v.tr('kRead', { r: e.read })} ${SIGN[e.result]}`, x, y + 48, { size: 12.5, weight: 700, color: colorOf(v, e.result) });
}
/** Balken je Verfahren mit genauen Wahrscheinlichkeiten; gibt die Unterkante zurück. */
function drawCompare(v: View, r: Rect, s: ChannelView): number {
  const { tr } = v;
  const g = v.g;
  heading(v, tr('kCompare', { p: s.percent }), r.x, r.y + 12);
  let y = r.y + 22;
  for (const m of METHODS) {
    const on = m === s.method;
    text(v, `${on ? '▸ ' : ''}${tr(`m_${m}`)}`, r.x, y + 13, { size: 13, weight: on ? 700 : 400 });
    const c = chances(m, s.percent);
    text(v, tr('kBits', { n: LENGTH[m] }), r.x + r.w, y + 13, { size: 12.5, align: 'right', color: v.th.muted });
    const w = r.w - 58;
    let x = r.x;
    if (!s.hidden)
      for (const o of OUTCOMES) {
        const len = w * c[o];
        if (len <= 0) continue;
        g.fillStyle = withAlpha(colorOf(v, o), o === 'right' ? 0.75 : 0.9);
        g.fillRect(x, y + 19, Math.max(0.5, len - (len > 4 ? 1.5 : 0)), 13);
        // Muster zusätzlich zur Farbe: angefordert gestreift
        if (o === 'asked') {
          g.fillStyle = v.th.bg;
          for (let k = x + 4; k < x + len - 3; k += 7) g.fillRect(k, y + 19, 2, 13);
        }
        x += len;
      }
    text(v, s.hidden ? '?' : `${v.fmt.num(100 * c.right, 1)}${v.lang === 'de' ? '\u00a0' : ''}%`, r.x + r.w, y + 31, { size: 13, weight: 700, align: 'right' });
    y += 42;
  }
  return y;
}
