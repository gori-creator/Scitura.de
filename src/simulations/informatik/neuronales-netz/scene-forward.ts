/** Ansicht „Vorwärtsrechnen“: Eine Stelle wählen und jedes Neuron nachrechnen. */
import type { Rect } from '../../../sim-core';
import { forwardNetwork, type HiddenKind, type Network } from '../../../sim-core/info';
import { heading, paragraph, text, wrap, type View } from './common';
import { scale, type PointSet } from './data';
import { netName, sub } from './model';
import { badColor, banner, drawMap, drawNet, mainColor, neuronName, okColor, panel, setLegend, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface ForwardState {
  set: PointSet;
  net: Network;
  /** Gewählte Stelle, Eingaben 0 bis 1. */
  x: readonly [number, number];
  /** Gewähltes Neuron: Schicht und Nummer. */
  selected: readonly [number, number];
  trained: boolean;
  hidden: boolean;
}
export function forwardMessage(v: Tv, s: ForwardState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const { y } = forwardNetwork(s.net, scale(s.x));
  const one = y >= 0.5;
  return { text: v.tr(one ? 'fOne' : 'fZero', { y: v.fmt.num(y, Math.abs(y - 0.5) < 0.005 ? 4 : 2), n: (one ? s.set.one : s.set.zero)[v.lang] }) + (s.trained ? '' : ` ${v.tr('fRaw')}`), tone: s.trained ? 'ok' : 'info' };
}
const paren = (v: Tv, x: number) => (Number(x.toFixed(2)) < 0 ? `(${v.fmt.num(x, 2)})` : v.fmt.num(x, 2));
/** Rechnung eines Neurons: Produkte, Bias, Summe und Ausgabe. */
export function neuronWork(v: Tv, s: ForwardState): { inputs: number[]; products: string[]; sum: number; bias: number; out: number; kind: HiddenKind } {
  const [k, j] = s.selected;
  const f = forwardNetwork(s.net, scale(s.x));
  const inputs = k ? f.outs[k - 1]! : scale(s.x);
  const w = s.net.w[k]![j]!;
  return {
    inputs: [...inputs],
    products: w.map((q, i) => `${v.fmt.num(q, 2)} · ${paren(v, inputs[i]!)} ${v.fmt.approx(q * inputs[i]!, 2)}`),
    sum: f.sums[k]![j]!,
    bias: s.net.b[k]![j]!,
    out: f.outs[k]![j]!,
    kind: k === s.net.w.length - 1 ? 'sigmoid' : s.net.hidden,
  };
}

export function drawForward(v: View, r: Rect, s: ForwardState): void {
  titleRow(v, v.tr('fTitle', { s: netName(s.net.sizes) }), r.w, v.compact ? '' : v.tr(s.trained ? 'fTrained' : 'fStart'));
  const m = forwardMessage(v, s);
  const f = forwardNetwork(s.net, scale(s.x));
  const look = { values: [scale(s.x), ...f.outs], selected: s.selected, tap: true, hidden: s.hidden };
  const map = { rows: s.set.train, net: s.hidden ? null : s.net, mark: s.x, tap: true };
  if (!v.compact) {
    const bh = banner(v, 8, r.h - 52, r.w - 16, m, 44);
    const bottom = r.h - bh - 16;
    drawNet(v, { x: 8, y: 44, w: 408, h: 206 }, s.net.sizes, s.net, look);
    drawWork(v, { x: 8, y: 262, w: 408, h: bottom - 262 }, s);
    setLegend(v, s.set, 460, 38);
    drawMap(v, { x: 432, y: 48, w: r.w - 438, h: 288 }, s.set, map);
    const w = (r.w - 432 - 16) / 2;
    const out = f.y >= 0.5;
    drawTile(v, { x: 432, y: 342, w, h: bottom - 342 }, s.set.image.one, s.hidden ? s.set.one[v.lang] : `${out ? '→ ' : ''}${s.set.one[v.lang]}`);
    drawTile(v, { x: 440 + w, y: 342, w, h: bottom - 342 }, s.set.image.zero, s.hidden ? s.set.zero[v.lang] : `${out ? '' : '→ '}${s.set.zero[v.lang]}`);
    return;
  }
  const bh = banner(v, 8, r.h - 66, r.w - 16, m, 58);
  drawNet(v, { x: 8, y: 36, w: r.w - 16, h: 178 }, s.net.sizes, s.net, look);
  drawWork(v, { x: 8, y: 222, w: r.w - 16, h: 152 }, s);
  drawMap(v, { x: 4, y: 378, w: r.w - 8, h: r.h - bh - 14 - 378 }, s.set, map);
}

/** Rechnung des gewählten Neurons; ab fünf Eingängen in zwei Spalten. */
function drawWork(v: View, r: Rect, s: ForwardState): void {
  panel(v, r);
  const x = r.x + 10;
  const w = neuronWork(v, s);
  const [k, j] = s.selected;
  heading(v, v.tr('fWork', { n: neuronName(v, s.net.sizes, k, j) }), x, r.y + 16);
  const cols = w.products.length > 2 ? 2 : 1;
  const per = Math.ceil(w.products.length / cols);
  const from = k ? 'a' : 'x';
  const roomy = !v.compact && per <= 2;
  const lh = roomy ? 24 : 17;
  const big = roomy ? 1.5 : 0;
  w.products.forEach((p, i) => {
    const cx = x + Math.floor(i / per) * ((r.w - 16) / cols);
    const cy = r.y + (roomy ? 40 : 34) + (i % per) * lh;
    // Schmal und zweispaltig ist kein Platz für die Namen der Gewichte
    const names = !v.compact || cols === 1;
    if (names) text(v, `w${sub(i + 1)}·${from}${sub(i + 1)}`, cx, cy, { size: 11.5 + big, color: v.th.muted });
    text(v, s.hidden ? `${p.split(/ [=≈] /)[0]} = ?` : p, cx + (names ? 40 + 3 * big : 0), cy, { size: 12 + big, weight: 600, color: s.hidden ? v.th.text : /[=≈] −/.test(p) ? badColor(v) : okColor(v) });
  });
  let y = r.y + (roomy ? 42 : 36) + per * lh;
  const hide = s.hidden;
  text(v, `${v.tr('bias')} ${v.fmt.num(w.bias, 2)}`, x, y, { size: 12.5 + big, weight: 600 });
  text(v, `${v.tr('sum')} z = ${hide ? '?' : v.fmt.num(w.sum, 2)}`, x + (v.compact ? 100 : 130), y, { size: 12.5 + big, weight: 700 });
  y += roomy ? 25 : 19;
  text(v, `${v.tr('out')} = ${w.kind === 'relu' ? 'ReLU' : w.kind}(z) ≈ ${hide ? '?' : v.fmt.num(w.out, 2)}`, x, y, { size: 13 + big, weight: 700, color: mainColor(v) });
  const note = v.tr('fScale', { a: v.fmt.num(s.x[0], 2), b: v.fmt.num(scale(s.x)[0]!, 2) });
  const room = Math.floor((r.y + r.h - y - 5) / 16);
  if (room >= wrap(v, note, r.w - 20, 11.5).length) paragraph(v, note, x, y + 5 + 3 * big, r.w - 20, { size: 11.5, color: v.th.muted });
}
