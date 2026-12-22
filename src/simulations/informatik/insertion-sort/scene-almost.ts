/** Ansicht „Fast sortierte Daten“: Unordnung einstellen, Weg jedes Werts, Vergleiche gegen die Zahl der Fehlstände. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { pairs } from '../../../sim-core/info';
import { drawChart } from './chart';
import { heading, text, type View } from './common';
import { disorderLine, type Field } from './model';
import { badColor, footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface AlmostState {
  input: readonly number[];
  seed: number;
  field: Field;
  hidden: boolean;
}

export function almostMessage(v: Tv, s: AlmostState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { cmp, shifts } = s.field;
  const all = pairs(s.input.length);
  const vars = { k: cmp, s: shifts, a: all, n: s.input.length };
  if (!shifts) return { text: v.tr('oNone', vars), tone: 'ok' };
  if (cmp >= all) return { text: v.tr('oWorst', vars), tone: 'no' };
  return { text: v.tr(cmp * 2 <= all ? 'oFew' : 'oMany', vars), tone: cmp * 2 <= all ? 'ok' : 'info' };
}

/** Balken der Eingabe; darunter steht, um wie viele Plätze der Wert beim Einsortieren nach links rückt. */
function drawBars(v: View, r: Rect, s: AlmostState): void {
  const n = s.input.length;
  const g = v.g;
  const gap = n > 10 ? 3 : 6;
  const w = (r.w - gap * (n - 1)) / n;
  s.input.forEach((x, i) => {
    const h = 16 + (x / n) * (r.h - 16 - 38);
    const left = i ? s.field.rows[i - 1]!.filter((c) => c === 'shift').length : 0;
    const moved = !s.hidden && left > 0;
    const col = moved ? warmColor(v) : mainColor(v);
    const bx = r.x + i * (w + gap);
    const by = r.y + r.h - 22 - h;
    g.save();
    roundRect(g, bx, by, w, h, 4);
    g.fillStyle = withAlpha(col, moved ? 0.4 : 0.15);
    g.fill();
    g.strokeStyle = col;
    g.lineWidth = moved ? 2 : 1.2;
    g.setLineDash(moved ? [5, 3] : []);
    g.stroke();
    g.restore();
    text(v, String(x), bx + w / 2, by - 5, { size: 12, weight: 700, mono: true, align: 'center' });
    text(v, s.hidden ? '?' : left ? `←${left}` : '·', bx + w / 2, r.y + r.h - 5, { size: 12, weight: 700, mono: true, align: 'center', color: left && !s.hidden ? warmColor(v) : v.th.muted });
  });
}

export function drawAlmost(v: View, r: Rect, s: AlmostState): void {
  const wide = !v.compact;
  const n = s.input.length;
  titleRow(v, v.tr('oTitle'), r.w, `n = ${n}`);
  const bottom = footer(v, r, almostMessage(v, s));
  const lw = wide ? 372 : r.w - 16;
  const bh = wide ? bottom - 128 : 168;
  heading(v, v.tr('oBars'), 8, 46);
  drawBars(v, { x: 8, y: 52, w: lw, h: bh }, s);
  const q = (x: number) => (s.hidden ? '?' : v.fmt.num(x));
  const items = [
    { label: v.tr('oInv'), value: q(s.field.shifts), color: warmColor(v) },
    { label: v.tr('stCmp'), value: q(s.field.cmp), color: badColor(v) },
    { label: v.tr('oSelection'), value: q(pairs(n)), color: okColor(v) },
  ];
  const all = pairs(n);
  const line = disorderLine(n, s.seed);
  const step = [1, 2, 5, 10, 20, 40].find((k) => all / k <= 4) ?? 40;
  const ticks = Array.from({ length: Math.floor(all / step) + 1 }, (_, k) => k * step);
  const chart = {
    title: v.tr('oChart'),
    axis: v.tr('oAxis'),
    xMin: 0,
    xMax: all,
    yMax: all,
    xTicks: ticks,
    yTicks: ticks,
    curves: [
      { name: 'Insertion Sort', color: badColor(v), dash: [], points: line.map((p) => [p.inv, p.cmp] as const) },
      { name: 'Selection Sort', color: okColor(v), dash: [7, 4], points: [[0, all] as const, [all, all] as const] },
    ],
    at: s.field.shifts,
    dots: [{ y: s.field.cmp, color: badColor(v) }],
    hidden: s.hidden,
  };
  if (wide) {
    stats(v, { x: 8, y: bottom - 62, w: lw, h: 62 }, items);
    const x = lw + 24;
    const w = r.w - x - 8;
    // Der aktuelle Fehlstand würde die Antwort verraten
    drawChart(v, { x, y: 36, w, h: 228 }, s.hidden ? { ...chart, at: 0 } : chart);
    const th = bottom - 276;
    drawTile(v, { x, y: 276, w: w / 2 - 5, h: th }, 'puzzle', v.tr('tPuzzle'));
    drawTile(v, { x: x + w / 2 + 5, y: 276, w: w / 2 - 5, h: th }, 'pfeifen', v.tr('tPipes'));
    return;
  }
  const y1 = 52 + bh + 8;
  stats(v, { x: 8, y: y1, w: r.w - 16, h: 50 }, items);
  drawChart(v, { x: 8, y: y1 + 58, w: r.w - 16, h: bottom - y1 - 58 }, s.hidden ? { ...chart, at: 0 } : chart);
}
