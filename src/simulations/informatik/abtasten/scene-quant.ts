/** Ansicht „Quantisieren“: Jeder Messwert wird auf eine Stufe gerundet und als Bitfolge gespeichert. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, measure, text, type View } from './common';
import { analog, axes, dots, levelLines, plotRect, stairs, xAt, yAt } from './chart';
import { badColor, footer, titleRow, valueRows, type Message, type Tv } from './parts';
import { unitOf, withUnit } from './scene-sample';
import { codeOf, levelOf, levels, levelValue, SCALES, sampleCurve, stepOf, type Curve } from './signal';
import { drawTile } from './tiles';

export interface QuantView {
  curve: Curve;
  bits: number;
  samples: readonly number[];
  /** Nummern der Stufen und ihre Werte (0 bis 1). */
  ks: readonly number[];
  values: readonly number[];
  k: number;
  /** Größter Rundungsfehler aller Messwerte auf der Skala. */
  worst: number;
  hidden: boolean;
}
export function quantView(curve: Curve, n: number, k: number, bits: number): Omit<QuantView, 'hidden'> {
  const samples = sampleCurve(curve, n);
  const ks = samples.map((u) => levelOf(u, bits));
  const values = ks.map((i) => levelValue(i, bits));
  const span = SCALES[curve].hi - SCALES[curve].lo;
  return { curve, bits, samples, ks, values, k: Math.min(n, Math.max(1, k)) - 1, worst: Math.max(...samples.map((u, i) => Math.abs(u - values[i]!))) * span };
}
/** Differenz auf der Skala mit Einheit. */
export const gapText = (tv: Tv, curve: Curve, x: number): string => `${tv.fmt.num(x, curve === 'herz' ? 3 : 2)}${unitOf(tv, curve)}`;

export function quantMessage(tv: Tv, s: QuantView): Message {
  const { tr } = tv;
  if (s.hidden) return { text: tr('qHidden', { b: s.bits, l: levels(s.bits) }), tone: 'info' };
  const code = codeOf(s.ks[s.k]!, s.bits);
  return {
    text: tr('qMsg', { a: withUnit(tv, s.curve, s.samples[s.k]!), k: s.ks[s.k]!, c: code, b: withUnit(tv, s.curve, s.values[s.k]!) }),
    tone: 'info',
  };
}

export function drawQuant(v: View, r: Rect, s: QuantView): void {
  const { tr, fmt } = v;
  const n = s.samples.length;
  const count = levels(s.bits);
  titleRow(v, tr('qtTitle'), r.w, tr('qLevels', { b: s.bits, l: fmt.num(count, 0) }));
  const bottom = footer(v, r, quantMessage(v, s));
  const p = plotRect(v.compact, r);
  axes(v, p, s.curve);
  if (count <= 32) levelLines(v, p, count);
  analog(v, p, s.curve);
  if (!s.hidden) stairs(v, p, s.values);
  dots(v, p, s.hidden ? s.samples : s.values, s.k, false);
  if (!s.hidden) drawError(v, p, s);
  v.hit('sample', p, tr('labSample'));
  const side: Rect = v.compact ? { x: 8, y: p.y + p.h + 24, w: r.w - 16, h: 0 } : { x: p.x + p.w + 20, y: 40, w: r.w - p.x - p.w - 28, h: 0 };
  const i = s.k;
  const show = (x: string) => (s.hidden ? '?' : x);
  let y = side.y;
  heading(v, tr('sPoint', { k: i + 1, n }), side.x, y + 11);
  y += 18;
  y +=
    valueRows(
      v,
      { ...side, y },
      [
        [tr('sValue'), withUnit(v, s.curve, s.samples[i]!)],
        [tr('qLevel'), show(fmt.num(s.ks[i]!, 0))],
        [tr('qStored'), show(codeOf(s.ks[i]!, s.bits))],
        [tr('qBack'), show(withUnit(v, s.curve, s.values[i]!, 2))],
        [tr('qStep'), gapText(v, s.curve, stepOf(s.curve, s.bits))],
        [tr('qWorst'), show(gapText(v, s.curve, s.worst))],
      ],
      v.compact ? 20 : 23,
    ) + 8;
  if (v.compact) {
    if (bottom - y > 50) drawCodes(v, { x: 8, y, w: side.w, h: bottom - y }, s);
    return;
  }
  drawErrors(v, { x: side.x, y, w: side.w, h: 84 }, s);
  y += 94;
  drawTile(v, { x: side.x, y, w: side.w, h: bottom - y }, 'treppe', tr('picStairs'));
  const cy = p.y + p.h + 24;
  drawCodes(v, { x: 8, y: cy, w: p.x + p.w - 8, h: bottom - cy }, s);
}
/** Rundungsfehler des ausgewählten Messwerts als senkrechter Strich. */
function drawError(v: View, p: Rect, s: QuantView): void {
  const g = v.g;
  const x = xAt(p, s.k / s.samples.length);
  g.save();
  g.strokeStyle = badColor(v);
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(x, yAt(p, s.samples[s.k]!));
  g.lineTo(x, yAt(p, s.values[s.k]!));
  g.stroke();
  g.restore();
}
/** Rundungsfehler aller Messwerte: Kein Balken ragt über eine halbe Stufe hinaus. */
function drawErrors(v: View, r: Rect, s: QuantView): void {
  const g = v.g;
  heading(v, v.tr('qErrors'), r.x, r.y + 11);
  const top = r.y + 20;
  const half = (r.h - 24) / 2;
  const mid = top + half;
  const w = r.w / s.samples.length;
  const step = 1 / (levels(s.bits) - 1);
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1;
  // Oben und unten je eine halbe Stufe, in der Mitte null
  [top, mid, top + 2 * half].forEach((y, i) => {
    g.setLineDash(i === 1 ? [] : [4, 4]);
    g.beginPath();
    g.moveTo(r.x, y);
    g.lineTo(r.x + r.w, y);
    g.stroke();
  });
  if (!s.hidden)
    s.samples.forEach((u, i) => {
      const e = ((s.values[i]! - u) / (step / 2)) * half;
      g.fillStyle = withAlpha(badColor(v), i === s.k ? 1 : 0.5);
      g.fillRect(r.x + i * w + 0.5, mid - Math.max(0, e), Math.max(1, w - 1), Math.abs(e));
    });
  g.restore();
  if (s.hidden) text(v, '?', r.x + r.w / 2, mid, { size: 20, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
}
/** Die gespeicherte Bitfolge: ein Kästchen je Messwert. */
function drawCodes(v: View, r: Rect, s: QuantView): void {
  const g = v.g;
  const { tr, fmt } = v;
  heading(v, tr('qCodes', { x: fmt.num(s.samples.length * s.bits, 0) }), r.x, r.y + 11);
  const cw = measure(v, '0'.repeat(s.bits), 12, 700, true) + 9;
  const cols = Math.max(1, Math.floor(r.w / cw));
  const rows = Math.max(1, Math.floor((r.h - 18) / 20));
  const fits = cols * rows;
  const list = s.ks.length > fits ? s.ks.slice(0, fits - 1) : s.ks;
  list.forEach((k, i) => {
    const x = r.x + (i % cols) * cw;
    const y = r.y + 18 + Math.floor(i / cols) * 20;
    if (i === s.k) {
      g.save();
      roundRect(g, x, y, cw - 2, 18, 4);
      g.fillStyle = withAlpha(v.th.series[0]!, 0.25);
      g.fill();
      g.restore();
    }
    text(v, s.hidden ? '?' : codeOf(k, s.bits), x + (cw - 2) / 2, y + 9, { size: 12, weight: i === s.k ? 700 : 400, mono: true, align: 'center', base: 'middle' });
  });
  if (list.length < s.ks.length) text(v, '…', r.x + (list.length % cols) * cw + 6, r.y + 18 + Math.floor(list.length / cols) * 20 + 9, { size: 13, base: 'middle' });
}
