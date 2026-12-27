/** Ansicht „Drei Neuronen“: Zwei Neuronen in der Mitte und eines dahinter lösen XOR. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { weightedSum, type NeuronExample } from '../../../sim-core/info';
import { paragraph, text, type View } from './common';
import { setOf, type PointSet } from './data';
import { runNet, type Net } from './model';
import { banner, drawPlane, link, mainColor, marker, neuronCircle, okColor, panel, titleRow, valueBox, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface NetState {
  net: Net;
  x: readonly number[];
  hidden: boolean;
}
/** Die vier Fälle mit der gewünschten Ausgabe des Netzes. */
export const netRows = (net: Net): NeuronExample[] => net.want.map((t, i) => ({ id: `${i >> 1}${i & 1}`, x: [i >> 1, i & 1], t }));
const netSet = (net: Net): PointSet => ({ ...setOf('xor'), rows: netRows(net) });

export function netMessage(v: Tv, s: NetState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const { hidden, out } = runNet(s.net, s.x);
  return { text: v.tr(s.net.id === 'xor' ? 'zNowXor' : 'zNowSame', { a: s.x[0]!, b: s.x[1]!, h: hidden[0], k: hidden[1], o: out }), tone: 'ok' };
}

export function drawNet(v: View, r: Rect, s: NetState): void {
  titleRow(v, v.tr('zTitle', { s: v.tr(s.net.id === 'xor' ? 'zXor' : 'zSame') }), r.w);
  const m = netMessage(v, s);
  const set = netSet(s.net);
  const look = { selected: s.x[0]! * 2 + s.x[1]!, tap: true, hidden: s.hidden, noTarget: s.hidden, predict: (x: readonly number[]) => runNet(s.net, x).out, lines: s.net.hidden };
  if (!v.compact) {
    const bh = banner(v, 8, r.h - 58, r.w - 16, m, 50);
    paragraph(v, v.tr(s.net.id === 'xor' ? 'zGoalXor' : 'zGoalSame'), 8, 29, 430, { size: 13, color: v.th.muted, maxLines: 2 });
    drawWires(v, { x: 8, y: 70, w: 432, h: 226 }, s);
    drawTable(v, { x: 8, y: 306, w: 432, h: r.h - bh - 320 }, s);
    drawPlane(v, { x: 452, y: 34, w: r.w - 456, h: r.h - bh - 50 - 84 }, set, s.net.last, look);
    paragraph(v, v.tr('zPlane'), 460, r.h - bh - 94, r.w - 468, { size: 12.5, color: v.th.muted, maxLines: 4 });
    return;
  }
  const bh = banner(v, 8, r.h - 74, r.w - 16, m, 66);
  drawWires(v, { x: 8, y: 32, w: r.w - 16, h: 190 }, s);
  const tableH = 112;
  drawTable(v, { x: 8, y: 226, w: r.w - 16, h: tableH }, s);
  drawPlane(v, { x: 4, y: 226 + tableH + 6, w: r.w - 8, h: r.h - bh - 14 - 232 - tableH }, set, s.net.last, look);
}

/** Schaltbild: zwei Eingaben, zwei Neuronen, ein Ausgabe-Neuron. */
function drawWires(v: View, r: Rect, s: NetState): void {
  const { net, x } = s;
  const wide = !v.compact;
  const f = v.fmt;
  const { hidden, out } = runNet(net, x);
  const boxW = wide ? 74 : 60;
  const rad = wide ? 38 : 31;
  const yA = r.y + r.h * 0.27 + 4;
  const yB = r.y + r.h * 0.77 + 4;
  const mid = r.x + r.w * (wide ? 0.44 : 0.46);
  const last = r.x + r.w * (wide ? 0.76 : 0.8);
  const yM = (yA + yB) / 2;
  const ys = [yA, yB];
  net.hidden.forEach((h, j) => h.w.forEach((w, i) => link(v, r.x + boxW, ys[i]!, mid - rad, ys[j]!, w, x[i] === 1, i === j ? 0.35 : 0.24)));
  hidden.forEach((h, j) => link(v, mid + rad, ys[j]!, last - rad * 0.8, yM + (j ? 14 : -14), net.last.w[j]!, !s.hidden && h === 1, 0.42));
  [0, 1].forEach((i) => valueBox(v, { x: r.x, y: ys[i]! - 24, w: boxW, h: 48 }, `x${['₁', '₂'][i]}`, x[i]!, { id: `in-${i}`, aria: `x${i + 1}: ${x[i]}` }));
  net.hidden.forEach((h, j) => neuronCircle(v, mid, ys[j]!, rad, s.hidden ? '?' : f.num(weightedSum(h, x), 2), f.num(h.s, 2), s.hidden ? null : hidden[j]!, v.tr(j ? 'zAnd' : 'zOr')));
  neuronCircle(v, last, yM, rad, s.hidden ? '?' : f.num(weightedSum(net.last, hidden), 2), f.num(net.last.s, 2), s.hidden ? null : out, v.tr('zLast'));
  if (wide) {
    const t: Rect = { x: r.x + r.w - 62, y: yM - 40, w: 62, h: 80 };
    if (s.hidden) text(v, '?', t.x + 31, yM, { size: 26, weight: 700, align: 'center', base: 'middle' });
    else drawTile(v, t, out ? 'lampeAn' : 'lampeAus', String(out));
  } else {
    marker(v, s.hidden ? 0 : out, last - 9, yM + rad + 16, 5, { hollow: s.hidden });
    text(v, s.hidden ? '?' : String(out), last + 8, yM + rad + 16.5, { size: 15, weight: 700, align: 'center', base: 'middle' });
  }
}

/** Wahrheitstabelle mit den Zwischenergebnissen. */
function drawTable(v: View, r: Rect, s: NetState): void {
  panel(v, r);
  const heads = ['x₁', 'x₂', v.tr('zOr'), v.tr('zAnd'), v.tr('out')];
  const cw = (r.w - 12) / 5;
  const rowH = Math.min(26, (r.h - 24) / 4);
  heads.forEach((h, i) => text(v, h, r.x + 6 + (i + 0.5) * cw, r.y + 15, { size: 12, weight: 700, align: 'center', color: v.th.muted }));
  netRows(s.net).forEach((q, k) => {
    const y = r.y + 21 + k * rowH;
    const { hidden, out } = runNet(s.net, q.x);
    if (q.x[0] === s.x[0] && q.x[1] === s.x[1]) {
      const g = v.g;
      g.save();
      roundRect(g, r.x + 4, y, r.w - 8, rowH - 2, 6);
      g.fillStyle = withAlpha(mainColor(v), 0.14);
      g.fill();
      g.strokeStyle = mainColor(v);
      g.lineWidth = 1.5;
      g.stroke();
      g.restore();
    }
    [...q.x, ...hidden, out].forEach((n, i) =>
      text(v, s.hidden && i > 1 ? '?' : `${n}${i === 4 ? ' ✓' : ''}`, r.x + 6 + (i + 0.5) * cw, y + rowH / 2, {
        size: 13,
        weight: n ? 700 : 400,
        align: 'center',
        base: 'middle',
        color: i === 4 && !s.hidden ? okColor(v) : n ? v.th.text : v.th.muted,
      }),
    );
  });
}
