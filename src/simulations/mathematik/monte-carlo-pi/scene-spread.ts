/** „Wie genau?“: 200 Schätzungen mit je n Punkten, für vier Größen von n übereinander. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { middle95, piEstimates } from './model';
import { card, label, para, type View } from './ui';

export const SIZES = [10, 100, 1000, 10_000] as const;
export const RUNS = 200;
const LO = 2;
const HI = 4.2;

export function spreadData(seed: number): number[][] {
  return SIZES.map((n, i) => piEstimates(n, RUNS, seededRandom(seed * 1009 + i)));
}

export interface SpreadState {
  n: number;
  shown: number;
  veiled: boolean;
}

export function drawSpread(v: View, r: Rect, s: SpreadState, data: number[][]): void {
  const g = v.g;
  const th = v.th;
  const idx = Math.max(0, SIZES.indexOf(s.n as (typeof SIZES)[number]));
  const wide = r.w >= 640;
  const top: Rect = wide ? { x: r.x, y: r.y, w: r.w * 0.56, h: r.h } : { x: r.x, y: r.y, w: r.w, h: r.h * 0.46 };
  const rows: Rect = wide ? { x: r.x + top.w + 8, y: r.y, w: r.w - top.w - 8, h: r.h } : { x: r.x, y: r.y + top.h + 8, w: r.w, h: r.h - top.h - 8 };

  const shown = Math.min(RUNS, s.shown);
  const num = v.fmt.num(s.n, 0);
  const inner = card(v, top, v.say(`${RUNS} Schätzungen mit je ${num} Punkten`, `${RUNS} estimates, ${num} points each`));
  const values = data[idx]!.slice(0, shown);
  // Schätzwerte liegen auf Vielfachen von 4 : n. Die Klassen passen dazu, sonst entstehen künstliche Spitzen.
  const binW = Math.max(0.04, 4 / s.n);
  const first = Math.ceil(LO / binW - 1e-9);
  const bins = Math.floor(HI / binW + 1e-9) - first + 1;
  const binOf = (x: number) => Math.min(bins - 1, Math.max(0, Math.round(x / binW) - first));
  const tally = (list: readonly number[]) => {
    const out = new Array<number>(bins).fill(0);
    for (const x of list) out[binOf(x)]!++;
    return out;
  };
  const counts = tally(values);
  const all = tally(data[idx]!);
  const max = Math.max(1, ...all);
  const axisY = inner.y + inner.h - 44;
  const px = (x: number) => inner.x + 8 + ((x - LO) / (HI - LO)) * (inner.w - 16);
  const barH = Math.max(0, axisY - inner.y - 24);
  for (let i = 0; i < bins; i++) {
    if (!counts[i]) continue;
    const mid = (first + i) * binW;
    const half = Math.min(binW, 0.12) / 2;
    const x0 = px(mid - half);
    const x1 = px(mid + half);
    const hh = (counts[i]! / max) * barH;
    const grad = g.createLinearGradient(0, axisY - hh, 0, axisY);
    grad.addColorStop(0, th.series[0]!);
    grad.addColorStop(1, withAlpha(th.series[0]!, 0.55));
    g.fillStyle = grad;
    roundRect(g, x0 + 0.5, axisY - hh, Math.max(1, x1 - x0 - 1), hh, 3);
    g.fill();
  }
  const axis = (y: number, x0: number, w: number, ticks: boolean) => {
    g.strokeStyle = th.axis;
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(x0, y);
    g.lineTo(x0 + w, y);
    g.stroke();
    if (!ticks) return;
    for (const t of [2, 2.5, 3, 3.5, 4]) {
      const x = px(t);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + 4);
      g.stroke();
      label(v, v.fmt.num(t, 1), x, y + 18, 34, { size: 12, color: th.muted, align: 'center' });
    }
  };
  axis(axisY, inner.x + 4, inner.w - 8, true);
  g.strokeStyle = th.series[2]!;
  g.lineWidth = 2;
  g.setLineDash([6, 5]);
  g.beginPath();
  g.moveTo(px(Math.PI), inner.y + 18);
  g.lineTo(px(Math.PI), axisY);
  g.stroke();
  g.setLineDash([]);
  label(v, 'π', px(Math.PI), inner.y + 14, 20, { size: 16, weight: 700, color: th.series[2]!, align: 'center' });
  if (shown >= 20) {
    const [a, b] = middle95(values);
    label(
      v,
      s.veiled ? v.say('95 % der Werte: ?', '95 % of the values: ?') : v.say(`95 % zwischen ${v.fmt.fixed(a, 2)} und ${v.fmt.fixed(b, 2)}`, `95 % between ${v.fmt.fixed(a, 2)} and ${v.fmt.fixed(b, 2)}`),
      inner.x + inner.w / 2,
      inner.y + inner.h - 4,
      inner.w,
      { size: 14, weight: 700, color: th.series[0]!, align: 'center' },
    );
  }

  // Vergleich: vier Größen auf derselben Achse
  const list = card(v, rows, v.say('Vergleich: gleiche Achse', 'Comparison: same axis'), th.series[4]);
  const note = wide ? 74 : 40;
  const rowH = Math.max(0, (list.h - note - 20) / SIZES.length);
  const left = 50;
  const qx = (x: number) => list.x + left + ((Math.min(HI, Math.max(LO, x)) - LO) / (HI - LO)) * (list.w - left - 8);
  SIZES.forEach((n, i) => {
    const y = list.y + i * rowH;
    if (i === idx) {
      g.fillStyle = withAlpha(th.series[0]!, 0.11);
      roundRect(g, list.x - 2, y + 1, list.w + 4, rowH - 2, 7);
      g.fill();
    }
    label(v, `n = ${v.fmt.num(n, 0)}`, list.x + 2, y + rowH / 2 + 4, left - 4, { size: 12.5, weight: i === idx ? 700 : 500 });
    const jitter = seededRandom(31 + i);
    g.fillStyle = withAlpha(th.series[0]!, 0.55);
    g.beginPath();
    for (const x of data[i]!.slice(0, shown)) {
      const cy = y + rowH * (0.2 + 0.6 * jitter());
      g.moveTo(qx(x) + 2, cy);
      g.arc(qx(x), cy, 2, 0, Math.PI * 2);
    }
    g.fill();
  });
  const bottom = list.y + SIZES.length * rowH;
  g.strokeStyle = th.series[2]!;
  g.lineWidth = 2;
  g.setLineDash([5, 4]);
  g.beginPath();
  g.moveTo(qx(Math.PI), list.y);
  g.lineTo(qx(Math.PI), bottom);
  g.stroke();
  g.setLineDash([]);
  axis(bottom + 2, list.x + left, list.w - left - 6, false);
  label(v, v.fmt.num(LO, 0), qx(LO), bottom + 16, 20, { size: 11.5, color: th.muted, align: 'center' });
  label(v, 'π', qx(Math.PI), bottom + 16, 20, { size: 14, weight: 700, color: th.series[2]!, align: 'center' });
  label(v, v.fmt.num(4, 0), qx(4), bottom + 16, 20, { size: 11.5, color: th.muted, align: 'center' });
  para(v, v.say('100-mal so viele Punkte: etwa 10-mal so schmal, also eine Stelle mehr.', '100 times as many points: about 10 times narrower, one more digit.'), list.x, bottom + 22, list.w, { size: 13, weight: 700, align: 'center', maxLines: wide ? 3 : 2 });
  if (wide) para(v, v.say('Für Ältere: Die Breite sinkt wie 1 : √n.', 'For older students: the width falls like 1 ÷ √n.'), list.x, bottom + 62, list.w, { size: 12, color: th.muted, align: 'center', maxLines: 1 });
}
