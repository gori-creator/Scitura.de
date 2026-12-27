/** „Ein Weg“: eine Kugel Nagel für Nagel, dazu alle Wege zum selben Fach. */
import { ease, roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import type { Card, Row } from './cards';
import { holdFormulas as keep } from './notation';
import { binomialCoefficient, binomialPmf, pathIndex, pathProbability, pathText, pathsThroughEdge, rights } from './model';
import { allPegs, ball, binNumbers, binWalls, box, label, pathPoints, pegBoard, percent, polyline, powers, times, woodBoard, type View } from './ui';

export interface WayState {
  path: number[];
  p: number;
  /** Gegangene Schritte, 0 … n (beim Abspielen mit Zwischenwerten). */
  step: number;
  /** Alle Wege zum selben Fach einblenden. */
  all: boolean;
  veiled: boolean;
}

export function drawWay(v: View, r: Rect, s: WayState): void {
  if (r.w < 60 || r.h < 80) return;
  const g = v.g;
  const th = v.th;
  woodBoard(v, r);
  const n = s.path.length;
  const chipsH = r.h > 330 ? 52 : 40;
  const binsH = Math.max(24, Math.min(80, r.h * 0.13));
  const b = pegBoard({ x: r.x + 6, y: r.y + 4, w: r.w - 12, h: r.h - chipsH - 10 }, n, binsH, Math.min(46, r.h * 0.1));
  const step = Math.max(0, Math.min(n, s.step));
  const done = Math.floor(step + 1e-9);
  const soFar = rights(s.path.slice(0, done));
  const k = rights(s.path);
  const blue = th.series[0]!;

  // Fächer, die von hier aus noch erreichbar sind
  if (done < n && !s.all) {
    box(v, { x: b.binX(soFar) - b.dx / 2, y: b.bins.y, w: b.dx * (n - done + 1), h: b.bins.h }, 4, withAlpha(blue, 0.22));
  } else box(v, { x: b.binX(k) - b.dx / 2, y: b.bins.y, w: b.dx, h: b.bins.h }, 4, withAlpha(blue, 0.3));
  binWalls(v, b);

  if (s.all) {
    // Jede Kante so breit, wie viele Wege zu Fach k über sie laufen
    const total = binomialCoefficient(n, k);
    const lift = b.pegR + b.ballR * 0.75;
    g.save();
    g.lineCap = 'round';
    for (let row = 0; row < n; row++) {
      for (let j = 0; j <= row; j++) {
        for (const dir of [0, 1] as const) {
          const m = pathsThroughEdge(n, k, row, j, dir);
          if (!m) continue;
          g.strokeStyle = withAlpha(blue, 0.55);
          g.lineWidth = 1.5 + Math.min(b.dx * 0.16, 11) * Math.sqrt(m / total);
          g.beginPath();
          g.moveTo(b.x(row, j), b.y(row) - lift);
          if (row + 1 < n) g.lineTo(b.x(row + 1, j + dir), b.y(row + 1) - lift);
          else g.lineTo(b.binX(j + dir), b.bins.y + b.ballR + 2);
          g.stroke();
        }
      }
    }
    g.restore();
    polyline(v, pathPoints(b, s.path).slice(1), th.series[4]!, 3);
    polyline(v, pathPoints(b, s.path).slice(0, 2), th.series[4]!, 3);
  }
  allPegs(v, b);

  const pts = pathPoints(b, s.path);
  const i = Math.min(done, n);
  const u = i >= n ? 0 : step - i;
  const [x0, y0] = pts[i + 1]!;
  const [x1, y1] = pts[Math.min(n + 1, i + 2)]!;
  const bx = x0 + (x1 - x0) * ease.inOutCubic(u);
  const by = y0 + (y1 - y0) * u * u - Math.sin(Math.PI * Math.min(1, u * 1.15)) * b.dy * 0.28;
  if (!s.all) polyline(v, [...pts.slice(0, i + 2), [bx, by]], withAlpha(blue, 0.85), 3.5);
  ball(v, bx, by, b.ballR * 1.35);
  binNumbers(v, b, b.bins.y + b.bins.h - 12, { mark: (j) => (j === k && done >= n ? blue : null) });

  // Folge aus R und L mit dem Faktor jedes Schritts
  const cw = Math.min(42, (r.w - 16) / n);
  const x = r.x + r.w / 2 - (cw * n) / 2;
  const cy = r.y + r.h - chipsH + 4;
  const h = Math.min(24, cw * 1.1);
  for (let row = 0; row < n; row++) {
    const open = row >= done;
    const color = s.path[row] ? blue : th.series[3]!;
    const rect = { x: x + row * cw + 1, y: cy, w: cw - 2, h };
    box(v, rect, 6, open ? withAlpha(th.bg, 0.7) : color);
    label(v, open ? '?' : s.path[row] ? 'R' : 'L', rect.x + rect.w / 2, rect.y + h / 2 + 0.5, rect.w, { size: Math.min(15, cw * 0.55 + 3), weight: 800, color: open ? th.muted : textOn(color, th) });
  }
  if (cw >= 26 && done > 0) {
    const bar = { x: x - 2, y: cy + h + 3, w: cw * n + 4, h: 16 };
    g.save();
    g.fillStyle = withAlpha(th.bg, th.dark ? 0.82 : 0.86);
    roundRect(g, bar.x, bar.y, bar.w, bar.h, 6);
    g.fill();
    g.restore();
    for (let row = 0; row < done; row++) label(v, v.fmt.num(s.path[row] ? s.p : 1 - s.p, 2), x + row * cw + cw / 2, bar.y + 8.5, cw - 1, { size: 11.5, weight: 600 });
  }
}

export function wayCards(v: View, s: WayState, wide: boolean): Card[] {
  const th = v.th;
  const n = s.path.length;
  const done = Math.floor(Math.max(0, Math.min(n, s.step)) + 1e-9);
  const r = rights(s.path.slice(0, done));
  const k = rights(s.path);
  const prob = pathProbability(s.path, s.p, done);
  const count = binomialCoefficient(n, k);
  const hide = (x: string) => (s.veiled ? '?' : x);
  const product = done === 0 ? '1' : powers(v.fmt, s.p, r, done - r);
  const rows: Row[] = [];
  if (wide) rows.push({ text: pathText(s.path.slice(0, done)) + '·'.repeat(n - done), big: true });
  rows.push({ text: keep(done < n ? v.say(`nach ${done} von ${n} Schritten:`, `after ${done} of ${n} steps:`) : v.say('dieser ganze Weg:', 'this whole path:')), muted: true });
  rows.push({ text: keep(`${product} ${s.veiled ? '= ?' : percent(v.fmt, prob)}`), bold: true });
  rows.push({
    text: done < n ? v.say(`noch möglich: Fach ${r} bis ${r + n - done}`, `still possible: bin ${r} to ${r + n - done}`) : v.say(`${k}-mal rechts → Fach ${k}`, `${k} times right → bin ${k}`),
    color: th.series[0]!,
    bold: true,
  });
  const family: Row[] = [
    { text: keep(v.say(`„${n} über ${k}“ = ${hide(v.fmt.num(count, 0))} ${count === 1 ? 'Weg' : 'Wege'}`, `“${n} choose ${k}” = ${hide(v.fmt.num(count, 0))} ${count === 1 ? 'path' : 'paths'}`)), bold: true },
  ];
  if (wide) family.push({ text: v.say(`Gezeigt ist Weg Nr. ${v.fmt.num(pathIndex(s.path) + 1, 0)}. Alle sind gleich wahrscheinlich.`, `Shown: path no. ${v.fmt.num(pathIndex(s.path) + 1, 0)}. All are equally likely.`), muted: true });
  family.push({ text: keep(`P(X = ${k}) = ${hide(v.fmt.num(count, 0))} ${times(v.lang)} ${powers(v.fmt, s.p, k, n - k)} ${s.veiled ? '= ?' : percent(v.fmt, binomialPmf(n, k, s.p))}`), bold: true });
  // Solange die Kugel unterwegs ist, verraten die Karten das Ziel nicht
  const underway = done < n && !s.all;
  if (!wide) return [{ title: v.say(`Ein Weg in Fach ${underway ? '?' : k}`, `One path into bin ${underway ? '?' : k}`), color: th.series[0]!, rows: underway ? rows : [...rows, ...family] }];
  if (underway) {
    return [
      { title: v.say('Ein Weg', 'One path'), color: th.series[0]!, rows },
      { title: v.say('Noch offen', 'Still open'), color: th.series[4]!, rows: [{ text: v.say('An jedem Nagel entscheidet der Zufall. Jedes R erhöht die Fachnummer um 1.', 'Chance decides at every peg. Each R raises the bin number by 1.'), muted: true }] },
    ];
  }
  return [
    { title: v.say('Ein Weg', 'One path'), color: th.series[0]!, rows },
    { title: v.say(`Alle Wege zu Fach ${k}`, `All paths to bin ${k}`), color: th.series[4]!, rows: family },
  ];
}
