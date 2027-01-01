/** Skizzen der Übungsaufgaben: genau zu den Zahlen der Aufgabe. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { Sketch } from './tasks';
import { num } from '../../../sim-core/math';
import { dot, label, line, paper, tag, type View } from '../../../sim-core/math-view';

/** Kleine Wertetabelle quer; `null` ist das Gesuchte. */
function table(v: View, r: Rect, x: readonly number[], y: readonly (number | null)[], head?: string): void {
  const { g, th, lang } = v;
  const hw = 34;
  const cw = Math.min(64, (r.w - hw) / x.length);
  const w = hw + cw * x.length;
  const rh = Math.min(34, (r.h - (head ? 18 : 0)) / 2);
  const x0 = r.x + (r.w - w) / 2;
  const y0 = r.y + (r.h - 2 * rh + (head ? 18 : 0)) / 2;
  if (head) label(v, head, x0, y0 - 10, w, { size: 13, weight: 750, color: th.series[0] });
  roundRect(g, x0, y0, w, rh * 2, 8);
  g.fillStyle = withAlpha(th.series[0]!, 0.08);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.3);
  g.lineWidth = 1;
  g.stroke();
  line(v, x0, y0 + rh, x0 + w, y0 + rh, withAlpha(th.text, 0.25));
  label(v, 'x', x0 + hw / 2, y0 + rh / 2, hw, { size: 14, weight: 700, align: 'center' });
  label(v, 'y', x0 + hw / 2, y0 + rh * 1.5, hw, { size: 14, weight: 700, align: 'center', color: th.series[0] });
  x.forEach((a, i) => {
    const cx = x0 + hw + cw * (i + 0.5);
    line(v, cx - cw / 2, y0, cx - cw / 2, y0 + 2 * rh, withAlpha(th.text, 0.25));
    label(v, num(a, lang), cx, y0 + rh / 2, cw - 4, { size: 14, align: 'center' });
    const b = y[i]!;
    label(v, b === null ? '?' : num(b, lang), cx, y0 + rh * 1.5, cw - 4, { size: b === null ? 17 : 14, weight: 750, align: 'center', color: b === null ? th.series[1] : th.text });
  });
}

export function drawSketch(v: View, box: Rect, s: Sketch): void {
  if (box.w < 60 || box.h < 40) return;
  const { g, th } = v;
  const ask = th.series[1]!;
  const r = { x: box.x + 4, y: box.y + 4, w: box.w - 8, h: box.h - 8 };
  if (s.kind === 'table') return table(v, { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 }, s.x, s.y);
  if (s.kind === 'tables') {
    const h = Math.min(92, r.h / s.list.length);
    const y0 = r.y + (r.h - h * s.list.length) / 2;
    s.list.forEach((t, i) => table(v, { x: r.x + 8, y: y0 + i * h + 2, w: r.w - 16, h: h - 6 }, t.x, t.y, v.say(`Tabelle ${i + 1}`, `Table ${i + 1}`)));
    return;
  }
  if (s.kind === 'slope') {
    const w = Math.min(r.w - 60, (r.h - 60) / Math.max(0.3, s.p / 100));
    const x0 = r.x + (r.w - w) / 2 - 12;
    const y0 = r.y + r.h * 0.68;
    const y1 = y0 - Math.max(16, (w * s.p) / 100);
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x0 + w, y0);
    g.lineTo(x0 + w, y1);
    g.closePath();
    g.fillStyle = withAlpha(th.series[2]!, 0.25);
    g.fill();
    line(v, x0, y0, x0 + w, y1, th.text, 4);
    line(v, x0, y0, x0 + w, y0, th.series[3]!, 3);
    line(v, x0 + w, y0, x0 + w, y1, ask, 3);
    tag(v, `${s.p}${v.lang === 'de' ? ' ' : ''}%`, x0 + w * 0.45, y0 - (y0 - y1) * 0.45 - 20, r, { size: 15 });
    if (s.ask) tag(v, '?', x0 + w + 13, (y0 + y1) / 2, r, { size: 18, color: ask });
    return;
  }
  const colors = [th.series[0]!, th.series[2]!];
  let x: readonly [number, number] = s.x ?? [-5, 5];
  let y: readonly [number, number];
  if (s.grid) y = [-4, 4];
  else if (s.y) {
    x = [-x[1] * 0.13, x[1] * 1.08];
    y = [-s.y[1] * 0.2, s.y[1] * 1.08];
  } else {
    // Werte im Ausschnitt, dazu immer die x-Achse
    const all = [0, ...s.lines.flatMap(([m, t]) => x.map((k) => m * k + t))];
    const [lo, hi] = [Math.min(...all), Math.max(...all)];
    const pad = Math.max(1, (hi - lo) * 0.16);
    y = [lo - pad, hi + pad];
  }
  const p = paper(v, r, x, y, s.grid ? { equal: true, tick: 1 } : { xName: s.xName, yName: s.yName, numbers: !s.ask, grid: !s.ask }); // Zahlen an den Achsen würden das Gesuchte zeigen
  s.lines.forEach(([m, t], i) => {
    if (s.y) p.curve((k) => m * k + t, colors[i]!, 3, 0);
    else p.ray(0, t, m, s.faint ? withAlpha(colors[i]!, 0.6) : colors[i]!, 3, s.faint ? [7, 5] : []);
  });
  for (const [a, b, name] of s.points ?? []) {
    dot(v, p.X(a), p.Y(b), 6, th.series[3]!);
    tag(v, name, p.X(a) + 14, p.Y(b) + 14, p.r, { size: 15 });
  }
  if (s.ask) {
    dot(v, p.X(s.ask[0]), p.Y(s.ask[1]), 6, ask);
    tag(v, s.ask[2], p.X(s.ask[0]) + 12, p.Y(s.ask[1]) + (s.ask[1] === 0 ? -18 : 18), p.r, { align: 'left', size: 15, color: ask });
  }
}
