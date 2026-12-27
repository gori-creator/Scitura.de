/** „Versuch gegen Theorie“: relative Häufigkeiten und ihre Abweichung. */
import { drawCard, withAlpha, type Rect } from '../../../sim-core';
import type { Card, Row } from './cards';
import { holdFormulas as keep } from './notation';
import { binomialMean, binomialPmf, countsOfRun, maxDeviation, statsFromCounts } from './model';
import { box, label, percent, pill, polyline, woodBoard, type View } from './ui';

export interface TestState {
  n: number;
  p: number;
  run: Uint8Array;
  curve: [number, number][];
  /** Schon gefallene Kugeln. */
  shown: number;
  veiled: boolean;
}

export function drawTest(v: View, r: Rect, s: TestState): void {
  if (r.w < 80 || r.h < 160) return;
  const g = v.g;
  const th = v.th;
  const lower = Math.max(108, Math.round(r.h * 0.34));
  const top = { x: r.x, y: r.y, w: r.w, h: r.h - lower - 8 };
  woodBoard(v, top);
  const { n, p, shown } = s;
  const counts = countsOfRun(s.run, n, shown);
  const pmf = Array.from({ length: n + 1 }, (_, k) => binomialPmf(n, k, p));
  const max = Math.max(...pmf, ...counts.map((c) => (shown ? c / shown : 0))) || 1;
  const area = { x: top.x + 10, y: top.y + 34, w: top.w - 20, h: Math.max(10, top.h - 60) };
  const dx = area.w / (n + 1);
  const base = area.y + area.h;
  const blue = th.series[0]!;
  const orange = th.series[1]!;
  for (let k = 0; k <= n; k++) {
    const x = area.x + (k + 0.5) * dx;
    const share = shown ? counts[k]! / shown : 0;
    box(v, { x: x - dx * 0.34, y: base - (share / max) * area.h, w: dx * 0.68, h: (share / max) * area.h }, 3, blue);
    if (!s.veiled) {
      const h = (pmf[k]! / max) * area.h;
      g.strokeStyle = orange;
      g.lineWidth = 2.5;
      g.strokeRect(x - dx * 0.42, base - h, dx * 0.84, h);
    }
    if (k % (dx >= 19 ? 1 : 2) === 0) pill(v, String(k), x, base + 13, dx * (dx >= 19 ? 1 : 2) + 4, { size: Math.min(12.5, Math.max(9.5, dx * 0.5)) });
  }
  g.strokeStyle = th.dark ? 'rgba(220,200,170,0.6)' : 'rgba(70,45,20,0.75)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(area.x, base + 1);
  g.lineTo(area.x + area.w, base + 1);
  g.stroke();
  pill(v, v.say(`${v.fmt.num(shown, 0)} Kugeln`, `${v.fmt.num(shown, 0)} balls`), top.x + 10, top.y + 18, top.w * 0.34, { align: 'left', size: 14, weight: 800 });
  const legend = v.say('■ gemessen', '■ measured');
  pill(v, legend, top.x + top.w - 10, top.y + 18, top.w * 0.3, { align: 'right', size: 12, color: blue });
  if (!s.veiled) pill(v, v.say('□ Theorie', '□ theory'), top.x + top.w - 110, top.y + 18, top.w * 0.28, { align: 'right', size: 12, color: orange });

  // Größte Abweichung über der Kugelzahl (Zehnerschritte)
  const chart = { x: r.x, y: r.y + r.h - lower, w: r.w, h: lower };
  drawCard(g, chart, th, th.series[4]!);
  label(v, v.say('größte Abweichung (Prozentpunkte)', 'largest deviation (percentage points)'), chart.x + 12, chart.y + 14, chart.w - 24, { align: 'left', size: 12.5, weight: 750 });
  const plot = { x: chart.x + 40, y: chart.y + 28, w: chart.w - 56, h: chart.h - 46 };
  const total = s.run.length;
  // Die ersten Kugeln springen noch zu stark: Die Achse beginnt bei 10
  const first = 10;
  const points = s.curve.filter(([i]) => i >= first && i <= shown);
  const yMax = Math.max(0.05, ...s.curve.filter(([i]) => i >= first).map(([, d]) => d)) * 1.1;
  const X = (i: number) => plot.x + (Math.log(Math.max(first, i) / first) / Math.log(total / first)) * plot.w;
  const Y = (d: number) => plot.y + plot.h - (Math.min(d, yMax) / yMax) * plot.h;
  const stepY = [0.02, 0.05, 0.1, 0.2, 0.25].find((q) => yMax / q <= 3.2) ?? 0.25;
  g.strokeStyle = th.grid;
  g.lineWidth = 1;
  for (let y = 0; y <= yMax; y += stepY) {
    g.beginPath();
    g.moveTo(plot.x, Y(y));
    g.lineTo(plot.x + plot.w, Y(y));
    g.stroke();
    label(v, v.fmt.num(y * 100, 0), plot.x - 6, Y(y), 32, { align: 'right', size: 11, color: th.muted });
  }
  for (const t of total === 50 ? [10, 20, 50] : total === 200 ? [10, 50, 200] : total === 1000 ? [10, 100, 1000] : [10, 100, 1000, 5000]) {
    label(v, v.fmt.num(t, 0), Math.min(X(t), chart.x + chart.w - 18), plot.y + plot.h + 10, 44, { size: 11, color: th.muted });
  }
  if (points.length) {
    polyline(v, points.map(([i, d]): [number, number] => [X(i), Y(d)]), th.series[4]!, 2.4);
    const last = points[points.length - 1]!;
    g.fillStyle = th.series[4]!;
    g.beginPath();
    g.arc(X(last[0]), Y(last[1]), 4.5, 0, Math.PI * 2);
    g.fill();
  } else label(v, v.say('ab 10 Kugeln', 'from 10 balls on'), plot.x + plot.w / 2, plot.y + plot.h / 2, plot.w, { color: th.muted });
  g.strokeStyle = withAlpha(th.axis, 0.9);
  g.beginPath();
  g.moveTo(plot.x, plot.y);
  g.lineTo(plot.x, plot.y + plot.h);
  g.lineTo(plot.x + plot.w, plot.y + plot.h);
  g.stroke();
}

export function testCards(v: View, s: TestState, wide: boolean): Card[] {
  const th = v.th;
  const counts = countsOfRun(s.run, s.n, s.shown);
  const stats = statsFromCounts(counts);
  const mode = Math.min(s.n, Math.floor((s.n + 1) * s.p));
  const pm = binomialPmf(s.n, mode, s.p);
  const mu = binomialMean(s.n, s.p);
  const dev = maxDeviation(counts, s.p);
  const rows: Row[] = [
    { text: v.say(`Fach ${mode}: ${v.fmt.num(counts[mode]!, 0)} Kugeln gezählt`, `Bin ${mode}: ${v.fmt.num(counts[mode]!, 0)} balls counted`), bold: true },
    { text: keep(v.say(`erwartet: ${s.veiled ? '?' : `${v.fmt.num(s.shown, 0)} · ${percent(v.fmt, pm).slice(2)} ${v.fmt.rel(s.shown * pm, 1)} ${v.fmt.num(s.shown * pm, 1)}`}`, `expected: ${s.veiled ? '?' : `${v.fmt.num(s.shown, 0)} × ${percent(v.fmt, pm).slice(2)} ${v.fmt.rel(s.shown * pm, 1)} ${v.fmt.num(s.shown * pm, 1)}`}`)), color: th.series[1]! },
  ];
  const more: Row[] = [
    { text: keep(`x̄ ${stats.total ? `${v.fmt.rel(stats.mean, 2)} ${v.fmt.num(stats.mean, 2)}` : '= ?'}   ·   μ = ${s.veiled ? '?' : v.fmt.num(mu, 2)}`), bold: true },
    { text: keep(v.say(`größte Abweichung: ${stats.total && !s.veiled ? `${v.fmt.rel(dev * 100, 1)} ${v.fmt.num(dev * 100, 1)} Prozentpunkte` : '?'}`, `largest deviation: ${stats.total && !s.veiled ? `${v.fmt.rel(dev * 100, 1)} ${v.fmt.num(dev * 100, 1)} points` : '?'}`)) },
  ];
  if (!wide) return [{ title: v.say('Gemessen und erwartet', 'Measured and expected'), color: th.series[0]!, rows: [...rows, ...more] }];
  return [
    { title: v.say('Gemessen und erwartet', 'Measured and expected'), color: th.series[0]!, rows },
    { title: v.say('Wie nah?', 'How close?'), color: th.series[4]!, rows: more },
    { title: v.say('Merke', 'Remember'), color: th.series[2]!, rows: [{ text: v.say('Mit mehr Kugeln wird die Abweichung meist kleiner, aber nicht bei jeder einzelnen Kugel.', 'With more balls the deviation usually gets smaller, but not with every single ball.'), muted: true }], optional: true },
  ];
}
